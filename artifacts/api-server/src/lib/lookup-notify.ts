/**
 * Emails Barry each time a visitor enters a website in the personalisation
 * form: when, what they entered, and what the research found. It is sent
 * whether or not the visitor goes on to leave any contact details. A second
 * email says when a visitor comes back with their company remembered.
 */
import type { CompanyProfile, Fact } from "./company-research/schema";
import { mainMode } from "./company-research/mode";
import { LOOKUPS_PAGE } from "./lookup-corrections";
import { escapeHtml } from "./email-html";
import { fitScore, salesBlock } from "./fit";
import { TEAM_INBOX } from "./team-inbox";
import { locationLabel, type VisitorLocation } from "./visitor-country";

const BREVO_URL = "https://api.brevo.com/v3/smtp/email";
const NOTIFY_TO = { email: "barry@suply.ai", name: "Barry" };
const FROM = { name: "Suply website", email: "barry@suply.ai" };

export type LookupOutcome = "researched" | "cached" | "no_result" | "failed" | "rate_limited" | "busy";

export interface LookupNotice {
  input: string;
  domain: string;
  at: Date;
  outcome: LookupOutcome;
  ms?: number;
  profile: CompanyProfile | null;
  error?: string;
  /** Where the visitor was browsing from, from their IP address. */
  location?: VisitorLocation | null;
}

// A visitor replaying cached lookups must not flood the inbox.
const WINDOW_MS = 60 * 60 * 1000;
const PER_CLIENT = 15;
const PER_DAY = 300;
const perClient = new Map<string, { count: number; expiresAt: number }>();
let day = { count: 0, expiresAt: 0 };

export function mayNotify(clientKey: string): boolean {
  const now = Date.now();
  if (day.expiresAt <= now) day = { count: 0, expiresAt: now + 24 * WINDOW_MS };
  if (day.count >= PER_DAY) return false;
  if (perClient.size > 5000) for (const [k, v] of perClient) if (v.expiresAt <= now) perClient.delete(k);
  const prev = perClient.get(clientKey);
  const cur = prev && prev.expiresAt > now ? prev : { count: 0, expiresAt: now + WINDOW_MS };
  if (cur.count >= PER_CLIENT) return false;
  cur.count += 1;
  perClient.set(clientKey, cur);
  day.count += 1;
  return true;
}

const OUTCOME: Record<LookupOutcome, string> = {
  researched: "Researched",
  cached: "Served from the 24-hour cache (looked up before)",
  no_result: "Lookup finished without a usable result",
  failed: "Lookup failed",
  rate_limited: "Not researched: too many lookups from this visitor",
  busy: "Not researched: server busy",
};

const BASIS: Record<string, string> = { confirmed: "confirmed", inferred: "from website", default: "default" };

function londonTime(d: Date): string {
  try {
    return d.toLocaleString("en-GB", { timeZone: "Europe/London", dateStyle: "full", timeStyle: "long" });
  } catch {
    return d.toUTCString();
  }
}

const words = (s: string) => s.replace(/_/g, " ");

const tag = (f: Fact<unknown>) => (f.basis && BASIS[f.basis] ? ` <span style="color:#888">(${BASIS[f.basis]})</span>` : "");

function list<T>(facts: Fact<T>[], show: (v: T) => string): string {
  return facts.map((f) => `${escapeHtml(show(f.value))}${tag(f)}`).join("<br>");
}

function row(label: string, html: string): string {
  if (!html) return "";
  return `<tr><td style="padding:6px 12px 6px 0;color:#666;width:170px;vertical-align:top">${escapeHtml(label)}</td><td style="padding:6px 0;vertical-align:top">${html}</td></tr>`;
}

