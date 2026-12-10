/**
 * Turns a researched profile plus the visitor's choices into one view that
 * every tailored section reads. Company-specific facts keep their sources;
 * anything filled in from typical values is marked as a default.
 */
import { COMMODITIES, type CommodityPreset } from "./commodities";
import { COUNTRIES, defaultHub, defaultPlace, findPlace, placeByKey, regionOf, type Place } from "./geo";
import type { Basis, CommodityId, CompanyProfile, Fact, Mode, Source } from "./types";

export interface Overrides {
  commodity?: CommodityId;
  mode?: Mode;
  laneKey?: string;
  /** Manual chooser, when the lookup failed or the visitor skipped it. */
  originCountry?: string;
}

/** "chosen" = the visitor picked it on the page. */
export type ViewBasis = Basis | "chosen";

export interface LaneOption {
  key: string;
  origin: Place;
  destination: Place;
  hub: Place | null;
  originNamed: boolean;
  destinationNamed: boolean;
  hubNamed: boolean;
  documented: boolean;
  /** No research behind the destination: an illustrative example only. */
  illustrative: boolean;
  score: number;
  sources: Source[];
}

export interface FactRow {
  id: "name" | "commodity" | "origin" | "mode" | "destination" | "lane" | "loggers" | "volume" | "range";
  value: string;
  basis: ViewBasis;
  sources: Source[];
}

export interface PersonalView {
  company: {
    name: string;
    domain: string;
    website: string;
    favicon: string | null;
    initial: string;
  } | null;
  commodity: CommodityId;
  preset: CommodityPreset;
  commodityBasis: ViewBasis;
  commodityDetail: string | null;
  /** The company's own commodities, in research order. */
  companyCommodities: CommodityId[];
  commodityDetails: Partial<Record<CommodityId, string>>;
  mode: Mode;
  modeBasis: ViewBasis;
  companyModes: Mode[];
  originCountry: string | null;
  originBasis: ViewBasis;
  lane: LaneOption | null;
  laneOptions: LaneOption[];
  /** True only with a source showing the company uses temperature loggers. */
  loggers: { sources: Source[] } | null;
  /** Verified container volume, per year, only when unit and period are clear. */
  verifiedContainersPerYear: { value: number; sources: Source[]; year: string | null } | null;
  facts: FactRow[];
}

const sourceDomain = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

function uniqueSources(list: Source[]): Source[] {
  const seen = new Set<string>();
  return list.filter((s) => (seen.has(s.url) ? false : (seen.add(s.url), true)));
}

function pickCommodity(profile: CompanyProfile | null, o: Overrides): { id: CommodityId; basis: ViewBasis; detail: string | null } {
  if (o.commodity) {
    const f = profile?.commodities.find((c) => c.value === o.commodity);
    return { id: o.commodity, basis: f ? f.basis : "chosen", detail: f?.detail ?? null };
  }
  // Website-confirmed commodities lead; "other" only if it's all there is.
  const list = profile?.commodities ?? [];
  const first =
    list.find((c) => c.value !== "other" && c.sources.some((s) => s.kind === "website")) ??
    list.find((c) => c.value !== "other") ??
    list[0];
  if (first) return { id: first.value, basis: first.basis, detail: first.detail };
  return { id: "other", basis: "default", detail: null };
}

function pickMode(profile: CompanyProfile | null, commodity: CommodityId, o: Overrides): { mode: Mode; basis: ViewBasis } {
  if (o.mode) {
    const f = profile?.modes.find((m) => m.value === o.mode);
    return { mode: o.mode, basis: f ? f.basis : "chosen" };
  }
  const preset = COMMODITIES[commodity];
  const modes = profile?.modes ?? [];
  if (!modes.length) return { mode: preset.defaultMode, basis: "default" };
  // The best-evidenced mode leads; the commodity's usual mode breaks ties.
  const score = (m: (typeof modes)[number]) => m.sources.length + (m.value === preset.defaultMode ? 0.5 : 0);
  const best = [...modes].sort((a, b) => score(b) - score(a))[0];
  return { mode: best.value, basis: best.basis };
}

/** Example destination when research found none (never named in copy). */
function illustrativeDestination(originCountry: string | null, mode: Mode): Place | null {
  const r = regionOf(originCountry);
  if (mode === "air") {
    if (r === "north_america_east" || r === "north_america_west") return placeByKey("ams");
    if (r === "north_europe" || r === "mediterranean") return placeByKey("jfk");
    if (r === "south_america_west" || r === "south_america_east" || r === "caribbean_central") return placeByKey("mia");
    return placeByKey("ams");
  }
  if (r === "north_europe" || r === "mediterranean") return placeByKey("new-york");
  return placeByKey("rotterdam");
}

