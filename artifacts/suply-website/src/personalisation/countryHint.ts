/**
 * A light hint from the visitor's country (worked out from their IP address
 * on our server), used only before a website is entered and only to choose
 * closer examples: the example brief, the route on the journey, the customer
 * story shown first, and the offer to read the page in Spanish.
 *
 * The page never tells the visitor where we think they are, and nothing here
 * is treated as a fact about them: they may be an importer, a forwarder, or on
 * a VPN. Countries outside the table change nothing but the Spanish offer.
 *
 * When a visitor chooses what they ship without entering a website, their
 * rough location (to about 10 km) picks the nearest seaport and airport as a
 * starting point they can change.
 */
import React from "react";
import type { CommodityId, Mode } from "./types";

type Lang = "en" | "es";
type Text = Record<Lang, string>;

/** A worked example in the brief before a website is entered: whose brief it is and what Suply does for them. */
export interface ExampleProfile {
  /** The selector's label: who the example is. */
  tab: Text;
  badge: Text;
  /** Their products. */
  ships: Text;
  /** Their trade lanes, origin → destination. */
  goes: Text;
  /** Transport mode, and where it leaves from or arrives at. */
  leaves: Text;
  carriers: Text;
  /** What Suply does for a company like this one, in a sentence or two. */
  focus: Text;
  /** The published customer story that matches this example exactly, shown with it; null when none does. */
  case: number | null;
}

export interface CountryHint {
  /** The country as the site names it (a key of COUNTRIES). */
  country: string;
  /** The product and mode the example brief uses: typical of the country's perishable exports. */
  commodity: CommodityId;
  /** The country's main perishable exports, offered first when the visitor chooses what they ship. */
  top: CommodityId[];
  mode: Mode;
  example: ExampleProfile;
  /** The published customer story closest to this origin, shown first. */
  story: number | null;
  /** The step every export from here goes through before it leaves: shown in the example timeline. */
  inspection: Text;
  /** The example's product as the timeline names it (matches the example brief's badge). */
  product: Text;
}

const OCEAN_CARRIERS = { en: "Maersk, MSC, CMA CGM", es: "Maersk, MSC, CMA CGM" };

/** What Suply does for an exporter: the buyer's deduction first, then the carrier's claim. */
const EXPORTER_FOCUS: Text = { en: "When a buyer deducts for arrival condition, the record shows whether conditions held while the cargo was yours, so an unsupported deduction can be challenged with evidence. When the carrier's at fault, the claim pack is ready in minutes.", es: "Cuando un comprador descuenta por la condición de llegada, el registro muestra si las condiciones se mantuvieron mientras la carga era suya, así que un descuento sin fundamento se puede rebatir con evidencia. Cuando la culpa es del transportista, el paquete de reclamo está listo en minutos." };

