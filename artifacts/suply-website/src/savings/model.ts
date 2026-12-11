/**
 * One savings model for the whole site: the "Calculate savings" calculator and
 * the tailored view both use it. It shows where Suply finds value in a
 * shipper's operation (claims assist, buyer deductions, team time,
 * demurrage, freight audit and carrier performance) and never Suply's price,
 * so there is no cost, net or ROI here.
 *
 * Every default is a deliberately conservative assumption, labelled as such on
 * the page and editable by the visitor. None of them is a claim about a
 * specific company.
 */
import { COMMODITIES } from "../personalisation/commodities";
import type { CommodityId, Mode } from "../personalisation/types";

export type LeverId = "claims" | "deductions" | "demurrage" | "time" | "audit" | "carriers";
/** Claims assist and buyer deductions first, then the team time they save: that is where full shipment evidence is worth most. */
export const LEVERS: LeverId[] = ["claims", "deductions", "time", "demurrage", "audit", "carriers"];

export interface SavingsInputs {
  /** Loads per year: containers, air shipments or truckloads. */
  shipments: number;
  /** Cargo value per load, USD. */
  cargoValue: number;
  /** Freight cost per load, USD. */
  freightCost: number;

  /** Share of loads that incur demurrage, detention, storage or waiting charges. */
  chargeShare: number;
  /** Average charge when it happens, USD. */
  chargeAmount: number;
  /** Share of those charges avoided or successfully disputed. */
  chargeAvoidShare: number;

  /** Share of freight spend recovered by checking charges against events. */
  auditShare: number;

  /** Improvement on freight spend from performance data at negotiation. */
  carrierShare: number;

  /** Share of loads with a claim against a carrier or insurer. */
  claimShare: number;
  /** Average amount claimed, as a share of cargo value. */
  claimLossShare: number;
  /**
   * Extra share of the amount claimed that is settled, because a complete
   * evidence pack goes in within the carrier's notice window. Carriers settle
   * for a fraction of the goods' value, so this is points, not a multiple.
   */
  recoveryUplift: number;

  /** Share of loads where the buyer deducts from the invoice for arrival condition. */
  deductionShare: number;
  /** Average deduction, as a share of cargo value. */
  deductionLossShare: number;
  /** Share of the deducted value withdrawn or reduced once the evidence is on the table. */
  deductionAvoidShare: number;

  /**
   * The exporter's own claims record for the last 12 months, in USD. When all
   * three are in and add up, claims assist uses them instead of the shares
   * above (see ownClaims). Count only money the exporter keeps.
   */
  /** Cargo loss the business bore: uninsured, deductibles and unpaid, after salvage, before carrier recoveries. */
  lossBorne?: number;
  /** Of that, the value of the claims submitted. */
  lossPursued?: number;
  /** Of that, the money actually collected and kept. */
  lossCollected?: number;
  /** With Suply: the share of loss value claimed. */
  pursueTarget?: number;
  /** With Suply: the amount collected per dollar claimed. */
  collectTarget?: number;

  /** Hours of follow-up saved per load: tracking, chasing, reporting. */
  adminHours: number;
  /** Hours saved compiling each claim pack: days by hand, minutes with Suply. */
  incidentHours: number;
  /** Cost of an hour of the team's time, USD. */
  hourlyCost: number;
}

/**
 * Conservative defaults by mode. Shares are fractions (0.15 = 15%).
 * Charges: exporters mostly carry origin storage, plug-in and detention; the
 * buyer usually carries destination demurrage.
 * Delay itself isn't a line: carriers don't pay for it, and what a delay does
 * cost the exporter is already counted as a claim, a deduction or a charge.
 */
const BY_MODE: Record<Mode, Pick<SavingsInputs, "freightCost" | "chargeShare" | "chargeAmount">> = {
  ocean: { freightCost: 4000, chargeShare: 0.1, chargeAmount: 300 },
  air: { freightCost: 6000, chargeShare: 0.05, chargeAmount: 150 },
  road: { freightCost: 1500, chargeShare: 0.05, chargeAmount: 100 },
};

