/**
 * Turns a researched profile plus the visitor's choices into one view that
 * every tailored section reads. Company-specific facts keep their sources;
 * anything filled in from typical values is marked as a default.
 */
import type { Assumptions } from "../savings/model";
import { COMMODITIES, type CommodityPreset } from "./commodities";
import { COUNTRIES, coastOf, defaultHub, defaultPlace, findPlace, placeByKey, placeRegion, regionOf, type Place } from "./geo";
import type { Basis, CommodityId, CompanyProfile, Fact, GoodsNames, Mode, Source } from "./types";
import { localPreset } from "./localWords";

export interface Overrides {
  commodity?: CommodityId;
  mode?: Mode;
  laneKey?: string;
  /** A lane the visitor typed for the pilot ("Quito → Amsterdam"). Kept in this browser only. */
  laneText?: string;
  /** Manual chooser, when the lookup failed or the visitor skipped it. */
  originCountry?: string;
  /**
   * Where a visitor without a website ships from, by mode: the seaport and the
   * airport nearest them (or the ones they picked). Place keys from geo.ts.
   */
  fromPort?: string;
  fromAirport?: string;
  /** Where their cargo arrives, by mode: the visitor's own nearest when they are receiving it, or the ones they picked. */
  toPort?: string;
  toAirport?: string;
  /** The visitor set an end of the lane by hand: changing the product keeps it. */
  endsPicked?: boolean;
  /** A visitor without a website placed at the arriving end: their country doesn't grow what they chose. */
  receiving?: boolean;
  /** Loads a year, as the visitor set it in the brief or the calculator. */
  shipments?: number;
  /** Savings assumptions the visitor changed in the brief. Kept in this browser only. */
  assumptions?: Assumptions;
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
  id: "name" | "commodity" | "origin" | "mode" | "destination" | "lane" | "loggers" | "range";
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
  /** The company's "other" goods named in each language, when research gave both. */
  otherNames: GoodsNames | null;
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
  /**
   * A customer research named (their own website or a trade record), used only
   * in clearly hypothetical examples, never as a statement about them.
   */
  customer: { name: string; country: string | null } | null;
  /** The cargo arrives where they are: an importer, or a visitor placed at the receiving end. */
  receiving?: boolean;
  /**
   * Which way their cargo moves, for the wording: sending (an exporter, or a visitor who chose a product
   * grown where they are), receiving (an importer, a retailer, or a visitor placed at the receiving end),
   * or either when research found another role, or none.
   */
  role: ShipperRole;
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

/**
 * How the company mostly ships. Its own website counts most. Public shipment
 * records only cover sea freight, so for goods that mostly fly they don't
 * outweigh the usual mode; the commodity's usual mode breaks ties. A single
 * third-party record of road counts for half, so it takes two, or the
 * company's own site, to outweigh the usual mode. Keep in step with mainMode
 * in artifacts/api-server/src/lib/company-research/mode.ts.
 */
function pickMode(profile: CompanyProfile | null, commodity: CommodityId, o: Overrides): { mode: Mode; basis: ViewBasis } {
  if (o.mode) {
    const f = profile?.modes.find((m) => m.value === o.mode);
    return { mode: o.mode, basis: f ? f.basis : "chosen" };
  }
  const preset = COMMODITIES[commodity];
  const own = profile?.domain.replace(/^www\./, "") ?? "";
  const ownSite = (s: Source) => {
    if (s.kind === "website") return true;
    const host = sourceDomain(s.url);
    return Boolean(own) && (host === own || host.endsWith(`.${own}`));
  };
  const weight = (mode: Mode, s: Source) => (ownSite(s) ? 2 : mode === "ocean" && preset.mostlyFlown ? 0 : mode === "road" ? 0.5 : 1);
  let best: { mode: Mode; basis: ViewBasis; score: number } = { mode: preset.defaultMode, basis: "default", score: 0.5 };
  for (const f of profile?.modes ?? []) {
    const evidence = f.sources.reduce((t, s) => t + weight(f.value, s), 0);
    const score = evidence + (f.value === preset.defaultMode ? 0.5 : 0);
    const wins = score > best.score || (score === best.score && f.value === preset.defaultMode);
    if (evidence > 0 && wins) best = { mode: f.value, basis: f.basis, score };
  }
  return { mode: best.mode, basis: best.basis };
}

/** Example destination when research found none (never named in copy). */
function illustrativeDestination(origin: Place, mode: Mode, commodity: CommodityId): Place | null {
  const r = regionOf(origin.country);
  // Southern-hemisphere cherries go to China; the rest follows the usual market for the region.
  if (commodity === "cherries" && (r === "south_america_west" || r === "south_america_east" || r === "oceania" || r === "africa")) {
    return placeByKey(mode === "air" ? "hkg" : "shanghai");
  }
  // North America's Pacific coast ships to Asia.
  if (mode === "ocean" && placeRegion(origin) === "north_america_west" && (r === "north_america_east" || r === "north_america_west")) {
    return placeByKey("busan");
  }
  if (mode === "air") {
    if (r === "north_america_east" || r === "north_america_west") return placeByKey("ams");
    if (r === "north_europe" || r === "mediterranean") return placeByKey("jfk");
    if (r === "south_america_west" || r === "south_america_east" || r === "caribbean_central") return placeByKey("mia");
    return placeByKey("ams");
  }
  if (r === "north_europe" || r === "mediterranean") return placeByKey("new-york");
  return placeByKey("rotterdam");
}

function buildLanes(
  profile: CompanyProfile | null,
  commodity: CommodityId,
  mode: Mode,
  originCountry: string | null,
  chosen: Place | null,
  chosenTo: Place | null,
): LaneOption[] {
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

  // The company's own port in that country, on the coast facing the destination when it has one there.
  const originFor = (country: string | null, dest: Place | null): { place: Place | null; named: boolean } => {
    const own = namedOrigins
      .filter((o) => !country || o.place.country === country)
      .sort((a, b) => b.sources.length - a.sources.length);
    const sameCoast = mode === "ocean" && dest ? own.find((o) => coastOf(o.place) === coastOf(dest)) : undefined;
    const pick = sameCoast ?? own[0];
    if (pick) return { place: pick.place, named: true };
    return { place: chosen && (!country || country === primaryOrigin) ? chosen : defaultPlace(country, mode), named: false };
  };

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
    const destNamedPlace = findNamed(l.destinationPort, l.destinationCountry);
    const dest = destNamedPlace ?? defaultPlace(l.destinationCountry, mode);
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
      const own = originFor(c, dest);
      origin = own.place;
      originNamed = own.named;
    }
    add(origin, originNamed, dest, Boolean(destNamedPlace), 3, f.sources, true, hub);
  }

  const baseOrigin = homeOrigin?.place ?? chosen ?? defaultPlace(primaryOrigin, mode);
  for (const f of profile?.destinations ?? []) {
    const d = f.value;
    const named = findNamed(d.port, d.country);
    const dest = named ?? defaultPlace(d.country, mode);
    const own = originFor(primaryOrigin, dest);
    add(own.place, own.named, dest, Boolean(named), d.strength === "primary" ? 2 : 0, f.sources, false, null);
  }

  // One lane per market first, so every market they ship to is offered, then further lanes to the same markets.
  const ranked = [...lanes.values()].sort((a, b) => b.score - a.score);
  const markets = new Set<string>();
  const firstPerMarket: LaneOption[] = [];
  const more: LaneOption[] = [];
  for (const lane of ranked) {
    if (markets.has(lane.destination.country)) more.push(lane);
    else {
      markets.add(lane.destination.country);
      firstPerMarket.push(lane);
    }
  }
  const out = [...firstPerMarket, ...more];
  if (!out.length && baseOrigin) {
    const ownDest = chosenTo && chosenTo.country !== baseOrigin.country ? chosenTo : null;
    const dest = ownDest ?? illustrativeDestination(baseOrigin, mode, commodity);
    if (dest && dest.country !== baseOrigin.country) {
      out.push({
        key: `${baseOrigin.key}>${dest.key}`,
        origin: baseOrigin,
        destination: dest,
        hub: defaultHub(baseOrigin.country, dest, mode),
        hubNamed: false,
        // A port the visitor chose (or we suggested and they kept) is theirs to see by name.
        originNamed: Boolean(homeOrigin) || (Boolean(chosen) && baseOrigin === chosen),
        destinationNamed: Boolean(ownDest),
        documented: false,
        illustrative: true,
        score: 0,
        sources: homeOrigin?.sources ?? [],
      });
    }
  }
  return out;
}

