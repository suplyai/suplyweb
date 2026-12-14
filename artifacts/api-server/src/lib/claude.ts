/**
 * Claude (Anthropic) for the company lookup, through the official SDK.
 *
 * Key: ANTHROPIC_API (Replit Secret), falling back to ANTHROPIC_API_KEY.
 * Optional: ANTHROPIC_MODEL_EXTRACT and ANTHROPIC_MODEL_RESEARCH (both default
 * to Claude Opus 5.5), and ANTHROPIC_FAST=0 to stop using fast mode for the
 * site reading a visitor waits on.
 */
import Anthropic from "@anthropic-ai/sdk";
import type { JsonSchema } from "./openai";

function apiKey(): string | undefined {
  return process.env.ANTHROPIC_API || process.env.ANTHROPIC_API_KEY || undefined;
}

export function claudeConfigured(): boolean {
  return Boolean(apiKey());
}

export const CLAUDE_MODELS = {
  extract: process.env.ANTHROPIC_MODEL_EXTRACT || "claude-opus-5-5",
  research: process.env.ANTHROPIC_MODEL_RESEARCH || "claude-opus-5-5",
};

/** Models that take the server-side fallback when Claude declines a request. */
const FALLBACK_MODELS = new Set(["claude-fable-5-2", "claude-fable-5-1", "claude-opus-5-5", "claude-opus-5", "claude-sonnet-5-5"]);
/** Models with fast mode on the Claude API (no beta flag). */
const FAST_MODELS = new Set(["claude-opus-5-5", "claude-fable-5-2"]);

export class ClaudeError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message);
  }
}

let client: Anthropic | null = null;
let clientKey: string | undefined;

function getClient(): Anthropic {
  const key = apiKey();
  if (!key) throw new ClaudeError("Claude key is not configured");
  if (!client || clientKey !== key) {
    // One quiet retry for a dropped connection or an overloaded moment; the rest is handled per call.
    client = new Anthropic({ apiKey: key, maxRetries: 1 });
    clientKey = key;
  }
  return client;
}

/** A short, key-free account of a failure, for logs and the lookup email. */
export function describeClaudeError(e: unknown): string {
  if (e instanceof Anthropic.APIUserAbortError) return "Claude: request cancelled";
  if (e instanceof Anthropic.APIConnectionTimeoutError) return "Claude: timed out";
  if (e instanceof Anthropic.APIError) {
    const body = e.error as { error?: { message?: string } } | undefined;
    const detail = body?.error?.message ?? e.message;
    return `Claude ${e.status ?? "error"}: ${String(detail).slice(0, 240)}`;
  }
  return e instanceof Error ? e.message : String(e);
}

function wrap(e: unknown, earlier: string[]): Error {
  if (e instanceof Anthropic.APIUserAbortError) return e;
  const status = e instanceof Anthropic.APIError ? e.status : undefined;
  return new ClaudeError([...earlier, describeClaudeError(e)].join(" · "), status);
}

type Reply = { content: Array<{ type: string; text?: string }>; stop_reason: string | null };

function replyText(res: Reply): string {
  if (res.stop_reason === "refusal") throw new ClaudeError("Claude declined the request");
  if (res.stop_reason === "max_tokens") throw new ClaudeError("Claude reply was cut off");
  return res.content
    .filter((b) => b.type === "text")
    .map((b) => b.text ?? "")
    .join("")
    .trim();
}

function parseJson<T>(text: string, loose: boolean): T {
  if (!text) throw new ClaudeError("Empty Claude reply");
  if (!loose) return JSON.parse(text) as T;
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) throw new ClaudeError("Claude reply held no JSON");
  return JSON.parse(text.slice(start, end + 1)) as T;
}

/**
 * One request whose reply must match a JSON schema (structured outputs).
 *
 * Tried in up to three forms, each only if the one before was refused by the API:
 * 1. with fast mode (when asked for) and the server-side refusal fallback,
 * 2. as a plain request with the schema enforced,
 * 3. (only after a 400) with the schema given in the prompt instead, the reply parsed.
 * A wrong key, a timeout or a cancelled lookup is not retried.
 */
