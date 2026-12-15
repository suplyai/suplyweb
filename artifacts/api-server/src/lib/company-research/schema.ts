/**
 * Shapes for company personalisation research.
 *
 * The model only extracts facts. Each fact must carry evidence, and the server
 * keeps a fact only when that evidence checks out (see research.ts). All copy
 * shown to visitors is templated on the website from these facts, so the
 * model never writes marketing text.
 *
 * Keep COMMODITY_IDS in step with artifacts/suply-website/src/personalisation/commodities.ts.
 */

export const COMMODITY_IDS = [
  "bananas",
  "pineapples",
  "avocados",
  "mangoes",
  "citrus",
  "grapes",
  "berries",
  "cherries",
  "apples_pears",
  "vegetables",
  "flowers",
  "shrimp",
  "fish",
  "meat",
  "dairy",
  "pharma",
  "other",
] as const;
export type CommodityId = (typeof COMMODITY_IDS)[number];

export const MODES = ["ocean", "air", "road"] as const;
export type Mode = (typeof MODES)[number];

export const ROLES = [
  "grower_exporter",
  "exporter",
  "importer_distributor",
  "retailer",
  "manufacturer",
  "freight_forwarder",
  "logistics_provider",
  "other",
] as const;
export type Role = (typeof ROLES)[number];

export const VOLUME_UNITS = ["containers", "shipments", "boxes", "tonnes", "kg", "pallets", "usd"] as const;
export type VolumeUnit = (typeof VOLUME_UNITS)[number];

export const VOLUME_PERIODS = ["year", "month", "week", "unknown"] as const;
export type VolumePeriod = (typeof VOLUME_PERIODS)[number];

export type Basis = "confirmed" | "inferred" | "default";

export interface Source {
  url: string;
  title?: string;
  /** Verbatim excerpt (company website) or what the source shows (trade sources). */
  quote?: string;
  kind: "website" | "trade";
}

export interface Fact<T> {
  value: T;
  basis: Basis;
  sources: Source[];
}

export interface Destination {
  country: string | null;
  port: string | null;
  strength: "primary" | "secondary";
}

export interface Port {
  name: string;
  country: string | null;
}

export interface DocumentedLane {
  originPort: string | null;
  originCountry: string | null;
  destinationPort: string | null;
  destinationCountry: string | null;
  mode: Mode | null;
  commodity: CommodityId | null;
}

export interface Volume {
  amount: number;
  unit: VolumeUnit;
  period: VolumePeriod;
  year: string | null;
  commodity: CommodityId | null;
}

export const CUSTOMER_KINDS = ["retailer", "importer", "distributor", "other"] as const;
export type CustomerKind = (typeof CUSTOMER_KINDS)[number];

/** For "other" goods: their usual name in each language the site speaks ("furniture" / "muebles"). */
export interface GoodsNames {
  en: string;
  es: string;
}

/** A company this one sells to, named by its own website or shown as consignee in trade records. */
export interface Customer {
  name: string;
  country: string | null;
  kind: CustomerKind;
}

export interface CompanyProfile {
  version: 1;
  domain: string;
  website: string;
  phase: "initial" | "enriched";
  name: Fact<string>;
  legalName: Fact<string> | null;
  favicon: string | null;
  /** Which version of the icon picker chose `favicon` (absent before the second). */
  iconVersion?: number;
  role: Fact<Role> | null;
  /**
   * `sensitive: false` marks "other" goods that aren't perishable or sensitive to temperature or humidity
   * in transit (furniture, machinery). Absent means sensitive: every named id is, and so is older research.
   */
  commodities: Array<Fact<CommodityId> & { detail: string | null; sensitive?: false; names?: GoodsNames }>;
  originCountries: Fact<string>[];
  originPorts: Fact<Port>[];
  modes: Fact<Mode>[];
  destinations: Fact<Destination>[];
  lanes: Fact<DocumentedLane>[];
  /** No longer researched: published figures were too unreliable to show. Always empty; kept so stored profiles keep their shape. */
  volumes: Fact<Volume>[];
  usesTemperatureLoggers: Fact<boolean> | null;
  certifications: Fact<string>[];
  shippingLines: Fact<string>[];
  /** Cargo airlines that carry its goods. Missing on profiles stored before airlines were researched. */
  airlines?: Fact<string>[];
  /** Named customers, each with its source. Missing on profiles stored before customers were researched. */
  customers?: Fact<Customer>[];
  confidence: "high" | "medium" | "low";
  /** Set when trade research could not run or found nothing usable. */
  researchNote: "trade_research_unavailable" | "no_trade_records" | null;
  /**
   * How the company's own site was read: fetched by us, read through Tavily
   * (the site turned us away or builds its text in the browser), or not at all.
   * Missing on profiles stored before Tavily could read sites.
   */
  siteRead?: "fetched" | "extracted" | "unreachable";
}

