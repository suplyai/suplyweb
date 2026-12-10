/**
 * Ports, airports and countries used to illustrate a visitor's lane.
 * Coordinates only drive illustrative transit estimates.
 */
import type { Mode } from "./types";

export interface Place {
  key: string;
  name: string;
  nameEs?: string;
  country: string; // English country name, as research returns it
  lat: number;
  lng: number;
  kind: "port" | "airport";
  aliases?: string[];
  /** Coast override where it differs from the country's usual region. */
  region?: Region;
}

const P = (key: string, name: string, country: string, lat: number, lng: number, aliases: string[] = [], nameEs?: string): Place => ({
  key, name, country, lat, lng, kind: "port", aliases, nameEs,
});
const A = (key: string, name: string, country: string, lat: number, lng: number, aliases: string[] = [], nameEs?: string): Place => ({
  key, name, country, lat, lng, kind: "airport", aliases, nameEs,
});

export const PLACES: Place[] = [
  // Americas — ports
  P("posorja", "Posorja", "Ecuador", -2.71, -80.25, ["dp world posorja"]),
  P("guayaquil", "Guayaquil", "Ecuador", -2.28, -79.91, ["contecon", "contecon guayaquil", "puerto de guayaquil"]),
  P("puerto-bolivar", "Puerto Bolívar", "Ecuador", -3.26, -80.0, ["puerto bolivar", "machala"]),
  P("callao", "Callao", "Peru", -12.05, -77.15, ["lima port"]),
  P("paita", "Paita", "Peru", -5.08, -81.11),
  P("san-antonio", "San Antonio", "Chile", -33.59, -71.62),
  P("valparaiso", "Valparaíso", "Chile", -33.03, -71.63, ["valparaiso"]),
  P("santa-marta", "Santa Marta", "Colombia", 11.25, -74.22),
  P("turbo", "Turbo", "Colombia", 8.09, -76.73, ["uraba", "puerto antioquia"]),
  P("cartagena", "Cartagena", "Colombia", 10.39, -75.53),
  P("buenaventura", "Buenaventura", "Colombia", 3.89, -77.08),
  P("moin", "Moín", "Costa Rica", 10.0, -83.08, ["moin", "limon", "puerto limon"]),
  P("santo-tomas", "Santo Tomás de Castilla", "Guatemala", 15.69, -88.62, ["puerto barrios", "santo tomas"]),
  P("puerto-cortes", "Puerto Cortés", "Honduras", 15.84, -87.94, ["puerto cortes"]),
  P("manzanillo-mx", "Manzanillo", "Mexico", 19.05, -104.32),
  P("manzanillo-pa", "Manzanillo", "Panama", 9.36, -79.88, ["mit colon", "colon", "manzanillo international terminal"], "Manzanillo"),
  P("balboa", "Balboa", "Panama", 8.95, -79.57),
  P("santos", "Santos", "Brazil", -23.96, -46.3),
  P("buenos-aires", "Buenos Aires", "Argentina", -34.6, -58.37),
  P("manta", "Manta", "Ecuador", -0.93, -80.72),
  P("puerto-quetzal", "Puerto Quetzal", "Guatemala", 13.92, -90.79),
  P("acajutla", "Acajutla", "El Salvador", 13.57, -89.84),
  P("corinto", "Corinto", "Nicaragua", 12.48, -87.17),
  P("caucedo", "Caucedo", "Dominican Republic", 18.43, -69.63, ["dp world caucedo"]),
  P("puerto-cabello", "Puerto Cabello", "Venezuela", 10.48, -68.01),
  P("veracruz", "Veracruz", "Mexico", 19.2, -96.13),
  P("lazaro-cardenas", "Lázaro Cárdenas", "Mexico", 17.94, -102.18, ["lazaro cardenas"]),
  P("pecem", "Pecém", "Brazil", -3.54, -38.81, ["pecem", "fortaleza"]),
  P("montevideo", "Montevideo", "Uruguay", -34.9, -56.21),
  P("arica", "Arica", "Chile", -18.47, -70.32),
  P("vancouver", "Vancouver", "Canada", 49.29, -123.11),
  P("montreal", "Montreal", "Canada", 45.55, -73.53, ["montréal"], "Montreal"),
  P("philadelphia", "Philadelphia", "United States", 39.9, -75.14),
  P("wilmington", "Wilmington", "United States", 39.72, -75.52, ["port of wilmington"]),
  P("port-everglades", "Port Everglades", "United States", 26.09, -80.12, ["fort lauderdale"]),
  P("miami-port", "Miami", "United States", 25.77, -80.17, ["port of miami", "portmiami"]),
  P("gulfport", "Gulfport", "United States", 30.36, -89.09),
  P("freeport-tx", "Freeport", "United States", 28.94, -95.31),
  P("port-hueneme", "Port Hueneme", "United States", 34.15, -119.21, ["hueneme"]),
  P("long-beach", "Long Beach", "United States", 33.75, -118.21),
  P("los-angeles", "Los Angeles", "United States", 33.73, -118.26),
  P("oakland", "Oakland", "United States", 37.8, -122.3),
  P("savannah", "Savannah", "United States", 32.08, -81.09),
  P("new-york", "New York / New Jersey", "United States", 40.67, -74.04, ["newark", "new york", "elizabeth"], "Nueva York / Nueva Jersey"),
  // Europe, Africa, Middle East — ports
  P("rotterdam", "Rotterdam", "Netherlands", 51.95, 4.14, [], "Róterdam"),
  P("vlissingen", "Vlissingen", "Netherlands", 51.44, 3.6, ["flushing"]),
  P("antwerp", "Antwerp", "Belgium", 51.26, 4.4, ["antwerpen", "anvers"], "Amberes"),
  P("hamburg", "Hamburg", "Germany", 53.54, 9.98, [], "Hamburgo"),
  P("bremerhaven", "Bremerhaven", "Germany", 53.56, 8.55),
  P("felixstowe", "Felixstowe", "United Kingdom", 51.95, 1.32),
  P("london-gateway", "London Gateway", "United Kingdom", 51.5, 0.47),
  P("le-havre", "Le Havre", "France", 49.48, 0.1, [], "El Havre"),
  P("dunkirk", "Dunkirk", "France", 51.05, 2.37, ["dunkerque"], "Dunkerque"),
  P("algeciras", "Algeciras", "Spain", 36.13, -5.44),
  P("valencia", "Valencia", "Spain", 39.44, -0.32),
  P("genoa", "Genoa", "Italy", 44.4, 8.92, ["genova"], "Génova"),
  P("vado", "Vado Ligure", "Italy", 44.26, 8.44),
  P("livorno", "Livorno", "Italy", 43.55, 10.3),
  P("koper", "Koper", "Slovenia", 45.55, 13.74),
  P("gdansk", "Gdańsk", "Poland", 54.4, 18.67, ["gdansk"]),
  P("st-petersburg", "St Petersburg", "Russia", 59.88, 30.2, ["saint petersburg", "sankt peterburg", "leningrad"], "San Petersburgo"),
  P("novorossiysk", "Novorossiysk", "Russia", 44.72, 37.79),
  P("poti", "Poti", "Georgia", 42.15, 41.65),
  P("mersin", "Mersin", "Turkey", 36.79, 34.64),
  P("jebel-ali", "Jebel Ali", "United Arab Emirates", 25.01, 55.06, ["dubai port"]),
  P("sohar", "Sohar", "Oman", 24.5, 56.62),
  P("dammam", "Dammam", "Saudi Arabia", 26.5, 50.2),
  P("king-abdullah", "King Abdullah Port", "Saudi Arabia", 22.52, 39.09, ["king abdullah"], "Puerto Rey Abdalá"),
  P("jeddah", "Jeddah", "Saudi Arabia", 21.47, 39.17, [], "Yeda"),
  P("tanger-med", "Tanger Med", "Morocco", 35.89, -5.5),
  P("agadir", "Agadir", "Morocco", 30.42, -9.63),
  P("mombasa", "Mombasa", "Kenya", -4.06, 39.67),
  P("cape-town", "Cape Town", "South Africa", -33.91, 18.43, [], "Ciudad del Cabo"),
  P("durban", "Durban", "South Africa", -29.87, 31.03),
  // Asia–Pacific — ports
  P("shanghai", "Shanghai", "China", 31.23, 121.5, ["yangshan"], "Shanghái"),
  P("hong-kong", "Hong Kong", "Hong Kong", 22.3, 114.17),
  P("busan", "Busan", "South Korea", 35.1, 129.04, ["pusan"]),
  P("yokohama", "Yokohama", "Japan", 35.44, 139.64),
  P("singapore", "Singapore", "Singapore", 1.26, 103.84, [], "Singapur"),
  P("laem-chabang", "Laem Chabang", "Thailand", 13.08, 100.88),
  P("cat-lai", "Ho Chi Minh City", "Vietnam", 10.76, 106.79, ["cat lai", "saigon"], "Ciudad Ho Chi Minh"),
  P("nhava-sheva", "Nhava Sheva", "India", 18.95, 72.95, ["jnpt", "jawaharlal nehru"]),
  P("davao", "Davao", "Philippines", 7.07, 125.63),
  P("tauranga", "Tauranga", "New Zealand", -37.65, 176.18),
  // Airports
  A("gye", "Guayaquil (GYE)", "Ecuador", -2.16, -79.88, ["gye", "jose joaquin de olmedo"]),
  A("uio", "Quito (UIO)", "Ecuador", -0.13, -78.36, ["uio", "mariscal sucre"]),
  A("bog", "Bogotá (BOG)", "Colombia", 4.7, -74.15, ["bog", "el dorado"]),
  A("mde", "Medellín (MDE)", "Colombia", 6.17, -75.43, ["mde", "rionegro"]),
  A("lim", "Lima (LIM)", "Peru", -12.02, -77.11, ["lim", "jorge chavez"]),
  A("scl", "Santiago (SCL)", "Chile", -33.39, -70.79, ["scl"]),
  A("mex", "Mexico City (MEX)", "Mexico", 19.44, -99.07, ["mex"], "Ciudad de México (MEX)"),
  A("gru", "São Paulo (GRU)", "Brazil", -23.43, -46.47, ["gru", "guarulhos"]),
  A("eze", "Buenos Aires (EZE)", "Argentina", -34.82, -58.54, ["eze", "ezeiza"]),
  A("sjo", "San José (SJO)", "Costa Rica", 9.99, -84.2, ["sjo"]),
  A("gua", "Guatemala City (GUA)", "Guatemala", 14.58, -90.53, ["gua", "la aurora"], "Ciudad de Guatemala (GUA)"),
  A("sap", "San Pedro Sula (SAP)", "Honduras", 15.45, -87.92, ["sap"]),
  A("sal", "San Salvador (SAL)", "El Salvador", 13.44, -89.06, ["sal"]),
  A("mga", "Managua (MGA)", "Nicaragua", 12.14, -86.17, ["mga"]),
  A("pty", "Panama City (PTY)", "Panama", 9.07, -79.38, ["pty", "tocumen"], "Ciudad de Panamá (PTY)"),
  A("sdq", "Santo Domingo (SDQ)", "Dominican Republic", 18.43, -69.67, ["sdq", "las americas"]),
  A("ccs", "Caracas (CCS)", "Venezuela", 10.6, -66.99, ["ccs", "maiquetia"]),
  A("gdl", "Guadalajara (GDL)", "Mexico", 20.52, -103.31, ["gdl"]),
  A("vcp", "Campinas (VCP)", "Brazil", -23.01, -47.13, ["vcp", "viracopos"]),
  A("mvd", "Montevideo (MVD)", "Uruguay", -34.84, -56.03, ["mvd", "carrasco"]),
  A("vvi", "Santa Cruz (VVI)", "Bolivia", -17.64, -63.14, ["vvi", "viru viru"]),
  A("asu", "Asunción (ASU)", "Paraguay", -25.24, -57.52, ["asu"]),
  A("yyz", "Toronto (YYZ)", "Canada", 43.68, -79.63, ["yyz", "pearson"]),
  A("yvr", "Vancouver (YVR)", "Canada", 49.19, -123.18, ["yvr"]),
  A("mia", "Miami (MIA)", "United States", 25.8, -80.29, ["mia", "miami international"]),
  A("jfk", "New York (JFK)", "United States", 40.64, -73.78, ["jfk"], "Nueva York (JFK)"),
  A("lax", "Los Angeles (LAX)", "United States", 33.94, -118.41, ["lax"]),
  A("ams", "Amsterdam (AMS)", "Netherlands", 52.31, 4.76, ["ams", "schiphol"], "Ámsterdam (AMS)"),
  A("lgg", "Liège (LGG)", "Belgium", 50.64, 5.44, ["lgg"], "Lieja (LGG)"),
  A("bru", "Brussels (BRU)", "Belgium", 50.9, 4.48, ["bru"], "Bruselas (BRU)"),
  A("fra", "Frankfurt (FRA)", "Germany", 50.04, 8.56, ["fra"], "Fráncfort (FRA)"),
  A("lhr", "London (LHR)", "United Kingdom", 51.47, -0.45, ["lhr", "heathrow"], "Londres (LHR)"),
  A("cdg", "Paris (CDG)", "France", 49.01, 2.55, ["cdg"], "París (CDG)"),
  A("mad", "Madrid (MAD)", "Spain", 40.49, -3.57, ["mad", "barajas"]),
  A("svo", "Moscow (SVO)", "Russia", 55.97, 37.41, ["svo"], "Moscú (SVO)"),
  A("dxb", "Dubai (DXB)", "United Arab Emirates", 25.25, 55.36, ["dxb"], "Dubái (DXB)"),
  A("nbo", "Nairobi (NBO)", "Kenya", -1.32, 36.93, ["nbo", "jomo kenyatta"]),
  A("add", "Addis Ababa (ADD)", "Ethiopia", 8.98, 38.8, ["add", "bole"], "Adís Abeba (ADD)"),
  A("jnb", "Johannesburg (JNB)", "South Africa", -26.14, 28.24, ["jnb", "or tambo"], "Johannesburgo (JNB)"),
  A("pvg", "Shanghai (PVG)", "China", 31.14, 121.81, ["pvg", "pudong"], "Shanghái (PVG)"),
  A("hkg", "Hong Kong (HKG)", "Hong Kong", 22.31, 113.92, ["hkg"]),
  A("icn", "Seoul (ICN)", "South Korea", 37.46, 126.44, ["icn", "incheon"], "Seúl (ICN)"),
  A("nrt", "Tokyo (NRT)", "Japan", 35.77, 140.39, ["nrt", "narita"], "Tokio (NRT)"),
  A("sin", "Singapore (SIN)", "Singapore", 1.36, 103.99, ["sin", "changi"], "Singapur (SIN)"),
  A("bom", "Mumbai (BOM)", "India", 19.09, 72.87, ["bom"], "Bombay (BOM)"),
  A("osl", "Oslo (OSL)", "Norway", 60.19, 11.1, ["osl", "gardermoen"]),
  A("akl", "Auckland (AKL)", "New Zealand", -37.01, 174.79, ["akl"]),
];

