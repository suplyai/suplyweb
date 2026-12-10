/**
 * Plain readings of the research, shared by the brief, the assessment and the
 * pilot plan: who carries the cargo, where it leaves from, where it goes.
 */
import { countryName, findPlace } from "./geo";
import type { PersonalView } from "./resolve";
import type { CompanyProfile, Mode } from "./types";

type Lang = "en" | "es";

/** "MAERSK LINE" → "Maersk Line"; names already in mixed case keep their case. */
export function tidyName(s: string): string {
  const t = s.trim();
  return t === t.toUpperCase() ? t.toLowerCase().replace(/(^|[\s\-/(])([a-z])/g, (_, a, b) => a + b.toUpperCase()) : t;
}

/** Shipping lines and airlines by the names people use for them; trade records often give a line by its SCAC code (MAEU for Maersk). */
const CANONICAL: Array<[RegExp, string]> = [
  [/mediterranean shipping|^msc\b|^mscu$/i, "MSC"],
  [/cma[\s-]*cgm|^cmdu$/i, "CMA CGM"],
  [/maersk|^(maeu|maei|mcpu|msku)$/i, "Maersk"],
  [/hapag|^hlcu$/i, "Hapag-Lloyd"],
  [/ocean network express|^one\b|^oney$/i, "ONE"],
  [/cosco|^cosu$/i, "COSCO"],
  [/evergreen|^eglv$/i, "Evergreen"],
  [/yang\s*ming|^ymlu$/i, "Yang Ming"],
  [/^zim\b|zim integrated|^zimu$/i, "ZIM"],
  [/^hmm\b|hyundai merchant|^hdmu$/i, "HMM"],
  [/oocl|orient overseas|^oolu$/i, "OOCL"],
  [/hamburg s(ü|u)d|^sudu$/i, "Hamburg Süd"],
  [/seaboard|^smlu$/i, "Seaboard Marine"],
  [/wan\s*hai|^whlc$/i, "Wan Hai"],
  [/pacific international lines|^pil\b|^pciu$/i, "PIL"],
];

/** "MSC - Mediterranean Shipping Company" → "MSC"; "Seatrade Reefer Ltd" → "Seatrade Reefer". */
const SUFFIX = /[,\s]+(pte|pvt|private|ltd|limited|inc|llc|co|corp|gmbh|s\.?a\.?|a\/s|b\.?v\.?|n\.?v\.?)\.?$/i;
export function carrierName(s: string): string {
  const known = CANONICAL.find(([re]) => re.test(s.trim()));
  if (known) return known[1];
  let name = tidyName(s);
  while (SUFFIX.test(name)) name = name.replace(SUFFIX, "");
  return name.trim();
}

export const uniq = (xs: string[]) => xs.filter((x, i) => xs.findIndex((y) => y.toLowerCase() === x.toLowerCase()) === i);

/** Placeholders research once stored as carriers ("not enough evidence"); kept out of every list. */
const NOT_A_CARRIER = /^(n\/?a|none|unknown|various|other)$|not enough|insufficient|not (found|available|specified|stated|disclosed|known)|no (data|evidence|information|record)/i;

/** The carriers seen on the company's shipments for this mode: shipping lines by sea, cargo airlines by air. */
export function companyCarriers(profile: CompanyProfile | null, mode: Mode = "ocean"): { names: string[]; fromTradeRecords: boolean } {
  const facts = mode === "ocean" ? profile?.shippingLines ?? [] : mode === "air" ? profile?.airlines ?? [] : [];
  const names = uniq(facts.map((f) => carrierName(f.value)).filter((n) => n && !NOT_A_CARRIER.test(n)));
  const fromTradeRecords = facts.some((f) => f.sources.some((s) => s.kind === "trade"));
  return { names, fromTradeRecords };
}

/**
 * Where the cargo leaves from, named by the place this mode uses. Research
 * lists seaports and airports together, and cities by their port ("Lima" for
 * Callao); an airport is left out for an ocean shipper and the other way round.
 */
export function exportPlaces(view: PersonalView, profile: CompanyProfile | null): string[] {
  const air = view.mode === "air";
  return uniq(
    (profile?.originPorts ?? [])
      .filter((f) => !view.originCountry || !f.value.country || f.value.country === view.originCountry)
      .flatMap((f) => {
        const country = f.value.country ?? view.originCountry;
        const port = findPlace(f.value.name, { country, kind: "port" });
        const airport = findPlace(f.value.name, { country, kind: "airport" });
        const inCountry = (p: typeof port) => (p && (!country || p.country === country) ? p : null);
        const hit = inCountry(air ? airport : port);
        if (hit) return [hit.name];
        if (inCountry(air ? port : airport)) return [];
        return [tidyName(f.value.name)];
      }),
  );
}

/** Destination countries, main markets first. */
export function destinationCountries(view: PersonalView, profile: CompanyProfile | null, lang: Lang): string[] {
  const fromProfile = [...(profile?.destinations ?? [])]
    .sort((a, b) => (a.value.strength === b.value.strength ? 0 : a.value.strength === "primary" ? -1 : 1))
    .map((d) => d.value.country)
    .filter((c): c is string => Boolean(c) && c !== view.originCountry);
  const lane = view.lane && !view.lane.illustrative ? [view.lane.destination.country] : [];
  return uniq([...lane, ...fromProfile].map((c) => countryName(c, lang)));
}

const SPANISH_SPEAKING = new Set([
  "Peru", "Chile", "Ecuador", "Colombia", "Mexico", "Spain", "Argentina", "Costa Rica", "Guatemala", "Honduras",
  "Dominican Republic", "Uruguay", "Bolivia", "Panama", "Nicaragua", "El Salvador", "Venezuela", "Paraguay",
]);
export const speaksSpanish = (country: string | null | undefined) => Boolean(country && SPANISH_SPEAKING.has(country));
