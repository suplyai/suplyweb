/**
 * The team's view of website lookups (team members only):
 *   GET  /api/internal/lookups?corrected=1&q=   companies looked up, latest first, with visitors' corrections
 *   GET  /api/internal/lookups/:domain          one company's stored lookup
 *   POST /api/internal/lookups/rerun  { domain }  researches the company again from scratch and replaces the stored result
 *
 * A stored lookup is served to every visitor for 180 days. When it is wrong
 * (a visitor corrected it, or the team knows better), research it again here.
 */
import { Router, type IRouter, type Request, type Response } from "express";
import { requireTeamMember } from "../middlewares/teamAuth";
import { normaliseCompanyUrl } from "../lib/safe-fetch";
import { researchCompany } from "../lib/company-research/research";
import { mainCommodity, mainMode } from "../lib/company-research/mode";
import type { CompanyProfile } from "../lib/company-research/schema";
import { getLookup, listLookups, saveProfile, type StoredLookup } from "../lib/company-store";
import { cacheSet } from "../lib/profile-cache";

const router: IRouter = Router();

const words = (v: string) => v.replace(/_/g, " ");

/** What the team needs to judge a lookup at a glance. */
function factsOf(p: CompanyProfile | null) {
  if (!p) return null;
  const place = (...parts: Array<string | null | undefined>) => parts.filter(Boolean).join(", ");
  return {
    name: p.name.value,
    legalName: p.legalName?.value ?? null,
    role: p.role ? words(p.role.value) : null,
    goods: p.commodities.map((c) => (c.value === "other" && c.names ? c.names.en : words(c.value)) + (c.detail ? ` (${c.detail})` : "")),
    pageGoods: words(mainCommodity(p)),
    pageMode: mainMode(p),
    origins: p.originCountries.map((f) => f.value),
    originPorts: p.originPorts.map((f) => place(f.value.name, f.value.country)),
    modes: p.modes.map((f) => f.value),
    destinations: p.destinations.map((f) => place(f.value.port, f.value.country)),
    lanes: p.lanes.map(
      (f) =>
        `${place(f.value.originPort, f.value.originCountry) || "?"} → ${place(f.value.destinationPort, f.value.destinationCountry) || "?"}${f.value.mode ? ` (${f.value.mode})` : ""}`,
    ),
    carriers: [...p.shippingLines.map((f) => f.value), ...(p.airlines ?? []).map((f) => f.value)],
    customers: (p.customers ?? []).map((f) => f.value.name),
    confidence: p.confidence,
    siteRead: p.siteRead ?? null,
    note: p.researchNote,
    favicon: p.favicon,
    website: p.website,
  };
}

function view(l: StoredLookup) {
  return {
    domain: l.domain,
    researchedAt: l.researchedAt?.toISOString() ?? null,
    firstSeenAt: l.firstSeenAt?.toISOString() ?? null,
    lastSeenAt: l.lastSeenAt?.toISOString() ?? null,
    lookups: l.lookups,
    returnVisits: l.returnVisits,
    corrections: l.corrections,
    facts: factsOf(l.profile),
  };
}

function domainOf(input: unknown): string | null {
  if (typeof input !== "string" || !input.trim()) return null;
  try {
    return normaliseCompanyUrl(input.slice(0, 255)).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

router.get("/internal/lookups", requireTeamMember, async (req: Request, res: Response): Promise<void> => {
  const rows = await listLookups({
    corrected: req.query.corrected === "1",
    search: typeof req.query.q === "string" ? req.query.q : "",
    limit: 150,
  });
  if (!rows) {
    res.status(503).json({ error: "Lookups aren't available right now." });
    return;
  }
  res.json({ lookups: rows.map(view) });
});

router.get("/internal/lookups/:domain", requireTeamMember, async (req: Request, res: Response): Promise<void> => {
  const domain = domainOf(req.params.domain);
  if (!domain) {
    res.status(400).json({ error: "Enter a company website." });
    return;
  }
  const row = await getLookup(domain);
  res.json({ domain, lookup: row ? view(row) : null });
});

// Each run spends Claude and Tavily credit: two at a time, and one at a time per company.
const MAX_RUNNING = 2;
let running = 0;
const runningFor = new Set<string>();
const RERUN_LIMIT_MS = 80_000;

router.post("/internal/lookups/rerun", requireTeamMember, async (req: Request, res: Response): Promise<void> => {
  const input = typeof req.body?.domain === "string" ? req.body.domain : "";
  const domain = domainOf(input);
  if (!domain) {
    res.status(400).json({ error: "Enter a company website." });
    return;
  }
  if (runningFor.has(domain)) {
    res.status(409).json({ error: "That company is already being researched." });
    return;
  }
  if (running >= MAX_RUNNING) {
    res.status(429).json({ error: "Two lookups are already running. Try again in a minute." });
    return;
  }
  running++;
  runningFor.add(domain);
  const started = Date.now();
  const before = await getLookup(domain);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), RERUN_LIMIT_MS);
  const notes: string[] = [];
  let failure: string | null = null;
  try {
    const profile = await researchCompany(
      input,
      (e) => {
        if (e.type === "note") notes.push(e.message.slice(0, 300));
        if (e.type === "error") failure = e.message;
      },
      controller.signal,
    );
    if (!profile) {
      res.status(502).json({
        error: controller.signal.aborted ? "Research took too long. Try again." : (failure ?? "We couldn't find enough about this company."),
        notes,
        before: before ? view(before) : null,
      });
      return;
    }
    const saved = await saveProfile(domain, profile, { fresh: true });
    cacheSet(domain, profile);
    const after = await getLookup(domain);
    req.log.info({ domain, ms: Date.now() - started, saved }, "Lookup researched again by the team");
    res.json({
      domain,
      ms: Date.now() - started,
      saved,
      notes,
      before: before ? view(before) : null,
      lookup: after ? view(after) : { ...view({ domain, profile, researchedAt: new Date(), firstSeenAt: null, lastSeenAt: null, lookups: 0, returnVisits: 0, corrections: null }) },
    });
  } catch (err) {
    req.log.error({ err, domain }, "Lookup re-run failed");
    res.status(502).json({ error: "Research couldn't run. Try again.", notes });
  } finally {
    clearTimeout(timer);
    running--;
    runningFor.delete(domain);
  }
});

export default router;