export async function claudeStructured<T>(opts: {
  model?: string;
  system: string;
  user: string;
  schema: JsonSchema;
  effort?: "low" | "medium" | "high";
  /** Fast mode: quicker replies at a higher price. For what a visitor waits on. */
  fast?: boolean;
  maxTokens?: number;
  timeoutMs?: number;
  signal?: AbortSignal;
}): Promise<T> {
  const api = getClient();
  const model = opts.model ?? CLAUDE_MODELS.extract;
  const effort = opts.effort ?? "low";
  const deadline = Date.now() + (opts.timeoutMs ?? 35_000);
  const left = () => Math.max(2_000, deadline - Date.now());
  const format = { type: "json_schema" as const, schema: opts.schema.schema };
  const messages: Anthropic.MessageParam[] = [{ role: "user", content: opts.user }];
  const maxTokens = opts.maxTokens ?? 16_000;
  const failures: string[] = [];

  const fast = Boolean(opts.fast) && FAST_MODELS.has(model) && process.env.ANTHROPIC_FAST !== "0";
  const fallback = FALLBACK_MODELS.has(model);
  if (fast || fallback) {
    try {
      const params: Anthropic.Beta.Messages.MessageCreateParamsNonStreaming = {
        model,
        max_tokens: maxTokens,
        system: opts.system,
        messages,
        output_config: { effort, format },
      };
      if (fast) params.speed = "fast";
      if (fallback) {
        params.betas = ["server-side-fallback-2026-07-01"];
        params.fallbacks = "default";
      }
      const res = await api.beta.messages.create(params, { timeout: left(), signal: opts.signal, maxRetries: 0 });
      return parseJson<T>(replyText(res as Reply), false);
    } catch (e) {
      // Only an API refusal of this form is worth a plainer try. A wrong key, a timeout,
      // a cancelled lookup or a reply Claude declined won't go better in another form.
      const plainerMayWork =
        e instanceof Anthropic.APIError &&
        !(e instanceof Anthropic.APIUserAbortError) &&
        !(e instanceof Anthropic.AuthenticationError) &&
        !(e instanceof Anthropic.APIConnectionTimeoutError);
      if (!plainerMayWork) throw wrap(e, failures);
      failures.push(describeClaudeError(e));
    }
  }

  try {
    const res = await api.messages.create(
      { model, max_tokens: maxTokens, system: opts.system, messages, output_config: { effort, format } },
      { timeout: left(), signal: opts.signal },
    );
    return parseJson<T>(replyText(res as Reply), false);
  } catch (e) {
    if (!(e instanceof Anthropic.BadRequestError)) throw wrap(e, failures);
    failures.push(describeClaudeError(e));
  }

  try {
    const res = await api.messages.create(
      {
        model,
        max_tokens: maxTokens,
        system: `${opts.system}\n\nReply with one JSON object and nothing else. It must match this JSON Schema:\n${JSON.stringify(opts.schema.schema)}`,
        messages,
        output_config: { effort },
      },
      { timeout: left(), signal: opts.signal },
    );
    return parseJson<T>(replyText(res as Reply), true);
  } catch (e) {
    throw wrap(e, failures);
  }
}

/** Whether the key works and the account can make a request: one tiny call. */
export async function claudeStatus(): Promise<{ configured: boolean; ok: boolean; model: string; detail?: string }> {
  const model = CLAUDE_MODELS.extract;
  if (!claudeConfigured()) return { configured: false, ok: false, model };
  try {
    await getClient().messages.create(
      { model, max_tokens: 64, messages: [{ role: "user", content: "Reply with the word ok." }], output_config: { effort: "low" } },
      { timeout: 20_000, maxRetries: 0 },
    );
    return { configured: true, ok: true, model };
  } catch (e) {
    return { configured: true, ok: false, model, detail: describeClaudeError(e) };
  }
}
