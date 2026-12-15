/**
 * Tavily web search (REST), for the lookup's public trade research.
 *
 * Key: TAVILY_API (Replit Secret), falling back to TAVILY_API_KEY.
 * TAVILY_BASE_URL points it elsewhere (for tests). TAVILY_SEARCH_DEPTH (fast,
 * basic or advanced) overrides every search's depth, to trade speed for relevance.
 */

const BASE_URL = (process.env.TAVILY_BASE_URL || "https://api.tavily.com").replace(/\/$/, "");

function apiKey(): string | undefined {
  return process.env.TAVILY_API || process.env.TAVILY_API_KEY || undefined;
}

export function tavilyConfigured(): boolean {
  return Boolean(apiKey());
}

export class TavilyError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message);
  }
}

export interface TavilyResult {
  url: string;
  title: string;
  /** The parts of the page that match the query. */
  content: string;
}

async function call(path: string, init: { method: "GET" | "POST"; body?: unknown }, timeoutMs: number, signal?: AbortSignal): Promise<any> {
  const key = apiKey();
  if (!key) throw new TavilyError("Tavily key is not configured");
  const timeout = AbortSignal.timeout(timeoutMs);
  const res = await fetch(`${BASE_URL}${path}`, {
    method: init.method,
    headers: { authorization: `Bearer ${key}`, ...(init.body ? { "content-type": "application/json" } : {}) },
    body: init.body ? JSON.stringify(init.body) : undefined,
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });
  const text = await res.text();
  if (!res.ok) {
    let detail = text.slice(0, 200);
    try {
      const j = JSON.parse(text);
      detail = j?.detail?.error ?? j?.error ?? j?.detail ?? detail;
    } catch {
      /* keep raw */
    }
    throw new TavilyError(`Tavily ${res.status}: ${typeof detail === "string" ? detail : JSON.stringify(detail)}`, res.status);
  }
  return JSON.parse(text);
}

/** One search. Results come back best match first. */
export async function tavilySearch(
  query: string,
  opts: { depth?: "basic" | "advanced" | "fast"; maxResults?: number; timeoutMs?: number; signal?: AbortSignal } = {},
): Promise<TavilyResult[]> {
  const forced = process.env.TAVILY_SEARCH_DEPTH;
  const depth = forced === "fast" || forced === "basic" || forced === "advanced" ? forced : (opts.depth ?? "basic");
  const data = await call(
    "/search",
    {
      method: "POST",
      body: {
        query,
        search_depth: depth,
        max_results: opts.maxResults ?? 6,
        ...(depth === "basic" ? {} : { chunks_per_source: 3 }),
        topic: "general",
        include_answer: false,
        include_raw_content: false,
      },
    },
    opts.timeoutMs ?? 12_000,
    opts.signal,
  );
  const out: TavilyResult[] = [];
  for (const r of data?.results ?? []) {
    const url = typeof r?.url === "string" ? r.url : "";
    if (!url) continue;
    out.push({ url, title: String(r?.title ?? ""), content: String(r?.content ?? "") });
  }
  return out;
}

/** Whether the key works and has searches left this month. Uses no search credits. */
export async function tavilyStatus(): Promise<{ configured: boolean; ok: boolean; detail?: string }> {
  if (!tavilyConfigured()) return { configured: false, ok: false };
  try {
    const u = await call("/usage", { method: "GET" }, 10_000);
    const used = Number(u?.account?.plan_usage ?? NaN);
    const limit = Number(u?.account?.plan_limit ?? NaN);
    const paygoLeft = Number(u?.account?.paygo_limit ?? 0) - Number(u?.account?.paygo_usage ?? 0);
    const keyLimit = u?.key?.limit;
    const keyLeft = typeof keyLimit === "number" ? keyLimit - Number(u?.key?.usage ?? 0) : Infinity;
    const planLeft = Number.isFinite(used) && Number.isFinite(limit) ? limit - used : Infinity;
    if (keyLeft <= 0 || (planLeft <= 0 && !(paygoLeft > 0))) return { configured: true, ok: false, detail: "Tavily: no searches left this month" };
    return { configured: true, ok: true };
  } catch (e) {
    return { configured: true, ok: false, detail: e instanceof Error ? e.message : String(e) };
  }
}

export interface TavilyPage {
  url: string;
  /** The page as Markdown. */
  content: string;
  favicon: string | null;
}

/**
 * Pages read by Tavily's servers, for a site our own fetch can't read: one that
 * turns away servers, or one whose text is only built in the browser. Up to 20
 * addresses; the ones it couldn't read are left out. "advanced" reads more of
 * the page (tables, embedded content) and costs twice as much.
 */
export async function tavilyExtract(
  urls: string[],
  opts: { depth?: "basic" | "advanced"; timeoutMs?: number; signal?: AbortSignal } = {},
): Promise<TavilyPage[]> {
  const list = urls.slice(0, 20);
  if (!list.length) return [];
  const timeoutMs = opts.timeoutMs ?? 15_000;
  const data = await call(
    "/extract",
    {
      method: "POST",
      body: {
        urls: list,
        extract_depth: opts.depth ?? "advanced",
        format: "markdown",
        include_images: false,
        include_favicon: true,
        // Tavily's own limit, a little inside ours so it answers before we give up.
        timeout: Math.max(1, Math.min(60, Math.floor(timeoutMs / 1000) - 1)),
      },
    },
    timeoutMs,
    opts.signal,
  );
  const out: TavilyPage[] = [];
  for (const r of data?.results ?? []) {
    const url = typeof r?.url === "string" ? r.url : "";
    const content = typeof r?.raw_content === "string" ? r.raw_content : "";
    if (!url || !content.trim()) continue;
    out.push({ url, content, favicon: typeof r?.favicon === "string" && r.favicon ? r.favicon : null });
  }
  return out;
}