export const COUNTRY_HINTS: Record<string, CountryHint> = {
  EC: {
    country: "Ecuador",
    commodity: "bananas",
    mode: "ocean",
    top: ["bananas", "shrimp", "flowers", "pineapples", "mangoes"],
    example: {
      tab: { en: "Banana exporter, Ecuador", es: "Exportador de banano, Ecuador" },
      badge: { en: "Example: a banana exporter in Ecuador", es: "Ejemplo: un exportador de banano en Ecuador" },
      ships: { en: "Bananas, shrimp, pineapples", es: "Banano, camarón, piña" },
      goes: { en: "Ecuador → United States, Netherlands, Russia", es: "Ecuador → Estados Unidos, Países Bajos, Rusia" },
      leaves: { en: "Ocean, from Guayaquil and Puerto Bolívar", es: "Marítimo, desde Guayaquil y Puerto Bolívar" },
      carriers: OCEAN_CARRIERS,
      focus: EXPORTER_FOCUS,
      case: null,
    },
    story: 1,
    inspection: { en: "Phytosanitary inspection (Agrocalidad)", es: "Inspección fitosanitaria (Agrocalidad)" },
    product: { en: "Bananas", es: "Banano" },
  },
  PE: {
    country: "Peru",
    commodity: "berries",
    mode: "ocean",
    top: ["berries", "avocados", "grapes", "mangoes", "citrus"],
    example: {
      tab: { en: "Blueberry exporter, Peru", es: "Exportador de arándanos, Perú" },
      badge: { en: "Example: a blueberry exporter in Peru", es: "Ejemplo: un exportador de arándanos en Perú" },
      ships: { en: "Blueberries, grapes, avocados", es: "Arándanos, uva, palta" },
      goes: { en: "Peru → United States, Netherlands, China", es: "Perú → Estados Unidos, Países Bajos, China" },
      leaves: { en: "Ocean, from Callao and Paita", es: "Marítimo, desde Callao y Paita" },
      carriers: { en: "Maersk, MSC, Hapag-Lloyd", es: "Maersk, MSC, Hapag-Lloyd" },
      focus: EXPORTER_FOCUS,
      case: 0,
    },
    story: 0,
    inspection: { en: "Phytosanitary inspection (SENASA)", es: "Inspección fitosanitaria (SENASA)" },
    product: { en: "Blueberries", es: "Arándanos" },
  },
  CL: {
    country: "Chile",
    commodity: "cherries",
    mode: "ocean",
    top: ["cherries", "grapes", "berries", "apples_pears", "fish"],
    example: {
      tab: { en: "Cherry exporter, Chile", es: "Exportador de cerezas, Chile" },
      badge: { en: "Example: a cherry exporter in Chile", es: "Ejemplo: un exportador de cerezas en Chile" },
      ships: { en: "Cherries, grapes, blueberries", es: "Cerezas, uva, arándanos" },
      goes: { en: "Chile → China, United States, Netherlands", es: "Chile → China, Estados Unidos, Países Bajos" },
      leaves: { en: "Ocean, from San Antonio and Valparaíso", es: "Marítimo, desde San Antonio y Valparaíso" },
      carriers: { en: "Maersk, MSC, Hapag-Lloyd", es: "Maersk, MSC, Hapag-Lloyd" },
      focus: EXPORTER_FOCUS,
      case: null,
    },
    story: 2,
    inspection: { en: "Phytosanitary inspection (SAG)", es: "Inspección fitosanitaria (SAG)" },
    product: { en: "Cherries", es: "Cerezas" },
  },
  CO: {
    country: "Colombia",
    commodity: "flowers",
    mode: "air",
    top: ["flowers", "bananas", "avocados", "fish", "berries"],
    example: {
      tab: { en: "Flower exporter, Colombia", es: "Exportador de flores, Colombia" },
      badge: { en: "Example: a flower exporter in Colombia", es: "Ejemplo: un exportador de flores en Colombia" },
      ships: { en: "Roses, carnations, hydrangeas", es: "Rosas, claveles, hortensias" },
      goes: { en: "Colombia → United States, Canada, Netherlands", es: "Colombia → Estados Unidos, Canadá, Países Bajos" },
      leaves: { en: "Air, from Bogotá", es: "Aéreo, desde Bogotá" },
      carriers: { en: "Avianca Cargo, LATAM Cargo", es: "Avianca Cargo, LATAM Cargo" },
      focus: EXPORTER_FOCUS,
      case: null,
    },
    story: null,
    inspection: { en: "Phytosanitary inspection (ICA)", es: "Inspección fitosanitaria (ICA)" },
    product: { en: "Flowers", es: "Flores" },
  },
  CR: {
    country: "Costa Rica",
    commodity: "pineapples",
    mode: "ocean",
    top: ["pineapples", "bananas", "flowers", "vegetables", "mangoes"],
    example: {
      tab: { en: "Pineapple exporter, Costa Rica", es: "Exportador de piña, Costa Rica" },
      badge: { en: "Example: a pineapple exporter in Costa Rica", es: "Ejemplo: un exportador de piña en Costa Rica" },
      ships: { en: "Pineapples, bananas, melons", es: "Piña, banano, melón" },
      goes: { en: "Costa Rica → United States, Netherlands, Belgium", es: "Costa Rica → Estados Unidos, Países Bajos, Bélgica" },
      leaves: { en: "Ocean, from Moín", es: "Marítimo, desde Moín" },
      carriers: OCEAN_CARRIERS,
      focus: EXPORTER_FOCUS,
      case: null,
    },
    story: null,
    inspection: { en: "Phytosanitary inspection (SFE)", es: "Inspección fitosanitaria (SFE)" },
    product: { en: "Pineapples", es: "Piña" },
  },
  KE: {
    country: "Kenya",
    commodity: "flowers",
    mode: "air",
    top: ["flowers", "avocados", "vegetables", "mangoes", "fish"],
    example: {
      tab: { en: "Flower exporter, Kenya", es: "Exportador de flores, Kenia" },
      badge: { en: "Example: a flower exporter in Kenya", es: "Ejemplo: un exportador de flores en Kenia" },
      ships: { en: "Roses, summer flowers, avocados", es: "Rosas, flores de verano, aguacate" },
      goes: { en: "Kenya → Netherlands, United Kingdom, Germany", es: "Kenia → Países Bajos, Reino Unido, Alemania" },
      leaves: { en: "Air, from Nairobi", es: "Aéreo, desde Nairobi" },
      carriers: { en: "Kenya Airways, KLM, Qatar Airways", es: "Kenya Airways, KLM, Qatar Airways" },
      focus: EXPORTER_FOCUS,
      case: null,
    },
    story: null,
    inspection: { en: "Phytosanitary inspection (KEPHIS)", es: "Inspección fitosanitaria (KEPHIS)" },
    product: { en: "Flowers", es: "Flores" },
  },
  ZA: {
    country: "South Africa",
    commodity: "citrus",
    mode: "ocean",
    top: ["citrus", "grapes", "avocados", "apples_pears", "berries"],
    example: {
      tab: { en: "Citrus exporter, South Africa", es: "Exportador de cítricos, Sudáfrica" },
      badge: { en: "Example: a citrus exporter in South Africa", es: "Ejemplo: un exportador de cítricos en Sudáfrica" },
      ships: { en: "Citrus, grapes, avocados", es: "Cítricos, uva, aguacate" },
      goes: { en: "South Africa → Netherlands, United Kingdom, China", es: "Sudáfrica → Países Bajos, Reino Unido, China" },
      leaves: { en: "Ocean, from Durban and Cape Town", es: "Marítimo, desde Durban y Ciudad del Cabo" },
      carriers: OCEAN_CARRIERS,
      focus: EXPORTER_FOCUS,
      case: null,
    },
    story: null,
    inspection: { en: "Export inspection (PPECB)", es: "Inspección de exportación (PPECB)" },
    product: { en: "Citrus", es: "Cítricos" },
  },
};

