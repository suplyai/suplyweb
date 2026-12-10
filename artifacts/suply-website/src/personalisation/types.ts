/** Mirrors artifacts/api-server/src/lib/company-research/schema.ts */

export type CommodityId =
  | "bananas"
  | "pineapples"
  | "avocados"
  | "mangoes"
  | "citrus"
  | "grapes"
  | "berries"
  | "cherries"
  | "apples_pears"
  | "vegetables"
  | "flowers"
  | "shrimp"
  | "fish"
  | "meat"
  | "dairy"
  | "pharma"
  | "other";

export type Mode = "ocean" | "air" | "road";
export type Role =
  | "grower_exporter"
  | "exporter"
  | "importer_distributor"
  | "retailer"
  | "manufacturer"
  | "freight_forwarder"
  | "logistics_provider"
  | "other";
export type Basis = "confirmed" | "inferred" | "default";

export interface Source {
  url: string;
  title?: string;
  quote?: string;
  kind: "website" | "trade";
}

/** A company this one sells to, as research found it. */
export interface Customer {
  name: string;
  country: string | null;
  kind: "retailer" | "importer" | "distributor" | "other";
}

export interface Fact<T> {
  value: T;
  basis: Basis;
  sources: Source[];
}

export interface Port {
  name: string;
  country: string | null;
}

export interface Destination {
  country: string | null;
  port: string | null;
  strength: "primary" | "secondary";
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
  unit: "containers" | "shipments" | "boxes" | "tonnes" | "kg" | "pallets" | "usd";
  period: "year" | "month" | "week" | "unknown";
  year: string | null;
  commodity: CommodityId | null;
}

/** For "other" goods: their usual name in English and Spanish ("furniture" / "muebles"). Missing on older research. */
export interface GoodsNames {
  en: string;
  es: string;
}

export interface CompanyProfile {
  version: 1;
  domain: string;
  website: string;
  phase: "initial" | "enriched";
  name: Fact<string>;
  legalName: Fact<string> | null;
  favicon: string | null;
  role: Fact<Role> | null;
  /**
   * `sensitive: false` marks "other" goods that aren't perishable or sensitive to temperature or humidity
   * in transit (furniture, machinery). Absent means sensitive, as for every named commodity and older research.
   */
  commodities: Array<Fact<CommodityId> & { detail: string | null; sensitive?: false; names?: GoodsNames }>;
  originCountries: Fact<string>[];
  originPorts: Fact<Port>[];
  modes: Fact<Mode>[];
  destinations: Fact<Destination>[];
  lanes: Fact<DocumentedLane>[];
  volumes: Fact<Volume>[];
  usesTemperatureLoggers: Fact<boolean> | null;
  certifications: Fact<string>[];
  shippingLines: Fact<string>[];
  /** Cargo airlines that carry its goods. Missing on profiles stored before airlines were researched. */
  airlines?: Fact<string>[];
  /** Named customers, each from the company's website or a trade record. Missing on older profiles. */
  customers?: Fact<Customer>[];
  confidence: "high" | "medium" | "low";
  researchNote: "trade_research_unavailable" | "no_trade_records" | null;
}

export type ResearchStage =
  | "reading_site"
  | "reading_pages"
  | "identifying"
  | "site_unreachable"
  | "trade_research"
  | "trade_research_done"
  | "trade_research_skipped";

export type ResearchEvent =
  | { type: "stage"; stage: ResearchStage; detail?: Record<string, string | number>; at: number }
  | { type: "profile"; profile: CompanyProfile; at: number; cached?: boolean }
  | { type: "error"; code: "invalid_url" | "not_configured" | "site_unreachable" | "research_failed"; message: string; at: number }
  | { type: "done"; at: number };
