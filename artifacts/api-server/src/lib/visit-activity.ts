/**
 * What a visitor did on their company's tailored page, as the browser reports
 * it when they leave (see the website's personalisation/activity.ts). Company
 * level only: nothing in it identifies the person.
 */
import { escapeHtml } from "./email-html";

export const EVENTS = [
  "shipments",
  "lever",
  "assumption",
  "commodity",
  "mode",
  "lane",
  "brief_email",
  "pilot_request",
  "share_copy",
  "share_email",
  "share_native",
  "assessment",
  "call",
  "lang_es",
  "example_cta",
  "example",
  "call_booked",
] as const;
export type ActivityEventName = (typeof EVENTS)[number];

const SECTIONS: Record<string, string> = {
  brief_example: "the example brief",
  brief: "the brief",
  savings: "the savings breakdown",
  "lights-on": "the Lights on section",
  story: "the cargo story",
  route: "the route",
  pilot: "the pilot plan",
  contact: "the contact form",
};

export interface ActivityEntry {
  e: ActivityEventName;
  v?: string | number;
  t: number;
}

export interface Activity {
  session: string;
  seconds: number;
  scroll: number;
  sections: string[];
  events: ActivityEntry[];
}

const EVENT_SET = new Set<string>(EVENTS);
const clampInt = (v: unknown, lo: number, hi: number) => (typeof v === "number" && Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.round(v))) : null);
const safeValue = (v: unknown): string | number | undefined => {
  if (typeof v === "number" && Number.isFinite(v)) return Math.max(0, Math.min(1_000_000, Math.round(v)));
  if (typeof v === "string" && v.length <= 40 && /^[\p{L}\p{N}_ .-]+$/u.test(v)) return v;
  return undefined;
};

/** Validates what the browser sent; null when it isn't a usable report. */
export function parseActivity(raw: unknown): Activity | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const session = typeof r.session === "string" && /^[a-z0-9]{4,16}$/.test(r.session) ? r.session : null;
  const seconds = clampInt(r.seconds, 0, 86_400);
  const scroll = clampInt(r.scroll, 0, 100);
  if (!session || seconds === null || scroll === null) return null;
  const sections = Array.isArray(r.sections) ? r.sections.filter((s): s is string => typeof s === "string" && s in SECTIONS).slice(0, 20) : [];
  const events: ActivityEntry[] = [];
  if (Array.isArray(r.events)) {
    for (const ev of r.events.slice(0, 60)) {
      if (!ev || typeof ev !== "object") continue;
      const o = ev as Record<string, unknown>;
      const t = clampInt(o.t, 0, 86_400);
      if (typeof o.e !== "string" || !EVENT_SET.has(o.e) || t === null) continue;
      const v = safeValue(o.v);
      events.push(v === undefined ? { e: o.e as ActivityEventName, t } : { e: o.e as ActivityEventName, v, t });
    }
  }
  return { session, seconds, scroll, sections: [...new Set(sections)], events };
}

