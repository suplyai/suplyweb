import { Router, type IRouter, type Request, type Response } from "express";
import { normaliseCompanyUrl } from "../lib/safe-fetch";
import { researchCompany, type ResearchEvent } from "../lib/company-research/research";
import type { CompanyProfile } from "../lib/company-research/schema";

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

const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const CACHE_MAX = 300;
const cache = new Map<string, { profile: CompanyProfile; expiresAt: number }>();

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

function cacheGet(domain: string): CompanyProfile | null {
  const hit = cache.get(domain);
  if (!hit) return null;
  if (hit.expiresAt <= Date.now()) {
    cache.delete(domain);
    return null;
  }
  return hit.profile;
}

function cacheSet(domain: string, profile: CompanyProfile): void {
  if (cache.size >= CACHE_MAX) {
    const oldest = cache.keys().next().value;
    if (oldest) cache.delete(oldest);
  }
  cache.set(domain, { profile, expiresAt: Date.now() + CACHE_TTL_MS });
}

router.post("/personalise", async (req: Request, res: Response): Promise<void> => {
  const input = typeof req.body?.url === "string" ? req.body.url.slice(0, 2048) : "";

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
  const send = (event: ResearchEvent & { at?: number; cached?: boolean }) => {
    if (res.writableEnded) return;
    res.write(`${JSON.stringify({ ...event, at: Date.now() - started })}\n`);
  };

  const cached = cacheGet(domain);
  if (cached) {
    send({ type: "stage", stage: "reading_site", detail: { domain } });
    send({ type: "profile", profile: cached, cached: true });
    send({ type: "done" });
    res.end();
    return;
  }

  if (rateLimited(clientKey(req))) {
    send({ type: "error", code: "research_failed", message: "Too many lookups. Try again later or choose what you ship below." });
    res.end();
    return;
  }
  if (running >= MAX_CONCURRENT) {
    send({ type: "error", code: "research_failed", message: "We're busy right now. Choose what you ship below, or try again in a minute." });
    res.end();
    return;
  }

  const controller = new AbortController();
  res.on("close", () => {
    if (!res.writableFinished) controller.abort();
  });
  const hardStop = setTimeout(() => controller.abort(), 55_000);

  running++;
  try {
    const profile = await researchCompany(input, send, controller.signal);
    if (profile && profile.phase === "enriched") cacheSet(domain, profile);
    req.log.info(
      { domain, ms: Date.now() - started, ok: Boolean(profile), confidence: profile?.confidence, note: profile?.researchNote },
      "Company personalisation research finished",
    );
  } catch (err) {
    req.log.error({ err, domain }, "Company personalisation research failed");
    send({ type: "error", code: "research_failed", message: "We couldn't analyse that website." });
  } finally {
    running--;
    clearTimeout(hardStop);
    send({ type: "done" });
    res.end();
  }
});

export default router;
