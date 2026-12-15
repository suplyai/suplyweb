/**
 * Outbound: the team enters prospects' websites, each is researched once and
 * stored, and the link we send (suply.co/?for=domain&via=out) opens a page
 * that is already tailored, with no wait. The admin page drives the research
 * (one request per company), so the work always runs inside a request, which
 * is when an autoscaled server is sure to have CPU. A company left half-done
 * because a tab closed goes back in the queue after a few minutes.
 */
import { desc, eq, inArray, sql } from "drizzle-orm";
import { db, outboundProspectsTable, type OutboundProspect } from "@workspace/db";
import type { CommodityId, CompanyProfile } from "./company-research/schema";
import { researchCompany } from "./company-research/research";
import { normaliseCompanyUrl } from "./safe-fetch";
import { loadProfile, saveProfile } from "./company-store";
import { cacheSet } from "./profile-cache";
import { backdropsEnabled, getBackdrop, isBackdropSubject } from "./backdrop";
import { COMMODITY_WORD, carriersOf, fitScore, type Fit } from "./fit";
import { mainMode } from "./company-research/mode";
import { countryIn } from "./lead-emails";

export type OutboundLang = "en" | "es";
export type OutboundStatus = "queued" | "researching" | "ready" | "failed";

/** Most companies one paste may add. */
export const MAX_PER_ADD = 50;
/** A company still "researching" after this long was abandoned (tab closed, server restarted). */
const STALE_AFTER = "3 minutes";
/** Research stops after this long. */
const RESEARCH_LIMIT_MS = 80_000;
/** Outbound research running at once on one server, beside the public lookups. */
const MAX_RUNNING = 3;
let running = 0;

export function domainOf(input: string): string | null {
  try {
    return normaliseCompanyUrl(input.trim().slice(0, 255)).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return null;
  }
}

/**
 * Websites from a pasted list: one per line, or separated by commas,
 * semicolons or spaces. Email addresses count as their company's website, and
 * words without a dot (names, countries from a spreadsheet row) are skipped.
 */
