/**
 * Partner links: a partner makes tailored links in their own partner portal
 * login. The portal's server calls /api/partner-links with a shared key and
 * says which partner is asking; this file does the work. The research is the
 * team's outbound research, shared by domain (outbound_prospects), so a
 * company is researched once whoever asks. Each partner sees only their own
 * links, and the link carries their reference so opens are credited to them.
 */
import { createHash, timingSafeEqual } from "node:crypto";
import { and, desc, eq, inArray, sql } from "drizzle-orm";
import {
  db,
  outboundProspectsTable,
  partnerProspectLinksTable,
  type OutboundProspect,
  type PartnerProspectLink,
} from "@workspace/db";
import type { CompanyProfile } from "./company-research/schema";
import {
  MAX_PER_ADD,
  addProspects,
  domainOf,
  factsOf,
  outboundMessage,
  profilesFor,
  requeue,
  researchNext,
  type OutboundLang,
  type OutboundStatus,
} from "./outbound";

/** Most new companies one partner may add in a day. */
export const PARTNER_PER_DAY = 100;

export interface Partner {
  id: string;
  name: string | null;
  /** The person signed in, for the opener's sign-off. */
  contact: string | null;
}

/** The key both servers hold. Unset (or too short) means partner links are off. */
export function partnerLinksKey(): string | null {
  const k = process.env.SUPLY_PARTNER_LINKS_KEY?.trim() ?? "";
  return k.length >= 24 ? k : null;
}

export function keyMatches(given: string, key: string): boolean {
  const a = createHash("sha256").update(given).digest();
  const b = createHash("sha256").update(key).digest();
  return timingSafeEqual(a, b);
}