/** Offered first when the visitor's country isn't one we have a hint for. */
export const DEFAULT_TOP: CommodityId[] = ["bananas", "avocados", "berries", "flowers", "shrimp"];

/** The example the page shows when there is no hint: unchanged from before. */
export const DEFAULT_EXAMPLE = COUNTRY_HINTS.PE;

/**
 * The second worked example, beside the exporter: the London avocado importer from the
 * published customer stories, on the route the journey section follows (Callao to London Gateway).
 */
export const IMPORTER_EXAMPLE = {
  commodity: "avocados" as CommodityId,
  mode: "ocean" as Mode,
  fromPort: "callao",
  toPort: "london-gateway",
  example: {
    tab: { en: "Avocado importer, London", es: "Importador de aguacates, Londres" },
    badge: { en: "Example: an avocado importer in London", es: "Ejemplo: un importador de aguacates en Londres" },
    ships: { en: "Avocados", es: "Aguacates" },
    goes: { en: "Peru → United Kingdom", es: "Perú → Reino Unido" },
    leaves: { en: "Ocean, into London Gateway", es: "Marítimo, hacia London Gateway" },
    carriers: { en: "Maersk, MSC, Hapag-Lloyd", es: "Maersk, MSC, Hapag-Lloyd" },
    focus: {
      en: "When avocados arrive out of condition, independent readings from inside each container show when it happened and who had the cargo. Losses are backed by your own records, not the supplier's report, in disputes with suppliers and carriers.",
      es: "Cuando los aguacates llegan en mal estado, las lecturas independientes desde dentro de cada contenedor muestran cuándo ocurrió y quién tenía la carga. Las pérdidas se respaldan con sus propios registros, no con el informe del proveedor, en disputas con proveedores y transportistas.",
    },
    case: 3,
  } satisfies ExampleProfile,
};

