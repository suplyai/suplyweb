/**
 * An illustrative shipment for the visitor's lane: milestones, simulated
 * readings and one example incident per question. Nothing here is the
 * visitor's data; the UI labels it as an example throughout.
 */
import type { CommodityPreset } from "./commodities";
import { legHours, type Place } from "./geo";
import type { LaneOption } from "./resolve";
import type { Mode } from "./types";

export type MilestoneId =
  | "stuffed"
  | "gate_in"
  | "loaded"
  | "departed"
  | "hub_arrived"
  | "hub_loaded"
  | "hub_departed"
  | "arrived"
  | "discharged"
  | "gate_out"
  | "delivered";

export interface Milestone {
  id: MilestoneId;
  t: number; // hours from start
  place: Place | null;
}

export type ScenarioId = "preloading" | "missed_connection" | "transshipment_dwell" | "receiver_report";

export interface Reading {
  t: number;
  c: number;
}

export interface Interval {
  from: number;
  to: number;
}

export interface Scenario {
  id: ScenarioId;
  mode: Mode;
  milestones: Milestone[];
  readings: Reading[];
  /** Spans where readings are outside the agreed range. */
  excursions: Array<Interval & { peak: number }>;
  /** The window the answer is about. */
  focus: Interval;
  total: number;
  plannedArrival: number;
  actualArrival: number;
  /** Hub (or destination port) dwell, planned and actual, in hours. */
  dwell: { planned: number; actual: number; at: Place | null } | null;
  range: [number, number];
}

export function scenariosFor(mode: Mode): ScenarioId[] {
  if (mode === "road") return ["preloading", "receiver_report"];
  return ["preloading", "missed_connection", "transshipment_dwell", "receiver_report"];
}

/** Small deterministic noise so the example renders the same everywhere. */
function noise(seed: number): (t: number) => number {
  return (t: number) => {
    const x = Math.sin((t + 1) * 12.9898 + seed * 78.233) * 43758.5453;
    return x - Math.floor(x) - 0.5;
  };
}

function bumpShape(t: number, a: number, b: number): number {
  if (t <= a || t >= b) return 0;
  const len = b - a;
  const rise = Math.min(len * 0.3, 3);
  if (t < a + rise) return (t - a) / rise;
  if (t > b - rise) return (b - t) / rise;
  return 1;
}

const DEFAULT_LEG = { ocean: 17 * 24, air: 9, road: 30 } as const;

function leg(a: Place | null, b: Place | null, mode: Mode): number {
  return a && b ? legHours(a, b, mode) : DEFAULT_LEG[mode];
}