export function duration(s: number): string {
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ${String(s % 60).padStart(2, "0")}s`;
  return `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`;
}

const LEVER_NAMES: Record<string, string> = {
  claims: "claims assist",
  deductions: "buyer deductions",
  // Before the delays line was taken out of the calculator.
  delays: "delays",
  demurrage: "demurrage and charges",
  time: "team time",
  audit: "carrier audit",
  // Before freight audit and carrier comparison became one line.
  carriers: "carrier audit",
};
const ASSUMPTION_NAMES: Record<string, string> = {
  cargoValue: "cargo value per load",
  freightCost: "freight cost per load",
  // Before the delays line was taken out of the calculator.
  delayedShare: "share of loads delayed",
  delayLossShare: "value lost on a delay",
  delayAvoidShare: "delay loss avoided",
  chargeShare: "share of loads charged",
  chargeAmount: "average charge",
  chargeAvoidShare: "charges avoided",
  auditShare: "freight recovered by audit",
  carrierShare: "freight saved at negotiation",
  claimShare: "share of loads with a claim",
  claimLossShare: "amount claimed",
  recoveryUplift: "extra settled per claim",
  deductionShare: "share of loads with a buyer deduction",
  deductionLossShare: "average buyer deduction",
  deductionAvoidShare: "deductions withdrawn or reduced",
  lossBorne: "their own claims record (loss borne)",
  lossPursued: "their own claims record (claimed)",
  lossCollected: "their own claims record (collected)",
  pursueTarget: "share of losses claimed with Suply",
  collectTarget: "collected per dollar claimed with Suply",
  adminHours: "follow-up hours per load",
  incidentHours: "hours saved per claim pack",
  hourlyCost: "cost of an hour",
};

const words = (v: unknown) => String(v ?? "").replace(/_/g, " ");

function describe(e: ActivityEntry): string {
  switch (e.e) {
    case "shipments":
      return `Set their volume to ${Number(e.v ?? 0).toLocaleString("en-GB")} a year`;
    case "lever":
      return `Opened the ${LEVER_NAMES[String(e.v)] ?? "savings"} breakdown`;
    case "assumption":
      return `Changed an assumption: ${ASSUMPTION_NAMES[String(e.v)] ?? words(e.v)}`;
    case "commodity":
      return `Changed the product to ${words(e.v)}`;
    case "mode":
      return `Changed the mode to ${words(e.v)}`;
    case "lane":
      return e.v === "own" ? "Entered a lane of their own for the pilot" : "Picked another lane";
    case "brief_email":
      return "Asked for the brief by email";
    case "pilot_request":
      return "Requested the pilot";
    case "share_copy":
      return "Copied the link to share";
    case "share_email":
      return "Opened an email to send it to a colleague";
    case "share_native":
      return "Shared it from their phone";
    case "assessment":
      return "Went to the assessment";
    case "call":
      return "Opened the booking calendar";
    case "lang_es":
      return "Switched to Spanish";
    case "example_cta":
      return "Clicked through from the example brief";
    case "example":
      return e.v === "importer" ? "Looked at the importer example" : "Looked at the exporter example";
    case "call_booked":
      return "Booked the call";
  }
}

/** Events that say more than reading: worth a fresh note to Barry. */
export const KEY_EVENTS = new Set<ActivityEventName>(["share_copy", "share_email", "share_native", "assessment", "call", "call_booked", "lang_es"]);

/** One line for an email subject: "3m 40s · read the brief, pilot plan". */
export function activityHeadline(a: Activity): string {
  const saw = a.sections.filter((s) => s === "brief" || s === "pilot" || s === "savings").map((s) => SECTIONS[s].replace(/^the /, ""));
  return [duration(a.seconds), saw.length ? `saw ${saw.join(", ")}` : ""].filter(Boolean).join(" · ");
}

/** The visit as rows for Barry's emails. */
export function activityHtml(a: Activity): string {
  const read = a.sections.map((s) => SECTIONS[s]).filter(Boolean);
  const steps = a.events.map(
    (e) => `<li><span style="color:#888;display:inline-block;min-width:52px">${escapeHtml(duration(e.t))}</span>${escapeHtml(describe(e))}</li>`,
  );
  return `<table style="width:100%;border-collapse:collapse;margin-bottom:8px;font-size:14px">
<tr><td style="padding:5px 12px 5px 0;color:#666;width:170px;vertical-align:top">Time on the page</td><td style="padding:5px 0">${escapeHtml(duration(a.seconds))}, scrolled ${a.scroll}% of the way down</td></tr>
${read.length ? `<tr><td style="padding:5px 12px 5px 0;color:#666;vertical-align:top">Reached</td><td style="padding:5px 0">${escapeHtml(read.join(", "))}</td></tr>` : ""}
</table>
${steps.length ? `<ul style="list-style:none;padding:0;margin:0 0 8px;font-size:14px;line-height:1.7">${steps.join("")}</ul>` : ""}`;
}