export function resolveView(profile: CompanyProfile | null, o: Overrides): PersonalView {
  const c = pickCommodity(profile, o);
  const m = pickMode(profile, c.id, o);
  const originFact: Fact<string> | undefined = profile?.originCountries[0];
  const originCountry = o.originCountry ?? originFact?.value ?? null;
  // The product's local name where it differs ("palta" from Peru and Chile).
  const preset = localPreset(COMMODITIES[c.id], originCountry);
  const originBasis: ViewBasis = o.originCountry ? "chosen" : originFact?.basis ?? "default";

  // The port or airport a visitor without a website ships from (nearest them, or the one they picked).
  const chosenFrom = profile ? null : placeByKey(m.mode === "air" ? o.fromAirport : o.fromPort);
  const chosenTo = profile ? null : placeByKey(m.mode === "air" ? o.toAirport : o.toPort);
  const laneOptions = buildLanes(profile, c.id, m.mode, originCountry, chosenFrom, chosenTo).slice(0, 6);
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
  facts.push({ id: "range", value: `${preset.range[0]}–${preset.range[1]}`, basis: "default", sources: [] });

  return {
    company,
    commodity: c.id,
    preset,
    commodityBasis: c.basis,
    commodityDetail: c.detail,
    otherNames: profile?.commodities.find((f) => f.value === "other")?.names ?? null,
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
    customer: company ? pickCustomer(profile, lane) : null,
    receiving: profile
      ? profile.role?.value === "importer_distributor" || profile.role?.value === "retailer"
      : Boolean(o.receiving),
    role: shipperRole(profile, o.receiving),
    facts,
  };
}