// ─── JSON schemas for strict structured output ──────────────────────────────

const str = { type: "string" } as const;
const nullableStr = { type: ["string", "null"] } as const;

const siteEvidence = {
  type: "array",
  description:
    "Where this is stated. page: the number of the PAGE the quote is from. quote must be copied verbatim from that page's text, in its original language, max 160 characters.",
  items: {
    type: "object",
    additionalProperties: false,
    required: ["page", "quote"],
    properties: { page: { type: "integer" }, quote: str },
  },
} as const;

const webEvidence = {
  type: "array",
  description:
    "Sources from your web search that show this. url must be a page you actually found in this search. note: one short sentence on what that page shows.",
  items: {
    type: "object",
    additionalProperties: false,
    required: ["url", "note"],
    properties: { url: str, note: str },
  },
} as const;

function obj(properties: Record<string, unknown>) {
  return {
    type: "object",
    additionalProperties: false,
    required: Object.keys(properties),
    properties,
  };
}

function list(item: Record<string, unknown>) {
  return { type: "array", items: obj(item) };
}

const commodityEnum = { type: "string", enum: [...COMMODITY_IDS] };
const nameEn = { ...nullableStr, description: 'For id "other" only: the goods\' usual name in English, lowercase, e.g. furniture, green coffee. null for every other id.' };
const nameEs = { ...nullableStr, description: 'For id "other" only: the goods\' usual name in Spanish, lowercase, e.g. muebles, café verde. null for every other id.' };
const sensitiveFlag = {
  type: "boolean",
  description:
    "true if these goods are perishable or sensitive to temperature or humidity in transit (fresh, chilled or frozen food, flowers and plants, pharmaceuticals, coffee, cocoa, some chemicals); false if not (furniture, machinery, vehicles, textiles, electronics, building materials).",
};
const modeEnum = { type: "string", enum: [...MODES] };

/** Every fact read from the company's own site. */
const SITE_FIELDS = {
  isCompanySite: {
    type: "boolean",
    description: "false if the pages are parked, empty, an error page, or not about a company.",
  },
  companyName: obj({ value: str, evidence: siteEvidence }),
  role: obj({ value: { type: "string", enum: [...ROLES] }, evidence: siteEvidence }),
  commodities: {
    ...list({
      id: commodityEnum,
      detail: { ...nullableStr, description: "Variety or product detail as stated, e.g. Cavendish, MD-2, Hass." },
      sensitive: sensitiveFlag,
      nameEn,
      nameEs,
      evidence: siteEvidence,
    }),
    description: "Goods the company itself ships or trades, most prominent first.",
  },
  originCountries: {
    ...list({ value: { ...str, description: "Country name in English." }, evidence: siteEvidence }),
    description: "Countries the company's goods are grown, produced or shipped from.",
  },
  originPorts: list({
    value: { ...str, description: "Port or airport name as commonly known in English, without the country." },
    country: { ...nullableStr, description: "Country of that port, in English." },
    evidence: siteEvidence,
  }),
  modes: {
    ...list({ value: modeEnum, evidence: siteEvidence }),
    description:
      "Only modes the pages actually mention for getting the goods to another country. air: air freight, air cargo, flights, airlines, airports or air waybills. ocean: sea freight, containers, reefers, vessels or seaports. road: only goods trucked from one country to another (e.g. Spain to the UK, Mexico to the US); never deliveries within a country, from the port to a warehouse, or to shops.",
  },
  airlines: {
    ...list({ value: { ...str, description: "The airline's usual name, e.g. 'LATAM Cargo'." }, evidence: siteEvidence }),
    description: "Cargo airlines the pages name as carrying this company's goods. Not freight forwarders, agents or handling companies.",
  },
  destinations: {
    ...list({
      country: { ...nullableStr, description: "Country name in English, or null." },
      port: { ...nullableStr, description: "Destination port or airport, or null." },
      evidence: siteEvidence,
    }),
    description: "Markets or destinations the pages name. Generic phrases like 'global markets' do not count.",
  },
  usesTemperatureLoggers: obj({
    value: { type: "boolean", description: "true only if the pages say they use temperature loggers, recorders or monitoring devices in transit." },
    evidence: siteEvidence,
  }),
  certifications: list({ value: str, evidence: siteEvidence }),
  customers: {
    ...list({
      name: { ...str, description: "The customer's usual short trading name, as the page writes it (e.g. 'Tesco')." },
      country: { ...nullableStr, description: "Country where that customer is, in English, if the page says." },
      kind: { type: "string", enum: [...CUSTOMER_KINDS] },
      evidence: siteEvidence,
    }),
    description:
      "Companies the pages name as buyers or customers this company sells or supplies to: retailers, supermarket chains, importers, distributors. Only names written in the page text. Not certifiers, partners, suppliers, growers, shipping lines, investors, banks, associations or awards.",
  },
};

