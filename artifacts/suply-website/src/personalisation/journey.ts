/**
 * Tailors the "Your cargo has a story" section to the company: a condition
 * record across its journey, milestone by milestone, as a carrier's tracking
 * would name them (stuffing, gate in, loaded, at sea, discharge, delivery).
 *
 * Two routes are built from verified facilities: air from Bogotá to Miami, and
 * ocean from Guayaquil through Panama to Rotterdam. A company on one of those
 * lanes gets that route, starting at the company. Every other company gets its
 * own lane built from real ports and airports (researched where we have them,
 * typical for the lane otherwise), with no terminal operators we haven't verified.
 */
import { COUNTRIES, countryName, type Place } from "./geo";
import { shipmentsNoun } from "./labels";
import { resolveView, type PersonalView, type ShipperRole } from "./resolve";
import type { CommodityId, Mode } from "./types";
import { buildTrace, excursionPeak, formatSpan, vesselOf, type JourneyTrace, type MilestoneIcon, type TraceLeg } from "./trace";

type Lang = "en" | "es";

export interface PersonalJourney {
  mode: "air" | "ocean";
  /** True when research or the visitor settled the mode: show that route only. */
  locked: boolean;
  routeIntro: string | null;
  company: { name: string; favicon: string | null; initial: string } | null;
  /** "Your bananas have a story." in place of "Your cargo has a story." */
  headlineTop: string | null;
  /** The condition record across the company's own lane; null on a curated route. */
  trace: JourneyTrace | null;
  /** First words of the company's name for the chart. */
  originShort: string | null;
  /** The company's carrier on this mode, when research found one. */
  carrier: string | null;
  receiverIssue: string | null;
  /** Who the shipment's record is shared with, for "Choose who sees each shipment". */
  buyer: {
    /** The lane's destination country, as written in a sentence ("Russia", "the Netherlands"). */
    country: string | null;
    /** The cargo arrives where they are: they share it onward with their own customers. */
    receiving: boolean;
    /** Which way their cargo moves; "example" for a worked example before a website is entered. */
    role: ShipperRole | "example";
    commodity: CommodityId;
  };
}

// Nouns read as one thing ("Your meat has a story"); the rest take the plural.
const MASS = { en: new Set(["citrus", "meat", "fish"]), es: new Set(["shrimp", "fish", "meat"]) };

function storyHeadline(view: PersonalView, lang: Lang): string | null {
  if (view.commodity === "other") return null;
  const noun = view.preset.noun[lang];
  const one = MASS[lang].has(view.commodity);
  return lang === "es"
    ? `${one ? "Su" : "Sus"} ${noun} ${one ? "tiene" : "tienen"} una historia.`
    : `Your ${noun} ${one ? "has" : "have"} a story.`;
}

const CURATED = {
  ocean: { origin: "Ecuador", port: "guayaquil", dest: "rotterdam", destRegions: ["north_europe"] },
  air: { origin: "Colombia", port: "bog", dest: "mia", destRegions: ["north_america_east"] },
} as const;

const region = (country: string) => COUNTRIES[country]?.region ?? null;

/** The place's own name; the country is always shown beside it, so no "(Panama)". */
const bare = (p: Place, lang: Lang) => (lang === "es" ? p.nameEs ?? p.name : p.name);

/** Names that already say they're a port: "Puerto Bolívar", "Port Hueneme", "Porto de Santos". */
const SAYS_PORT = /^(port|puerto|porto)\b/i;

/** "at the Port of Callao", "at Puerto Bolívar" / "en el Puerto de Callao", "en Puerto Bolívar"; airports: "at Lima (LIM)". */
function placeAt(p: Place, lang: Lang): string {
  const name = bare(p, lang);
  if (p.kind === "airport" || SAYS_PORT.test(name)) return lang === "es" ? `en ${name}` : `at ${name}`;
  return lang === "es" ? `en el Puerto de ${name}` : `at the Port of ${name}`;
}

/** Words that join a name to what follows: "Exportadora de Banano", "Port of Spain". */
const JOINER = /^(de|del|la|las|los|el|y|e|da|do|das|dos|of|the|and|&)$/i;

