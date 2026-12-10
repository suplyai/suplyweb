/**
 * Carries what the home page already learned about the visitor's company
 * into the assessment, so it opens with their answers filled in.
 */
import { COMMODITIES, MODE_LABEL } from "../../personalisation/commodities";
import { COUNTRIES, countryName } from "../../personalisation/geo";
import { companyCarriers, exportPlaces, uniq } from "../../personalisation/facts";
import { commodityLabel } from "../../personalisation/labels";
import type { PersonalView } from "../../personalisation/resolve";
import type { CommodityId, CompanyProfile } from "../../personalisation/types";
import { CATEGORIES, COPY, type CategoryKey, type Lang, type ModeKey, type Selections } from "./assessmentData";

const CATEGORY_OF: Partial<Record<CommodityId, CategoryKey>> = {
  bananas: "produce",
  pineapples: "produce",
  avocados: "produce",
  mangoes: "produce",
  citrus: "produce",
  grapes: "produce",
  apples_pears: "produce",
  vegetables: "produce",
  berries: "berries",
  cherries: "berries",
  flowers: "flowers",
  shrimp: "seafood",
  fish: "seafood",
  meat: "proteins",
  dairy: "dairy",
  pharma: "pharma",
};

export function categoryFor(view: PersonalView): CategoryKey | null {
  if (view.commodity === "other") {
    const d = (view.commodityDetail ?? "").toLowerCase();
    if (/coffee|café|cafe/.test(d)) return "coffee";
    if (/wine|vino/.test(d)) return "wine";
    return null;
  }
  return CATEGORY_OF[view.commodity] ?? null;
}

// Positions in COPY[lang].origins: Latin America, Africa, Europe, Asia, Oceania, Middle East, Other.
function originIndex(country: string): number {
  switch (COUNTRIES[country]?.region) {
    case "south_america_west":
    case "south_america_east":
    case "caribbean_central":
      return 0;
    case "africa":
      return 1;
    case "north_europe":
    case "mediterranean":
    case "black_sea_russia":
      return country === "Morocco" ? 1 : 2;
    case "east_asia":
    case "south_asia":
      return 3;
    case "oceania":
      return 4;
    case "middle_east":
      return 5;
    default:
      return country === "Mexico" ? 0 : 6;
  }
}

const EU = new Set(["Netherlands", "Belgium", "Germany", "France", "Poland", "Spain", "Italy", "Slovenia"]);

// Positions in COPY[lang].destinations: EU, UK, USA, China, Oceania, Middle East, Other.
function destIndex(country: string): number {
  if (EU.has(country)) return 0;
  if (country === "United Kingdom") return 1;
  if (country === "United States") return 2;
  if (country === "China" || country === "Hong Kong") return 3;
  const region = COUNTRIES[country]?.region;
  if (region === "oceania") return 4;
  if (region === "middle_east") return 5;
  return 6;
}

/** A researched destination only, never the illustrative default. */
const destinationCountry = (view: PersonalView) => (view.lane && !view.lane.illustrative ? view.lane.destination.country : null);

// Latin America by ISO code, for visitors whose company we don't know yet.
const LATIN_AMERICA = new Set(["AR", "BO", "BR", "CL", "CO", "CR", "CU", "DO", "EC", "GT", "HN", "MX", "NI", "PA", "PE", "PR", "PY", "SV", "UY", "VE"]);

/**
 * The one answer a visitor's country settles before they say anything: where
 * their shipments start. Only for Latin America, where that is near certain;
 * product and mode are left for them to choose, as a wrong guess there would
 * skew their report.
 */
export function originFromVisitor(iso: string | null, lang: Lang): string | null {
  return iso && LATIN_AMERICA.has(iso) ? COPY[lang].origins[0] : null;
}