export function buildScenario(id: ScenarioId, lane: LaneOption | null, mode: Mode, preset: CommodityPreset): Scenario {
  const origin = lane?.origin ?? null;
  const dest = lane?.destination ?? null;
  const hub = mode === "road" ? null : lane?.hub ?? null;
  const ms: Milestone[] = [];
  const push = (mid: MilestoneId, t: number, place: Place | null) => ms.push({ id: mid, t: Math.round(t), place });

  const ocean = mode === "ocean";
  const air = mode === "air";
  let dwell: Scenario["dwell"] = null;
  let plannedArrival = 0;

  push("stuffed", 0, null);
  if (mode === "road") {
    push("departed", 3, origin);
    const arrive = 3 + leg(origin, dest, mode);
    push("arrived", arrive, dest);
    push("delivered", arrive + 3, null);
    plannedArrival = arrive;
  } else {
    const gateIn = ocean ? 9 : 7;
    let loaded = ocean ? 30 : 13;
    if (id === "missed_connection" && !hub) loaded += ocean ? 7 * 24 : 22; // rolled to the next sailing
    const departed = loaded + (ocean ? 4 : 1);
    push("gate_in", gateIn, origin);
    push("loaded", loaded, origin);
    push("departed", departed, origin);
    let arrive: number;
    if (hub) {
      const leg1 = leg(origin, hub, mode);
      const leg2 = leg(hub, dest, mode);
      const hubIn = departed + leg1;
      const plannedDwell = ocean ? 48 : 5;
      let actualDwell = plannedDwell;
      if (id === "missed_connection") actualDwell = ocean ? plannedDwell + 6 * 24 : plannedDwell + 22;
      if (id === "transshipment_dwell") actualDwell = ocean ? 76 : 14;
      const hubLoaded = hubIn + actualDwell - (ocean ? 6 : 1);
      const hubOut = hubIn + actualDwell;
      push("hub_arrived", hubIn, hub);
      push("hub_loaded", hubLoaded, hub);
      push("hub_departed", hubOut, hub);
      arrive = hubOut + leg2;
      plannedArrival = (ocean ? 34 : 14) + leg1 + plannedDwell + leg2;
      dwell = { planned: plannedDwell, actual: actualDwell, at: hub };
    } else {
      arrive = departed + leg(origin, dest, mode);
      plannedArrival = (ocean ? 34 : 14) + leg(origin, dest, mode);
    }
    push("arrived", arrive, dest);
    const discharged = arrive + (ocean ? 10 : 2);
    push("discharged", discharged, dest);
    const plannedPortDwell = ocean ? 26 : 5;
    const portDwell = id === "transshipment_dwell" && !hub ? (ocean ? 70 : 16) : plannedPortDwell;
    if (!hub && id === "transshipment_dwell") dwell = { planned: plannedPortDwell, actual: portDwell, at: dest };
    const gateOut = discharged + portDwell;
    push("gate_out", gateOut, dest);
    push("delivered", gateOut + (ocean ? 14 : 6), null);
  }

  const at = (mid: MilestoneId) => ms.find((m) => m.id === mid)?.t ?? 0;
  const total = ms[ms.length - 1].t + (air ? 2 : 6);
  const [lo, hi] = preset.range;
  const width = hi - lo;
  const amp = Math.min(0.22, width * 0.12);
  const n = noise(preset.setpoint * 3 + (ocean ? 1 : air ? 2 : 3));

  // Incident windows per question.
  const bumps: Array<{ a: number; b: number; peak: number }> = [];
  let focus: Interval = { from: 0, to: total };
  const over = (k: number) => hi + Math.max(0.8, width * 0.6) * k;
  if (id === "preloading") {
    const g = at(mode === "road" ? "stuffed" : "gate_in");
    const l = at(mode === "road" ? "departed" : "loaded");
    const a = mode === "road" ? 0.5 : g + (air ? 1 : 3);
    const b = mode === "road" ? 2.6 : Math.min(l - 1, a + (air ? 3.5 : 7.5));
    bumps.push({ a, b, peak: over(1.25) });
    focus = { from: Math.max(0, g - (air ? 1 : 3)), to: l + (air ? 2 : 6) };
  } else if (id === "missed_connection") {
    focus = hub ? { from: at("hub_arrived") - (air ? 2 : 12), to: at("hub_departed") + (air ? 2 : 12) } : { from: at("gate_in") - 2, to: at("departed") + (air ? 2 : 12) };
  } else if (id === "transshipment_dwell") {
    const a0 = hub ? at("hub_arrived") : at("discharged");
    const b0 = hub ? at("hub_departed") : at("gate_out");
    const a = a0 + (air ? 4 : 30);
    bumps.push({ a, b: a + (air ? 2.6 : 3.8), peak: over(0.7) });
    focus = { from: a0 - (air ? 1 : 8), to: b0 + (air ? 1 : 8) };
  } else if (id === "receiver_report") {
    const end = at("delivered");
    const a = mode === "road" ? end - 9 : at("gate_out") + 1;
    bumps.push({ a, b: end + (air ? 0.5 : 2), peak: over(2.2) });
    focus = { from: at(mode === "road" ? "departed" : "arrived") - (air ? 2 : 24), to: total };
  }

  const step = air ? 0.25 : mode === "road" ? 0.5 : 1;
  const readings: Reading[] = [];
  for (let t = 0; t <= total + 1e-9; t += step) {
    // Pull-down from slightly warm at stuffing, then steady at the setpoint.
    let c = preset.setpoint + Math.max(0, 0.7 * width * (1 - t / (air ? 2 : 6))) + n(t) * amp;
    for (const k of bumps) {
      const s = bumpShape(t, k.a, k.b);
      if (s > 0) c = c + (k.peak - c) * s + n(t * 1.7) * amp * 0.5 * s;
    }
    readings.push({ t: Math.round(t * 100) / 100, c: Math.round(c * 100) / 100 });
  }

  const excursions: Scenario["excursions"] = [];
  let cur: (Interval & { peak: number }) | null = null;
  for (const r of readings) {
    const out = r.c > hi || r.c < lo;
    if (out && !cur) cur = { from: r.t, to: r.t, peak: r.c };
    else if (out && cur) {
      cur.to = r.t;
      if (Math.abs(r.c - preset.setpoint) > Math.abs(cur.peak - preset.setpoint)) cur.peak = r.c;
    } else if (!out && cur) {
      // Ignore the warm minutes right after stuffing (pull-down).
      if (cur.from > 0.5 || cur.to - cur.from > 3) excursions.push(cur);
      cur = null;
    }
  }
  if (cur) excursions.push(cur);

  return {
    id,
    mode,
    milestones: ms,
    readings,
    excursions,
    focus,
    total,
    plannedArrival,
    actualArrival: at("arrived"),
    dwell,
    range: preset.range,
  };
}

export function formatDuration(hours: number, lang: "en" | "es"): string {
  const totalMin = Math.round(hours * 60);
  const d = Math.floor(totalMin / (24 * 60));
  const h = Math.floor((totalMin % (24 * 60)) / 60);
  const m = totalMin % 60;
  const parts: string[] = [];
  if (d) parts.push(lang === "es" ? `${d} d` : `${d}d`);
  if (h) parts.push(lang === "es" ? `${h} h` : `${h}h`);
  if (m && !d) parts.push(lang === "es" ? `${m} min` : `${m}m`);
  return parts.join(" ") || (lang === "es" ? "0 min" : "0m");
}

/** Clock label: the example starts on day 1 at 06:00. */
export function clockLabel(t: number, lang: "en" | "es"): string {
  const abs = t + 6;
  const day = Math.floor(abs / 24) + 1;
  const hh = Math.floor(abs % 24);
  const mm = Math.round((abs % 1) * 60) % 60;
  const time = `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
  return lang === "es" ? `Día ${day}, ${time}` : `Day ${day}, ${time}`;
}