/** The company's first words, for the chart; never ending on a joining word ("Exportadora De"). */
function shortName(s: string): string {
  const words = s.split(/[\s,·(]+/).filter(Boolean);
  let n = Math.min(2, words.length);
  while (n < words.length && n < 4 && JOINER.test(words[n - 1])) n++;
  return words.slice(0, n).join(" ");
}

function laneTrace(view: PersonalView, lang: Lang, name: string | null, carrier: string | null): JourneyTrace | null {
  const lane = view.lane;
  if (!lane || (view.mode !== "ocean" && view.mode !== "air")) return null;
  const ocean = view.mode === "ocean";
  const es = lang === "es";
  const { origin, destination, hub } = lane;
  const band = view.preset.range;
  // How long the cargo is above range, and how far the dwell overran.
  const incidentMinutes = ocean ? 300 : 52;
  const overrun = ocean ? 19 : 5;
  const usableHub = hub && hub.key !== origin.key && hub.key !== destination.key ? hub : null;
  // Hours on each leg, typical for the mode; the leg with the excursion carries the overrun.
  const h = ocean
    ? { company: 9, origin: usableHub ? 26 : 26 + overrun, loaded: usableHub ? 48 : 4, hub: 23 + overrun, move: usableHub ? 190 : 256, destination: 28, receiver: 14 }
    : { company: 5, origin: usableHub ? 6 : 6 + overrun, loaded: usableHub ? 4 : 1.5, hub: 4.7 + overrun, move: 7, destination: 4.5, receiver: 6 };

  const legs: TraceLeg[] = [];
  const leg = (hours: number, event: string, short: string, icon: MilestoneIcon) => legs.push({ stop: legs.length, hours, event, short, icon });
  // A place keeps its whole name ("Ciudad del Cabo"), up to any qualifier.
  const port = (p: Place) => bare(p, lang).split(/\s*[,(·]/)[0];

  if (name) leg(h.company, ocean ? (es ? "Llenado" : "Stuffing") : es ? "Empaque" : "Packing", shortName(name), ocean ? "container" : "package");
  leg(h.origin, ocean ? (es ? "Ingreso a puerto" : "Gate in") : es ? "Aceptación" : "Acceptance", port(origin), ocean ? "port" : "takeoff");
  const waitStop = legs.length - 1;
  leg(h.loaded, ocean ? (es ? "Embarque" : "Loaded") : es ? "Despegue" : "Departs", ocean ? vesselOf(carrier, lang) : carrier ?? (es ? "Vuelo de carga" : "Cargo flight"), ocean ? "vessel" : "plane");
  if (usableHub) leg(h.hub, ocean ? (es ? "Transbordo" : "Transshipment") : es ? "Conexión" : "Transfer", port(usableHub), ocean ? "port" : "landing");
  const incidentStop = usableHub ? legs.length - 1 : waitStop;
  leg(h.move, ocean ? (es ? "En el mar" : "At sea") : es ? "En vuelo" : "In flight", formatSpan(h.move, lang), ocean ? "sea" : "plane");
  leg(h.destination, ocean ? (es ? "Descarga" : "Discharge") : es ? "Llegada" : "Arrival", port(destination), ocean ? "port" : "landing");
  leg(h.receiver, es ? "Entrega" : "Delivery", es ? "Receptor" : "Receiver", "store");

  const incidentPlace = usableHub ?? origin;
  return buildTrace({
    legs,
    incident: {
      stop: incidentStop,
      minutes: incidentMinutes,
      placeAt: placeAt(incidentPlace, lang),
      context: usableHub
        ? es
          ? `La estancia en ${bare(incidentPlace, lang)} superó en ${overrun} horas la ventana de conexión prevista.`
          : `Dwell at ${bare(incidentPlace, lang)} ran ${overrun} hours past the planned connection window.`
        : es
          ? `La espera antes de la salida superó en ${overrun} horas la ventana prevista.`
          : `The wait before departure ran ${overrun} hours past the planned window.`,
    },
    band,
    peak: excursionPeak(band),
    receiverIssue: view.preset.receiverIssue[lang],
    lang,
  });
}

// Research lists shipping lines and airlines together; each mode names only its own kind.
const AIRLINE = /\b(air|airlines?|airways|aviation)\b|avianca|latam|lufthansa|klm|qatar|emirates|cargolux|kalitta|atlas/i;

/** `carriers`: the company's carriers from research, in order. */
export function journeyFor(view: PersonalView, lang: Lang, carriers: string[] = []): PersonalJourney | null {
  if (view.mode !== "air" && view.mode !== "ocean") return null;
  const mode = view.mode;
  const carrier = carriers.find((c) => AIRLINE.test(c) === (mode === "air")) ?? null;
  const locked = view.modeBasis !== "default";
  const company = view.company;
  const name = company?.name ?? null;
  const markOf = company ? { name: company.name, favicon: company.favicon, initial: company.initial } : null;
  const base: PersonalJourney = {
    mode,
    locked,
    routeIntro: null,
    company: markOf,
    headlineTop: storyHeadline(view, lang),
    trace: null,
    originShort: name ? shortName(name) : null,
    carrier,
    receiverIssue: view.preset.receiverIssue[lang],
    buyer: {
      country: view.lane ? countryName(view.lane.destination.country, lang, true) : null,
      receiving: Boolean(view.receiving),
      role: view.role,
      commodity: view.commodity,
    },
  };

  const destCountry = view.lane?.destination.country ?? null;
  const destRegion = destCountry ? region(destCountry) : null;
  const curated = CURATED[mode];
  // A visitor without a website whose lane runs between other places (Puerto Bolívar, or into London Gateway) sees their own.
  const ownPort =
    !company &&
    view.lane &&
    (view.lane.origin.key !== curated.port || (view.lane.destinationNamed && view.lane.destination.key !== curated.dest));
  const onCurated =
    !ownPort && view.originCountry === curated.origin && (!destRegion || (curated.destRegions as readonly string[]).includes(destRegion));

  // The curated route, led by the company's own stop (see curatedTrace).
  if (onCurated) return base;

  const trace = laneTrace(view, lang, name, carrier);
  if (!trace || !view.lane) return base;
  const a = countryName(view.lane.origin.country, lang, true);
  const b = countryName(view.lane.destination.country, lang, true);
  const shipments = shipmentsNoun(view, lang);
  const routeIntro =
    lang === "es"
      ? `Un ejemplo: ${name ? `así podrían moverse los ${shipments} de ${name}` : `así podrían moverse sus ${shipments}`} de ${a} a ${b}. Cualquiera de sus rutas funciona igual, en cualquier parte del mundo. Suply sigue cada envío en tiempo real: identifica ${mode === "air" ? "los aeropuertos, terminales de carga" : "los puertos, terminales"} e instalaciones del trayecto y combina ${mode === "air" ? "eventos de vuelo" : "movimientos de buques"}, señales de ubicación y lecturas de condiciones.`
      : `One example: ${name ? `how ${name}'s ${shipments} could move` : `how your ${shipments} could move`} from ${a} to ${b}. Any of your lanes works the same way, wherever in the world it runs. Suply follows each shipment in real time, identifying the ${mode === "air" ? "airports, cargo terminals" : "ports, terminals"} and facilities along the way and combining ${mode === "ocean" ? "vessel movements" : "flight events"}, location signals and condition readings.`;
  return { ...base, routeIntro, trace };
}

/**
 * Before a website is entered, with only the visitor's likely country to go on:
 * an example route from there, worded as an example, never as their own.
 */
export function exampleJourneyFrom(country: string, mode: Mode, lang: Lang): PersonalJourney | null {
  if (mode !== "air" && mode !== "ocean") return null;
  const view: PersonalView = { ...resolveView(null, { originCountry: country, mode }), modeBasis: "default" };
  const found = journeyFor(view, lang);
  // The visitor's own country picks the example: it is still an exporter's worked example, not a guess about them.
  const journey = found && { ...found, buyer: { ...found.buyer, role: "example" as const } };
  // The curated routes (and anything without a lane of its own) keep their usual words.
  if (!journey?.trace || !view.lane) return journey;
  const a = countryName(view.lane.origin.country, lang, true);
  const b = countryName(view.lane.destination.country, lang, true);
  const routeIntro =
    lang === "es"
      ? `Un envío de ejemplo de ${a} a ${b}. Cualquier ruta, en cualquier parte del mundo, funciona igual. Suply sigue cada envío en tiempo real: identifica los puertos, terminales e instalaciones del trayecto y combina ${mode === "ocean" ? "movimientos de buques" : "eventos de vuelo"}, señales de ubicación y lecturas de condiciones.`
      : `An example shipment from ${a} to ${b}. Any lane, anywhere in the world, works the same way. Suply follows each shipment in real time, identifying the ports, terminals and facilities along the way and combining ${mode === "ocean" ? "vessel movements" : "flight events"}, location signals and condition readings.`;
  return { ...journey, routeIntro };
}
