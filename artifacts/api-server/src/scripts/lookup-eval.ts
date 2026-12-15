/**
 * Lookup test set: researches known companies with the live lookup and scores
 * what the page would lead with (main goods, a country they ship from, main mode).
 *
 *   pnpm --filter @workspace/api-server run eval:lookup
 *   pnpm --filter @workspace/api-server run eval:lookup --only camposol.com,dole.com
 *   pnpm --filter @workspace/api-server run eval:lookup --concurrency 2 --out lookup-eval.json
 *
 * Needs ANTHROPIC_API and TAVILY_API (Replit Secrets). Writes nothing to the
 * database, stores nothing in the lookup cache and sends no emails.
 *
 * Cost: each company is a full lookup (two site reads and three trade passes),
 * roughly $0.60-1.00 of Claude and 3-5 Tavily searches. The whole set is about
 * $15-25 and around 100 searches. Use --only to run a few.
 *
 * The expectations are in lookup-eval-cases.ts. They are lenient and editable:
 * a failure means "look at this one", not always "the lookup is wrong".
 */
import { writeFileSync } from "node:fs";
import { researchCompany } from "../lib/company-research/research";
import { mainCommodity, mainMode } from "../lib/company-research/mode";
import type { CompanyProfile } from "../lib/company-research/schema";
import { claudeConfigured } from "../lib/claude";
import { tavilyConfigured } from "../lib/tavily";
import { LOOKUP_CASES, type LookupCase } from "./lookup-eval-cases";

const PER_COMPANY_LIMIT_MS = 150_000;

// ── Arguments ────────────────────────────────────────────────────────────────

function readArgs(argv: string[]) {
  const args = argv.filter((a) => a !== "--");
  const value = (name: string) => {
    const i = args.findIndex((a) => a === name || a.startsWith(`${name}=`));
    if (i < 0) return undefined;
    const a = args[i];
    return a.includes("=") ? a.slice(a.indexOf("=") + 1) : args[i + 1];
  };
  const only = value("--only")
    ?.split(",")
    .map((d) => d.trim().toLowerCase().replace(/^www\./, ""))
    .filter(Boolean);
  const concurrency = Math.max(1, Math.min(6, Number(value("--concurrency") ?? 3) || 3));
  return { only, concurrency, out: value("--out") };
}

// ── Scoring ──────────────────────────────────────────────────────────────────

const ALIASES: Record<string, string> = {
  usa: "united states",
  us: "united states",
  "united states of america": "united states",
  uk: "united kingdom",
  "great britain": "united kingdom",
  britain: "united kingdom",
  scotland: "united kingdom",
  england: "united kingdom",
  holland: "netherlands",
  "the netherlands": "netherlands",
};

function country(name: string): string {
  const plain = name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return ALIASES[plain] ?? plain;
}

type Verdict = "pass" | "fail" | "missing";

interface Check {
  verdict: Verdict;
  got: string;
  expected: string;
  extra?: string;
}

interface CaseResult {
  domain: string;
  ms: number;
  error: string | null;
  notes: string[];
  siteRead: string | null;
  confidence: string | null;
  goods: Check;
  origin: Check;
  mode: Check;
  score: number;
  found?: {
    name: string;
    goods: string[];
    origins: string[];
    modes: string[];
    destinations: string[];
  };
}

function goodsName(p: CompanyProfile): string {
  const main = mainCommodity(p);
  const entry = p.commodities.find((c) => c.value === main);
  return main === "other" && entry?.names ? `other (${entry.names.en})` : main;
}