export function profileRows(p: CompanyProfile): string {
  const lane = (l: CompanyProfile["lanes"][number]["value"]) =>
    `${[l.originPort, l.originCountry].filter(Boolean).join(", ") || "?"} → ${[l.destinationPort, l.destinationCountry].filter(Boolean).join(", ") || "?"}${l.mode ? ` (${l.mode})` : ""}${l.commodity ? ` · ${words(l.commodity)}` : ""}`;
  return [
    row("Company", `<strong>${escapeHtml(p.name.value)}</strong>`),
    row("Legal name", p.legalName ? escapeHtml(p.legalName.value) : ""),
    row("Role", p.role ? `${escapeHtml(p.role.value.replace(/_/g, " "))}${tag(p.role)}` : ""),
    row("Ships", list(p.commodities, (v) => words(String(v)))),
    row(
      "Commodity detail",
      p.commodities
        .filter((c) => c.detail)
        .map((c) => escapeHtml(`${words(c.value)}: ${c.detail}`))
        .join("<br>"),
    ),
    row("Ships from", list(p.originCountries, (v) => v)),
    row("Origin ports", list(p.originPorts, (v) => [v.name, v.country].filter(Boolean).join(", "))),
    row("Modes", list(p.modes, (v) => v)),
    row("Likely main mode", escapeHtml(words(mainMode(p)))),
    row("Destinations", list(p.destinations, (v) => `${[v.port, v.country].filter(Boolean).join(", ")} (${v.strength})`)),
    row("Documented lanes", list(p.lanes, lane)),
    row("Temperature loggers", p.usesTemperatureLoggers ? `${p.usesTemperatureLoggers.value ? "Yes" : "No"}${tag(p.usesTemperatureLoggers)}` : ""),
    row("Certifications", list(p.certifications, (v) => v)),
    row("Shipping lines", list(p.shippingLines, (v) => v)),
    row("Airlines", list(p.airlines ?? [], (v) => v)),
    row("Customers", list(p.customers ?? [], (v) => [v.name, v.country, v.kind !== "other" ? v.kind : null].filter(Boolean).join(" · "))),
    row("Confidence", escapeHtml(p.confidence)),
    row("Note", p.researchNote === "no_trade_records" ? "No public trade records found" : p.researchNote === "trade_research_unavailable" ? "Trade research unavailable" : ""),
    row(
      "Website read",
      p.siteRead === "extracted"
        ? "Through Tavily: the site turned our server away or builds its text in the browser"
        : p.siteRead === "unreachable"
          ? "Couldn't be read: facts come from public trade sources only"
          : "",
    ),
  ].join("");
}

function sources(p: CompanyProfile): string {
  const seen = new Set<string>();
  const all: Array<{ url: string; kind: string }> = [];
  const add = (f: Fact<unknown> | null | undefined) => {
    for (const s of f?.sources ?? []) if (!seen.has(s.url)) (seen.add(s.url), all.push({ url: s.url, kind: s.kind }));
  };
  [p.name, p.legalName, p.role, p.usesTemperatureLoggers].forEach(add);
  [p.commodities, p.originCountries, p.originPorts, p.modes, p.destinations, p.lanes, p.certifications, p.shippingLines, p.airlines ?? [], p.customers ?? []].forEach((fs) =>
    (fs as Fact<unknown>[]).forEach(add),
  );
  if (!all.length) return "";
  return `<h3 style="font-size:15px;border-top:1px solid #eee;padding-top:16px;margin-top:24px">Sources</h3><ul style="padding-left:18px;font-size:13px;line-height:1.6">${all
    .slice(0, 15)
    .map((s) => `<li>${s.kind === "trade" ? "Trade record" : "Website"}: <a href="${escapeHtml(s.url)}">${escapeHtml(s.url)}</a></li>`)
    .join("")}</ul>`;
}

export function buildLookupEmail(n: LookupNotice): { subject: string; html: string } {
  const p = n.profile;
  const who = p ? p.name.value : null;
  const fit = fitScore(p);
  const subject = `Website entered: ${n.domain}${who && who.toLowerCase() !== n.domain.toLowerCase() ? ` (${who})` : ""}${p ? ` · fit ${fit.grade}` : " – no result"}`;
  const site = p?.website ?? `https://${n.domain}`;
  const html = `<!DOCTYPE html><html><body style="font-family:sans-serif;color:#0a0a0a;max-width:640px;margin:0 auto;padding:24px">
<h2 style="margin-top:0">Someone entered a website on suply.ai</h2>
<table style="width:100%;border-collapse:collapse;margin-bottom:8px">
${row("When", `${escapeHtml(londonTime(n.at))}<br><span style="color:#888">${escapeHtml(n.at.toISOString())}</span>`)}
${row("They entered", escapeHtml(n.input))}
${n.location ? row("Location", `${escapeHtml(locationLabel(n.location) ?? "")}<span style="color:#888"> (approximate, from their IP address)</span>`) : ""}
${row("Website", `<a href="${escapeHtml(site)}">${escapeHtml(n.domain)}</a>`)}
${row("Outcome", `${escapeHtml(OUTCOME[n.outcome])}${n.ms ? ` in ${Math.round(n.ms / 1000)}s` : ""}${n.error ? ` – ${escapeHtml(n.error)}` : ""}`)}
</table>
${salesBlock(p, fit)}
${p ? `<h3 style="font-size:15px;border-top:1px solid #eee;padding-top:16px;margin-top:16px">What we found</h3><table style="width:100%;border-collapse:collapse">${profileRows(p)}</table>${sources(p)}` : ""}
<p style="font-size:13px;margin-top:16px">Something wrong? <a href="${LOOKUPS_PAGE}?domain=${encodeURIComponent(n.domain)}">Research ${escapeHtml(n.domain)} again</a>.</p>
<p style="color:#888;font-size:12px;margin-top:24px">Sent for every website entered, whether or not the visitor leaves contact details.</p>
</body></html>`;
  return { subject, html };
}

