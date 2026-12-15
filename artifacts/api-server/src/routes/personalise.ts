import { Router, type IRouter, type Request, type Response } from "express";
import { getAuth } from "@clerk/express";
import { normaliseCompanyUrl } from "../lib/safe-fetch";
import { prefetchHome, refreshFavicon, researchCompany, type ResearchEvent } from "../lib/company-research/research";
import { ICON_VERSION } from "../lib/company-research/favicon";
import type { CompanyProfile } from "../lib/company-research/schema";
import { mayNotify, notifyBarry, notifyLookup, notifyReturn, profileRows, sendToVisitor, type LookupOutcome } from "../lib/lookup-notify";
import { companyHistory, noteLookup, recordReturn, saveActivity, saveLead, saveProfile } from "../lib/company-store";
import { buildLeadNotice, buildVisitNotice, buildVisitorEmail, callTime, type Lead } from "../lib/lead-emails";
import { randomUUID } from "node:crypto";
import { fitScore } from "../lib/fit";
import { parseInputs } from "../lib/savings-model";
import { KEY_EVENTS, activityHeadline, parseActivity, type Activity } from "../lib/visit-activity";
import { getBackdrop, isBackdropSubject } from "../lib/backdrop";
import { cacheGet, cacheSet, findProfile } from "../lib/profile-cache";
import { siteFor } from "../lib/site-origin";
import { claudeStatus } from "../lib/claude";
import { tavilyStatus } from "../lib/tavily";
import { openAiConfigured } from "../lib/openai";
import { recordOpen } from "../lib/outbound";
import { isPartnerRef, partnersFor, recordPartnerOpen } from "../lib/partner-links";
import { requestLocation } from "../lib/visitor-country";
import { correctionsFrom, correctionsHtml, keepCorrections, lastChoices } from "../lib/lookup-corrections";
import { mainCommodity } from "../lib/company-research/mode";

/**
 * POST /api/personalise  { url: string }
 *
 * Streams newline-delimited JSON events while the company is researched:
 *   {"type":"stage","stage":"reading_site",...}
 *   {"type":"profile","profile":{...phase:"initial"}}   ← apply straight away
 *   {"type":"stage","stage":"trade_research"}
 *   {"type":"profile","profile":{...phase:"enriched"}}
 *   {"type":"done"}
 * A single streamed response keeps the whole job on one server instance.
 */

const router: IRouter = Router();

const WINDOW_MS = 60 * 60 * 1000;
const PER_CLIENT_LIMIT = 12;
const attempts = new Map<string, { count: number; expiresAt: number }>();

const MAX_CONCURRENT = 8;
let running = 0;