function buildLanes(profile: CompanyProfile | null, commodity: CommodityId, mode: Mode, originCountry: string | null): LaneOption[] {
  const kind: Place["kind"] = mode === "air" ? "airport" : "port";
  // Research names seaports; reuse them for another mode only when research shows that mode.
  const namesApply = mode === "ocean" || Boolean(profile?.modes.some((m) => m.value === mode));
  const findNamed = (raw: string | null | undefined, country: string | null | undefined) =>
    namesApply ? findPlace(raw, { country, kind }) : null;
  const origins = profile?.originCountries.map((f) => f.value) ?? [];
  if (originCountry && !origins.includes(originCountry)) origins.unshift(originCountry);

  // Named ports at home are origins; named ports abroad are transshipment hubs.
  const namedOrigins: Array<{ place: Place; sources: Source[] }> = [];
  const namedHubs: Array<{ place: Place; sources: Source[] }> = [];
  for (const f of profile?.originPorts ?? []) {
    const place = findNamed(f.value.name, f.value.country);
    if (!place) continue;
    if (!origins.length || origins.includes(place.country)) namedOrigins.push({ place, sources: f.sources });
    else namedHubs.push({ place, sources: f.sources });
  }
  const primaryOrigin = originCountry ?? origins[0] ?? null;
  const homeOrigin =
    namedOrigins
      .filter((o) => !primaryOrigin || o.place.country === primaryOrigin)
      .sort((a, b) => b.sources.length - a.sources.length)[0] ?? null;

  const lanes = new Map<string, LaneOption>();
  const add = (
    origin: Place | null,
    originNamed: boolean,
    dest: Place | null,
    destNamed: boolean,
    score: number,
    sources: Source[],
    documented: boolean,
    hub: { place: Place; named: boolean } | null,
  ) => {
    if (!origin || !dest || origin.country === dest.country) return;
    // Transshipment hubs listed as "destinations" are not where the cargo is going.
    if (namedHubs.some((h) => h.place.key === dest.key || h.place.country === dest.country)) return;
    const key = `${origin.key}>${dest.key}`;
    const domains = new Set(sources.map((s) => sourceDomain(s.url))).size;
    const prev = lanes.get(key);
    if (prev) {
      prev.score += score + domains;
      prev.sources = uniqueSources([...prev.sources, ...sources]);
      prev.documented ||= documented;
      prev.originNamed ||= originNamed;
      prev.destinationNamed ||= destNamed;
      if (hub?.named && !prev.hubNamed && prev.hub && hub.place.country === prev.hub.country) {
        prev.hub = hub.place;
        prev.hubNamed = true;
      }
      return;
    }
    const fallbackHub = defaultHub(origin.country, dest, mode);
    // A researched hub is used only where this lane would usually call one, in the same country.
    const usableHub = hub && fallbackHub && hub.place.country === fallbackHub.country ? hub : null;
    const researchedHub = namedHubs.find((h) => fallbackHub && h.place.key === fallbackHub.key);
    lanes.set(key, {
      key,
      origin,
      destination: dest,
      hub: usableHub?.place ?? fallbackHub,
      hubNamed: Boolean(usableHub?.named || researchedHub),
      originNamed,
      destinationNamed: destNamed,
      documented,
      illustrative: false,
      score: score + domains + (originNamed ? 1 : 0) + (destNamed ? 1 : 0),
      sources: uniqueSources(sources),
    });
  };

  for (const f of profile?.lanes ?? []) {
    const l = f.value;
    if (l.commodity && l.commodity !== commodity) continue;
    if (l.mode && l.mode !== mode) continue;
    let origin = findNamed(l.originPort, l.originCountry);
    let originNamed = Boolean(origin);
    let hub: { place: Place; named: boolean } | null = null;
    if (origin && origins.length && !origins.includes(origin.country)) {
      hub = { place: origin, named: true };
      origin = null;
      originNamed = false;
    }
    if (!origin) {
      const c = l.originCountry && origins.includes(l.originCountry) ? l.originCountry : primaryOrigin;
      origin = homeOrigin && homeOrigin.place.country === c ? homeOrigin.place : defaultPlace(c, mode);
      originNamed = Boolean(homeOrigin && origin === homeOrigin.place);
    }
    const destNamedPlace = findNamed(l.destinationPort, l.destinationCountry);
    const dest = destNamedPlace ?? defaultPlace(l.destinationCountry, mode);
    add(origin, originNamed, dest, Boolean(destNamedPlace), 3, f.sources, true, hub);
  }

  const baseOrigin = homeOrigin?.place ?? defaultPlace(primaryOrigin, mode);
  for (const f of profile?.destinations ?? []) {
    const d = f.value;
    const named = findNamed(d.port, d.country);
    const dest = named ?? defaultPlace(d.country, mode);
    add(baseOrigin, Boolean(homeOrigin), dest, Boolean(named), d.strength === "primary" ? 2 : 0, f.sources, false, null);
  }

  const out = [...lanes.values()].sort((a, b) => b.score - a.score);
  if (!out.length && baseOrigin) {
    const dest = illustrativeDestination(baseOrigin.country, mode);
    if (dest && dest.country !== baseOrigin.country) {
      out.push({
        key: `${baseOrigin.key}>${dest.key}`,
        origin: baseOrigin,
        destination: dest,
        hub: defaultHub(baseOrigin.country, dest, mode),
        hubNamed: false,
        originNamed: Boolean(homeOrigin),
        destinationNamed: false,
        documented: false,
        illustrative: true,
        score: 0,
        sources: homeOrigin?.sources ?? [],
      });
    }
  }
  return out;
}