/** Where most perishable cargo arrives rather than leaves: the importer's example is shown first here. */
const IMPORT_MARKETS = new Set(["GB", "IE", "NL", "BE", "DE", "FR", "LU", "CH", "AT", "DK", "SE", "NO", "FI", "IS"]);
export const importMarket = (iso: string | null) => Boolean(iso && IMPORT_MARKETS.has(iso));

/** Latin America by ISO code: the El Niño briefing's home-page band, and the assessment's likely origin. */
export const LATIN_AMERICA = new Set(["AR", "BO", "BR", "CL", "CO", "CR", "CU", "DO", "EC", "GT", "HN", "MX", "NI", "PA", "PE", "PR", "PY", "SV", "UY", "VE"]);
export const latinAmerica = (iso: string | null) => Boolean(iso && LATIN_AMERICA.has(iso));

const SPANISH = new Set(["AR", "BO", "CL", "CO", "CR", "CU", "DO", "EC", "ES", "GQ", "GT", "HN", "MX", "NI", "PA", "PE", "PR", "PY", "SV", "UY", "VE"]);
export const spanishCountry = (iso: string | null) => Boolean(iso && SPANISH.has(iso));

const KEY = "suply-visitor-location";

/** Where the visitor is browsing from, roughly: from their IP address on our server. */
export interface VisitorLocation {
  /** ISO 3166-1 alpha-2, e.g. "EC". */
  iso: string | null;
  /** Rounded to about 10 km; used only to suggest the nearest port or airport. */
  near: { lat: number; lng: number } | null;
}

const UNKNOWN: VisitorLocation = { iso: null, near: null };
let pending: Promise<VisitorLocation> | null = null;

function parseLocation(raw: unknown): VisitorLocation {
  const r = (raw ?? {}) as { country?: unknown; near?: { lat?: unknown; lng?: unknown } | null };
  const iso = typeof r.country === "string" && /^[A-Z]{2}$/.test(r.country) ? r.country : null;
  const lat = r.near?.lat;
  const lng = r.near?.lng;
  const near =
    typeof lat === "number" && typeof lng === "number" && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat, lng } : null;
  return { iso, near };
}

/** Once per browser session; never throws. */
export function fetchVisitorLocation(): Promise<VisitorLocation> {
  pending ??= (async () => {
    try {
      const kept = sessionStorage.getItem(KEY);
      if (kept) return parseLocation(JSON.parse(kept));
    } catch {
      /* Private mode or an old value: ask the server. */
    }
    try {
      const res = await fetch("/api/personalise/country", { headers: { accept: "application/json" } });
      const loc = res.ok ? parseLocation(await res.json()) : UNKNOWN;
      try {
        sessionStorage.setItem(KEY, JSON.stringify({ country: loc.iso, near: loc.near }));
      } catch {
        /* Not kept; asked again next page load. */
      }
      return loc;
    } catch {
      return UNKNOWN;
    }
  })();
  return pending;
}

/** The visitor's country code; null when unknown. */
export const fetchVisitorCountry = (): Promise<string | null> => fetchVisitorLocation().then((l) => l.iso);

/** The visitor's rough location, once known; null until then. Skipped when `enabled` is false. */
export function useVisitorLocation(enabled = true): VisitorLocation | null {
  const [loc, setLoc] = React.useState<VisitorLocation | null>(null);
  React.useEffect(() => {
    if (!enabled) return;
    let live = true;
    void fetchVisitorLocation().then((l) => live && setLoc(l));
    return () => {
      live = false;
    };
  }, [enabled]);
  return loc;
}

/** The visitor's country code, once known; null until then or when unknown. Skipped when `enabled` is false. */
export function useVisitorCountry(enabled = true): string | null {
  const [iso, setIso] = React.useState<string | null>(null);
  React.useEffect(() => {
    if (!enabled) return;
    let live = true;
    void fetchVisitorCountry().then((c) => live && setIso(c));
    return () => {
      live = false;
    };
  }, [enabled]);
  return iso;
}
