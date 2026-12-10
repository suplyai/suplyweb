/**
 * Minimal OpenAI client (no SDK dependency).
 *
 * Key: OPENAI_KEY (Replit Secret), falling back to OPENAI_API_KEY.
 * Optional: OPENAI_BASE_URL, OPENAI_MODEL_EXTRACT, OPENAI_MODEL_RESEARCH, OPENAI_MODEL_IMAGE.
 */

const BASE_URL = (process.env.OPENAI_BASE_URL ?? "https://api.openai.com/v1").replace(/\/$/, "");

export const OPENAI_MODELS = {
  extract: process.env.OPENAI_MODEL_EXTRACT ?? "gpt-5.4-mini",
  research: process.env.OPENAI_MODEL_RESEARCH ?? "gpt-5.4-mini",
  image: process.env.OPENAI_MODEL_IMAGE ?? "gpt-image-2",
};

function apiKey(): string | undefined {
  return process.env.OPENAI_KEY || process.env.OPENAI_API_KEY || undefined;
}

export function openAiConfigured(): boolean {
  return Boolean(apiKey());
}

export class OpenAiError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message);
  }
}

async function post(path: string, body: unknown, timeoutMs: number, signal?: AbortSignal): Promise<any> {
  const key = apiKey();
  if (!key) throw new OpenAiError("OpenAI key is not configured");
  const timeout = AbortSignal.timeout(timeoutMs);
  const res = await fetch(`${BASE_URL}${path}`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
    body: JSON.stringify(body),
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });
  const text = await res.text();
  if (!res.ok) {
    let detail = text.slice(0, 300);
    try {
      detail = JSON.parse(text)?.error?.message ?? detail;
    } catch {
      /* keep raw */
    }
    throw new OpenAiError(`OpenAI ${res.status}: ${detail}`, res.status);
  }
  return JSON.parse(text);
}

export interface JsonSchema {
  name: string;
  schema: Record<string, unknown>;
}

/** Chat Completions with strict JSON-schema output. */
export async function structuredChat<T>(opts: {
  model?: string;
  system: string;
  user: string;
  schema: JsonSchema;
  timeoutMs?: number;
  signal?: AbortSignal;
}): Promise<T> {
  const data = await post(
    "/chat/completions",
    {
      model: opts.model ?? OPENAI_MODELS.extract,
      reasoning_effort: "low",
      messages: [
        { role: "system", content: opts.system },
        { role: "user", content: opts.user },
      ],
      response_format: {
        type: "json_schema",
        json_schema: { name: opts.schema.name, strict: true, schema: opts.schema.schema },
      },
    },
    opts.timeoutMs ?? 20_000,
    opts.signal,
  );
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content !== "string") throw new OpenAiError("Empty model response");
  return JSON.parse(content) as T;
}

export function normaliseSourceUrl(raw: string): string | null {
  try {
    const u = new URL(raw);
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    u.hash = "";
    for (const k of [...u.searchParams.keys()]) {
      if (/^utm_/i.test(k)) u.searchParams.delete(k);
    }
    return u.toString().replace(/\?$/, "");
  } catch {
    return null;
  }
}

/**
 * Responses API with the hosted web_search tool and strict JSON output.
 * Returns the parsed object plus every URL the search actually consulted or
 * cited, so callers can reject facts whose "source" the model made up.
 */
export async function webResearch<T>(opts: {
  model?: string;
  instructions: string;
  input: string;
  schema: JsonSchema;
  timeoutMs?: number;
  signal?: AbortSignal;
  reasoningEffort?: "none" | "low" | "medium";
  searchContextSize?: "low" | "medium" | "high";
}): Promise<{ data: T; sources: Map<string, string | undefined> }> {
  const data = await post(
    "/responses",
    {
      model: opts.model ?? OPENAI_MODELS.research,
      ...(opts.reasoningEffort === undefined && /^gpt-4/.test(opts.model ?? OPENAI_MODELS.research)
        ? {}
        : { reasoning: { effort: opts.reasoningEffort ?? "low" } }),
      tools: [{ type: "web_search", search_context_size: opts.searchContextSize ?? "medium" }],
      include: ["web_search_call.action.sources"],
      instructions: opts.instructions,
      input: opts.input,
      text: {
        format: { type: "json_schema", name: opts.schema.name, strict: true, schema: opts.schema.schema },
      },
    },
    opts.timeoutMs ?? 30_000,
    opts.signal,
  );

  const sources = new Map<string, string | undefined>();
  let text = "";
  for (const item of data?.output ?? []) {
    if (item?.type === "web_search_call") {
      for (const s of item?.action?.sources ?? []) {
        const url = normaliseSourceUrl(String(s?.url ?? ""));
        if (url) sources.set(url, s?.title);
      }
    }
    if (item?.type === "message") {
      for (const c of item.content ?? []) {
        if (c?.type === "output_text") {
          text += c.text ?? "";
          for (const a of c.annotations ?? []) {
            if (a?.type === "url_citation") {
              const url = normaliseSourceUrl(String(a.url ?? ""));
              if (url) sources.set(url, a.title ?? sources.get(url));
            }
          }
        }
      }
    }
  }
  if (!text) throw new OpenAiError("Empty research response");
  return { data: JSON.parse(text) as T, sources };
}

/** One generated image, as bytes. */
export async function generateImage(opts: {
  prompt: string;
  size?: string;
  quality?: "low" | "medium" | "high";
  format?: "webp" | "jpeg" | "png";
  timeoutMs?: number;
}): Promise<{ bytes: Buffer; mime: string; model: string }> {
  const format = opts.format ?? "webp";
  const model = OPENAI_MODELS.image;
  const json = await post(
    "/images/generations",
    {
      model,
      prompt: opts.prompt,
      size: opts.size ?? "1536x1024",
      quality: opts.quality ?? "medium",
      output_format: format,
      ...(format === "png" ? {} : { output_compression: 80 }),
      n: 1,
    },
    opts.timeoutMs ?? 120_000,
  );
  const b64 = json?.data?.[0]?.b64_json;
  if (typeof b64 !== "string" || !b64) throw new OpenAiError("OpenAI returned no image");
  return { bytes: Buffer.from(b64, "base64"), mime: `image/${format}`, model };
}
