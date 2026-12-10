/**
 * Where each product is grown for export, and where each market usually buys
 * it. A visitor who chooses what they ship without a website is placed on the
 * lane with this: in a country that grows the product, the cargo leaves from
 * their nearest port; anywhere else, it arrives there from the product's
 * main supplier. Both ends are theirs to change, so this only has to be a
 * sensible first guess. Country names as geo.ts has them.
 */
import { regionOf, type Region } from "./geo";
import type { CommodityId } from "./types";

/** Shipped from anywhere: whoever chooses it is taken to be sending it. */
const ANYWHERE = new Set<CommodityId>(["pharma", "other"]);

const GROWN_IN: Record<Exclude<CommodityId, "pharma" | "other">, string[]> = {
  bananas: ["Ecuador", "Colombia", "Costa Rica", "Guatemala", "Honduras", "Panama", "Peru", "Mexico", "Dominican Republic", "Philippines", "Brazil"],
  pineapples: ["Costa Rica", "Philippines", "Ecuador", "Panama", "Honduras", "Guatemala", "Mexico", "Colombia", "Thailand"],
  avocados: ["Peru", "Mexico", "Colombia", "Chile", "Kenya", "South Africa", "Spain", "Morocco", "Dominican Republic", "New Zealand", "Guatemala"],
  mangoes: ["Peru", "Ecuador", "Brazil", "Mexico", "India", "Thailand", "Philippines", "Guatemala", "Kenya", "Dominican Republic"],
  citrus: ["South Africa", "Spain", "Morocco", "Turkey", "Chile", "Peru", "Argentina", "Uruguay", "Mexico", "United States", "China", "Italy"],
  grapes: ["Chile", "Peru", "South Africa", "Italy", "Spain", "Turkey", "India", "Mexico", "United States", "Brazil", "China", "Argentina"],
  berries: ["Peru", "Chile", "Mexico", "Morocco", "Spain", "South Africa", "Colombia", "Argentina", "Uruguay", "United States", "Canada", "Netherlands", "Poland", "New Zealand"],
  cherries: ["Chile", "Argentina", "United States", "Canada", "Turkey", "Spain", "Italy", "New Zealand"],
  apples_pears: ["Chile", "Argentina", "South Africa", "New Zealand", "United States", "Italy", "Poland", "Netherlands", "Belgium", "France", "Spain", "Germany", "China"],
  vegetables: ["Peru", "Mexico", "Guatemala", "Ecuador", "Kenya", "Ethiopia", "Morocco", "Spain", "Netherlands", "Belgium", "France", "Italy", "Poland", "Germany", "Turkey", "China", "United States", "Canada"],
  flowers: ["Colombia", "Ecuador", "Kenya", "Ethiopia", "Netherlands"],
  shrimp: ["Ecuador", "India", "Vietnam", "Thailand", "China", "Mexico", "Honduras", "Nicaragua", "Peru"],
  fish: ["Norway", "Chile", "United Kingdom", "Peru", "Ecuador", "Vietnam", "China", "Japan", "New Zealand", "Canada", "United States", "Spain", "Morocco", "India", "Thailand", "Russia"],
  meat: ["Brazil", "Argentina", "Uruguay", "Paraguay", "United States", "Canada", "New Zealand", "Netherlands", "Germany", "Spain", "Poland", "France", "United Kingdom", "Mexico", "Chile"],
  dairy: ["New Zealand", "Netherlands", "Germany", "France", "Belgium", "United Kingdom", "Poland", "United States", "Argentina", "Uruguay"],
};

/** Whether a visitor in this country who chooses this product is likely sending it, not receiving it. */
export function growsIn(commodity: CommodityId, country: string): boolean {
  if (ANYWHERE.has(commodity)) return true;
  return GROWN_IN[commodity as keyof typeof GROWN_IN].includes(country);
}

type Markets = Partial<Record<Region, string>> & { default: string };
const AMERICAS_NORTH: Region[] = ["north_america_east", "north_america_west"];
const EUROPE: Region[] = ["north_europe", "mediterranean", "black_sea_russia"];
const each = (regions: Region[], country: string) => Object.fromEntries(regions.map((r) => [r, country])) as Partial<Record<Region, string>>;

/** Where each market usually buys the product: bananas into the US from Guatemala, flowers into Europe from Kenya. */
const SUPPLIER: Record<CommodityId, Markets> = {
  bananas: { default: "Ecuador", ...each(AMERICAS_NORTH, "Guatemala") },
  pineapples: { default: "Costa Rica", east_asia: "Philippines" },
  avocados: { default: "Peru" },
  mangoes: { default: "Peru" },
  citrus: { default: "South Africa" },
  grapes: { default: "Chile", ...each(EUROPE, "South Africa") },
  berries: { default: "Peru" },
  cherries: { default: "Chile" },
  apples_pears: { default: "Chile", east_asia: "New Zealand" },
  vegetables: { default: "Peru", ...each(EUROPE, "Morocco") },
  flowers: { default: "Colombia", ...each([...EUROPE, "middle_east", "africa"], "Kenya") },
  shrimp: { default: "Ecuador", ...each(AMERICAS_NORTH, "India") },
  fish: { default: "Norway", ...each([...AMERICAS_NORTH, "south_america_west", "south_america_east"], "Chile") },
  meat: { default: "Brazil" },
  dairy: { default: "New Zealand" },
  pharma: { default: "Belgium" },
  other: { default: "Peru" },
};

/** The country a market most likely buys the product from; with no market known, its best-known origin. */
export function mainSupplier(commodity: CommodityId, market: string | null): string {
  const m = SUPPLIER[commodity];
  const r = regionOf(market);
  const pick = (r && m[r]) || m.default;
  // Never the market itself (a grower there would have been placed at the start of the lane).
  return pick === market ? m.default : pick;
}
