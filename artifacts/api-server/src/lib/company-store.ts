/**
 * Researched company profiles, kept in the database so a visitor who comes
 * back weeks later gets their tailored page at once instead of a new lookup.
 * Every call fails soft: without a database the site works as before.
 */
import type { CompanyProfile } from "./company-research/schema";
import { screenModeEvidence } from "./company-research/mode-evidence";

interface Queryable {
  query: (text: string, values?: unknown[]) => Promise<{ rows: Record<string, unknown>[] }>;
}

/** Stored profiles older than this are researched again. */
const MAX_AGE_DAYS = 180;
const TIMEOUT_MS = 2500;

let poolPromise: Promise<Queryable | null> | null = null;

function getPool(): Promise<Queryable | null> {
  if (!process.env.DATABASE_URL) return Promise.resolve(null);
  poolPromise ??= import("@workspace/db").then((m) => m.pool as unknown as Queryable).catch(() => null);
  return poolPromise;
}

async function run(text: string, values: unknown[]): Promise<Record<string, unknown>[] | null> {
  const pool = await getPool();
  if (!pool) return null;
  let timer: NodeJS.Timeout | undefined;
  try {
    const timeout = new Promise<null>((resolve) => {
      timer = setTimeout(() => resolve(null), TIMEOUT_MS);
    });
    const result = await Promise.race([pool.query(text, values), timeout]);
    return result ? result.rows : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** A stored profile, held to today's rules on evidence for how goods travel. */
const asProfile = (v: unknown): CompanyProfile | null =>
  v && typeof v === "object" && (v as { version?: unknown }).version === 1 ? screenModeEvidence(v as CompanyProfile) : null;

export async function loadProfile(domain: string): Promise<CompanyProfile | null> {
  const rows = await run(
    `SELECT profile FROM company_lookups WHERE domain = $1 AND researched_at > now() - make_interval(days => $2)`,
    [domain, MAX_AGE_DAYS],
  );
  return asProfile(rows?.[0]?.profile);
}

/**
 * A research result: stored, or replacing the older one. False if it couldn't be stored.
 * `fresh`: the company was researched again from scratch, so visitors' corrections of the old result are cleared.
 */
export async function saveProfile(domain: string, profile: CompanyProfile, opts: { fresh?: boolean } = {}): Promise<boolean> {
  const rows = await run(
    `INSERT INTO company_lookups (domain, profile) VALUES ($1, $2::jsonb)
     ON CONFLICT (domain) DO UPDATE SET profile = EXCLUDED.profile, researched_at = now(), last_seen_at = now(),
       lookups = company_lookups.lookups + 1,
       corrections = CASE WHEN $3::boolean THEN NULL ELSE company_lookups.corrections END`,
    [domain, JSON.stringify(profile), Boolean(opts.fresh)],
  );
  return rows !== null;
}

export type CorrectionField = "goods" | "mode";
export interface Correction {
  from: string;
  to: string;
  at: string;
  count: number;
}
export type Corrections = Partial<Record<CorrectionField, Correction>>;

/** A visitor changed what the lookup chose for their page. Kept per field: the latest change, and how many there have been. */
export async function recordCorrection(domain: string, field: CorrectionField, from: string, to: string): Promise<void> {
  await run(
    `UPDATE company_lookups SET corrections = coalesce(corrections, '{}'::jsonb) || jsonb_build_object($2::text,
       jsonb_build_object('from', $3::text, 'to', $4::text, 'at', now(), 'count', coalesce((corrections -> $2::text ->> 'count')::int, 0) + 1))
     WHERE domain = $1`,
    [domain, field, from.slice(0, 40), to.slice(0, 40)],
  );
}

const asCorrections = (v: unknown): Corrections | null => {
  if (!v || typeof v !== "object") return null;
  const out: Corrections = {};
  for (const k of ["goods", "mode"] as const) {
    const c = (v as Record<string, unknown>)[k] as Record<string, unknown> | undefined;
    if (c && typeof c.to === "string") out[k] = { from: String(c.from ?? ""), to: c.to, at: String(c.at ?? ""), count: Number(c.count ?? 1) };
  }
  return Object.keys(out).length ? out : null;
};

export interface StoredLookup {
  domain: string;
  profile: CompanyProfile | null;
  researchedAt: Date | null;
  firstSeenAt: Date | null;
  lastSeenAt: Date | null;
  lookups: number;
  returnVisits: number;
  corrections: Corrections | null;
}

const asLookup = (r: Record<string, unknown>): StoredLookup => ({
  domain: String(r.domain),
  profile: asProfile(r.profile),
  researchedAt: asDate(r.researched_at),
  firstSeenAt: asDate(r.first_seen_at),
  lastSeenAt: asDate(r.last_seen_at),
  lookups: Number(r.lookups ?? 0),
  returnVisits: Number(r.return_visits ?? 0),
  corrections: asCorrections(r.corrections),
});

const LOOKUP_COLUMNS = "domain, profile, researched_at, first_seen_at, last_seen_at, lookups, return_visits, corrections";

/** Companies looked up, latest first; with `corrected`, only those visitors corrected. Null without a database. */
export async function listLookups(opts: { limit?: number; corrected?: boolean; search?: string } = {}): Promise<StoredLookup[] | null> {
  const limit = Math.max(1, Math.min(200, opts.limit ?? 100));
  const search = opts.search?.trim().toLowerCase().slice(0, 100) ?? "";
  const rows = await run(
    `SELECT ${LOOKUP_COLUMNS} FROM company_lookups
     WHERE ($1::boolean IS NOT TRUE OR corrections IS NOT NULL)
       AND ($2::text = '' OR domain ILIKE '%' || $2 || '%' OR profile -> 'name' ->> 'value' ILIKE '%' || $2 || '%')
     ORDER BY last_seen_at DESC LIMIT $3`,
    [Boolean(opts.corrected), search.replace(/[%_\\]/g, ""), limit],
  );
  return rows ? rows.map(asLookup) : null;
}

/** One company's stored lookup, whatever its age. */
export async function getLookup(domain: string): Promise<StoredLookup | null> {
  const rows = await run(`SELECT ${LOOKUP_COLUMNS} FROM company_lookups WHERE domain = $1`, [domain]);
  return rows?.[0] ? asLookup(rows[0]) : null;
}

/** The website was entered again and served from memory or storage. */
export async function noteLookup(domain: string): Promise<void> {
  await run(`UPDATE company_lookups SET lookups = lookups + 1, last_seen_at = now() WHERE domain = $1`, [domain]);
}

export interface ReturnStats {
  firstSeenAt: Date | null;
  lookups: number;
  returnVisits: number;
  profile: CompanyProfile | null;
}

/** A visitor came back with this company remembered. */
export async function recordReturn(domain: string): Promise<ReturnStats | null> {
  const rows = await run(
    `UPDATE company_lookups SET return_visits = return_visits + 1, last_seen_at = now() WHERE domain = $1
     RETURNING first_seen_at, lookups, return_visits, profile`,
    [domain],
  );
  const r = rows?.[0];
  if (!r) return null;
  return {
    firstSeenAt: r.first_seen_at instanceof Date ? r.first_seen_at : r.first_seen_at ? new Date(String(r.first_seen_at)) : null,
    lookups: Number(r.lookups ?? 0),
    returnVisits: Number(r.return_visits ?? 0),
    profile: asProfile(r.profile),
  };
}

/** A brief or pilot request from the tailored page. */
export async function saveLead(lead: {
  kind: string;
  domain: string;
  companyName: string | null;
  name: string | null;
  email: string;
  role: string | null;
  language: string;
  details: unknown;
}): Promise<void> {
  await run(
    `INSERT INTO website_leads (kind, domain, company_name, name, email, role, language, details) VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb)`,
    [lead.kind, lead.domain, lead.companyName, lead.name, lead.email, lead.role, lead.language, JSON.stringify(lead.details)],
  );
}

/** The latest activity summary for one browser session on a company's page. */
export async function saveActivity(domain: string, session: string, data: unknown, seconds: number): Promise<void> {
  await run(
    `INSERT INTO website_activity (domain, session, data, seconds) VALUES ($1, $2, $3::jsonb, $4)
     ON CONFLICT (domain, session) DO UPDATE SET data = EXCLUDED.data, seconds = GREATEST(website_activity.seconds, EXCLUDED.seconds), updated_at = now()`,
    [domain, session, JSON.stringify(data), seconds],
  );
}

export interface CompanyHistory {
  firstSeenAt: Date | null;
  lookups: number;
  returnVisits: number;
  sessions: number;
  totalSeconds: number;
  lastSessionAt: Date | null;
  leads: Array<{ kind: string; name: string | null; email: string; at: Date }>;
}

const asDate = (v: unknown): Date | null => (v instanceof Date ? v : v ? new Date(String(v)) : null);

/** Everything seen of a company so far, for the follow-up. Null without a database. */
export async function companyHistory(domain: string): Promise<CompanyHistory | null> {
  const [lookup, activity, leads] = await Promise.all([
    run(`SELECT first_seen_at, lookups, return_visits FROM company_lookups WHERE domain = $1`, [domain]),
    run(`SELECT count(*)::int AS sessions, coalesce(sum(seconds), 0)::int AS seconds, max(updated_at) AS last FROM website_activity WHERE domain = $1`, [domain]),
    run(`SELECT kind, name, email, created_at FROM website_leads WHERE domain = $1 ORDER BY created_at DESC LIMIT 10`, [domain]),
  ]);
  if (!lookup && !activity && !leads) return null;
  const l = lookup?.[0];
  const a = activity?.[0];
  return {
    firstSeenAt: asDate(l?.first_seen_at),
    lookups: Number(l?.lookups ?? 0),
    returnVisits: Number(l?.return_visits ?? 0),
    sessions: Number(a?.sessions ?? 0),
    totalSeconds: Number(a?.seconds ?? 0),
    lastSessionAt: asDate(a?.last),
    leads: (leads ?? []).map((r) => ({ kind: String(r.kind), name: r.name ? String(r.name) : null, email: String(r.email), at: asDate(r.created_at) ?? new Date() })),
  };
}

/** A generated background picture for one product, shared by every visitor. */
export async function loadBackdrop(key: string, version: number): Promise<{ bytes: Buffer; mime: string } | null> {
  const rows = await run(`SELECT image, mime FROM website_backdrops WHERE subject = $1 AND version = $2`, [key, version]);
  const row = rows?.[0];
  return row && Buffer.isBuffer(row.image) ? { bytes: row.image, mime: String(row.mime) } : null;
}

export async function saveBackdrop(key: string, version: number, image: { bytes: Buffer; mime: string; model: string }): Promise<void> {
  await run(
    `INSERT INTO website_backdrops (subject, version, mime, image, model) VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (subject, version) DO UPDATE SET mime = EXCLUDED.mime, image = EXCLUDED.image, model = EXCLUDED.model, created_at = now()`,
    [key, version, image.mime, image.bytes, image.model],
  );
}