export interface ReturnNotice {
  domain: string;
  at: Date;
  profile: CompanyProfile | null;
  firstSeenAt: Date | null;
  lookups: number | null;
  returnVisits: number | null;
  /** What the visitor had chosen on the page (commodity, mode). */
  choices: string[];
  /** Opened from a link a colleague shared, the brief we emailed, a link the team sent from the outbound page, or one a partner made. */
  via?: "share" | "email" | "out" | "partner";
  /** For an outbound link: how often it has been opened, and who made it. */
  outbound?: { opens: number; createdBy: string | null; createdAt: Date; firstOpenedAt: Date | null };
  /** For a link a partner made in the partner portal. */
  partner?: { opens: number; partnerName: string | null; createdAt: Date; firstOpenedAt: Date | null };
  /** From lookup-corrections: what they changed of the lookup's choices. */
  corrections?: string;
}

const ordinal = (n: number) => {
  const s = n % 100 >= 11 && n % 100 <= 13 ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th");
  return `${n}${s}`;
};

export function buildReturnEmail(n: ReturnNotice): { subject: string; html: string } {
  const p = n.profile;
  const who = p ? p.name.value : null;
  const fit = fitScore(p);
  const label = `${n.domain}${who && who.toLowerCase() !== n.domain.toLowerCase() ? ` (${who})` : ""}`;
  const out = n.via === "out" ? n.outbound : n.via === "partner" ? n.partner : undefined;
  const partnerName = n.via === "partner" ? (n.partner?.partnerName ?? "a partner") : null;
  const subject =
    n.via === "partner"
      ? `Partner link opened${out && out.opens > 1 ? ` (${ordinal(out.opens)} time)` : ""}: ${label} · from ${partnerName}${p ? ` · fit ${fit.grade}` : ""}`
      : n.via === "out"
      ? `Outbound link opened${out && out.opens > 1 ? ` (${ordinal(out.opens)} time)` : ""}: ${label}${p ? ` · fit ${fit.grade}` : ""}`
      : n.via === "share"
      ? `Shared link opened: ${label} · a colleague may be looking${p ? ` · fit ${fit.grade}` : ""}`
      : n.via === "email"
        ? `Brief email opened: ${label}${p ? ` · fit ${fit.grade}` : ""}`
        : `Returning visitor: ${label}${p ? ` · fit ${fit.grade}` : ""}`;
  const heading =
    n.via === "partner"
      ? `${escapeHtml(who ?? n.domain)} opened the page ${escapeHtml(partnerName ?? "a partner")} sent`
      : n.via === "out"
      ? `${escapeHtml(who ?? n.domain)} opened the page we sent`
      : n.via === "share"
      ? `Someone opened a link to ${escapeHtml(who ?? n.domain)}'s page`
      : n.via === "email"
        ? `${escapeHtml(who ?? n.domain)}'s brief was opened from the email`
        : `${escapeHtml(who ?? n.domain)} came back to suply.ai`;
  const intro =
    n.via === "partner"
      ? `The link ${escapeHtml(partnerName ?? "a partner")} made for them in the partner portal was opened. Their page loaded already researched. If they stay half a minute or more, a second email says what they looked at once they leave. Email security scanners sometimes open links before the person does, so time on the page is the surer sign.`
      : n.via === "out"
      ? `The link made for them on the outbound page was opened${n.outbound?.createdBy ? ` (made by ${escapeHtml(n.outbound.createdBy)})` : ""}. Their page loaded already researched. If they stay half a minute or more, a second email says what they looked at once they leave. Email security scanners sometimes open links before the person does, so time on the page is the surer sign.`
      : n.via === "share"
      ? "A visitor opened the page from a share link, on a browser that hadn't looked this company up. Most likely the link was passed to a colleague."
      : n.via === "email"
        ? "The link in the brief we emailed was opened on a browser that hadn't seen this company before: another device, or the email was forwarded."
        : "A visitor whose browser remembers this company opened the site again, and saw the page tailored to it.";
  const site = p?.website ?? `https://${n.domain}`;
  const html = `<!DOCTYPE html><html><body style="font-family:sans-serif;color:#0a0a0a;max-width:640px;margin:0 auto;padding:24px">
<h2 style="margin-top:0">${heading}</h2>
<p style="color:#444;margin-top:0">${intro}</p>
<table style="width:100%;border-collapse:collapse;margin-bottom:8px">
${row("When", `${escapeHtml(londonTime(n.at))}<br><span style="color:#888">${escapeHtml(n.at.toISOString())}</span>`)}
${row("Website", `<a href="${escapeHtml(site)}">${escapeHtml(n.domain)}</a>`)}
${row("Link opened", out ? `${out.opens} ${out.opens === 1 ? "time" : "times"}${out.firstOpenedAt && out.opens > 1 ? `, first on ${escapeHtml(londonTime(out.firstOpenedAt))}` : ""}` : "")}
${row("Link made", out ? escapeHtml(londonTime(out.createdAt)) : "")}
${row("First looked up", !out && n.firstSeenAt ? escapeHtml(londonTime(n.firstSeenAt)) : "")}
${row("Times entered", n.lookups ? String(n.lookups) : "")}
${row("Return visits", n.returnVisits ? String(n.returnVisits) : "")}
${row("Page tailored to", n.choices.length ? escapeHtml(n.choices.join(" · ")) : "")}
</table>
${n.corrections ?? ""}
${salesBlock(p, fit)}
${p ? `<h3 style="font-size:15px;border-top:1px solid #eee;padding-top:16px;margin-top:16px">What we know</h3><table style="width:100%;border-collapse:collapse">${profileRows(p)}</table>` : ""}
<p style="color:#888;font-size:12px;margin-top:24px">${n.via ? "Sent at most once an hour per visitor and company." : "Sent at most once every 12 hours per visitor and company."}</p>
</body></html>`;
  return { subject, html };
}