function score(c: LookupCase, p: CompanyProfile | null): Pick<CaseResult, "goods" | "origin" | "mode" | "score"> {
  const expectedGoods = c.goods.join(" / ");
  const expectedOrigins = c.origins.join(" / ");
  const expectedModes = c.modes.join(" / ");
  if (!p) {
    const none = (expected: string): Check => ({ verdict: "missing", got: "no result", expected });
    return { goods: none(expectedGoods), origin: none(expectedOrigins), mode: none(expectedModes), score: 0 };
  }

  const main = mainCommodity(p);
  const goods: Check = {
    verdict: p.commodities.length === 0 ? "missing" : c.goods.includes(main) ? "pass" : "fail",
    got: p.commodities.length ? goodsName(p) : "none found",
    expected: expectedGoods,
    extra: p.commodities.length > 1 ? `also: ${p.commodities.filter((x) => x.value !== main).map((x) => x.value).join(", ")}` : undefined,
  };

  const wanted = new Set(c.origins.map(country));
  const found = p.originCountries.map((f) => f.value);
  const matched = found.filter((f) => wanted.has(country(f)));
  const unexpected = found.filter((f) => !wanted.has(country(f)));
  const origin: Check = {
    verdict: found.length === 0 ? "missing" : matched.length ? "pass" : "fail",
    got: found.length ? (matched.length ? matched : found).join(", ") : "none found",
    expected: expectedOrigins,
    extra: unexpected.length && matched.length ? `also: ${unexpected.join(", ")}` : undefined,
  };

  const m = mainMode(p);
  const mode: Check = {
    verdict: c.modes.includes(m) ? "pass" : "fail",
    got: m,
    expected: expectedModes,
    extra: p.modes.length ? `evidence for: ${[...new Set(p.modes.map((f) => f.value))].join(", ")}` : "no mode evidence; the usual mode for the goods",
  };

  const passes = [goods, origin, mode].filter((x) => x.verdict === "pass").length;
  return { goods, origin, mode, score: passes / 3 };
}

// ── Running ──────────────────────────────────────────────────────────────────

async function runCase(c: LookupCase): Promise<CaseResult> {
  const started = Date.now();
  const notes: string[] = [];
  let error: string | null = null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PER_COMPANY_LIMIT_MS);
  let profile: CompanyProfile | null = null;
  try {
    profile = await researchCompany(
      c.domain,
      (e) => {
        if (e.type === "note") notes.push(e.message);
        if (e.type === "error") error = `${e.code}: ${e.message}`;
      },
      controller.signal,
    );
    if (!profile && controller.signal.aborted) error = `took longer than ${PER_COMPANY_LIMIT_MS / 1000}s`;
  } catch (e) {
    error = e instanceof Error ? e.message : String(e);
  } finally {
    clearTimeout(timer);
  }
  return {
    domain: c.domain,
    ms: Date.now() - started,
    error,
    notes,
    siteRead: profile?.siteRead ?? null,
    confidence: profile?.confidence ?? null,
    ...score(c, profile),
    found: profile
      ? {
          name: profile.name.value,
          goods: profile.commodities.map((x) => (x.value === "other" && x.names ? `other (${x.names.en})` : x.value)),
          origins: profile.originCountries.map((f) => f.value),
          modes: profile.modes.map((f) => f.value),
          destinations: profile.destinations.map((f) => [f.value.port, f.value.country].filter(Boolean).join(", ")),
        }
      : undefined,
  };
}

async function pool<T, R>(items: T[], size: number, work: (item: T) => Promise<R>, done: (r: R, i: number) => void): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  let finished = 0;
  await Promise.all(
    Array.from({ length: Math.min(size, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        results[i] = await work(items[i]);
        done(results[i], ++finished);
      }
    }),
  );
  return results;
}

// ── Report ───────────────────────────────────────────────────────────────────

const MARK: Record<Verdict, string> = { pass: "✓", fail: "✗", missing: "·" };
const pad = (s: string, n: number) => (s.length >= n ? `${s.slice(0, n - 1)}…` : s.padEnd(n));

function line(r: CaseResult): string {
  const cell = (ch: Check, n: number) => pad(`${MARK[ch.verdict]} ${ch.got}`, n);
  return `${pad(r.domain, 22)} ${cell(r.goods, 26)} ${cell(r.origin, 30)} ${cell(r.mode, 9)} ${String(Math.round(r.ms / 1000)).padStart(4)}s`;
}