/** Used when a commodity has no typical load size for the mode. */
const FALLBACK_CARGO_VALUE: Record<Mode, number> = { ocean: 25000, air: 20000, road: 20000 };

/**
 * Claims default to a little over 1% of cargo value a year (3% of loads, about
 * 40% of the load each), in line with what large reefer exporters see. Suply
 * doesn't add to that pool; it settles more of it (10 points more of the
 * amount claimed) and compiles each pack in minutes instead of days.
 * Audit and carrier comparison are deliberately small: the data supports a
 * negotiation or a dispute, it isn't a rate cut.
 */
const SHARED = {
  chargeAvoidShare: 0.15,
  auditShare: 0.001,
  carrierShare: 0.001,
  claimShare: 0.03,
  claimLossShare: 0.4,
  recoveryUplift: 0.1,
  deductionShare: 0.05,
  deductionLossShare: 0.1,
  deductionAvoidShare: 0.1,
  adminHours: 0.1,
  incidentHours: 16,
  hourlyCost: 25,
} as const;

export const DEFAULT_SHIPMENTS = 100;

export function defaultCargoValue(commodity: CommodityId, mode: Mode): number {
  const preset = COMMODITIES[commodity];
  const units = preset.unitsPerLoad[mode];
  return units > 0 ? Math.round(units * preset.valuePerUnit) : FALLBACK_CARGO_VALUE[mode];
}

export function defaultInputs(commodity: CommodityId, mode: Mode, shipments = DEFAULT_SHIPMENTS): SavingsInputs {
  return {
    shipments,
    cargoValue: defaultCargoValue(commodity, mode),
    ...BY_MODE[mode],
    ...SHARED,
  };
}

/** The defaults that depend on the commodity or mode, for re-applying after a switch. */
export function contextDefaults(commodity: CommodityId, mode: Mode): Partial<SavingsInputs> {
  return { cargoValue: defaultCargoValue(commodity, mode), ...BY_MODE[mode] };
}

/** The visitor's own claims record, as stored with their other numbers. */
export const CLAIM_RECORD_KEYS = ["lossBorne", "lossPursued", "lossCollected", "pursueTarget", "collectTarget"] as const;
export type ClaimRecordKey = (typeof CLAIM_RECORD_KEYS)[number];

/** What a visitor changed on the page: any input but the volume, which is kept on its own. */
export type Assumptions = Partial<Omit<SavingsInputs, "shipments">>;
export type AssumptionKey = keyof Assumptions;

/** Defaults that belong to one commodity and mode: dropped when either changes. */
export const CONTEXT_KEYS: AssumptionKey[] = ["cargoValue", "freightCost", "chargeShare", "chargeAmount"];

/** The figures every page and email works from: conservative defaults, then the visitor's own numbers. */
export function inputsFor(commodity: CommodityId, mode: Mode, shipments: number, assumptions?: Assumptions): SavingsInputs {
  const own = Object.fromEntries(
    Object.entries(assumptions ?? {}).filter(([, v]) => typeof v === "number" && Number.isFinite(v) && v >= 0),
  ) as Assumptions;
  return { ...defaultInputs(commodity, mode, shipments), ...own, shipments };
}

/** Each step up the visitor can choose: 5¢, 10¢ and 15¢ more of every dollar lost. */
export const CLAIM_STEPS = [0.05, 0.1, 0.15];

export interface OwnClaims {
  lost: number;
  pursued: number;
  collected: number;
  /** Today: share of loss claimed, collected per dollar claimed, and collected per dollar lost. */
  pursueToday: number;
  collectToday: number;
  recoveredToday: number;
  /** With Suply, never below today. */
  pursue: number;
  collect: number;
  recovered: number;
  collectedWith: number;
  /** What Suply adds: the extra the exporter collects and keeps. */
  extra: number;
}

