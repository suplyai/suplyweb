/** What the brief and pilot forms send: the tailored context, never free text about the company. */
import { commodityLabel, laneArrow } from "../personalisation/labels";
import type { Overrides, PersonalView } from "../personalisation/resolve";
import { COMMODITIES } from "../personalisation/commodities";
import type { CommodityId, Mode } from "../personalisation/types";
import { inputsFor, DEFAULT_SHIPMENTS, type Assumptions, type SavingsInputs } from "../savings/model";
import { activitySnapshot } from "../personalisation/activity";
import { timingLine } from "./seasons";

type Lang = "en" | "es";

export interface LeadContext {
  domain: string;
  lang: Lang;
  commodity: string;
  commodityLabel: string;
  mode: string;
  shipments: number;
  inputs: SavingsInputs;
  lane: string | null;
  laneIllustrative: boolean;
  /** The visitor picked or typed this lane themselves. */
  laneChosen: boolean;
  timing: string | null;
}

/** The visitor's own number, or the typical default: research never guesses a company's volume. */
export function shipmentsFor(_view: PersonalView, override: number | undefined): number {
  return override ?? DEFAULT_SHIPMENTS;
}

/** The brief and pilot requests carry the figures on the visitor's screen, their own numbers included. */
export function leadContext(view: PersonalView, lang: Lang, shipments: number, overrides: Pick<Overrides, "laneKey" | "laneText"> & { assumptions?: Assumptions } = {}): LeadContext | null {
  if (!view.company) return null;
  const own = overrides.laneText?.trim();
  return {
    domain: view.company.domain,
    lang,
    commodity: view.commodity,
    commodityLabel: commodityLabel(view, lang),
    mode: view.mode,
    shipments,
    inputs: inputsFor(view.commodity, view.mode, shipments, overrides.assumptions),
    lane: own ? own.slice(0, 120) : view.lane ? laneArrow(view.lane, lang) : null,
    laneIllustrative: !own && Boolean(view.lane?.illustrative),
    laneChosen: Boolean(own || (overrides.laneKey && view.lane?.key === overrides.laneKey)),
    timing: timingLine(view.commodity, view.originCountry, lang),
  };
}

/** A pilot request from a visitor who filled the plan in themselves: no lookup behind it, only their answers. */
export function openLeadContext(o: {
  domain: string;
  lang: Lang;
  commodity: CommodityId;
  mode: Mode;
  lane: string | null;
  originCountry: string | null;
}): LeadContext {
  const lane = o.lane ? tidyLane(o.lane) : "";
  return {
    domain: o.domain,
    lang: o.lang,
    commodity: o.commodity,
    commodityLabel: COMMODITIES[o.commodity].label[o.lang],
    mode: o.mode,
    shipments: DEFAULT_SHIPMENTS,
    inputs: inputsFor(o.commodity, o.mode, DEFAULT_SHIPMENTS),
    lane: lane || null,
    laneIllustrative: false,
    laneChosen: Boolean(lane),
    timing: timingLine(o.commodity, o.originCountry, o.lang),
  };
}

/** "Quito -> Amsterdam" as the server takes it: plain words and an arrow. */
export function tidyLane(text: string): string {
  return text
    .replace(/\s*(?:-+>|=>|>)\s*/g, " → ")
    .replace(/[^\p{L}\p{N} .,'’()&→:;/+%–—-]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);
}

/** The bare company domain a website or address points at: "https://www.acme.com/about" → "acme.com". */
export function domainOf(website: string): string | null {
  const s = website.trim();
  if (!s) return null;
  try {
    return new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(s) ? s : `https://${s}`).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return null;
  }
}

/* Mailboxes anyone can open: their domain says nothing about where someone works. */
const FREEMAIL = /^(gmail|googlemail|outlook|hotmail|live|msn|yahoo|ymail|icloud|me|mac|aol|proton|protonmail|pm|gmx|mail|zoho|yandex|qq|163|126|web|t-online|orange|free|libero|terra|uol|bol)\./i;

/** The company website a work email points at, or null for a personal mailbox. */
export function websiteFromEmail(email: string): string | null {
  const at = email.trim().split("@")[1]?.toLowerCase() ?? "";
  if (!/^[^\s@]+\.[a-z]{2,}$/i.test(at) || FREEMAIL.test(at)) return null;
  return at;
}

/**
 * Looks the company up the way the hero does, without tailoring the page, so a
 * pilot request from a visitor who never used the lookup can still be sent:
 * requests are only accepted for companies already looked up. Resolves true
 * once a usable profile is on file.
 */
export async function prepareCompany(website: string, timeoutMs = 45_000): Promise<boolean> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch("/api/personalise", {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/x-ndjson" },
      body: JSON.stringify({ url: website.trim() }),
      signal: controller.signal,
    });
    if (!res.ok || !res.body) return false;
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buf = "";
    let ready = false;
    const read = (line: string) => {
      const t = line.trim();
      if (!t) return;
      try {
        const e = JSON.parse(t) as { type?: string; profile?: { phase?: string }; cached?: boolean };
        if (e.type === "profile" && (e.cached || e.profile?.phase === "enriched")) ready = true;
      } catch {
        /* not a whole line */
      }
    };
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      let i: number;
      while ((i = buf.indexOf("\n")) >= 0) {
        read(buf.slice(0, i));
        buf = buf.slice(i + 1);
      }
    }
    read(buf);
    return ready;
  } catch {
    return false;
  } finally {
    window.clearTimeout(timer);
  }
}

export async function sendLead(
  body: LeadContext & { kind: "brief" | "pilot"; email: string; name?: string; firstName?: string; lastName?: string; role?: string; company?: string },
): Promise<{ ok: boolean; token: string | null }> {
  try {
    const res = await fetch("/api/personalise/lead", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...body, activity: activitySnapshot() }),
    });
    if (!res.ok) return { ok: false, token: null };
    const data = (await res.json().catch(() => ({}))) as { token?: unknown };
    return { ok: true, token: typeof data.token === "string" ? data.token : null };
  } catch {
    return { ok: false, token: null };
  }
}

/** A pilot request's email waits for the booking; this tells the server the call is booked, and when. */
export function reportBooking(token: string, start: string | null): void {
  let timeZone = "UTC";
  try {
    timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    /* keep UTC */
  }
  void fetch("/api/personalise/lead/booked", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ token, start, timeZone }),
    keepalive: true,
  }).catch(() => undefined);
}

export const looksLikeEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());

export function shareLink(domain: string, lang: Lang): string {
  const origin = typeof window !== "undefined" ? window.location.origin : "https://suply.ai";
  return `${origin}${lang === "es" ? "/es" : "/"}?for=${encodeURIComponent(domain)}`;
}