type SiteField = keyof typeof SITE_FIELDS;
function siteSchema(name: string, keys: SiteField[]) {
  return { name, schema: obj(Object.fromEntries(keys.map((k) => [k, SITE_FIELDS[k]]))) };
}

/**
 * The site is read by two requests side by side, each writing about half the
 * facts, so the visitor waits for the longer half rather than the whole.
 */
export const SITE_GOODS_FIELDS = ["isCompanySite", "companyName", "role", "commodities", "modes", "usesTemperatureLoggers", "certifications"] as const;
export const SITE_REACH_FIELDS = ["originCountries", "originPorts", "destinations", "airlines", "customers"] as const;
/** The company and its goods. */
export const SITE_GOODS_SCHEMA = siteSchema("company_site_goods", [...SITE_GOODS_FIELDS]);
/** Where it ships from and to, and who buys. */
export const SITE_REACH_SCHEMA = siteSchema("company_site_reach", [...SITE_REACH_FIELDS]);

export const TRADE_RESEARCH_SCHEMA = {
  name: "company_trade_facts",
  schema: obj({
    legalName: obj({ value: nullableStr, evidence: webEvidence }),
    originCountries: list({ value: { ...str, description: "Country the company ships from, in English." }, evidence: webEvidence }),
    destinations: {
      ...list({
        country: { ...nullableStr, description: "Country name in English, or null." },
        port: { ...nullableStr, description: "Destination port or airport if a source names it, else null." },
        strength: {
          type: "string",
          enum: ["primary", "secondary"],
          description: "primary = a source shows this as a main or recurring market.",
        },
        evidence: webEvidence,
      }),
      description: "Destinations documented for this specific company, strongest first.",
    },
    originPorts: {
      ...list({
        value: { ...str, description: "Port or airport name without the country." },
        country: { ...nullableStr, description: "Country of that port, in English." },
        evidence: webEvidence,
      }),
      description: "Ports or airports in the company's own country where its cargo is loaded. Not transshipment hubs.",
    },
    lanes: {
      ...list({
        originPort: { ...nullableStr, description: "Port of loading, without the country." },
        originCountry: { ...nullableStr, description: "Country of the port of loading, in English." },
        destinationPort: { ...nullableStr, description: "Port of discharge, without the country." },
        destinationCountry: { ...nullableStr, description: "Country of the port of discharge, in English." },
        mode: {
          type: ["string", "null"],
          enum: [...MODES, null],
          description: "How the record says the goods travelled, or null if it doesn't say. road only for goods trucked across a border.",
        },
        commodity: { type: ["string", "null"], enum: [...COMMODITY_IDS, null], description: "Goods the record covers, or null if not shown." },
        evidence: webEvidence,
      }),
      description: "Specific origin-to-destination routes shown in shipment records for this company (e.g. a bill of lading with port of loading and port of discharge).",
    },
    modes: {
      ...list({ value: modeEnum, evidence: webEvidence }),
      description:
        "How this company's goods travel between countries. Bills of lading and most customs data only cover sea freight, so they show ocean; report air only when a source shows air freight, air waybills, flights or airlines for this company; report road only when a source shows its goods trucked across a border.",
    },
    usesTemperatureLoggers: obj({ value: { type: "boolean" }, evidence: webEvidence }),
    shippingLines: { ...list({ value: str, evidence: webEvidence }), description: "Ocean shipping lines that carry this company's containers." },
    airlines: {
      ...list({ value: { ...str, description: "The airline's usual name, e.g. 'Avianca Cargo'." }, evidence: webEvidence }),
      description: "Cargo airlines shown carrying this company's goods. Not freight forwarders, agents or handling companies.",
    },
    customers: {
      ...list({
        name: {
          ...str,
          description: "The buyer's usual short trading name (e.g. 'Lidl', not 'LIDL STIFTUNG & CO KG').",
        },
        country: { ...nullableStr, description: "Country where that buyer is, in English." },
        kind: { type: "string", enum: [...CUSTOMER_KINDS] },
        evidence: webEvidence,
      }),
      description:
        "Companies shown receiving this company's goods: the consignee on its bills of lading or customs records, or a buyer a source names. The note must name the buyer. Not freight forwarders, customs brokers, logistics or shipping companies, notify parties, or 'to order'.",
    },
    additionalCommodities: list({ id: commodityEnum, detail: nullableStr, sensitive: sensitiveFlag, nameEn, nameEs, evidence: webEvidence }),
  }),
};