export type Log = { error: (o: object, m: string) => void };

export async function notifyReturn(n: ReturnNotice, log?: Log): Promise<void> {
  const { subject, html } = buildReturnEmail(n);
  await send(subject, html, n.domain, log);
}

/** Fire and forget: a failed notification never affects the visitor. */
export async function notifyLookup(n: LookupNotice, log?: Log): Promise<void> {
  const { subject, html } = buildLookupEmail(n);
  await send(subject, html, n.domain, log);
}

/** Any note to Barry. Fire and forget. */
export async function notifyBarry(subject: string, html: string, domain: string, log?: Log): Promise<void> {
  await send(subject, html, domain, log);
}

/** An email to a visitor; throws if it could not be sent, so the page can say so. */
export async function sendToVisitor(to: { email: string; name?: string }, subject: string, html: string): Promise<void> {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) throw new Error("BREVO_API_KEY not configured");
  const res = await fetch(BREVO_URL, {
    method: "POST",
    headers: { "api-key": apiKey, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ sender: { name: "Suply", email: FROM.email }, to: [to], replyTo: NOTIFY_TO, subject, htmlContent: html }),
  });
  if (!res.ok) throw new Error(`Brevo ${res.status}: ${(await res.text()).slice(0, 200)}`);
}

async function send(subject: string, html: string, domain: string, log?: Log): Promise<void> {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) return;
  try {
    const res = await fetch(BREVO_URL, {
      method: "POST",
      headers: { "api-key": apiKey, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ sender: FROM, to: TEAM_INBOX, subject, htmlContent: html }),
    });
    if (!res.ok) throw new Error(`Brevo ${res.status}: ${(await res.text()).slice(0, 200)}`);
  } catch (err) {
    log?.error({ err, domain }, "Lookup notification email failed");
  }
}