export function splitInputs(raw: string): string[] {
  return raw
    .split(/[\s,;|]+/)
    .map((s) => s.trim().replace(/^mailto:/i, "").replace(/^[<("'\[]+|[>)"'\].,:]+$/g, ""))
    .map((s) => (/^[^@\s/]+@[^@\s/]+\.[^@\s/]+$/.test(s) ? s.split("@")[1] : s))
    .filter((s) => s.length > 3 && s.includes("."));
}

export interface AddResult {
  added: string[];
  existing: string[];
  invalid: string[];
  tooMany: number;
}

/**
 * Adds websites to the queue. A company already researched in the last six
 * months (by a visitor or an earlier outbound) is ready at once.
 */
export async function addProspects(inputs: string[], language: OutboundLang, createdBy: string | null): Promise<AddResult> {
  const result: AddResult = { added: [], existing: [], invalid: [], tooMany: 0 };
  const seen = new Set<string>();
  const wanted: Array<{ domain: string; input: string }> = [];
  for (const input of inputs) {
    const domain = domainOf(input);
    if (!domain) {
      result.invalid.push(input.slice(0, 80));
      continue;
    }
    if (seen.has(domain)) continue;
    seen.add(domain);
    if (wanted.length >= MAX_PER_ADD) {
      result.tooMany += 1;
      continue;
    }
    wanted.push({ domain, input: input.slice(0, 255) });
  }
  if (!wanted.length) return result;

  const already = await db
    .select({ domain: outboundProspectsTable.domain })
    .from(outboundProspectsTable)
    .where(inArray(outboundProspectsTable.domain, wanted.map((w) => w.domain)));
  const known = new Set(already.map((r) => r.domain));

  for (const w of wanted) {
    if (known.has(w.domain)) {
      result.existing.push(w.domain);
      continue;
    }
    const stored = await loadProfile(w.domain);
    const inserted = await db
      .insert(outboundProspectsTable)
      .values({
        domain: w.domain,
        input: w.input,
        language,
        createdBy,
        status: stored ? "ready" : "queued",
        companyName: stored?.name.value ?? null,
        researchedAt: stored ? new Date() : null,
      })
      .onConflictDoNothing({ target: outboundProspectsTable.domain })
      .returning({ id: outboundProspectsTable.id });
    (inserted.length ? result.added : result.existing).push(w.domain);
  }
  return result;
}

export async function listProspects(limit = 300): Promise<OutboundProspect[]> {
  return db.select().from(outboundProspectsTable).orderBy(desc(outboundProspectsTable.createdAt), desc(outboundProspectsTable.id)).limit(limit);
}

export async function getProspect(id: number): Promise<OutboundProspect | null> {
  const [row] = await db.select().from(outboundProspectsTable).where(eq(outboundProspectsTable.id, id)).limit(1);
  return row ?? null;
}

/** Waiting for research, or abandoned mid-way. */
export async function pendingCount(): Promise<number> {
  const r = await db.execute(
    sql`SELECT count(*)::int AS n FROM outbound_prospects WHERE status IN ('queued', 'researching')`,
  );
  return Number((r.rows[0] as { n?: number } | undefined)?.n ?? 0);
}

/**
 * Takes the oldest company waiting (or abandoned) for research; two tabs never
 * take the same one. `only` limits it to these companies (a partner's own).
 */
async function claimNext(only?: string[]): Promise<OutboundProspect | null> {
  if (only && !only.length) return null;
  const mine = only ? sql`AND domain IN (${sql.join(only.map((d) => sql`${d}`), sql`, `)})` : sql``;
  const r = await db.execute(sql`
    UPDATE outbound_prospects SET status = 'researching', error = NULL, updated_at = now()
    WHERE id = (
      SELECT id FROM outbound_prospects
      WHERE (status = 'queued' OR (status = 'researching' AND updated_at < now() - ${STALE_AFTER}::interval)) ${mine}
      ORDER BY created_at, id
      LIMIT 1
      FOR UPDATE SKIP LOCKED
    )
    RETURNING id`);
  const id = Number((r.rows[0] as { id?: number } | undefined)?.id ?? 0);
  return id ? getProspect(id) : null;
}

async function finish(id: number, patch: Partial<OutboundProspect>): Promise<void> {
  await db
    .update(outboundProspectsTable)
    .set({ ...patch, updatedAt: new Date() })
    .where(eq(outboundProspectsTable.id, id));
}

type Log = { info: (o: object, m: string) => void; warn: (o: object, m: string) => void; error: (o: object, m: string) => void };

/** The page's product for this company, as the website picks it (keep in step with resolve.ts pickCommodity). */
export function leadCommodity(p: CompanyProfile | null): CommodityId | null {
  const list = p?.commodities ?? [];
  const first =
    list.find((c) => c.value !== "other" && c.sources.some((s) => s.kind === "website")) ?? list.find((c) => c.value !== "other");
  return first?.value ?? null;
}

export type WorkResult =
  | { kind: "idle" }
  | { kind: "busy" }
  | { kind: "done"; prospect: OutboundProspect };

/**
 * Researches the next company in the queue, start to finish, and stores it.
 * Also makes the product picture for the page if it isn't made yet, so the
 * prospect's page opens complete.
 */
export async function researchNext(log: Log, only?: string[]): Promise<WorkResult> {
  if (running >= MAX_RUNNING) return { kind: "busy" };
  running++;
  try {
    const row = await claimNext(only);
    if (!row) return { kind: "idle" };
    const started = Date.now();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), RESEARCH_LIMIT_MS);
    let lastError: string | undefined;
    let cause: string | undefined;
    let profile: CompanyProfile | null = null;
    try {
      profile = await researchCompany(
        row.input,
        (e) => {
          if (e.type === "error") lastError = e.message;
          if (e.type === "note") {
            cause ??= e.message.slice(0, 300);
            log.warn({ domain: row.domain, cause: e.message }, "Outbound research: a step failed");
          }
        },
        controller.signal,
      );
    } catch (err) {
      log.error({ err, domain: row.domain }, "Outbound research failed");
    } finally {
      clearTimeout(timer);
    }

    if (!profile) {
      await finish(row.id, {
        status: "failed",
        error: controller.signal.aborted
          ? "Research took too long. Try again."
          : `${lastError ?? "We couldn't find enough about this company."}${cause ? ` (${cause})` : ""}`,
      });
    } else {
      const saved = await saveProfile(row.domain, profile, { fresh: true });
      if (!saved) {
        await finish(row.id, { status: "failed", error: "The research couldn't be stored. Try again." });
      } else {
        cacheSet(row.domain, profile);
        await finish(row.id, { status: "ready", error: null, companyName: profile.name.value, researchedAt: new Date() });
        const product = leadCommodity(profile);
        if (product && isBackdropSubject(product) && backdropsEnabled()) {
          await Promise.race([getBackdrop(product, log).catch(() => null), new Promise((r) => setTimeout(r, 45_000))]);
        }
      }
    }
    log.info({ domain: row.domain, ok: Boolean(profile), ms: Date.now() - started }, "Outbound research finished");
    return { kind: "done", prospect: (await getProspect(row.id)) ?? row };
  } finally {
    running--;
  }
}

export async function getProspectByDomain(domain: string): Promise<OutboundProspect | null> {
  const [row] = await db.select().from(outboundProspectsTable).where(eq(outboundProspectsTable.domain, domain)).limit(1);
  return row ?? null;
}

export async function requeue(id: number): Promise<OutboundProspect | null> {
  await db
    .update(outboundProspectsTable)
    .set({ status: "queued", error: null, updatedAt: new Date() })
    .where(eq(outboundProspectsTable.id, id));
  return getProspect(id);
}

export async function setLanguage(id: number, language: OutboundLang): Promise<OutboundProspect | null> {
  await db.update(outboundProspectsTable).set({ language, updatedAt: new Date() }).where(eq(outboundProspectsTable.id, id));
  return getProspect(id);
}

export async function removeProspect(id: number): Promise<boolean> {
  const r = await db.delete(outboundProspectsTable).where(eq(outboundProspectsTable.id, id)).returning({ id: outboundProspectsTable.id });
  return r.length > 0;
}

export interface OutboundOpen {
  opens: number;
  createdBy: string | null;
  createdAt: Date;
  firstOpenedAt: Date | null;
}

/** The prospect opened the link we sent. Null if no outbound link was made for this company. */
export async function recordOpen(domain: string): Promise<OutboundOpen | null> {
  const r = await db.execute(sql`
    UPDATE outbound_prospects
    SET opens = opens + 1, first_opened_at = coalesce(first_opened_at, now()), last_opened_at = now()
    WHERE domain = ${domain}
    RETURNING opens, created_by, created_at, first_opened_at`);
  const row = r.rows[0] as { opens?: number; created_by?: string | null; created_at?: Date | string; first_opened_at?: Date | string | null } | undefined;
  if (!row) return null;
  const date = (v: Date | string | null | undefined) => (v ? (v instanceof Date ? v : new Date(v)) : null);
  return {
    opens: Number(row.opens ?? 1),
    createdBy: row.created_by ?? null,
    createdAt: date(row.created_at) ?? new Date(),
    firstOpenedAt: date(row.first_opened_at),
  };
}

export interface ActivitySummary {
  sessions: number;
  seconds: number;
  lastAt: Date | null;
}

/** Time spent on each company's page, from the page's own activity reports. */
export async function activityFor(domains: string[]): Promise<Map<string, ActivitySummary>> {
  const out = new Map<string, ActivitySummary>();
  if (!domains.length) return out;
  const r = await db.execute(sql`
    SELECT domain, count(*)::int AS sessions, coalesce(sum(seconds), 0)::int AS seconds, max(updated_at) AS last
    FROM website_activity
    WHERE domain IN (${sql.join(domains.map((d) => sql`${d}`), sql`, `)})
    GROUP BY domain`);
  for (const row of r.rows as Array<{ domain: string; sessions: number; seconds: number; last: Date | string | null }>) {
    out.set(row.domain, {
      sessions: Number(row.sessions),
      seconds: Number(row.seconds),
      lastAt: row.last ? (row.last instanceof Date ? row.last : new Date(row.last)) : null,
    });
  }
  return out;
}

/** Stored profiles for the listed companies, in one query. */
export async function profilesFor(domains: string[]): Promise<Map<string, CompanyProfile>> {
  const out = new Map<string, CompanyProfile>();
  if (!domains.length) return out;
  const r = await db.execute(sql`
    SELECT domain, profile FROM company_lookups
    WHERE domain IN (${sql.join(domains.map((d) => sql`${d}`), sql`, `)})`);
  for (const row of r.rows as Array<{ domain: string; profile: unknown }>) {
    const p = row.profile as CompanyProfile | null;
    if (p && typeof p === "object" && p.version === 1) out.set(row.domain, p);
  }
  return out;
}

// ─── What the list shows, and the message to send ──────────────────────────

const COMMODITY_ES: Record<CommodityId, string> = {
  bananas: "banano",
  pineapples: "piña",
  avocados: "palta",
  mangoes: "mango",
  citrus: "cítricos",
  grapes: "uva",
  berries: "berries",
  cherries: "cerezas",
  apples_pears: "manzanas y peras",
  vegetables: "hortalizas",
  flowers: "flores",
  shrimp: "camarón",
  fish: "pescado",
  meat: "carne",
  dairy: "lácteos",
  pharma: "productos farmacéuticos",
  other: "carga",
};

const ROLE_LABEL: Record<string, string> = {
  grower_exporter: "Grower and exporter",
  exporter: "Exporter",
  importer_distributor: "Importer",
  retailer: "Retailer",
  manufacturer: "Manufacturer",
  freight_forwarder: "Freight forwarder",
  logistics_provider: "Logistics provider",
  other: "Role unclear",
};

const uniq = (xs: string[]) => xs.filter((x, i) => xs.findIndex((y) => y.toLowerCase() === x.toLowerCase()) === i);

function joinList(xs: string[], lang: OutboundLang): string {
  if (xs.length <= 1) return xs[0] ?? "";
  return `${xs.slice(0, -1).join(", ")} ${lang === "es" ? "y" : "and"} ${xs[xs.length - 1]}`;
}

const WITH_THE = /^(United States|United Kingdom|Netherlands|United Arab Emirates|Philippines|Dominican Republic|Czech Republic|Bahamas)$/i;

function destinations(p: CompanyProfile): string[] {
  const from = p.originCountries[0]?.value ?? null;
  return uniq(
    [...p.destinations]
      .sort((a, b) => (a.value.strength === b.value.strength ? 0 : a.value.strength === "primary" ? -1 : 1))
      .map((d) => d.value.country)
      .filter((c): c is string => Boolean(c) && c !== from),
  );
}

export interface ProspectFacts {
  products: string[];
  origin: string | null;
  destinations: string[];
  carriers: string[];
  customers: string[];
  role: string | null;
  confidence: CompanyProfile["confidence"];
}

export function factsOf(p: CompanyProfile): ProspectFacts {
  return {
    products: p.commodities.filter((c) => c.value !== "other").map((c) => COMMODITY_WORD[c.value]).slice(0, 3),
    origin: p.originPorts[0]?.value.name ?? p.originCountries[0]?.value ?? null,
    destinations: destinations(p).slice(0, 3),
    carriers: carriersOf(p).slice(0, 3),
    customers: (p.customers ?? []).map((c) => c.value.name).slice(0, 4),
    role: p.role && p.role.value !== "other" ? (ROLE_LABEL[p.role.value] ?? null) : null,
    confidence: p.confidence,
  };
}

/** The link that opens this company's page, already tailored. */
export function prospectLink(site: string, domain: string, lang: OutboundLang): string {
  return `${site}${lang === "es" ? "/es" : "/"}?for=${encodeURIComponent(domain)}&via=out`;
}

/** "barry.smith@suply.ai" → "Barry". */
export function senderName(email: string | null | undefined): string | null {
  const local = (email ?? "").split("@")[0]?.split(/[._-]/)[0] ?? "";
  return /^[a-z]{2,20}$/i.test(local) ? local[0].toUpperCase() + local.slice(1).toLowerCase() : null;
}

/**
 * A short first email to paste into the team's own mail, leading with what the
 * page shows: the money at stake. Facts only from the research; no price.
 */
export function outboundMessage(
  p: CompanyProfile | null,
  o: { domain: string; link: string; lang: OutboundLang; sender: string | null },
): { subject: string; body: string } {
  const es = o.lang === "es";
  const company = p?.name.value ?? o.domain;
  const goods = (p?.commodities ?? [])
    .filter((c) => c.value !== "other")
    .map((c) => (es ? COMMODITY_ES[c.value] : COMMODITY_WORD[c.value]))
    .slice(0, 2);
  const ports = (p?.originPorts ?? []).map((f) => f.value.name).slice(0, 2);
  const fromCountry = p?.originCountries[0]?.value ?? null;
  const place = (c: string) => (es ? countryIn(c, "es") : WITH_THE.test(c) ? `the ${c}` : c);
  const to = p ? destinations(p).slice(0, 2).map(place) : [];
  const mode = mainMode(p);
  const ocean = mode === "ocean";

  const from = ports.length ? joinList(ports, o.lang) : fromCountry ? place(fromCountry) : "";
  const where = [from ? (es ? `desde ${from}` : `from ${from}`) : "", to.length ? (es ? `a ${joinList(to, o.lang)}` : `to ${joinList(to, o.lang)}`) : ""]
    .filter(Boolean)
    .join(" ");
  const what = goods.length ? joinList(goods, o.lang) : es ? "carga refrigerada" : "chilled cargo";
  const loads = ocean ? (es ? "contenedores" : "containers") : mode === "air" ? (es ? "envíos aéreos" : "air shipments") : es ? "envíos" : "shipments";
  const charges = ocean ? (es ? "demoras y detenciones" : "demurrage and detention") : mode === "air" ? (es ? "cargos de almacenaje" : "storage charges") : es ? "cargos por tiempo de espera" : "waiting-time charges";

  const greeting = es ? "Hola [nombre]," : "Hi [first name],";
  const seen = p && goods.length
    ? es
      ? `Vi que ${company} exporta ${what}${where ? ` ${where}` : ""}.`
      : `I saw ${company} ships ${what}${where ? ` ${where}` : ""}.`
    : es
      ? `He estado mirando cómo exporta ${company}.`
      : `I've been looking at how ${company} ships.`;
  const page = es
    ? `Preparamos una página para ${company} con dónde está el ahorro en esos ${loads}: reclamos mejor documentados y pagados, horas de su equipo, ${charges}:`
    : `We put together a page for ${company} showing where the savings are on those ${loads}: claims that are better evidenced and settle better, your team's hours, ${charges}:`;
  const easy = es
    ? "Sin registro. Las cifras parten de un volumen típico: ponga el suyo en la página y todas se actualizan."
    : "No sign-up. The figures start from a typical volume: put in yours on the page and every figure updates.";
  const ask = es ? "¿Lo revisamos juntos en 20 minutos esta semana?" : "Worth 20 minutes this week to go through it together?";
  const sign = o.sender ?? (es ? "[tu nombre]" : "[your name]");

  const subject = es
    ? `${company}: lo que le cuestan cada año los reclamos y los cargos`
    : `${company}: what claims and charges cost you each year`;
  const body = [greeting, "", `${seen} ${page}`, "", o.link, "", easy, "", ask, "", sign].join("\n");
  return { subject, body };
}

export interface ProspectView {
  id: number;
  domain: string;
  input: string;
  language: OutboundLang;
  status: OutboundStatus;
  error: string | null;
  companyName: string | null;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
  researchedAt: string | null;
  opens: number;
  firstOpenedAt: string | null;
  lastOpenedAt: string | null;
  link: string;
  favicon: string | null;
  fit: Fit | null;
  facts: ProspectFacts | null;
  message: { subject: string; body: string } | null;
  activity: { sessions: number; seconds: number; lastAt: string | null } | null;
}

const iso = (d: Date | null | undefined) => (d ? d.toISOString() : null);

export function prospectView(
  row: OutboundProspect,
  ctx: { site: string; sender: string | null; profile: CompanyProfile | null; activity: ActivitySummary | null },
): ProspectView {
  const lang: OutboundLang = row.language === "es" ? "es" : "en";
  const status = (["queued", "researching", "ready", "failed"] as const).includes(row.status as OutboundStatus)
    ? (row.status as OutboundStatus)
    : "queued";
  const link = prospectLink(ctx.site, row.domain, lang);
  const p = status === "ready" ? ctx.profile : null;
  return {
    id: row.id,
    domain: row.domain,
    input: row.input,
    language: lang,
    status,
    error: row.error,
    companyName: p?.name.value ?? row.companyName,
    createdBy: row.createdBy,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    researchedAt: iso(row.researchedAt),
    opens: row.opens,
    firstOpenedAt: iso(row.firstOpenedAt),
    lastOpenedAt: iso(row.lastOpenedAt),
    link,
    favicon: p?.favicon ?? null,
    fit: p ? fitScore(p) : null,
    facts: p ? factsOf(p) : null,
    message: status === "ready" ? outboundMessage(p, { domain: row.domain, link, lang, sender: ctx.sender }) : null,
    activity: ctx.activity && ctx.activity.sessions
      ? { sessions: ctx.activity.sessions, seconds: ctx.activity.seconds, lastAt: iso(ctx.activity.lastAt) }
      : null,
  };
}

