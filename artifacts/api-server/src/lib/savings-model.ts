/**
 * Server copy of the website's savings model
 * (artifacts/suply-website/src/savings/model.ts): keep the two in step.
 * The report email recomputes every figure from the visitor's inputs, so what
 * is emailed always matches what the calculator showed, and never includes a
 * price.
 */
export type LeverId = "claims" | "deductions" | "demurrage" | "time" | "audit";
export const LEVERS: LeverId[] = ["claims", "deductions", "time", "demurrage", "audit"];

export const INPUT_KEYS = [
  "shipments",
  "cargoValue",
  "freightCost",
  "chargeShare",
  "chargeAmount",
  "chargeAvoidShare",
  "auditShare",
  "carrierShare",
  "claimShare",
  "claimLossShare",
  "recoveryUplift",
  "deductionShare",
  "deductionLossShare",
  "deductionAvoidShare",
  "adminHours",
  "incidentHours",
  "hourlyCost",
] as const;
export type InputKey = (typeof INPUT_KEYS)[number];

/** The exporter's own claims record for the last 12 months (USD), and the step up they chose (shares). Optional. */
export const CLAIM_KEYS = ["lossBorne", "lossPursued", "lossCollected", "pursueTarget", "collectTarget"] as const;
export type ClaimKey = (typeof CLAIM_KEYS)[number];

export type SavingsInputs = Record<InputKey, number> & Partial<Record<ClaimKey, number>>;

/** Inputs added after pages were already open: a page that predates them is given the site's default. */
const LATER_DEFAULTS: Partial<Record<InputKey, number>> = {
  deductionShare: 0.05,
  deductionLossShare: 0.1,
  deductionAvoidShare: 0.1,
};

/** Inputs that are shares (0–1); the rest are counts, money or hours. */
export const SHARE_KEYS = new Set<InputKey>([
  "chargeShare",
  "chargeAvoidShare",
  "auditShare",
  "carrierShare",
  "claimShare",
  "claimLossShare",
  "recoveryUplift",
  "deductionShare",
  "deductionLossShare",
  "deductionAvoidShare",
]);

const MAX: Partial<Record<InputKey, number>> = {
  shipments: 1_000_000,
  cargoValue: 100_000_000,
  freightCost: 10_000_000,
  chargeAmount: 1_000_000,
  adminHours: 10_000,
  incidentHours: 10_000,
  hourlyCost: 1_000_000,
};

/** Validate raw inputs; returns null if any is missing or out of range. */
export function parseInputs(raw: unknown): SavingsInputs | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const out = {} as SavingsInputs;
  for (const k of INPUT_KEYS) {
    const v = r[k] === undefined ? LATER_DEFAULTS[k] : r[k];
    if (typeof v !== "number" || !Number.isFinite(v) || v < 0) return null;
    const max = SHARE_KEYS.has(k) ? 1 : (MAX[k] ?? 1_000_000);
    if (v > max) return null;
    out[k] = v;
  }
  // The claims record is kept only when every figure in it is a sensible number.
  for (const k of CLAIM_KEYS) {
    const v = r[k];
    if (v === undefined) continue;
    const max = k === "pursueTarget" || k === "collectTarget" ? 1 : 10_000_000_000;
    if (typeof v !== "number" || !Number.isFinite(v) || v < 0 || v > max) return null;
    out[k] = v;
  }
  return out;
}

const toCents = (share: number) => Math.round(share * 100);

export interface OwnClaims {
  lost: number;
  pursued: number;
  collected: number;
  pursueToday: number;
  collectToday: number;
  recoveredToday: number;
  pursue: number;
  collect: number;
  recovered: number;
  collectedWith: number;
  extra: number;
}

/** Same split as the site: a step up shared between claiming more and collecting more per claim. */
function targetsFor(pursueToday: number, collectToday: number, recovered: number): { pursue: number; collect: number } {
  const t = Math.min(1, Math.max(0, recovered));
  if (pursueToday > 0 && collectToday > 0) {
    const k = Math.sqrt(t / (pursueToday * collectToday));
    const pursue = Math.min(1, pursueToday * k);
    return { pursue, collect: Math.min(1, t / pursue) };
  }
  if (pursueToday > 0) {
    const pursue = Math.max(pursueToday, t);
    return { pursue, collect: pursue > 0 ? Math.min(1, t / pursue) : 0 };
  }
  const both = Math.sqrt(t);
  return { pursue: both, collect: both };
}

/** The visitor's own claims record, when all three figures are in and add up (see the site's model). */
export function ownClaims(i: Partial<Record<ClaimKey, number>>): OwnClaims | null {
  const { lossBorne: lost, lossPursued: pursued, lossCollected: collected } = i;
  if (lost === undefined || pursued === undefined || collected === undefined || lost <= 0) return null;
  if (pursued > lost || collected > pursued) return null;
  const pursueToday = pursued / lost;
  const collectToday = pursued > 0 ? collected / pursued : 0;
  const recoveredToday = collected / lost;
  const step = targetsFor(pursueToday, collectToday, Math.min(1, toCents(recoveredToday) / 100 + 0.05));
  const pursue = Math.min(1, Math.max(pursueToday, i.pursueTarget ?? step.pursue));
  const collect = Math.min(1, Math.max(collectToday, i.collectTarget ?? step.collect));
  const collectedWith = lost * pursue * collect;
  return {
    lost,
    pursued,
    collected,
    pursueToday,
    collectToday,
    recoveredToday,
    pursue,
    collect,
    recovered: pursue * collect,
    collectedWith,
    extra: Math.max(0, collectedWith - collected),
  };
}

export function computeSavings(i: SavingsInputs) {
  const n = i.shipments;
  const claims = n * i.claimShare;
  const own = ownClaims(i);
  const levers: Record<LeverId, number> = {
    claims: own ? own.extra : claims * i.cargoValue * i.claimLossShare * i.recoveryUplift,
    deductions: n * i.deductionShare * i.cargoValue * i.deductionLossShare * i.deductionAvoidShare,
    time: n * i.hourlyCost * i.adminHours + claims * i.incidentHours * i.hourlyCost,
    demurrage: n * i.chargeShare * i.chargeAmount * i.chargeAvoidShare,
    // Carrier audit: bills checked against the facts, plus carrier performance taken into rate talks.
    audit: n * i.freightCost * (i.auditShare + i.carrierShare),
  };
  const total = LEVERS.reduce((s, id) => s + levers[id], 0);
  return { levers, total, perShipment: n > 0 ? total / n : 0 };
}
