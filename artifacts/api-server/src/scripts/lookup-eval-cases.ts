/**
 * Known companies for the lookup test set (see lookup-eval.ts).
 *
 * Each case says what the page should lead with for that website:
 *   goods    the page's main goods should be one of these
 *   origins  at least one of these should be among the countries it ships from
 *   modes    the page's main mode should be one of these
 *
 * These were written from public knowledge of each company and are kept
 * lenient on purpose. They are a starting point: check them, and correct a
 * case when the team knows better or the company changes what it does.
 * Add the companies visitors actually enter, above all ones the lookup got wrong.
 */
import type { CommodityId, Mode } from "../lib/company-research/schema";

export interface LookupCase {
  domain: string;
  goods: CommodityId[];
  origins: string[];
  modes: Mode[];
  /** Why the case is in the set, or what to watch for. */
  note?: string;
}

export const LOOKUP_CASES: LookupCase[] = [
  // Fruit exporters and growers
  { domain: "camposol.com", goods: ["avocados", "berries", "grapes", "mangoes", "citrus"], origins: ["Peru", "Colombia", "Uruguay"], modes: ["ocean"] },
  { domain: "danper.com", goods: ["vegetables", "grapes", "avocados", "berries", "mangoes"], origins: ["Peru"], modes: ["ocean", "air"], note: "Asparagus often flies" },
  { domain: "viru.com.pe", goods: ["vegetables", "avocados", "berries", "grapes"], origins: ["Peru"], modes: ["ocean", "air"], note: "Country domain (.com.pe)" },
  { domain: "hortifrut.com", goods: ["berries"], origins: ["Chile", "Peru", "Mexico", "Spain", "Morocco", "China"], modes: ["ocean", "air"] },
  { domain: "agrovision.com", goods: ["berries", "grapes", "avocados"], origins: ["Peru", "Mexico", "Morocco"], modes: ["ocean", "air"] },
  { domain: "garcesfruit.com", goods: ["cherries", "apples_pears", "citrus", "grapes"], origins: ["Chile"], modes: ["ocean", "air"] },
  { domain: "subsole.com", goods: ["grapes", "cherries", "citrus", "apples_pears", "berries"], origins: ["Chile"], modes: ["ocean"] },
  { domain: "unifrutti.com", goods: ["grapes", "citrus", "apples_pears", "cherries", "bananas"], origins: ["Chile", "Italy", "South Africa", "Spain", "Peru", "Philippines"], modes: ["ocean"] },
  { domain: "capespan.com", goods: ["citrus", "grapes", "apples_pears"], origins: ["South Africa"], modes: ["ocean"] },
  { domain: "trucape.com", goods: ["apples_pears"], origins: ["South Africa"], modes: ["ocean"] },
  { domain: "martinavarro.com", goods: ["citrus"], origins: ["Spain"], modes: ["road", "ocean"], note: "Much of it goes by truck within Europe" },
  { domain: "westfaliafruit.com", goods: ["avocados", "mangoes"], origins: ["South Africa", "Peru", "Chile", "Colombia", "Mexico", "Kenya", "Mozambique"], modes: ["ocean"] },
  { domain: "missionproduce.com", goods: ["avocados", "mangoes", "berries"], origins: ["Peru", "Mexico", "Guatemala", "Colombia", "United States"], modes: ["ocean", "road"], note: "Mexico to the US goes by truck" },
  { domain: "zespri.com", goods: ["other"], origins: ["New Zealand", "Italy"], modes: ["ocean"], note: "Kiwifruit: not in the goods list, so 'other'" },

  // Bananas and pineapples
  { domain: "chiquita.com", goods: ["bananas"], origins: ["Costa Rica", "Guatemala", "Panama", "Honduras", "Ecuador", "Colombia"], modes: ["ocean"] },
  { domain: "dole.com", goods: ["bananas", "pineapples"], origins: ["Costa Rica", "Ecuador", "Guatemala", "Honduras", "Colombia", "Philippines"], modes: ["ocean"] },
  { domain: "freshdelmonte.com", goods: ["pineapples", "bananas", "avocados"], origins: ["Costa Rica", "Guatemala", "Philippines", "Kenya", "Ecuador"], modes: ["ocean"] },
  { domain: "fyffes.com", goods: ["bananas", "pineapples"], origins: ["Costa Rica", "Honduras", "Belize", "Guatemala", "Colombia", "Ecuador"], modes: ["ocean"], note: "Importer based in Ireland" },
  { domain: "reybanpac.com", goods: ["bananas", "dairy"], origins: ["Ecuador"], modes: ["ocean"] },

  // Flowers
  { domain: "rosaprima.com", goods: ["flowers"], origins: ["Ecuador"], modes: ["air"] },
  { domain: "esmeraldafarms.com", goods: ["flowers"], origins: ["Ecuador", "Colombia"], modes: ["air"] },

  // Seafood
  { domain: "santapriscila.com", goods: ["shrimp"], origins: ["Ecuador"], modes: ["ocean"] },
  { domain: "mowi.com", goods: ["fish"], origins: ["Norway", "Chile", "United Kingdom", "Scotland", "Ireland", "Faroe Islands", "Canada", "Iceland"], modes: ["air", "road"], note: "Fresh salmon flies or goes by truck; frozen goes by sea" },
  { domain: "pescanova.com", goods: ["fish", "shrimp"], origins: ["Spain", "Ecuador", "Nicaragua", "Guatemala", "Argentina", "Namibia", "Chile", "Peru", "Portugal", "Mozambique"], modes: ["ocean"] },

  // Meat and dairy
  { domain: "minervafoods.com", goods: ["meat"], origins: ["Brazil", "Argentina", "Uruguay", "Paraguay", "Colombia", "Australia"], modes: ["ocean"] },
  { domain: "fonterra.com", goods: ["dairy"], origins: ["New Zealand"], modes: ["ocean"] },
];
