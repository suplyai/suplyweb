/**
 * Which evidence counts for how a company's goods travel. Research notes are
 * the model's own words, so guesses ("implying", "likely") don't count; and
 * goods leave every port by truck, so road needs a note or quote that says the
 * goods were trucked from one country to another, not around one.
 */
import type { CompanyProfile, Source } from "./schema";

/** Notes in which the model reasons past what the source shows: "implying", "suggests", "likely". */
const INFERRED_NOTE =
  /\b(impl(y|ies|ying|ied)|suggest(s|ed|ing)?|likely|probabl[ey]|presumabl[ey]|assum(e|es|ed|ing)|infer(s|red|ring)?|appears? to|which (indicates|means|points to))\b/i;
/** Words a note needs before it counts as evidence of road freight. */
const ROAD_NOTE =
  /\b(trucks?|trucked|trucking|truckloads?|lorr(y|ies)|road (freight|transport|haulage)|by road|overland|cross-?border|land border|camion(es)?|camión|terrestre|carretera)\b/i;

/** Trucks moving goods around one country: deliveries, depots, the haul from the port. Not how the goods get there. */
const DOMESTIC_ROAD =
  /\b(within|inside|throughout|around|across|all over) (the |its |our )?(uk|u\.k\.|united kingdom|britain|country|nation|region|state|city|island)\b|\b(domestic\w*|nationwide|inland|local(ly)? deliver\w*|last[- ]mile)\b|\bto (our|their|its) (depots?|warehouses?|stores?|shops?|customers' doors)\b/i;

/** Road evidence that's about getting goods from one country to another, not around one. */
export const crossBorderRoad = (s: Source) => !DOMESTIC_ROAD.test(s.quote ?? "");

/**
 * The research's evidence for how goods travel, without guesses. Goods leave
 * every port by truck, so road also needs a note that says the goods were
 * trucked, and from one country to another.
 */
export function modeSources(mode: string, sources: Source[]): Source[] {
  return sources.filter(
    (s) => !INFERRED_NOTE.test(s.quote ?? "") && (mode !== "road" || (ROAD_NOTE.test(s.quote ?? "") && crossBorderRoad(s))),
  );
}

/**
 * A stored profile, screened with the rules above: lookups made before them
 * kept road evidence such as "nationwide UK distribution", and profiles are
 * reused for months. Quotes from the company's own pages are its own words, so
 * only the road check applies to them.
 */
export function screenModeEvidence(profile: CompanyProfile): CompanyProfile {
  const keep = (mode: string, s: Source) =>
    s.kind === "website" ? mode !== "road" || crossBorderRoad(s) : modeSources(mode, [s]).length > 0;
  const modes = profile.modes
    .map((f) => ({ ...f, sources: f.sources.filter((s) => keep(f.value, s)) }))
    .filter((f) => f.sources.length > 0);
  const lanes = profile.lanes.map((l) =>
    l.value.mode && !l.sources.some((s) => keep(l.value.mode as string, s)) ? { ...l, value: { ...l.value, mode: null } } : l,
  );
  return { ...profile, modes, lanes };
}
