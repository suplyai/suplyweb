export const commodityCodes = ["flowers"] as const;

export type CommodityCode = (typeof commodityCodes)[number];

export const commodities: Record<
  CommodityCode,
  { label: string; proposalTrack: string }
> = {
  flowers: {
    label: "Flowers",
    proposalTrack: "flowers-air-freight",
  },
};

export function commodityLabel(
  commodity: string | null | undefined,
  legacyIndustry?: string | null,
): string {
  if (commodity && commodity in commodities) {
    return commodities[commodity as CommodityCode].label;
  }
  return legacyIndustry?.trim() || "—";
}