function clientKey(req: Request): string {
  // Replit's proxy appends the connecting address last; earlier entries are
  // client-supplied and can't be trusted.
  const xff = String(req.headers["x-forwarded-for"] ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return xff[xff.length - 1] ?? req.ip ?? "unknown";
}

/** Whether this visitor has used up their lookups, without counting a new one. */
function overLimit(key: string): boolean {
  const prev = attempts.get(key);
  return Boolean(prev && prev.expiresAt > Date.now() && prev.count >= PER_CLIENT_LIMIT);
}

function rateLimited(key: string): boolean {
  const now = Date.now();
  if (attempts.size > 5000) {
    for (const [k, v] of attempts) if (v.expiresAt <= now) attempts.delete(k);
  }
  const prev = attempts.get(key);
  const current = prev && prev.expiresAt > now ? prev : { count: 0, expiresAt: now + WINDOW_MS };
  current.count += 1;
  attempts.set(key, current);
  return current.count > PER_CLIENT_LIMIT;
}

// A stored profile with no icon, or one chosen by an earlier, weaker picker:
// look again, and keep what's found for every later visit. A company with no
// icon is looked for at most every six hours; one lookup runs at a time.
const ICON_RETRY_MS = 6 * 60 * 60 * 1000;
/** How long a visitor's request waits for an icon still being looked for. */
const ICON_WAIT_MS = 6000;
const iconTried = new Map<string, number>();
const iconJobs = new Map<string, Promise<CompanyProfile | null>>();
function refreshIcon(domain: string, profile: CompanyProfile): Promise<CompanyProfile | null> | null {
  const upgrade = profile.iconVersion !== ICON_VERSION;
  if (!upgrade && profile.favicon) return null;
  const running = iconJobs.get(domain);
  if (running) return running;
  const now = Date.now();
  if (!upgrade && (iconTried.get(domain) ?? 0) > now) return null;
  if (iconTried.size > 5000) for (const [k, t] of iconTried) if (t <= now) iconTried.delete(k);
  iconTried.set(domain, now + ICON_RETRY_MS);
  const job = refreshFavicon(profile)
    .then(async (favicon) => {
      if (!favicon && !upgrade) return null;
      const next = { ...profile, favicon: favicon ?? profile.favicon, iconVersion: ICON_VERSION };
      cacheSet(domain, next);
      await saveProfile(domain, next);
      return next;
    })
    .catch(() => null)
    .finally(() => iconJobs.delete(domain));
  iconJobs.set(domain, job);
  return job;
}

/** The icon job's result, or null once the visitor has waited long enough (the job carries on). */
function iconWithin(job: Promise<CompanyProfile | null> | null): Promise<CompanyProfile | null> {
  if (!job) return Promise.resolve(null);
  return Promise.race([job, new Promise<null>((r) => setTimeout(() => r(null), ICON_WAIT_MS))]);
}

// One "came back" email per visitor and company every 12 hours; entering the
// website counts too, so moving around the site after a lookup sends nothing.

const RETURN_QUIET_MS = 12 * 60 * 60 * 1000;
const recentlySeen = new Map<string, number>();
function quietFor(visitor: string, domain: string): boolean {
  const now = Date.now();
  if (recentlySeen.size > 5000) for (const [k, t] of recentlySeen) if (t <= now) recentlySeen.delete(k);
  const key = `${visitor}|${domain}`;
  const until = recentlySeen.get(key) ?? 0;
  recentlySeen.set(key, Math.max(until, now + RETURN_QUIET_MS));
  return until > now;
}

router.post("/personalise", async (req: Request, res: Response): Promise<void> => {
  const input = typeof req.body?.url === "string" ? req.body.url.slice(0, 2048) : "";
  // Re-tailoring a returning visitor's page from their remembered company:
  // not a new lookup, so no "website entered" email (the visit ping covers it).
  const restore = req.body?.restore === true;

  let domain: string;
  try {
    domain = normaliseCompanyUrl(input).hostname.replace(/^www\./, "");
  } catch (e) {
    res.status(400).json({ type: "error", code: "invalid_url", message: e instanceof Error ? e.message : "Invalid address" });
    return;
  }

  res.status(200);
  res.setHeader("Content-Type", "application/x-ndjson; charset=utf-8");
  res.setHeader("Cache-Control", "no-store, no-transform");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders();

  const started = Date.now();
  const visitor = clientKey(req);
  // Looked up alongside the research, for the notification only.
  const location = requestLocation(req).catch(() => null);
  // What the research produced so far, for the lookup notification.
  let latest: CompanyProfile | null = null;
  let lastError: string | undefined;
  // Why a step failed (provider errors): for the log and Barry's email, never the visitor.
  const causes: string[] = [];
  const send = (event: ResearchEvent & { at?: number; cached?: boolean }) => {
    if (event.type === "note") {
      causes.push(event.message.slice(0, 400));
      return;
    }
    if (event.type === "profile") latest = event.profile;
    if (event.type === "error") lastError = event.message;
    if (res.writableEnded || res.destroyed) return;
    res.write(`${JSON.stringify({ ...event, at: Date.now() - started })}\n`);
  };
  // Every website entered is emailed to Barry, whatever the visitor does next.
  const notify = (outcome: LookupOutcome) => {
    if (restore) return;
    quietFor(visitor, domain);
    if (!mayNotify(visitor)) return;
    const error = [lastError, ...causes].filter(Boolean).join(" – ") || undefined;
    const notice = { input, domain, at: new Date(started), outcome, ms: Date.now() - started, profile: latest, error };
    void location.then((l) => notifyLookup({ ...notice, location: l }, req.log));
  };

  // The company's homepage is fetched while the cache is checked: a stored
  // database lookup can take a second or two when the database has been idle.
  const controller = new AbortController();
  const home = restore || overLimit(visitor) || running >= MAX_CONCURRENT ? null : prefetchHome(input, controller.signal);
  const dropPrefetch = () => controller.abort();

  const cached = await findProfile(domain);
  if (cached) {
    dropPrefetch();
    send({ type: "stage", stage: "reading_site", detail: { domain } });
    send({ type: "profile", profile: cached, cached: true });
    const iconJob = refreshIcon(domain, cached);
    // No icon yet: worth a short wait, so this visitor sees it if it's found now.
    if (!cached.favicon) {
      const next = await iconWithin(iconJob);
      if (next?.favicon) send({ type: "profile", profile: next, cached: true });
    }
    send({ type: "done" });
    res.end();
    if (!restore) void noteLookup(domain);
    notify("cached");
    return;
  }

  if (rateLimited(visitor)) {
    dropPrefetch();
    send({ type: "error", code: "research_failed", message: "Too many lookups. Try again later or choose what you ship below." });
    res.end();
    notify("rate_limited");
    return;
  }
  if (running >= MAX_CONCURRENT) {
    dropPrefetch();
    send({ type: "error", code: "research_failed", message: "We're busy right now. Choose what you ship below, or try again in a minute." });
    res.end();
    notify("busy");
    return;
  }

  res.on("close", () => {
    if (!res.writableFinished) controller.abort();
  });
  const hardStop = setTimeout(() => controller.abort(), 55_000);

  running++;
  let outcome: LookupOutcome = "failed";
  try {
    const profile = await researchCompany(input, send, controller.signal, home);
    outcome = profile ? "researched" : lastError ? "failed" : "no_result";
    if (profile && profile.phase === "enriched") {
      cacheSet(domain, profile);
      void saveProfile(domain, profile, { fresh: true });
    }
    req.log.info(
      { domain, ms: Date.now() - started, ok: Boolean(profile), confidence: profile?.confidence, note: profile?.researchNote },
      "Company personalisation research finished",
    );
    if (causes.length) req.log.warn({ domain, causes }, "Company personalisation research: a step failed");
  } catch (err) {
    req.log.error({ err, domain }, "Company personalisation research failed");
    send({ type: "error", code: "research_failed", message: "We couldn't analyse that website." });
    outcome = "failed";
  } finally {
    running--;
    clearTimeout(hardStop);
    send({ type: "done" });
    res.end();
    notify(outcome);
  }
});

/**
 * GET /api/personalise/status
 *
 * Whether the services behind the company lookup work: Claude (one tiny
 * request) and Tavily (its usage endpoint, which spends no searches). Checked
 * at most every ten minutes, however often this is asked. No key is ever shown.
 */
type ServiceStatus = { at: number; body: Record<string, unknown> };
const STATUS_TTL_MS = 10 * 60_000;
let lastStatus: ServiceStatus | null = null;
let statusJob: Promise<ServiceStatus> | null = null;

router.get("/personalise/status", async (_req: Request, res: Response): Promise<void> => {
  if (!lastStatus || Date.now() - lastStatus.at > STATUS_TTL_MS) {
    statusJob ??= Promise.all([claudeStatus(), tavilyStatus()])
      .then(([claude, tavily]) => {
        const research = tavily.ok ? "trade research on Claude + Tavily" : openAiConfigured() ? "trade research on OpenAI" : "no trade research";
        const lookup = claude.ok ? `Claude; ${research}` : openAiConfigured() ? "OpenAI only" : "unavailable";
        return { at: Date.now(), body: { lookup, claude, tavily, openai: { configured: openAiConfigured() } } };
      })
      .finally(() => {
        statusJob = null;
      });
    lastStatus = await statusJob;
  }
  res.setHeader("cache-control", "no-store");
  res.json({ ...lastStatus.body, checkedAt: new Date(lastStatus.at).toISOString() });
});

/**
 * POST /api/personalise/icon  { domain }
 *
 * The icon of a company already looked up, for a page this browser restored
 * from its own storage without one: what the server has found since, or a new
 * look (at most every six hours per company). Unknown companies get nothing.
 */
router.post("/personalise/icon", async (req: Request, res: Response): Promise<void> => {
  res.setHeader("Cache-Control", "no-store");
  const input = typeof req.body?.domain === "string" ? req.body.domain.slice(0, 253) : "";
  let domain: string;
  try {
    domain = normaliseCompanyUrl(input).hostname.replace(/^www\./, "");
  } catch {
    res.status(400).json({ favicon: null });
    return;
  }
  const profile = await findProfile(domain).catch(() => null);
  if (!profile) {
    res.json({ favicon: null });
    return;
  }
  const next = profile.favicon ? profile : await iconWithin(refreshIcon(domain, profile));
  res.json({ favicon: next?.favicon ?? null });
});

/**
 * POST /api/personalise/remember  { domain?, overrides?, visit? }
 *
 * Keeps the visitor's company (and the choices they made on the page) in a
 * first-party cookie for 400 days, so the site is tailored to it whenever
 * they return. Set by the server because Safari limits storage written by
 * scripts to seven days. An empty body clears it (the visitor chose Reset).
 * `visit: true` marks the first page of a new visit: Barry is told they came back.
 * `via` says how they arrived: a shared link, the brief email, a link the
 * team sent from the outbound page ("out"), or a link a partner made in the
 * partner portal ("partner", with the partner's reference `p`). Those last two
 * count as opens.
 */
const COOKIE = "suply_company";
const COOKIE_MAX_AGE_S = 400 * 24 * 60 * 60;
const MODES = new Set(["ocean", "air", "road"]);

function cleanOverrides(raw: unknown): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {};
  if (!raw || typeof raw !== "object") return out;
  const o = raw as Record<string, unknown>;
  const str = (v: unknown, max: number) => (typeof v === "string" && v.length > 0 && v.length <= max && /^[\p{L}\p{N}_ .,'()&>:\/-]+$/u.test(v) ? v : null);
  const commodity = str(o.commodity, 40);
  const mode = typeof o.mode === "string" && MODES.has(o.mode) ? o.mode : null;
  const laneKey = str(o.laneKey, 120);
  const originCountry = str(o.originCountry, 60);
  if (commodity) out.commodity = commodity;
  if (mode) out.mode = mode;
  if (laneKey) out.laneKey = laneKey;
  if (originCountry) out.originCountry = originCountry;
  // Both ends of a lane for a visitor without a website: place keys, e.g. "puerto-bolivar".
  for (const k of ["fromPort", "fromAirport", "toPort", "toAirport"] as const) {
    const v = o[k];
    if (typeof v === "string" && /^[a-z0-9-]{2,30}$/.test(v)) out[k] = v;
  }
  if (o.endsPicked === true) out.endsPicked = true;
  if (typeof o.shipments === "number" && Number.isInteger(o.shipments) && o.shipments >= 1 && o.shipments <= 1_000_000) out.shipments = o.shipments;
  return out;
}

// A shared link or the brief email opened from the same office (same address)
// as the lookup is still news: those have their own, shorter quiet window.
const VIA_QUIET_MS = 60 * 60 * 1000;
const viaSeen = new Map<string, number>();
function quietVia(visitor: string, domain: string, via: string): boolean {
  const now = Date.now();
  if (viaSeen.size > 5000) for (const [k, t] of viaSeen) if (t <= now) viaSeen.delete(k);
  const key = `${via}|${visitor}|${domain}`;
  const until = viaSeen.get(key) ?? 0;
  viaSeen.set(key, Math.max(until, now + VIA_QUIET_MS));
  return until > now;
}

function teamSignedIn(req: Request): boolean {
  try {
    return Boolean(getAuth(req).userId);
  } catch {
    return false;
  }
}

router.post("/personalise/remember", (req: Request, res: Response): void => {
  const body = (req.body ?? {}) as { domain?: unknown; overrides?: unknown; visit?: unknown; via?: unknown; p?: unknown };
  const via = body.via === "share" || body.via === "email" || body.via === "out" || body.via === "partner" ? body.via : undefined;
  const ref = via === "partner" && isPartnerRef(body.p) ? body.p : null;
  let domain: string | null = null;
  if (typeof body.domain === "string" && body.domain) {
    try {
      domain = normaliseCompanyUrl(body.domain.slice(0, 255)).hostname.replace(/^www\./, "");
    } catch {
      res.status(400).json({ error: "invalid_domain" });
      return;
    }
  }
  const overrides = cleanOverrides(body.overrides);
  const secure = req.secure || String(req.headers["x-forwarded-proto"] ?? "").split(",")[0].trim() === "https";
  const attrs = `Path=/; SameSite=Lax${secure ? "; Secure" : ""}`;

  if (!domain && !overrides.commodity) {
    res.setHeader("Set-Cookie", `${COOKIE}=; Max-Age=0; ${attrs}`);
    res.status(204).end();
    return;
  }
  const value = Buffer.from(JSON.stringify({ d: domain, o: overrides })).toString("base64url");
  res.setHeader("Set-Cookie", `${COOKIE}=${value}; Max-Age=${COOKIE_MAX_AGE_S}; ${attrs}`);
  res.status(204).end();

  // A visitor who changes the goods or the mode the lookup chose: perhaps the lookup got it wrong.
  if (domain && (overrides.commodity || overrides.mode) && !teamSignedIn(req)) {
    const who = clientKey(req);
    const company = domain;
    void findProfile(company)
      .then((profile) => keepCorrections(who, company, correctionsFrom(profile, overrides)))
      .catch(() => undefined);
  }

  if (body.visit === true && domain) {
    // A team member checking a link: not the prospect.
    if ((via === "out" || via === "partner") && teamSignedIn(req)) return;
    const visitor = clientKey(req);
    // Every open of an outbound or partner link counts; the email is still once an hour.
    const opened = via === "out" ? recordOpen(domain).catch(() => null) : Promise.resolve(null);
    const partnerOpened = ref ? recordPartnerOpen(domain, ref).catch(() => null) : Promise.resolve(null);
    if (via ? quietVia(visitor, domain, via) : quietFor(visitor, domain)) return;
    const at = new Date();
    void (async () => {
      const [stats, outbound, partner] = await Promise.all([recordReturn(domain), opened, partnerOpened]);
      if (!mayNotify(visitor)) return;
      const choices = [overrides.commodity, overrides.mode, overrides.shipments ? `${overrides.shipments.toLocaleString("en-GB")} a year` : null]
        .filter((v): v is string | number => Boolean(v))
        .map((v) => String(v).replace(/_/g, " "));
      const known = stats?.profile ?? cacheGet(domain);
      await notifyReturn(
        {
          domain,
          at,
          profile: known,
          corrections: correctionsHtml(domain, correctionsFrom(known, overrides)),
          firstSeenAt: stats?.firstSeenAt ?? null,
          lookups: stats?.lookups ?? null,
          returnVisits: stats?.returnVisits ?? null,
          choices,
          // An outbound or partner link nobody made reads as a shared link.
          via: (via === "out" && !outbound) || (via === "partner" && !partner) ? "share" : via,
          outbound: outbound ?? undefined,
          partner: partner ?? undefined,
        },
        req.log,
      );
    })();
  }
});

/**
 * POST /api/personalise/lead
 *   { kind: "brief" | "pilot", email, name?, role?, domain, lang, commodity,
 *     commodityLabel, mode, shipments, inputs, lane, laneIllustrative, laneChosen?, timing, activity? }
 *
 * The visitor asked for their brief by email, or requested the pilot drafted
 * on their page. They get the brief (with the pilot plan) in their language;
 * Barry gets their details with the fit score, a suggested opener and what
 * they did on the page. Only companies already researched are accepted.
 */
const LEAD_WINDOW_MS = 60 * 60 * 1000;
const LEADS_PER_CLIENT = 5;
const LEADS_PER_EMAIL_DAY = 3;
const LEADS_PER_DAY = 200;
const leadClients = new Map<string, { count: number; expiresAt: number }>();
const leadEmails = new Map<string, { count: number; expiresAt: number }>();
let leadDay = { count: 0, expiresAt: 0 };

function leadAllowed(client: string, email: string): boolean {
  const now = Date.now();
  if (leadDay.expiresAt <= now) leadDay = { count: 0, expiresAt: now + 24 * LEAD_WINDOW_MS };
  if (leadDay.count >= LEADS_PER_DAY) return false;
  const bump = (m: Map<string, { count: number; expiresAt: number }>, key: string, limit: number, window: number) => {
    if (m.size > 5000) for (const [k, v] of m) if (v.expiresAt <= now) m.delete(k);
    const prev = m.get(key);
    const cur = prev && prev.expiresAt > now ? prev : { count: 0, expiresAt: now + window };
    if (cur.count >= limit) return false;
    cur.count += 1;
    m.set(key, cur);
    return true;
  };
  if (!bump(leadClients, client, LEADS_PER_CLIENT, LEAD_WINDOW_MS)) return false;
  if (!bump(leadEmails, email.toLowerCase(), LEADS_PER_EMAIL_DAY, 24 * LEAD_WINDOW_MS)) return false;
  leadDay.count += 1;
  return true;
}

/** Plain words the page wrote (product, lane, timing): no links, no markup. */
function plain(v: unknown, max: number): string | null {
  if (typeof v !== "string") return null;
  const t = v.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
  if (!t || t.length > max || /https?:|www\.|@|<|>(?!\s)/i.test(t)) return null;
  return /^[\p{L}\p{N} .,'’()&→:;\/+%–—-]+$/u.test(t) ? t : null;
}

const EMAIL_RE = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[^\s@<>()",;:]{2,}$/;

function parseLead(raw: unknown): Lead | null {
  if (!raw || typeof raw !== "object") return null;
  const b = raw as Record<string, unknown>;
  const kind = b.kind === "brief" || b.kind === "pilot" ? b.kind : null;
  const email = typeof b.email === "string" ? b.email.trim().slice(0, 254) : "";
  const firstName = plain(b.firstName, 40);
  const lastName = plain(b.lastName, 40);
  const name = plain(b.name, 80) ?? ([firstName, lastName].filter(Boolean).join(" ") || null);
  const role = plain(b.role, 40);
  const company = plain(b.company, 80);
  const mode = b.mode === "ocean" || b.mode === "air" || b.mode === "road" ? b.mode : null;
  const commodity = typeof b.commodity === "string" && /^[a-z_]{2,20}$/.test(b.commodity) ? b.commodity : null;
  const commodityLabel = plain(b.commodityLabel, 60);
  const shipments = typeof b.shipments === "number" && Number.isFinite(b.shipments) && b.shipments >= 1 && b.shipments <= 1_000_000 ? Math.round(b.shipments) : null;
  const inputs = parseInputs(b.inputs);
  let domain: string | null = null;
  try {
    domain = typeof b.domain === "string" ? normaliseCompanyUrl(b.domain.slice(0, 255)).hostname.replace(/^www\./, "") : null;
  } catch {
    domain = null;
  }
  if (!kind || !EMAIL_RE.test(email) || !mode || !commodity || !commodityLabel || !shipments || !inputs || !domain) return null;
  if (kind === "pilot" && !name) return null;
  // The emailed figures always use the volume the visitor saw.
  inputs.shipments = shipments;
  const activity = parseActivity(b.activity);
  return {
    kind,
    domain,
    lang: b.lang === "es" ? "es" : "en",
    email,
    name,
    firstName,
    lastName,
    role,
    company,
    commodity,
    commodityLabel,
    mode,
    shipments,
    inputs,
    lane: plain(b.lane, 120),
    laneIllustrative: b.laneIllustrative === true,
    laneChosen: b.laneChosen === true,
    timing: plain(b.timing, 220),
    activity,
  };
}


// Sessions that already sent a request: their visit summary would only repeat it.
const leadSessions = new Map<string, number>();

/**
 * A pilot request's email waits for the booking: the calendar opens on the page
 * straight after the request, and an email that says "pick a time" to someone
 * who just did reads as if the booking was lost. It goes as soon as the page
 * reports the booking (saying when), or after PILOT_HOLD_MS with the button.
 */
const PILOT_HOLD_MS = 10 * 60 * 1000;
type Pending = { lead: Lead; profile: CompanyProfile; site: string; timer: NodeJS.Timeout; log: Request["log"] };
const pendingPilots = new Map<string, Pending>();

async function sendPilotEmail(token: string, booked: { when: string | null } | null): Promise<boolean> {
  const p = pendingPilots.get(token);
  if (!p) return false;
  pendingPilots.delete(token);
  clearTimeout(p.timer);
  const email = buildVisitorEmail(p.lead, p.profile, p.site, booked);
  try {
    await sendToVisitor({ email: p.lead.email, ...(p.lead.name ? { name: p.lead.name } : {}) }, email.subject, email.html);
    p.log.info({ domain: p.lead.domain, booked: Boolean(booked) }, "Pilot email sent");
  } catch (err) {
    p.log.error({ err, domain: p.lead.domain }, "Pilot email to visitor failed");
    await notifyBarry(
      `Pilot email to ${p.lead.email} didn't send`,
      `<p>The pilot plan email for ${escapeAttr(p.lead.domain)} to ${escapeAttr(p.lead.email)} failed to send. Please send it on by hand.</p>`,
      p.lead.domain,
      p.log,
    ).catch(() => undefined);
  }
  return true;
}

const escapeAttr = (s: string) => s.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);

// A restart mid-hold sends what's waiting rather than dropping it.
let flushHooked = false;
function hookFlush(): void {
  if (flushHooked) return;
  flushHooked = true;
  for (const sig of ["SIGTERM", "SIGINT"] as const) {
    process.once(sig, () => {
      setTimeout(() => process.exit(0), 8000).unref();
      void Promise.all([...pendingPilots.keys()].map((t) => sendPilotEmail(t, null))).finally(() => process.exit(0));
    });
  }
}

router.post("/personalise/lead", async (req: Request, res: Response): Promise<void> => {
  const lead = parseLead(req.body);
  if (!lead) {
    res.status(400).json({ error: "invalid_request" });
    return;
  }
  const profile = await findProfile(lead.domain);
  if (!profile) {
    res.status(404).json({ error: "unknown_company" });
    return;
  }
  if (!leadAllowed(clientKey(req), lead.email)) {
    res.status(429).json({ error: "too_many_requests" });
    return;
  }

  if (lead.kind === "pilot") {
    const token = randomUUID();
    const timer = setTimeout(() => void sendPilotEmail(token, null), PILOT_HOLD_MS);
    pendingPilots.set(token, { lead, profile, site: siteFor(req), timer, log: req.log });
    hookFlush();
    res.json({ ok: true, token });
  } else {
    const visitorEmail = buildVisitorEmail(lead, profile, siteFor(req));
    try {
      await sendToVisitor({ email: lead.email, ...(lead.name ? { name: lead.name } : {}) }, visitorEmail.subject, visitorEmail.html);
    } catch (err) {
      req.log.error({ err, domain: lead.domain, kind: lead.kind }, "Brief email to visitor failed");
      res.status(502).json({ error: "send_failed" });
      return;
    }
    res.json({ ok: true });
  }

  if (lead.activity) {
    const now = Date.now();
    if (leadSessions.size > 5000) for (const [k, t] of leadSessions) if (t <= now) leadSessions.delete(k);
    leadSessions.set(`${lead.domain}|${lead.activity.session}`, now + 24 * 60 * 60 * 1000);
  }

  void (async () => {
    const location = await requestLocation(req).catch(() => null);
    const country = location?.country ?? null;
    const emailDomain = lead.email.split("@")[1]?.toLowerCase() ?? "";
    const fit = fitScore(profile, { emailMatches: emailDomain === lead.domain || emailDomain.endsWith(`.${lead.domain}`) || lead.domain.endsWith(`.${emailDomain}`) });
    const history = await companyHistory(lead.domain);
    await saveLead({
      kind: lead.kind,
      domain: lead.domain,
      companyName: profile.name.value,
      name: lead.name,
      email: lead.email,
      role: lead.role,
      language: lead.lang,
      details: {
        ...(lead.firstName ? { firstName: lead.firstName } : {}),
        ...(lead.lastName ? { lastName: lead.lastName } : {}),
        ...(lead.company ? { companyGiven: lead.company } : {}),
        commodity: lead.commodity,
        commodityLabel: lead.commodityLabel,
        mode: lead.mode,
        shipments: lead.shipments,
        lane: lead.lane,
        laneIllustrative: lead.laneIllustrative,
        laneChosen: lead.laneChosen,
        timing: lead.timing,
        inputs: lead.inputs,
        fit,
        activity: lead.activity,
        country,
      },
    });
    if (lead.activity) await saveActivity(lead.domain, lead.activity.session, lead.activity, lead.activity.seconds);
    const partners = await partnersFor(lead.domain).catch(() => []);
    // The goods they ended on, and a mode only if they chose one themselves (a new product brings its own usual mode).
    const explicit = lead.activity ? lastChoices(lead.activity.events) : {};
    const changed = correctionsFrom(profile, {
      commodity: lead.commodity,
      mode: explicit.mode ?? (lead.commodity === mainCommodity(profile) ? lead.mode : undefined),
    });
    if (!teamSignedIn(req)) keepCorrections(clientKey(req), lead.domain, changed);
    const ownLane = lead.activity?.events.some((e) => e.e === "lane" && e.v === "own") ? "own" : null;
    const notice = buildLeadNotice(lead, profile, fit, history, profileRows(profile), location, partners, correctionsHtml(lead.domain, changed, ownLane));
    await notifyBarry(notice.subject, notice.html, lead.domain, req.log);
    req.log.info({ domain: lead.domain, kind: lead.kind, fit: fit.score }, "Website lead received");
  })().catch((err) => req.log.error({ err }, "Lead follow-up failed"));
});

/**
 * POST /api/personalise/lead/booked  { token, start, timeZone }
 *
 * Sent by the page when the calendar reports the booking for a pilot request:
 * the held email goes now, with the time they picked.
 */
router.post("/personalise/lead/booked", async (req: Request, res: Response): Promise<void> => {
  const b = (req.body ?? {}) as Record<string, unknown>;
  const token = typeof b.token === "string" ? b.token : "";
  const p = pendingPilots.get(token);
  if (!p) {
    // Already sent (the hold ran out) or unknown: nothing more to do.
    res.json({ ok: true, sent: false });
    return;
  }
  const start = typeof b.start === "string" ? b.start.slice(0, 40) : "";
  const zone = typeof b.timeZone === "string" && /^[A-Za-z_+\-\/0-9]{1,64}$/.test(b.timeZone) ? b.timeZone : "UTC";
  const when = start ? callTime(start, zone, p.lead.lang) : null;
  await sendPilotEmail(token, { when });
  res.json({ ok: true, sent: true });
});

/**
 * POST /api/personalise/activity  { domain, session, lang, seconds, scroll, sections, events }
 *
 * Sent by the browser (sendBeacon) when the visitor leaves a tailored page.
 * Stored per company and browser session; Barry gets one summary per visit
 * once it means something, and a short update if they then share the page,
 * open the calendar or go to the assessment.
 */
const visitNotes = new Map<string, { sent: number; keys: Set<string>; expiresAt: number }>();

function meaningful(a: Activity): boolean {
  return a.seconds >= 30 || a.events.length > 0;
}

router.post("/personalise/activity", async (req: Request, res: Response): Promise<void> => {
  const b = (req.body ?? {}) as Record<string, unknown>;
  const activity = parseActivity(b);
  let domain: string | null = null;
  try {
    domain = typeof b.domain === "string" ? normaliseCompanyUrl(b.domain.slice(0, 255)).hostname.replace(/^www\./, "") : null;
  } catch {
    domain = null;
  }
  res.status(204).end();
  if (!activity || !domain) return;
  const profile = await findProfile(domain);
  if (!profile) return;
  await saveActivity(domain, activity.session, activity, activity.seconds);
  const changed = correctionsFrom(profile, lastChoices(activity.events));
  if (!teamSignedIn(req)) keepCorrections(clientKey(req), domain, changed);

  const key = `${domain}|${activity.session}`;
  if ((leadSessions.get(key) ?? 0) > Date.now()) return;
  if (!meaningful(activity)) return;
  const now = Date.now();
  if (visitNotes.size > 5000) for (const [k, v] of visitNotes) if (v.expiresAt <= now) visitNotes.delete(k);
  const prev = visitNotes.get(key);
  const keys = new Set(activity.events.filter((e) => KEY_EVENTS.has(e.e)).map((e) => e.e));
  const fresh = prev ? [...keys].filter((k) => !prev.keys.has(k)) : [];
  if (prev && (fresh.length === 0 || prev.sent >= 3)) return;
  if (!mayNotify(clientKey(req))) return;
  visitNotes.set(key, { sent: (prev?.sent ?? 0) + 1, keys, expiresAt: now + 24 * 60 * 60 * 1000 });

  const fit = fitScore(profile);
  const history = await companyHistory(domain);
  const location = await requestLocation(req).catch(() => null);
  const ownLane = activity.events.some((e) => e.e === "lane" && e.v === "own") ? "own" : null;
  const notice = buildVisitNotice(
    domain,
    profile,
    fit,
    activity,
    activityHeadline(activity),
    history,
    Boolean(prev),
    location,
    correctionsHtml(domain, changed, ownLane),
  );
  await notifyBarry(notice.subject, notice.html, domain, req.log);
});

/**
 * GET /api/personalise/country  →  { country: "EC" | null, near: { lat, lng } | null }
 *
 * The visitor's country and roughly where in it, looked up from their IP
 * address on this server (the address is not stored or passed on). The
 * coordinates are rounded to about 10 km and go only back to the visitor's own
 * browser, which uses them to suggest the nearest seaport and airport when
 * they choose what they ship without entering a website. The page never says
 * where it thinks they are.
 */
router.get("/personalise/country", async (req: Request, res: Response): Promise<void> => {
  const loc = await requestLocation(req).catch(() => null);
  const round = (v: number) => Math.round(v * 10) / 10;
  res.setHeader("Cache-Control", "private, no-store");
  res.json({
    country: loc?.country ?? null,
    near: loc && loc.lat !== null && loc.lng !== null ? { lat: round(loc.lat), lng: round(loc.lng) } : null,
  });
});

/**
 * GET /api/personalise/backdrop/:commodity
 * A muted picture of the product for the tailored page's background. The first
 * request for a product can take about half a minute while it is made; after
 * that it comes from the database. 404 when there is no picture (the page then
 * keeps its standard background).
 */
router.get("/personalise/backdrop/:commodity", async (req: Request, res: Response): Promise<void> => {
  const id = String(req.params.commodity ?? "");
  if (!isBackdropSubject(id)) {
    res.status(404).end();
    return;
  }
  const picture = await getBackdrop(id, req.log);
  if (!picture) {
    res.setHeader("Cache-Control", "no-store");
    res.status(404).end();
    return;
  }
  res.setHeader("Content-Type", picture.mime);
  res.setHeader("Content-Length", picture.bytes.length);
  // The URL carries the version, so a new version is a new URL.
  res.setHeader("Cache-Control", "public, max-age=2592000, immutable");
  res.end(picture.bytes);
});

export default router;