export type ShipperRole = "sending" | "receiving" | "either";

function shipperRole(profile: CompanyProfile | null, receiving: boolean | undefined): ShipperRole {
  if (profile) {
    const r = profile.role?.value;
    if (r === "importer_distributor" || r === "retailer") return "receiving";
    if (r === "exporter" || r === "grower_exporter") return "sending";
    return "either";
  }
  return receiving === true ? "receiving" : receiving === false ? "sending" : "either";
}

/** One named customer for the examples: one in the lane's destination country if possible, the company's own words before trade records. */
function pickCustomer(profile: CompanyProfile | null, lane: LaneOption | null): PersonalView["customer"] {
  const list = (profile?.customers ?? []).filter((c) => c.value.name.length >= 2 && c.value.name.length <= 40 && c.sources.length > 0);
  if (!list.length) return null;
  const dest = lane && !lane.illustrative ? lane.destination.country : null;
  const fromSite = (c: (typeof list)[number]) => c.sources.some((s) => s.kind === "website");
  const pick =
    (dest && (list.find((c) => c.value.country === dest && fromSite(c)) ?? list.find((c) => c.value.country === dest))) ||
    list.find(fromSite) ||
    list[0];
  return { name: pick.value.name, country: pick.value.country };
}

export const KNOWN_COUNTRIES = Object.keys(COUNTRIES);