function details(r: CaseResult): string[] {
  const out: string[] = [];
  const show = (label: string, ch: Check) => {
    if (ch.verdict !== "pass") out.push(`    ${label}: expected ${ch.expected}; lookup gave ${ch.got}${ch.extra ? ` (${ch.extra})` : ""}`);
    else if (ch.extra && label === "origin") out.push(`    origin ${ch.extra}`);
  };
  if (r.error) out.push(`    error: ${r.error}`);
  show("goods", r.goods);
  show("origin", r.origin);
  show("mode", r.mode);
  if (r.siteRead && r.siteRead !== "fetched") out.push(`    website read: ${r.siteRead}`);
  for (const n of r.notes) out.push(`    note: ${n.slice(0, 200)}`);
  return out;
}

async function main(): Promise<void> {
  const { only, concurrency, out } = readArgs(process.argv.slice(2));
  if (!claudeConfigured() || !tavilyConfigured()) {
    console.error("The lookup test set needs ANTHROPIC_API and TAVILY_API. Run it in Replit, where both are set as Secrets.");
    process.exitCode = 1;
    return;
  }
  const cases = only ? LOOKUP_CASES.filter((c) => only.includes(c.domain)) : LOOKUP_CASES;
  const unknown = only?.filter((d) => !LOOKUP_CASES.some((c) => c.domain === d)) ?? [];
  if (unknown.length) console.warn(`Not in the test set (add them to lookup-eval-cases.ts): ${unknown.join(", ")}`);
  if (!cases.length) {
    process.exitCode = 1;
    return;
  }

  console.log(`Researching ${cases.length} ${cases.length === 1 ? "company" : "companies"}, ${concurrency} at a time.\n`);
  const started = Date.now();
  const results = await pool(cases, concurrency, runCase, (r, n) => {
    console.log(`[${String(n).padStart(2)}/${cases.length}] ${line(r)}`);
  });

  console.log(`\n${pad("Website", 22)} ${pad("Goods", 26)} ${pad("Ships from", 30)} ${pad("Mode", 9)} ${"Time".padStart(5)}`);
  for (const r of results) {
    console.log(line(r));
    for (const d of details(r)) console.log(d);
  }

  const count = (field: "goods" | "origin" | "mode", v: Verdict) => results.filter((r) => r[field].verdict === v).length;
  const total = results.length;
  const pct = (n: number) => `${Math.round((n / total) * 100)}%`;
  const overall = results.reduce((t, r) => t + r.score, 0) / total;
  console.log(
    [
      "",
      `Goods right:      ${count("goods", "pass")}/${total} (${pct(count("goods", "pass"))})${count("goods", "missing") ? `, ${count("goods", "missing")} found none` : ""}`,
      `Origin right:     ${count("origin", "pass")}/${total} (${pct(count("origin", "pass"))})${count("origin", "missing") ? `, ${count("origin", "missing")} found none` : ""}`,
      `Mode right:       ${count("mode", "pass")}/${total} (${pct(count("mode", "pass"))})`,
      `Overall:          ${Math.round(overall * 100)}%`,
      `Read via Tavily:  ${results.filter((r) => r.siteRead === "extracted").length}, unreadable: ${results.filter((r) => r.siteRead === "unreachable").length}, failed: ${results.filter((r) => r.error).length}`,
      `Took ${Math.round((Date.now() - started) / 1000)}s`,
    ].join("\n"),
  );

  if (out) {
    writeFileSync(out, JSON.stringify({ ranAt: new Date().toISOString(), overall, results }, null, 2));
    console.log(`Saved the full results to ${out}`);
  }
}

main().then(
  () => process.exit(process.exitCode ?? 0),
  (e) => {
    console.error(e);
    process.exit(1);
  },
);
