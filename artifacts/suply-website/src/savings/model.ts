/**
 * One savings model for the whole site: the "Calculate savings" calculator and
 * the tailored view both use it. It shows where Suply finds value in a
 * shipper's operation (delays, demurrage, freight audit, carrier performance
 * and claims) and never Suply's price, so there is no cost, net or ROI here.
 *
 * Every default is a deliberately conservative assumption, labelled as such on
 * the page and editable by the visitor. None of them is a claim about a
 * specific company.
 */
import { COMMODITIES } from "../personalisation/commodities";
import type { CommodityId, Mode } from "../personalisation/types";

export type LeverId = "delays" | "demurrage" | "audit" | "carriers" | "claims";
export const LEVERS: LeverId[] = ["delays", "demurrage", "audit", "carriers", "claims"];

export interface SavingsInputs {
  /** Loads per year: containers, air shipments or truckloads. */
  shipments: number;
  /** Cargo value per load, USD. */
  cargoValue: number;
  /** Freight cost per load, USD. */
  freightCost: number;

  /** Share of loads delayed enough to cost value. */
  delayedShare: number;
  /** Value lost on a delayed load (downgrades, shorter shelf life), as a share of cargo value. */
  delayLossShare: number;
  /** Share of that loss avoided by acting early. */
  delayAvoidShare: number;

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

  /** Share of loads with a claim. */
  claimShare: number;
  /** Average loss per claim, as a share of cargo value. */
  claimLossShare: number;
  /** Extra share of each claim recovered with per-shipment evidence. */
  recoveryUplift: number;
  /** Hours saved compiling evidence for each claim. */
  claimHours: number;
  /** Cost of an hour of the team's time, USD. */
  hourlyCost: number;
}

/** Conservative defaults by mode. Shares are fractions (0.15 = 15%). */
const BY_MODE: Record<Mode, Pick<SavingsInputs, "freightCost" | "delayedShare" | "chargeShare" | "chargeAmount">> = {
  ocean: { freightCost: 4000, delayedShare: 0.15, chargeShare: 0.2, chargeAmount: 600 },
  air: { freightCost: 6000, delayedShare: 0.1, chargeShare: 0.1, chargeAmount: 200 },
  road: { freightCost: 1500, delayedShare: 0.05, chargeShare: 0.1, chargeAmount: 150 },
};

/** Used when a commodity has no typical load size for the mode. */
const FALLBACK_CARGO_VALUE: Record<Mode, number> = { ocean: 25000, air: 20000, road: 20000 };

const SHARED = {
  delayLossShare: 0.05,
  delayAvoidShare: 0.25,
  chargeAvoidShare: 0.25,
  auditShare: 0.01,
  carrierShare: 0.01,
  claimShare: 0.02,
  claimLossShare: 0.25,
  recoveryUplift: 0.2,
  claimHours: 4,
  hourlyCost: 50,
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
  const levers: Record<LeverId, number> = {
    delays: n * clamp01(raw.delayedShare) * value * clamp01(raw.delayLossShare) * clamp01(raw.delayAvoidShare),
    demurrage: n * clamp01(raw.chargeShare) * pos(raw.chargeAmount) * clamp01(raw.chargeAvoidShare),
    audit: n * freight * clamp01(raw.auditShare),
    carriers: n * freight * clamp01(raw.carrierShare),
    // Both shares are capped at 100%, so recovery never exceeds the loss.
    claims:
      n *
      clamp01(raw.claimShare) *
      (value * clamp01(raw.claimLossShare) * clamp01(raw.recoveryUplift) + pos(raw.claimHours) * pos(raw.hourlyCost)),
  };
  const total = LEVERS.reduce((sum, id) => sum + levers[id], 0);
  return { levers, total, perShipment: n > 0 ? total / n : 0 };
}