const PLAIN = /^[\p{L}\p{N} .,'’()&@+\/-]+$/u;
const plain = (v: unknown, max: number): string | null => {
  if (typeof v !== "string") return null;
  const t = v.replace(/\s+/g, " ").trim();
  return t && t.length <= max && PLAIN.test(t) ? t : null;
};

/** The partner the portal says is asking: base64url JSON { id, name, contact }. */
export function parsePartner(header: unknown): Partner | null {
  if (typeof header !== "string" || header.length > 2000) return null;
  try {
    const o = JSON.parse(Buffer.from(header, "base64url").toString("utf8")) as Record<string, unknown>;
    const id = typeof o.id === "number" ? String(o.id) : o.id;
    if (typeof id !== "string" || !/^[A-Za-z0-9_-]{1,64}$/.test(id)) return null;
    return { id, name: plain(o.name, 120), contact: plain(o.contact, 80) };
  } catch {
    return null;
  }
}

/** The short reference in a partner's links. Stable, and doesn't show the portal's id. */
export function partnerRef(id: string): string {
  return createHash("sha256").update(`suply-partner:${id}`).digest("hex").slice(0, 10);
}

export const isPartnerRef = (v: unknown): v is string => typeof v === "string" && /^[a-f0-9]{10}$/.test(v);

/** The link that opens this company's page, tailored, credited to the partner. */
export function partnerLink(site: string, domain: string, lang: OutboundLang, ref: string): string {
  return `${site}${lang === "es" ? "/es" : "/"}?for=${encodeURIComponent(domain)}&via=partner&p=${ref}`;
}

/** The same page for the partner to check, without counting as an open. */
function previewLink(site: string, domain: string, lang: OutboundLang): string {
  return `${site}${lang === "es" ? "/es" : "/"}?for=${encodeURIComponent(domain)}&via=team`;
}

const firstName = (contact: string | null): string | null => {
  const w = (contact ?? "").split(/\s+/)[0] ?? "";
  return /^[\p{L}'’-]{2,30}$/u.test(w) ? w[0].toUpperCase() + w.slice(1) : null;
};

export interface PartnerAddResult {
  added: string[];
  existing: string[];
  invalid: string[];
  tooMany: number;
  /** Left out because the partner reached today's limit. */
  overLimit: number;
  leftToday: number;
}

async function addedToday(partnerId: string): Promise<number> {
  const r = await db.execute(sql`
    SELECT count(*)::int AS n FROM partner_prospect_links
    WHERE partner_id = ${partnerId} AND created_at > now() - interval '1 day'`);
  return Number((r.rows[0] as { n?: number } | undefined)?.n ?? 0);
}

export async function leftToday(partnerId: string): Promise<number> {
  return Math.max(0, PARTNER_PER_DAY - (await addedToday(partnerId)));
}

export async function addPartnerLinks(partner: Partner, inputs: string[], language: OutboundLang): Promise<PartnerAddResult> {
  const result: PartnerAddResult = { added: [], existing: [], invalid: [], tooMany: 0, overLimit: 0, leftToday: 0 };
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

  let left = await leftToday(partner.id);
  if (wanted.length) {
    const mine = await db
      .select({ domain: partnerProspectLinksTable.domain })
      .from(partnerProspectLinksTable)
      .where(and(eq(partnerProspectLinksTable.partnerId, partner.id), inArray(partnerProspectLinksTable.domain, wanted.map((w) => w.domain))));
    const had = new Set(mine.map((r) => r.domain));
    const fresh: typeof wanted = [];
    for (const w of wanted) {
      if (had.has(w.domain)) result.existing.push(w.domain);
      else if (fresh.length < left) fresh.push(w);
      else result.overLimit += 1;
    }
    if (fresh.length) {
      // Queue the research (a company researched already is ready at once).
      await addProspects(fresh.map((w) => w.input), language, `Partner: ${partner.name ?? partner.id}`);
      const ref = partnerRef(partner.id);
      for (const w of fresh) {
        const inserted = await db
          .insert(partnerProspectLinksTable)
          .values({ partnerId: partner.id, partnerName: partner.name, partnerRef: ref, domain: w.domain, input: w.input, language })
          .onConflictDoNothing()
          .returning({ id: partnerProspectLinksTable.id });
        (inserted.length ? result.added : result.existing).push(w.domain);
      }
      left -= result.added.length;
    }
  }
  result.leftToday = Math.max(0, left);
  return result;
}

async function mine(partnerId: string, id: number): Promise<PartnerProspectLink | null> {
  const [row] = await db
    .select()
    .from(partnerProspectLinksTable)
    .where(and(eq(partnerProspectLinksTable.id, id), eq(partnerProspectLinksTable.partnerId, partnerId)))
    .limit(1);
  return row ?? null;
}

/** The research rows for these companies, re-queuing any the team has since taken off its list. */
async function researchFor(rows: PartnerProspectLink[]): Promise<Map<string, OutboundProspect>> {
  const out = new Map<string, OutboundProspect>();
  if (!rows.length) return out;
  const domains = [...new Set(rows.map((r) => r.domain))];
  const read = async () => {
    const found = await db.select().from(outboundProspectsTable).where(inArray(outboundProspectsTable.domain, domains));
    for (const f of found) out.set(f.domain, f);
  };
  await read();
  const missing = rows.filter((r) => !out.has(r.domain));
  if (missing.length) {
    await addProspects(missing.map((r) => r.input), missing[0].language === "es" ? "es" : "en", `Partner: ${missing[0].partnerName ?? missing[0].partnerId}`);
    await read();
  }
  return out;
}

interface LeadSeen {
  kind: "brief" | "pilot";
  at: Date;
}

/** Brief and pilot requests from these companies, newest first. */
async function leadsFor(domains: string[]): Promise<Map<string, LeadSeen[]>> {
  const out = new Map<string, LeadSeen[]>();
  if (!domains.length) return out;
  const r = await db.execute(sql`
    SELECT domain, kind, created_at FROM website_leads
    WHERE domain IN (${sql.join(domains.map((d) => sql`${d}`), sql`, `)})
    ORDER BY created_at DESC`);
  for (const row of r.rows as Array<{ domain: string; kind: string; created_at: Date | string }>) {
    if (row.kind !== "brief" && row.kind !== "pilot") continue;
    const list = out.get(row.domain) ?? [];
    list.push({ kind: row.kind, at: row.created_at instanceof Date ? row.created_at : new Date(row.created_at) });
    out.set(row.domain, list);
  }
  return out;
}

export interface PartnerLinkView {
  id: number;
  domain: string;
  language: OutboundLang;
  status: OutboundStatus;
  error: string | null;
  companyName: string | null;
  favicon: string | null;
  facts: { products: string[]; origin: string | null; destinations: string[] } | null;
  link: string;
  preview: string;
  message: { subject: string; body: string } | null;
  opens: number;
  firstOpenedAt: string | null;
  lastOpenedAt: string | null;
  /** The company asked for its brief or the pilot after the link was made. */
  request: { kind: "brief" | "pilot"; at: string } | null;
  createdAt: string;
}

const iso = (d: Date | null | undefined) => (d ? d.toISOString() : null);

function view(
  row: PartnerProspectLink,
  research: OutboundProspect | undefined,
  profile: CompanyProfile | null,
  leads: LeadSeen[] | undefined,
  ctx: { site: string; partner: Partner },
): PartnerLinkView {
  const lang: OutboundLang = row.language === "es" ? "es" : "en";
  const raw = research?.status;
  const status: OutboundStatus = raw === "ready" || raw === "failed" || raw === "researching" ? raw : "queued";
  const link = partnerLink(ctx.site, row.domain, lang, row.partnerRef);
  const p = status === "ready" ? profile : null;
  const facts = p ? factsOf(p) : null;
  const after = (leads ?? []).filter((l) => l.at >= row.createdAt);
  const request = after.find((l) => l.kind === "pilot") ?? after[0] ?? null;
  return {
    id: row.id,
    domain: row.domain,
    language: lang,
    status,
    error: status === "failed" ? (research?.error ?? null) : null,
    companyName: p?.name.value ?? research?.companyName ?? null,
    favicon: p?.favicon ?? null,
    facts: facts ? { products: facts.products, origin: facts.origin, destinations: facts.destinations } : null,
    link,
    preview: previewLink(ctx.site, row.domain, lang),
    message: status === "ready" ? outboundMessage(p, { domain: row.domain, link, lang, sender: firstName(ctx.partner.contact) }) : null,
    opens: row.opens,
    firstOpenedAt: iso(row.firstOpenedAt),
    lastOpenedAt: iso(row.lastOpenedAt),
    request: request ? { kind: request.kind, at: request.at.toISOString() } : null,
    createdAt: row.createdAt.toISOString(),
  };
}

async function views(rows: PartnerProspectLink[], ctx: { site: string; partner: Partner }): Promise<PartnerLinkView[]> {
  const research = await researchFor(rows);
  const ready = rows.filter((r) => research.get(r.domain)?.status === "ready").map((r) => r.domain);
  const [profiles, leads] = await Promise.all([profilesFor(ready), leadsFor(rows.map((r) => r.domain)).catch(() => new Map<string, LeadSeen[]>())]);
  return rows.map((r) => view(r, research.get(r.domain), profiles.get(r.domain) ?? null, leads.get(r.domain), ctx));
}

export async function listPartnerLinks(partner: Partner, site: string): Promise<{ links: PartnerLinkView[]; pending: number }> {
  const rows = await db
    .select()
    .from(partnerProspectLinksTable)
    .where(eq(partnerProspectLinksTable.partnerId, partner.id))
    .orderBy(desc(partnerProspectLinksTable.createdAt), desc(partnerProspectLinksTable.id))
    .limit(300);
  const links = await views(rows, { site, partner });
  return { links, pending: links.filter((l) => l.status === "queued" || l.status === "researching").length };
}

type Log = Parameters<typeof researchNext>[0];

/** Researches the next of this partner's companies waiting. */
export async function partnerWork(
  partner: Partner,
  site: string,
  log: Log,
): Promise<{ status: "idle" | "busy" | "waiting" } | { status: "done"; link: PartnerLinkView }> {
  const r = await db.execute(sql`
    SELECT l.domain, o.status FROM partner_prospect_links l
    JOIN outbound_prospects o ON o.domain = l.domain
    WHERE l.partner_id = ${partner.id} AND o.status IN ('queued', 'researching')`);
  const pending = r.rows as Array<{ domain: string; status: string }>;
  if (!pending.length) return { status: "idle" };
  const result = await researchNext(log, pending.map((p) => p.domain));
  if (result.kind === "busy") return { status: "busy" };
  // Being researched already, for the team or another partner.
  if (result.kind === "idle") return { status: "waiting" };
  const [row] = await db
    .select()
    .from(partnerProspectLinksTable)
    .where(and(eq(partnerProspectLinksTable.partnerId, partner.id), eq(partnerProspectLinksTable.domain, result.prospect.domain)))
    .limit(1);
  if (!row) return { status: "waiting" };
  const [v] = await views([row], { site, partner });
  return { status: "done", link: v };
}

export async function retryPartnerLink(partner: Partner, id: number, site: string): Promise<PartnerLinkView | null> {
  const row = await mine(partner.id, id);
  if (!row) return null;
  const [research] = await db.select().from(outboundProspectsTable).where(eq(outboundProspectsTable.domain, row.domain)).limit(1);
  if (research && research.status === "failed") await requeue(research.id);
  const [v] = await views([row], { site, partner });
  return v;
}

export async function setPartnerLinkLanguage(partner: Partner, id: number, language: OutboundLang, site: string): Promise<PartnerLinkView | null> {
  const row = await mine(partner.id, id);
  if (!row) return null;
  const [updated] = await db
    .update(partnerProspectLinksTable)
    .set({ language })
    .where(eq(partnerProspectLinksTable.id, row.id))
    .returning();
  const [v] = await views([updated ?? row], { site, partner });
  return v;
}

export async function removePartnerLink(partner: Partner, id: number): Promise<boolean> {
  const r = await db
    .delete(partnerProspectLinksTable)
    .where(and(eq(partnerProspectLinksTable.id, id), eq(partnerProspectLinksTable.partnerId, partner.id)))
    .returning({ id: partnerProspectLinksTable.id });
  return r.length > 0;
}

export interface PartnerOpen {
  opens: number;
  partnerName: string | null;
  createdAt: Date;
  firstOpenedAt: Date | null;
}

/** The company opened a partner's link. Null if that partner made no link for this company. */
export async function recordPartnerOpen(domain: string, ref: string): Promise<PartnerOpen | null> {
  const r = await db.execute(sql`
    UPDATE partner_prospect_links
    SET opens = opens + 1, first_opened_at = coalesce(first_opened_at, now()), last_opened_at = now()
    WHERE domain = ${domain} AND partner_ref = ${ref}
    RETURNING opens, partner_name, created_at, first_opened_at`);
  const row = r.rows[0] as
    | { opens?: number; partner_name?: string | null; created_at?: Date | string; first_opened_at?: Date | string | null }
    | undefined;
  if (!row) return null;
  const date = (v: Date | string | null | undefined) => (v ? (v instanceof Date ? v : new Date(v)) : null);
  return {
    opens: Number(row.opens ?? 1),
    partnerName: row.partner_name ?? null,
    createdAt: date(row.created_at) ?? new Date(),
    firstOpenedAt: date(row.first_opened_at),
  };
}

/** Partners who made a link for this company, oldest first. */
export async function partnersFor(domain: string): Promise<Array<{ name: string; createdAt: Date; opens: number }>> {
  const rows = await db
    .select({ name: partnerProspectLinksTable.partnerName, id: partnerProspectLinksTable.partnerId, createdAt: partnerProspectLinksTable.createdAt, opens: partnerProspectLinksTable.opens })
    .from(partnerProspectLinksTable)
    .where(eq(partnerProspectLinksTable.domain, domain))
    .orderBy(partnerProspectLinksTable.createdAt);
  return rows.map((r) => ({ name: r.name ?? `Partner ${r.id}`, createdAt: r.createdAt, opens: r.opens }));
}