const isAmount = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v >= 0;

/** Why the three figures don't add up, or null when they do (or aren't all in yet). */
export function claimsProblem(x: Pick<SavingsInputs, "lossBorne" | "lossPursued" | "lossCollected">): "overLoss" | "overClaimed" | null {
  const { lossBorne: lost, lossPursued: pursued, lossCollected: collected } = x;
  if (isAmount(lost) && isAmount(pursued) && pursued > lost) return "overLoss";
  if (isAmount(pursued) && isAmount(collected) && collected > pursued) return "overClaimed";
  return null;
}

/**
 * How a step up splits between claiming more of the loss and collecting more
 * per claim: evenly, in proportion to where each stands today.
 */
export function targetsFor(pursueToday: number, collectToday: number, recovered: number): { pursue: number; collect: number } {
  const t = clamp01(recovered);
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

/** Collected per dollar lost, to the cent: the figure the visitor reads and chooses from. */
export const toCents = (share: number) => Math.round(share * 100);

/**
 * The visitor's own claims record, once all three figures are in and add up.
 * Until they choose otherwise, Suply is taken to add one step (5¢ of every
 * dollar lost); nothing is ever modelled below today.
 */
export function ownClaims(x: Pick<SavingsInputs, ClaimRecordKey>): OwnClaims | null {
  const { lossBorne: lost, lossPursued: pursued, lossCollected: collected } = x;
  if (!isAmount(lost) || !isAmount(pursued) || !isAmount(collected) || lost <= 0) return null;
  if (claimsProblem(x)) return null;
  const pursueToday = pursued / lost;
  const collectToday = pursued > 0 ? collected / pursued : 0;
  const recoveredToday = collected / lost;
  const step = targetsFor(pursueToday, collectToday, Math.min(1, toCents(recoveredToday) / 100 + CLAIM_STEPS[0]));
  const pursue = Math.min(1, Math.max(pursueToday, isAmount(x.pursueTarget) ? x.pursueTarget : step.pursue));
  const collect = Math.min(1, Math.max(collectToday, isAmount(x.collectTarget) ? x.collectTarget : step.collect));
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

export interface SavingsResult {
  levers: Record<LeverId, number>;
  total: number;
  perShipment: number;
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, Number.isFinite(n) ? n : 0));
const pos = (n: number) => Math.max(0, Number.isFinite(n) ? n : 0);

export function computeSavings(raw: SavingsInputs): SavingsResult {
  const n = pos(raw.shipments);
  const value = pos(raw.cargoValue);
  const freight = pos(raw.freightCost);
  const claims = n * clamp01(raw.claimShare);
  const own = ownClaims(raw);
  const levers: Record<LeverId, number> = {
    // The exporter's own record when they gave it; otherwise the shares, each capped at 100%,
    // so recovery never exceeds the amount claimed.
    claims: own ? own.extra : claims * value * clamp01(raw.claimLossShare) * clamp01(raw.recoveryUplift),
    // A deduction overturned is not also claimed: each carton counts once.
    deductions: n * clamp01(raw.deductionShare) * value * clamp01(raw.deductionLossShare) * clamp01(raw.deductionAvoidShare),
    time: n * pos(raw.hourlyCost) * pos(raw.adminHours) + claims * pos(raw.incidentHours) * pos(raw.hourlyCost),
    demurrage: n * clamp01(raw.chargeShare) * pos(raw.chargeAmount) * clamp01(raw.chargeAvoidShare),
    // Freight audit: invoices checked against the agreement, the tariffs and the facts.
    audit: n * freight * clamp01(raw.auditShare),
    // Carrier review: each carrier's real performance taken into rate talks.
    carriers: n * freight * clamp01(raw.carrierShare),
  };
  const total = LEVERS.reduce((sum, id) => sum + levers[id], 0);
  return { levers, total, perShipment: n > 0 ? total / n : 0 };
}