// ─── Raw model output types ─────────────────────────────────────────────────

export interface SiteEvidence {
  /** 1-based number of the page the quote is from. */
  page: number;
  quote: string;
}
export interface WebEvidence {
  url: string;
  note: string;
}
interface WithSiteEvidence {
  evidence: SiteEvidence[];
}
interface WithWebEvidence {
  evidence: WebEvidence[];
}

export interface SiteExtraction {
  isCompanySite: boolean;
  companyName: { value: string } & WithSiteEvidence;
  role: { value: Role } & WithSiteEvidence;
  commodities: Array<{ id: CommodityId; detail: string | null; sensitive?: boolean; nameEn?: string | null; nameEs?: string | null } & WithSiteEvidence>;
  originCountries: Array<{ value: string } & WithSiteEvidence>;
  originPorts: Array<{ value: string; country: string | null } & WithSiteEvidence>;
  modes: Array<{ value: Mode } & WithSiteEvidence>;
  destinations: Array<{ country: string | null; port: string | null } & WithSiteEvidence>;
  usesTemperatureLoggers: { value: boolean } & WithSiteEvidence;
  certifications: Array<{ value: string } & WithSiteEvidence>;
  airlines: Array<{ value: string } & WithSiteEvidence>;
  customers: Array<{ name: string; country: string | null; kind: CustomerKind } & WithSiteEvidence>;
}

export type SiteGoods = Pick<SiteExtraction, (typeof SITE_GOODS_FIELDS)[number]>;
export type SiteReach = Pick<SiteExtraction, (typeof SITE_REACH_FIELDS)[number]>;

export interface TradeResearch {
  legalName: { value: string | null } & WithWebEvidence;
  originCountries: Array<{ value: string } & WithWebEvidence>;
  destinations: Array<{ country: string | null; port: string | null; strength: "primary" | "secondary" } & WithWebEvidence>;
  originPorts: Array<{ value: string; country: string | null } & WithWebEvidence>;
  lanes: Array<{ originPort: string | null; originCountry: string | null; destinationPort: string | null; destinationCountry: string | null; mode: Mode | null; commodity: CommodityId | null } & WithWebEvidence>;
  modes: Array<{ value: Mode } & WithWebEvidence>;
  usesTemperatureLoggers: { value: boolean } & WithWebEvidence;
  shippingLines: Array<{ value: string } & WithWebEvidence>;
  airlines: Array<{ value: string } & WithWebEvidence>;
  customers: Array<{ name: string; country: string | null; kind: CustomerKind } & WithWebEvidence>;
  additionalCommodities: Array<{ id: CommodityId; detail: string | null; sensitive?: boolean; nameEn?: string | null; nameEs?: string | null } & WithWebEvidence>;
}