const BY_KEY = new Map(PLACES.map((p) => [p.key, p]));
export const placeByKey = (key: string | null | undefined): Place | null => (key ? BY_KEY.get(key) ?? null : null);

export function normText(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\(.*?\)/g, " ")
    .replace(/\b(port of|puerto de|port|puerto|harbour|harbor|terminal|airport|aeropuerto|international|intl)\b/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Match a free-text port or airport name from research to a known place. */
export function findPlace(raw: string | null | undefined, opts: { country?: string | null; kind?: Place["kind"] } = {}): Place | null {
  if (!raw) return null;
  const head = normText(raw.split(",")[0]);
  const full = normText(raw);
  if (!head) return null;
  const candidates = PLACES.filter((p) => !opts.kind || p.kind === opts.kind);
  const matches = candidates.filter((p) => {
    const names = [p.name, p.key.replace(/-/g, " "), ...(p.aliases ?? [])].map(normText);
    return names.some((n) => n && (n === head || n === full || head.startsWith(`${n} `) || full.includes(n) && n.length > 5));
  });
  if (!matches.length) return null;
  if (opts.country) {
    const inCountry = matches.find((m) => m.country === opts.country);
    if (inCountry) return inCountry;
  }
  // "Manzanillo" alone: prefer the place whose country also appears in the text.
  const byText = matches.find((m) => full.includes(normText(m.country)));
  return byText ?? matches[0];
}

export type Region =
  | "south_america_west"
  | "south_america_east"
  | "caribbean_central"
  | "north_america_east"
  | "north_america_west"
  | "north_europe"
  | "mediterranean"
  | "black_sea_russia"
  | "middle_east"
  | "africa"
  | "east_asia"
  | "south_asia"
  | "oceania";

interface CountryInfo {
  /** ISO 3166-1 alpha-2, as the visitor's IP lookup returns it. */
  iso: string;
  es: string;
  region: Region;
  port?: string; // typical export / import seaport
  airport?: string;
  /** Country name takes "the" in English sentences. */
  the?: boolean;
}

export const COUNTRIES: Record<string, CountryInfo> = {
  Ecuador: { iso: "EC", es: "Ecuador", region: "south_america_west", port: "guayaquil", airport: "uio" },
  Peru: { iso: "PE", es: "Perú", region: "south_america_west", port: "callao", airport: "lim" },
  Chile: { iso: "CL", es: "Chile", region: "south_america_west", port: "san-antonio", airport: "scl" },
  Colombia: { iso: "CO", es: "Colombia", region: "caribbean_central", port: "santa-marta", airport: "bog" },
  "Costa Rica": { iso: "CR", es: "Costa Rica", region: "caribbean_central", port: "moin", airport: "sjo" },
  Guatemala: { iso: "GT", es: "Guatemala", region: "caribbean_central", port: "santo-tomas", airport: "gua" },
  Honduras: { iso: "HN", es: "Honduras", region: "caribbean_central", port: "puerto-cortes", airport: "sap" },
  Panama: { iso: "PA", es: "Panamá", region: "caribbean_central", port: "manzanillo-pa", airport: "pty" },
  Mexico: { iso: "MX", es: "México", region: "north_america_west", port: "manzanillo-mx", airport: "mex" },
  "El Salvador": { iso: "SV", es: "El Salvador", region: "caribbean_central", port: "acajutla", airport: "sal" },
  Nicaragua: { iso: "NI", es: "Nicaragua", region: "caribbean_central", port: "corinto", airport: "mga" },
  "Dominican Republic": { iso: "DO", es: "República Dominicana", region: "caribbean_central", port: "caucedo", airport: "sdq", the: true },
  Venezuela: { iso: "VE", es: "Venezuela", region: "caribbean_central", port: "puerto-cabello", airport: "ccs" },
  Uruguay: { iso: "UY", es: "Uruguay", region: "south_america_east", port: "montevideo", airport: "mvd" },
  Bolivia: { iso: "BO", es: "Bolivia", region: "south_america_west", airport: "vvi" },
  Paraguay: { iso: "PY", es: "Paraguay", region: "south_america_east", airport: "asu" },
  Brazil: { iso: "BR", es: "Brasil", region: "south_america_east", port: "santos", airport: "gru" },
  Argentina: { iso: "AR", es: "Argentina", region: "south_america_east", port: "buenos-aires", airport: "eze" },
  "United States": { iso: "US", es: "Estados Unidos", region: "north_america_east", port: "philadelphia", airport: "mia", the: true },
  Canada: { iso: "CA", es: "Canadá", region: "north_america_east", port: "montreal", airport: "yyz" },
  Netherlands: { iso: "NL", es: "Países Bajos", region: "north_europe", port: "rotterdam", airport: "ams", the: true },
  Belgium: { iso: "BE", es: "Bélgica", region: "north_europe", port: "antwerp", airport: "lgg" },
  Germany: { iso: "DE", es: "Alemania", region: "north_europe", port: "hamburg", airport: "fra" },
  "United Kingdom": { iso: "GB", es: "Reino Unido", region: "north_europe", port: "london-gateway", airport: "lhr", the: true },
  France: { iso: "FR", es: "Francia", region: "north_europe", port: "le-havre", airport: "cdg" },
  Poland: { iso: "PL", es: "Polonia", region: "north_europe", port: "gdansk" },
  Spain: { iso: "ES", es: "España", region: "mediterranean", port: "valencia", airport: "mad" },
  Italy: { iso: "IT", es: "Italia", region: "mediterranean", port: "vado" },
  Slovenia: { iso: "SI", es: "Eslovenia", region: "mediterranean", port: "koper" },
  Morocco: { iso: "MA", es: "Marruecos", region: "mediterranean", port: "tanger-med" },
  Turkey: { iso: "TR", es: "Turquía", region: "mediterranean", port: "mersin" },
  Russia: { iso: "RU", es: "Rusia", region: "black_sea_russia", port: "st-petersburg", airport: "svo" },
  Georgia: { iso: "GE", es: "Georgia", region: "black_sea_russia", port: "poti" },
  "United Arab Emirates": { iso: "AE", es: "Emiratos Árabes Unidos", region: "middle_east", port: "jebel-ali", airport: "dxb", the: true },
  Oman: { iso: "OM", es: "Omán", region: "middle_east", port: "sohar" },
  "Saudi Arabia": { iso: "SA", es: "Arabia Saudí", region: "middle_east", port: "jeddah" },
  Kenya: { iso: "KE", es: "Kenia", region: "africa", port: "mombasa", airport: "nbo" },
  Ethiopia: { iso: "ET", es: "Etiopía", region: "africa", airport: "add" },
  "South Africa": { iso: "ZA", es: "Sudáfrica", region: "africa", port: "cape-town", airport: "jnb" },
  China: { iso: "CN", es: "China", region: "east_asia", port: "shanghai", airport: "pvg" },
  "Hong Kong": { iso: "HK", es: "Hong Kong", region: "east_asia", port: "hong-kong", airport: "hkg" },
  "South Korea": { iso: "KR", es: "Corea del Sur", region: "east_asia", port: "busan", airport: "icn" },
  Japan: { iso: "JP", es: "Japón", region: "east_asia", port: "yokohama", airport: "nrt" },
  Singapore: { iso: "SG", es: "Singapur", region: "east_asia", port: "singapore", airport: "sin" },
  Thailand: { iso: "TH", es: "Tailandia", region: "east_asia", port: "laem-chabang" },
  Vietnam: { iso: "VN", es: "Vietnam", region: "east_asia", port: "cat-lai" },
  Philippines: { iso: "PH", es: "Filipinas", region: "east_asia", port: "davao", the: true },
  India: { iso: "IN", es: "India", region: "south_asia", port: "nhava-sheva", airport: "bom" },
  Norway: { iso: "NO", es: "Noruega", region: "north_europe", airport: "osl" },
  "New Zealand": { iso: "NZ", es: "Nueva Zelanda", region: "oceania", port: "tauranga", airport: "akl" },
};

const BY_ISO = new Map(Object.entries(COUNTRIES).map(([name, info]) => [info.iso, name]));
/** "Ecuador" from "EC", for the countries the site knows; null otherwise. */
export const countryForIso = (iso: string | null | undefined): string | null => (iso ? BY_ISO.get(iso.toUpperCase()) ?? null : null);

export function countryName(country: string, lang: "en" | "es", inSentence = false): string {
  const info = COUNTRIES[country];
  if (lang === "es") return info?.es ?? country;
  return inSentence && info?.the ? `the ${country}` : country;
}

export function placeName(place: Place, lang: "en" | "es"): string {
  const base = lang === "es" ? place.nameEs ?? place.name : place.name;
  // Disambiguate same-named places (e.g. Manzanillo, Panama vs Mexico).
  const twin = PLACES.some((p) => p !== place && p.name === place.name && p.kind === place.kind);
  return twin ? `${base} (${countryName(place.country, lang)})` : base;
}

export function defaultPlace(country: string | null | undefined, mode: Mode): Place | null {
  if (!country) return null;
  const info = COUNTRIES[country];
  if (!info) return null;
  if (mode === "air") return placeByKey(info.airport) ?? null;
  return placeByKey(info.port) ?? null;
}

export function regionOf(country: string | null | undefined): Region | null {
  return country ? COUNTRIES[country]?.region ?? null : null;
}

const PACIFIC: Record<string, Region> = {
  "port-hueneme": "north_america_west",
  "long-beach": "north_america_west",
  "los-angeles": "north_america_west",
  oakland: "north_america_west",
  lax: "north_america_west",
  buenaventura: "south_america_west",
  balboa: "south_america_west",
  "puerto-quetzal": "south_america_west",
  acajutla: "south_america_west",
  corinto: "south_america_west",
  "lazaro-cardenas": "north_america_west",
  "manzanillo-mx": "north_america_west",
  vancouver: "north_america_west",
  yvr: "north_america_west",
};
for (const p of PLACES) if (PACIFIC[p.key]) p.region = PACIFIC[p.key];

export const placeRegion = (p: Place | null): Region | null => (p ? p.region ?? regionOf(p.country) : null);

const PACIFIC_SIDE: Array<Region | null> = ["south_america_west", "north_america_west", "east_asia", "oceania"];

/** Which ocean a port faces, so a lane to Chile leaves from Colombia's Pacific port, not its Caribbean one. */
export function coastOf(p: Place | null): "pacific" | "atlantic" | null {
  if (!p) return null;
  return PACIFIC_SIDE.includes(placeRegion(p)) ? "pacific" : "atlantic";
}

export function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Illustrative leg duration in hours. */
export function legHours(a: Place, b: Place, mode: Mode): number {
  const km = haversineKm(a, b);
  if (mode === "air") return Math.max(2, Math.round(km / 780 + 1));
  if (mode === "road") return Math.max(6, Math.round(((km * 1.3) / 650) * 24));
  return Math.max(24, Math.round(((km * 1.25) / 680) * 24));
}

/** A transshipment hub for illustrative ocean lanes that usually call one. */
export function defaultHub(originCountry: string | null, dest: Place | null, mode: Mode): Place | null {
  if (mode === "road" || !dest) return null;
  const o = regionOf(originCountry);
  const d = placeRegion(dest);
  if (mode === "air") {
    if ((o === "south_america_west" || o === "caribbean_central") && (d === "north_europe" || d === "mediterranean")) return placeByKey("mia");
    if (o === "africa" && (d === "north_europe" || d === "mediterranean")) return null;
    if (o === "africa" && d === "east_asia") return placeByKey("dxb");
    return null;
  }
  const pacificSouth = o === "south_america_west";
  const atlanticSide: Array<Region | null> = ["north_europe", "mediterranean", "black_sea_russia", "middle_east", "north_america_east"];
  if (pacificSouth && atlanticSide.includes(d)) return placeByKey("manzanillo-pa");
  if ((o === "caribbean_central" || o === "south_america_east") && (d === "mediterranean" || d === "black_sea_russia" || d === "middle_east")) {
    return placeByKey("algeciras");
  }
  if ((o === "south_america_west" || o === "south_america_east" || o === "caribbean_central") && d === "east_asia") return placeByKey("busan");
  return null;
}

/**
 * The seaport or airport nearest a point, for a visitor who chose what they
 * ship without entering a website. One in their own country when it has one;
 * otherwise the nearest within reach (Bolivia ships by sea through Arica).
 * Without a point, the country's usual port or airport.
 */
export function nearestPlace(country: string | null, kind: Place["kind"], near: { lat: number; lng: number } | null): Place | null {
  const ofKind = PLACES.filter((p) => p.kind === kind);
  const home = country ? ofKind.filter((p) => p.country === country) : [];
  if (!near) {
    if (!country || !home.length) return null;
    const info = COUNTRIES[country];
    return placeByKey(kind === "airport" ? info?.airport : info?.port) ?? home[0];
  }
  const closest = (list: Place[]) =>
    list.map((p) => ({ p, km: haversineKm(near, p) })).sort((a, b) => a.km - b.km)[0] ?? null;
  const own = closest(home);
  if (own) return own.p;
  const any = closest(ofKind);
  return any && any.km <= 1200 ? any.p : null;
}
