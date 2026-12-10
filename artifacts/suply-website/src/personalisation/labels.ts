/** Display strings derived from a resolved view, shared by every section. */
import { COMMODITIES, LOAD_NOUN, MODE_LABEL } from "./commodities";
import { PERSONALISE_COPY } from "./copy";
import { countryName, placeName, type Place } from "./geo";
import type { LaneOption, PersonalView } from "./resolve";

type Lang = "en" | "es";

export const placeLabel = (p: Place | null, lang: Lang, fallback: string) => (p ? placeName(p, lang) : fallback);

export function commodityLabel(view: PersonalView, lang: Lang): string {
  const base = COMMODITIES[view.commodity].label[lang];
  // "Other" with a specific detail (e.g. pitahaya) reads better as the detail.
  if (view.commodity === "other" && view.commodityDetail) return capitalise(view.commodityDetail);
  return base;
}

export function commodityNoun(view: PersonalView, lang: Lang): string {
  if (view.commodity === "other" && view.commodityDetail) return view.commodityDetail.toLowerCase();
  return view.preset.noun[lang];
}

export function shipmentsNoun(view: PersonalView, lang: Lang): string {
  if (view.commodity === "other" && view.commodityDetail) {
    return lang === "es" ? `envíos de ${view.commodityDetail.toLowerCase()}` : `${view.commodityDetail.toLowerCase()} shipments`;
  }
  return view.preset.shipments[lang];
}

export const modeLabel = (view: PersonalView, lang: Lang) => MODE_LABEL[view.mode][lang];
export const loadNoun = (view: PersonalView, lang: Lang) => LOAD_NOUN[view.mode].one[lang];
export const loadsNoun = (view: PersonalView, lang: Lang) => LOAD_NOUN[view.mode].many[lang];

export function capitalise(s: string): string {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

/**
 * The lane's ends as the company-specific copy may state them: a port only
 * when research named it, otherwise its country. The example shipment is the
 * one place that uses typical ports, and it is labelled as an example.
 */
export function laneEnds(lane: LaneOption, lang: Lang, article = false): { a: string; b: string } {
  return {
    a: lane.originNamed ? placeName(lane.origin, lang) : countryName(lane.origin.country, lang, article),
    b: lane.destinationNamed ? placeName(lane.destination, lang) : countryName(lane.destination.country, lang, article),
  };
}

/** "Posorja → Rotterdam" for chips and enquiry notes. */
export function laneArrow(lane: LaneOption, lang: Lang): string {
  const { a, b } = laneEnds(lane, lang);
  return `${a} → ${b}`;
}

/** "the Posorja–Rotterdam lane" / "la ruta Posorja–Róterdam". */
export function lanephrase(lane: LaneOption, lang: Lang): string {
  const { a, b } = laneEnds(lane, lang);
  return lang === "es" ? `la ruta ${a}–${b}` : `the ${a}–${b} lane`;
}

/** Destination chip: the port if research named it, else the country. */
export function destinationLabel(lane: LaneOption, lang: Lang): string {
  return lane.destinationNamed ? placeName(lane.destination, lang) : countryName(lane.destination.country, lang);
}

/**
 * Hero headline. Ports are named only when research supports them; otherwise
 * countries; with no researched destination, only the origin.
 */
export function heroHeadline(view: PersonalView, lang: Lang): string {
  const c = PERSONALISE_COPY[lang].hero;
  const noun = commodityNoun(view, lang);
  const lane = view.lane;
  if (lane && !lane.illustrative) {
    const { a, b } = laneEnds(lane, lang, true);
    return c.lane(noun, a, b);
  }
  if (view.originCountry) return c.origin(noun, countryName(view.originCountry, lang));
  return c.none(noun);
}

export function heroSub(view: PersonalView, lang: Lang): string {
  const c = PERSONALISE_COPY[lang].hero;
  const shipments = shipmentsNoun(view, lang);
  return view.company ? c.sub(view.company.name, shipments) : c.subNoCompany(shipments);
}

/** The compact summary line: "Exportval · Bananas · Ocean · Ecuador". */
export function summaryParts(view: PersonalView, lang: Lang): string[] {
  return [
    view.company?.name ?? null,
    commodityLabel(view, lang),
    modeLabel(view, lang),
    view.originCountry ? countryName(view.originCountry, lang) : null,
  ].filter((x): x is string => Boolean(x));
}

/** Plain-text context carried into the enquiry flows. */
export function enquiryLine(view: PersonalView, lang: Lang): string {
  const parts = [
    view.company ? `${view.company.name} (${view.company.domain})` : null,
    commodityLabel(view, lang),
    modeLabel(view, lang),
    view.lane ? laneArrow(view.lane, lang) + (view.lane.illustrative ? (lang === "es" ? " (ejemplo)" : " (example)") : "") : view.originCountry ? countryName(view.originCountry, lang) : null,
  ].filter(Boolean);
  return parts.join(" · ");
}
