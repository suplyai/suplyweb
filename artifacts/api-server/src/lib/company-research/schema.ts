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

export interface CompanyProfile {
  version: 1;
  domain: string;
  website: string;
  phase: "initial" | "enriched";
  name: Fact<string>;
  legalName: Fact<string> | null;
  favicon: string | null;
  role: Fact<Role> | null;
  commodities: Array<Fact<CommodityId> & { detail: string | null }>;
  originCountries: Fact<string>[];
  originPorts: Fact<Port>[];
  modes: Fact<Mode>[];
  destinations: Fact<Destination>[];
  lanes: Fact<DocumentedLane>[];
  volumes: Fact<Volume>[];
  usesTemperatureLoggers: Fact<boolean> | null;
  certifications: Fact<string>[];
  shippingLines: Fact<string>[];
  confidence: "high" | "medium" | "low";
  /** Set when trade research could not run or found nothing usable. */
  researchNote: "trade_research_unavailable" | "no_trade_records" | null;
}

// ─── JSON schemas for strict structured output ──────────────────────────────

const str = { type: "string" } as const;
const nullableStr = { type: ["string", "null"] } as const;

const siteEvidence = {
  type: "array",
  description:
    "Where this is stated. url must be one of the page URLs provided. quote must be copied verbatim from that page's text, in its original language, max 160 characters.",
  items: {
    type: "object",
    additionalProperties: false,
    required: ["url", "quote"],
    properties: { url: str, quote: str },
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
const modeEnum = { type: "string", enum: [...MODES] };

export const SITE_EXTRACTION_SCHEMA = {
  name: "company_site_facts",
  schema: obj({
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
    modes: { ...list({ value: modeEnum, evidence: siteEvidence }), description: "Only modes the pages actually mention." },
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
    volumes: {
      ...list({
        amount: { type: "number" },
        unit: { type: "string", enum: [...VOLUME_UNITS] },
        period: { type: "string", enum: [...VOLUME_PERIODS] },
        evidence: siteEvidence,
      }),
      description: "Only volumes with an explicit number and unit.",
    },
  }),
};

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
        mode: { type: ["string", "null"], enum: [...MODES, null] },
        commodity: { type: ["string", "null"], enum: [...COMMODITY_IDS, null], description: "Goods the record covers, or null if not shown." },
        evidence: webEvidence,
      }),
      description: "Specific origin-to-destination routes shown in shipment records for this company (e.g. a bill of lading with port of loading and port of discharge).",
    },
    modes: list({ value: modeEnum, evidence: webEvidence }),
    volumes: {
      ...list({
        amount: { type: "number" },
        unit: { type: "string", enum: [...VOLUME_UNITS] },
        period: { type: "string", enum: [...VOLUME_PERIODS] },
        year: { ...nullableStr, description: "Year or date range the figure covers, if stated." },
        commodity: { type: ["string", "null"], enum: [...COMMODITY_IDS, null], description: "Goods the figure covers, or null if all goods." },
        evidence: webEvidence,
      }),
      description:
        "Use the unit the source uses. Customs records and bills of lading are 'shipments', not containers. Use period 'unknown' unless the source states one.",
    },
    usesTemperatureLoggers: obj({ value: { type: "boolean" }, evidence: webEvidence }),
    shippingLines: list({ value: str, evidence: webEvidence }),
    additionalCommodities: list({ id: commodityEnum, detail: nullableStr, evidence: webEvidence }),
  }),
};

// ─── Raw model output types ─────────────────────────────────────────────────

export interface SiteEvidence {
  url: string;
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
  commodities: Array<{ id: CommodityId; detail: string | null } & WithSiteEvidence>;
  originCountries: Array<{ value: string } & WithSiteEvidence>;
  originPorts: Array<{ value: string; country: string | null } & WithSiteEvidence>;
  modes: Array<{ value: Mode } & WithSiteEvidence>;
  destinations: Array<{ country: string | null; port: string | null } & WithSiteEvidence>;
  usesTemperatureLoggers: { value: boolean } & WithSiteEvidence;
  certifications: Array<{ value: string } & WithSiteEvidence>;
  volumes: Array<{ amount: number; unit: VolumeUnit; period: VolumePeriod } & WithSiteEvidence>;
}

export interface TradeResearch {
  legalName: { value: string | null } & WithWebEvidence;
  originCountries: Array<{ value: string } & WithWebEvidence>;
  destinations: Array<{ country: string | null; port: string | null; strength: "primary" | "secondary" } & WithWebEvidence>;
  originPorts: Array<{ value: string; country: string | null } & WithWebEvidence>;
  lanes: Array<{ originPort: string | null; originCountry: string | null; destinationPort: string | null; destinationCountry: string | null; mode: Mode | null; commodity: CommodityId | null } & WithWebEvidence>;
  modes: Array<{ value: Mode } & WithWebEvidence>;
  volumes: Array<{ amount: number; unit: VolumeUnit; period: VolumePeriod; year: string | null; commodity: CommodityId | null } & WithWebEvidence>;
  usesTemperatureLoggers: { value: boolean } & WithWebEvidence;
  shippingLines: Array<{ value: string } & WithWebEvidence>;
  additionalCommodities: Array<{ id: CommodityId; detail: string | null } & WithWebEvidence>;
}
