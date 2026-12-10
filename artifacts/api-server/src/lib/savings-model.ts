/**
 * Server copy of the website's savings model
 * (artifacts/suply-website/src/savings/model.ts): keep the two in step.
 * The report email recomputes every figure from the visitor's inputs, so what
 * is emailed always matches what the calculator showed, and never includes a
 * price.
 */
export type LeverId = "delays" | "demurrage" | "audit" | "carriers" | "claims";
export const LEVERS: LeverId[] = ["delays", "demurrage", "audit", "carriers", "claims"];

export const INPUT_KEYS = [
  "shipments",
  "cargoValue",
  "freightCost",
  "delayedShare",
  "delayLossShare",
  "delayAvoidShare",
  "chargeShare",
  "chargeAmount",
  "chargeAvoidShare",
  "auditShare",
  "carrierShare",
  "claimShare",
  "claimLossShare",
  "recoveryUplift",
  "claimHours",
  "hourlyCost",
] as const;
export type InputKey = (typeof INPUT_KEYS)[number];
export type SavingsInputs = Record<InputKey, number>;

/** Inputs that are shares (0–1); the rest are counts, money or hours. */
export const SHARE_KEYS = new Set<InputKey>([
  "delayedShare",
  "delayLossShare",
  "delayAvoidShare",
  "chargeShare",
  "chargeAvoidShare",
  "auditShare",
  "carrierShare",
  "claimShare",
  "claimLossShare",
  "recoveryUplift",
]);

const MAX: Partial<Record<InputKey, number>> = {
  shipments: 1_000_000,
  cargoValue: 100_000_000,
  freightCost: 10_000_000,
  chargeAmount: 1_000_000,
  claimHours: 1_000_000,
  hourlyCost: 1_000_000,
};

/** Validate raw inputs; returns null if any is missing or out of range. */
export function parseInputs(raw: unknown): SavingsInputs | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const out = {} as SavingsInputs;
  for (const k of INPUT_KEYS) {
    const v = r[k];
    if (typeof v !== "number" || !Number.isFinite(v) || v < 0) return null;
    const max = SHARE_KEYS.has(k) ? 1 : (MAX[k] ?? 1_000_000);
    if (v > max) return null;
    out[k] = v;
  }
  return out;
}

export function computeSavings(i: SavingsInputs) {
  const n = i.shipments;
  const levers: Record<LeverId, number> = {
    delays: n * i.delayedShare * i.cargoValue * i.delayLossShare * i.delayAvoidShare,
    demurrage: n * i.chargeShare * i.chargeAmount * i.chargeAvoidShare,
    audit: n * i.freightCost * i.auditShare,
    carriers: n * i.freightCost * i.carrierShare,
    claims: n * i.claimShare * (i.cargoValue * i.claimLossShare * i.recoveryUplift + i.claimHours * i.hourlyCost),
  };
  const total = LEVERS.reduce((s, id) => s + levers[id], 0);
  return { levers, total, perShipment: n > 0 ? total / n : 0 };
}