export function prefillSelections(view: PersonalView, lang: Lang): Partial<Selections> {
  const out: Partial<Selections> = {};
  const category = categoryFor(view);
  if (category) out.category = category;
  out.mode = view.mode as ModeKey;
  if (view.loggers) out.maturity = "loggers";
  if (view.originCountry) out.originRegion = COPY[lang].origins[originIndex(view.originCountry)];
  const dest = destinationCountry(view);
  if (dest) out.destMarket = COPY[lang].destinations[destIndex(dest)];
  if (view.company) out.companyName = view.company.name;
  return out;
}

export interface KnownFact {
  id: "ships" | "also" | "mode" | "lane" | "ports" | "loggers" | "carriers" | "certs" | "risk";
  label: string;
  value: string;
  note?: string;
  /** The assessment step that edits this fact, if any. */
  edit?: 1 | 2 | 3;
}

export function knownFacts(view: PersonalView, lang: Lang, profile: CompanyProfile | null = null): KnownFact[] {
  const es = lang === "es";
  const facts: KnownFact[] = [];
  const category = categoryFor(view);
  const cat = category ? CATEGORIES.find((c) => c.key === category) : null;
  facts.push({
    id: "ships",
    label: es ? "Qué envía" : "What you ship",
    value: commodityLabel(view, lang),
    note: cat && cat.label[lang].toLowerCase() !== commodityLabel(view, lang).toLowerCase() ? cat.label[lang] : undefined,
    edit: 1,
  });
  const others = view.companyCommodities.filter((c) => c !== view.commodity && c !== "other").map((c) => COMMODITIES[c].label[lang]);
  if (others.length) {
    facts.push({ id: "also", label: es ? "También envía" : "Also ships", value: others.slice(0, 5).join(", ") });
  }
  facts.push({ id: "mode", label: es ? "Cómo se mueve" : "How it moves", value: MODE_LABEL[view.mode][lang], edit: 2 });
  const dest = destinationCountry(view);
  if (view.originCountry) {
    facts.push({
      id: "lane",
      label: es ? "Ruta" : "Lane",
      value: dest ? `${countryName(view.originCountry, lang)} → ${countryName(dest, lang)}` : countryName(view.originCountry, lang),
      edit: 3,
    });
  }
  const air = view.mode === "air";
  const ports = exportPlaces(view, profile);
  if (ports.length && view.mode !== "road") {
    facts.push({
      id: "ports",
      label: air ? (es ? "Aeropuertos de salida" : "Departure airports") : es ? "Puertos de exportación" : "Export ports",
      value: ports.slice(0, 4).join(", "),
    });
  }
  if (view.loggers) {
    facts.push({
      id: "loggers",
      label: es ? "Monitoreo actual" : "Monitoring today",
      value: es ? "Registradores de temperatura" : "Temperature loggers",
      edit: 3,
    });
  }
  const carriers = companyCarriers(profile, view.mode);
  if (carriers.names.length) {
    facts.push({
      id: "carriers",
      label: view.mode === "air" ? (es ? "Aerolíneas en sus envíos" : "Airlines on your shipments") : es ? "Navieras en sus envíos" : "Carriers on your shipments",
      value: carriers.names.slice(0, 4).join(", "),
      note: carriers.fromTradeRecords ? (es ? "Registros públicos de comercio" : "Public trade records") : undefined,
    });
  }
  const certs = uniq((profile?.certifications ?? []).map((f) => f.value.trim()));
  if (certs.length) {
    facts.push({ id: "certs", label: es ? "Certificaciones" : "Certifications", value: certs.slice(0, 4).join(", ") });
  }
  facts.push({
    id: "risk",
    label: es ? "Lo que suelen reportar sus receptores" : "What your receivers usually report",
    value: capitalise(view.preset.receiverIssue[lang]),
  });
  return facts;
}

function capitalise(s: string) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

export const hasCompany = (view: PersonalView | null): view is PersonalView & { company: NonNullable<PersonalView["company"]> } =>
  Boolean(view?.company);

export const commodityName = (id: CommodityId, lang: Lang) => COMMODITIES[id].label[lang];
