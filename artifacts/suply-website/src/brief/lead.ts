/** What the brief and pilot forms send: the tailored context, never free text about the company. */
import { commodityLabel, laneArrow } from "../personalisation/labels";
import type { Overrides, PersonalView } from "../personalisation/resolve";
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

export async function sendLead(
  body: LeadContext & { kind: "brief" | "pilot"; email: string; name?: string; role?: string; company?: string },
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