function verifiedVolume(profile: CompanyProfile | null, commodity: CommodityId): PersonalView["verifiedContainersPerYear"] {
  const perYear = { year: 1, month: 12, week: 52 } as const;
  for (const f of profile?.volumes ?? []) {
    const v = f.value;
    if (v.unit !== "containers" || v.period === "unknown") continue;
    if (v.commodity && v.commodity !== commodity) continue;
    const value = Math.round(v.amount * perYear[v.period]);
    if (value > 0) return { value, sources: f.sources, year: v.year };
  }
  return null;
}

export function resolveView(profile: CompanyProfile | null, o: Overrides): PersonalView {
  const c = pickCommodity(profile, o);
  const m = pickMode(profile, c.id, o);
  const preset = COMMODITIES[c.id];

  const originFact: Fact<string> | undefined = profile?.originCountries[0];
  const originCountry = o.originCountry ?? originFact?.value ?? null;
  const originBasis: ViewBasis = o.originCountry ? "chosen" : originFact?.basis ?? "default";

  const laneOptions = buildLanes(profile, c.id, m.mode, originCountry).slice(0, 5);
  const lane = laneOptions.find((l) => l.key === o.laneKey) ?? laneOptions[0] ?? null;

  const loggerFact = profile?.usesTemperatureLoggers;
  const loggers = loggerFact && loggerFact.value === true && loggerFact.sources.length ? { sources: loggerFact.sources } : null;

  const companyCommodities: CommodityId[] = [];
  const commodityDetails: Partial<Record<CommodityId, string>> = {};
  for (const f of profile?.commodities ?? []) {
    if (!companyCommodities.includes(f.value)) companyCommodities.push(f.value);
    if (f.detail && !commodityDetails[f.value]) commodityDetails[f.value] = f.detail;
  }
  const companyModes: Mode[] = [];
  for (const f of profile?.modes ?? []) if (!companyModes.includes(f.value)) companyModes.push(f.value);

  const name = profile?.name.value ?? "";
  const company = profile
    ? {
        name,
        domain: profile.domain,
        website: profile.website,
        favicon: profile.favicon,
        initial: (name.match(/[\p{L}\p{N}]/u)?.[0] ?? profile.domain.charAt(0)).toUpperCase(),
      }
    : null;

  const volume = verifiedVolume(profile, c.id);

  const facts: FactRow[] = [];
  if (profile) facts.push({ id: "name", value: profile.legalName?.value ?? name, basis: profile.legalName?.basis ?? profile.name.basis, sources: profile.legalName?.sources ?? profile.name.sources });
  const commodityFact = profile?.commodities.find((f) => f.value === c.id);
  facts.push({ id: "commodity", value: c.id, basis: c.basis, sources: commodityFact?.sources ?? [] });
  if (originCountry) facts.push({ id: "origin", value: originCountry, basis: originBasis, sources: o.originCountry ? [] : originFact?.sources ?? [] });
  const modeFact = profile?.modes.find((f) => f.value === m.mode);
  facts.push({ id: "mode", value: m.mode, basis: m.basis, sources: modeFact?.sources ?? [] });
  if (lane) {
    facts.push({
      id: lane.documented ? "lane" : "destination",
      value: lane.key,
      basis: lane.illustrative ? "default" : "confirmed",
      sources: lane.sources,
    });
  }
  if (loggers) facts.push({ id: "loggers", value: "true", basis: "confirmed", sources: loggers.sources });
  if (volume) facts.push({ id: "volume", value: String(volume.value), basis: "confirmed", sources: volume.sources });
  facts.push({ id: "range", value: `${preset.range[0]}–${preset.range[1]}`, basis: "default", sources: [] });

  return {
    company,
    commodity: c.id,
    preset,
    commodityBasis: c.basis,
    commodityDetail: c.detail,
    companyCommodities,
    commodityDetails,
    mode: m.mode,
    modeBasis: m.basis,
    companyModes,
    originCountry,
    originBasis,
    lane,
    laneOptions,
    loggers,
    verifiedContainersPerYear: volume,
    facts,
  };
}

export const KNOWN_COUNTRIES = Object.keys(COUNTRIES);
