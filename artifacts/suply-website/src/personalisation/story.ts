/**
 * The "Others monitor your cargo. We protect its value." section, tailored to
 * the visitor's company: Analyze, Audit, Compare and Claim in their terms.
 *
 * Places are named only when research named them (the same rule as the rest
 * of the tailored page). Figures in the carrier comparison stay illustrative,
 * as on the default page, and no price appears anywhere.
 */
import type { StoryChainItem, StoryContent, StoryStage } from "../components/ShipmentStory";
import { LOAD_NOUN } from "./commodities";
import { countryName, placeName } from "./geo";
import { commodityNoun, laneEnds, shipmentsNoun } from "./labels";
import type { PersonalView, ShipperRole } from "./resolve";
import type { Mode } from "./types";

type Lang = "en" | "es";

export interface PersonalStory extends StoryContent {
  sub: string;
}

/** The site's own copy for the section (t.story), used for tabs and outcomes. */
export interface BaseStory extends StoryContent {
  sub: string;
}

interface Ctx {
  company: string | null;
  loggers: boolean;
  noun: string;
  shipments: string;
  load: string;
  loads: string;
  issue: string;
  mode: Mode;
  /** "between Guayaquil and Russia" pieces, only from research. */
  ends: { a: string; b: string } | null;
  origin: string | null;
  originPort: string | null;
  hub: string | null;
  dest: string | null;
  /** A customer research named, for the hypothetical claim only. */
  customer: string | null;
  /** Where that load arrives: the customer's country (or its port on the lane), else the lane's destination. */
  arrival: string | null;
  hi: string;
  /** Which way their cargo moves: the claim is told from their side of it. */
  role: ShipperRole;
}

function context(view: PersonalView, lang: Lang): Ctx {
  const lane = view.lane && !view.lane.illustrative ? view.lane : null;
  const mode = view.mode;
  return {
    company: view.company?.name ?? null,
    loggers: Boolean(view.loggers),
    noun: commodityNoun(view, lang),
    shipments: shipmentsNoun(view, lang),
    load: LOAD_NOUN[mode].one[lang],
    loads: LOAD_NOUN[mode].many[lang],
    issue: view.preset.receiverIssue[lang],
    mode,
    ends: lane ? laneEnds(lane, lang, true) : null,
    origin: view.originCountry ? countryName(view.originCountry, lang, true) : null,
    originPort: lane?.originNamed && mode !== "road" ? placeName(lane.origin, lang) : null,
    hub: lane?.hub && lane.hubNamed && mode !== "road" ? placeName(lane.hub, lang) : null,
    dest: lane?.destinationNamed && mode !== "road" ? placeName(lane.destination, lang) : null,
    hi: lang === "es" ? String(view.preset.range[1]).replace(".", ",") : String(view.preset.range[1]),
    customer: view.customer?.name ?? null,
    arrival: arrivalPlace(view, lane, lang),
    role: view.role,
  };
}

/** Only places research named: a customer is placed only where research says it is. */
function arrivalPlace(view: PersonalView, lane: PersonalView["lane"], lang: Lang): string | null {
  const named = lane?.destinationNamed && view.mode !== "road" ? lane.destination : null;
  const c = view.customer;
  if (c) {
    if (!c.country) return null;
    return named && named.country === c.country ? placeName(named, lang) : countryName(c.country, lang, true);
  }
  if (named) return placeName(named, lang);
  return lane ? countryName(lane.destination.country, lang, true) : null;
}

const article = (noun: string) => (/^[aeiou]/i.test(noun) ? "an" : "a");

/** "Say a container for Lidl arrives in Rotterdam and the receiver reports…": an example, never a statement. */
function claimLeadEn(x: Ctx): string {
  const load = `${article(x.load)} ${x.load}`;
  if (x.customer) return `Say ${load} for ${x.customer} arrives${x.arrival ? ` in ${x.arrival}` : ""} and the receiver reports ${x.issue}.`;
  if (x.arrival) return `Say ${load} reaches your customer in ${x.arrival} and the receiver reports ${x.issue}.`;
  return `Say the receiver reports ${x.issue}.`;
}

/** An importer's side: the load reaches them. */
function inboundLeadEn(x: Ctx): string {
  const load = `${article(x.load)} ${x.load}`;
  const from = x.origin ? ` from ${x.origin}` : "";
  return x.dest ? `Say ${load}${from} reaches ${x.dest} and your team finds ${x.issue}.` : `Say ${load}${from} arrives and your team finds ${x.issue}.`;
}

function inboundLeadEs(x: Ctx): string {
  const from = x.origin ? ` desde ${x.origin}` : "";
  return x.dest ? `Suponga que un ${x.load}${from} llega a ${x.dest} y su equipo encuentra ${x.issue}.` : `Suponga que un ${x.load}${from} llega y su equipo encuentra ${x.issue}.`;
}

/** Neither side assumed: someone receives it out of condition. */
function neutralLeadEn(x: Ctx): string {
  const place = x.arrival ?? x.dest;
  return place ? `Say ${article(x.load)} ${x.load} reaches ${place} and the receiver reports ${x.issue}.` : `Say the receiver reports ${x.issue}.`;
}

function neutralLeadEs(x: Ctx): string {
  const place = x.arrival ?? x.dest;
  return place ? `Suponga que un ${x.load} llega a ${place} y el receptor reporta ${x.issue}.` : `Suponga que el receptor reporta ${x.issue}.`;
}

function claimLeadEs(x: Ctx): string {
  if (x.customer) return `Suponga que un ${x.load} para ${x.customer} llega${x.arrival ? ` a ${x.arrival}` : ""} y el receptor reporta ${x.issue}.`;
  if (x.arrival) return `Suponga que un ${x.load} llega a su cliente en ${x.arrival} y el receptor reporta ${x.issue}.`;
  return `Suponga que el receptor reporta ${x.issue}.`;
}

const markIf = (text: string, company: string | null): StoryChainItem => (company ? { text, mark: true } : text);

/** The Claim stage from their side: an exporter answers a buyer, an importer backs a loss, anyone else settles on the facts. */
function claimEn(x: Ctx): Pick<StoryStage, "short" | "chainLabel" | "chain"> {
  if (x.role === "receiving")
    return {
      short: `${inboundLeadEn(x)} You'll see when conditions changed and who had the cargo at the time: your supplier, the carrier or the terminal. The loss is backed by independent records, not the supplier's own report, so a claim or a supplier dispute is settled on the facts.`,
      chainLabel: "Example",
      chain: [
        x.dest ? `Arrival inspection at ${x.dest} finds ${x.issue}` : `Arrival inspection finds ${x.issue}`,
        "The record shows when conditions changed, and who had the cargo",
        "Out of range before loading: take it up with your supplier, with independent records",
        "It went wrong on the carrier's leg: claim pack ready in minutes, inside the notice window.",
      ],
    };
  if (x.role === "either")
    return {
      short: `${neutralLeadEn(x)} You'll see what happened and who had custody at the time. Use the same evidence to support a claim, assess a deduction or resolve a dispute with a supplier, customer or carrier.`,
      chainLabel: "Example",
      chain: [
        x.arrival ?? x.dest ? `Receiver in ${x.arrival ?? x.dest} reports ${x.issue}` : `The receiver reports ${x.issue}`,
        "The record is checked against what the receiver found",
        "It shows who had the cargo when conditions changed",
        "It went wrong on the carrier's leg: claim pack ready in minutes, inside the notice window.",
      ],
    };
  return {
    short: `${claimLeadEn(x)} If the buyer pays short, you both see the same record: you'll know whether to accept it, and it's settled on the facts, with the relationship intact. If the carrier's at fault, you'll have the strongest evidence in minutes, and more of the claim is paid.`,
    chainLabel: "Example",
    chain: [
      x.arrival ? `Receiver in ${x.arrival} reports ${x.issue} and the buyer deducts` : `The receiver reports ${x.issue} and the buyer deducts`,
      "The record is checked against what the receiver found",
      "Conditions held while you were responsible: you know what evidence to ask for before you accept the deduction",
      "It went wrong on the carrier's leg: claim pack ready in minutes, inside the notice window.",
    ],
  };
}

function claimEs(x: Ctx): Pick<StoryStage, "short" | "chainLabel" | "chain"> {
  if (x.role === "receiving")
    return {
      short: `${inboundLeadEs(x)} Verá cuándo cambiaron las condiciones y quién tenía la carga en ese momento: su proveedor, el transportista o la terminal. La pérdida se respalda con registros independientes, no con el informe del propio proveedor, así que un reclamo o una disputa con el proveedor se resuelve con los hechos.`,
      chainLabel: "Ejemplo",
      chain: [
        x.dest ? `La inspección a la llegada a ${x.dest} encuentra ${x.issue}` : `La inspección a la llegada encuentra ${x.issue}`,
        "El registro muestra cuándo cambiaron las condiciones y quién tenía la carga",
        "Fuera de rango antes de embarcar: plantéelo a su proveedor, con registros independientes",
        "Falló en el tramo del transportista: paquete de reclamo listo en minutos, dentro del plazo de aviso.",
      ],
    };
  if (x.role === "either")
    return {
      short: `${neutralLeadEs(x)} Verá qué pasó y quién tenía la custodia en ese momento. Use la misma evidencia para respaldar un reclamo, evaluar un descuento o resolver una disputa con un proveedor, un cliente o un transportista.`,
      chainLabel: "Ejemplo",
      chain: [
        x.arrival ?? x.dest ? `El receptor en ${x.arrival ?? x.dest} reporta ${x.issue}` : `El receptor reporta ${x.issue}`,
        "El registro se contrasta con lo que encontró el receptor",
        "Muestra quién tenía la carga cuando cambiaron las condiciones",
        "Falló en el tramo del transportista: paquete de reclamo listo en minutos, dentro del plazo de aviso.",
      ],
    };
  return {
    short: `${claimLeadEs(x)} Si el comprador paga de menos, ambos ven el mismo registro: sabrá si debe aceptarlo y se resolverá con los hechos, cuidando la relación. Si la culpa es del transportista, tendrá la evidencia más sólida en minutos y se pagará más del reclamo.`,
    chainLabel: "Ejemplo",
    chain: [
      x.arrival ? `El receptor en ${x.arrival} reporta ${x.issue} y el comprador descuenta` : `El receptor reporta ${x.issue} y el comprador descuenta`,
      "El registro se contrasta con lo que encontró el receptor",
      "Las condiciones se mantuvieron mientras la carga era su responsabilidad: usted sabe qué evidencia pedir antes de aceptar el descuento",
      "Falló en el tramo del transportista: paquete de reclamo listo en minutos, dentro del plazo de aviso.",
    ],
  };
}

function en(x: Ctx, base: BaseStory): PersonalStory {
  const [analyze, audit, compare, claim] = base.stages;
  const route = x.ends ? ` between ${x.ends.a} and ${x.ends.b}` : x.origin ? ` on the way from ${x.origin}` : "";
  const loaded = { ocean: "Container packed", air: "Shipment packed", road: "Truck loaded" }[x.mode];
  const charges = {
    ocean: "demurrage, detention, storage and surcharges",
    air: "handling, storage and surcharges",
    road: "waiting time, storage and surcharges",
  }[x.mode];
  const dwellPlace = x.hub ?? x.dest;
  const stages: StoryStage[] = [
    {
      ...analyze,
      short:
        x.role === "receiving"
          ? `See which of your inbound ${x.shipments}${route} are arriving late or out of condition, so inspections go where they're needed.`
          : `See where delays, temperature exposure and operational failures are costing your ${x.shipments} quality and price${route}.`,
      chainLabel: "Example timeline",
      chain: [
        x.role === "receiving" ? `${loaded} at your supplier` : markIf(x.company ? `${loaded} at ${x.company}` : loaded, x.company),
        {
          ocean: x.originPort ? `Loaded on vessel at ${x.originPort}` : "Loaded on vessel",
          air: x.originPort ? `Loaded on aircraft at ${x.originPort}` : "Loaded on aircraft",
          road: "Border crossing",
        }[x.mode],
        {
          ocean: x.hub ? `Port delay at ${x.hub}` : "Port delay",
          air: x.hub ? `Missed connection at ${x.hub}` : "Missed connection",
          road: "Wait at the border",
        }[x.mode],
        `Temperature above ${x.hi} °C`,
        x.role === "receiving"
          ? `Flagged for inspection on arrival: excessive dwell + temperature exposure behind ${x.issue}`
          : `Loss driver identified: excessive dwell + temperature exposure behind ${x.issue}`,
      ],
      takeaway: "Act while the cargo's still moving.",
    },
    {
      ...audit,
      short: `Check every freight invoice for your ${x.shipments} against what actually happened: ${charges}.`,
      chain: [
        "Freight invoice received",
        `Charges matched to each ${x.load}'s history`,
        {
          ocean: x.dest ? `Billed demurrage checked against ${x.dest} port events` : "Billed demurrage checked against port events",
          air: "Billed storage checked against airport events",
          road: "Billed waiting time checked against arrival and departure times",
        }[x.mode],
        "Potential overcharge flagged for review",
        "Potential overcharge identified. Dispute ready for review.",
      ],
      takeaway: `Challenge the ${{ ocean: "demurrage", air: "storage", road: "waiting-time" }[x.mode]} bill that doesn't add up.`,
    },
    {
      ...compare,
      short: `Your carriers know exactly what your ${x.shipments}${x.origin ? ` from ${x.origin}` : ""} are worth to them. Now you'll know what their service is worth to you: transit times, ${x.mode === "road" ? "border waits" : "dwell"} and temperature compliance, carrier by carrier, lane by lane.`,
      chain: [
        `31 ${x.loads} analysed`,
        dwellPlace ? `${dwellPlace} average dwell: +7.2h` : "Transshipment average dwell: +7.2h",
        ...(x.mode === "ocean"
          ? [
              { text: "Maersk: 96% compliance", icon: "/maersk-favicon.png" },
              { text: "MSC: 89% compliance", icon: "/msc-favicon.png" },
            ]
          : x.mode === "air"
            ? ["Carrier A: 96% on time", "Carrier B: 89% on time"]
            : ["Haulier A: 96% on time", "Haulier B: 89% on time"]),
        { ocean: "Repeated exposure identified during transshipment", air: "Repeated exposure identified at connections", road: "Repeated waiting identified at the border" }[x.mode],
        "Opportunity: negotiate better rates, or move volume to the service that performs",
      ],
      takeaway: "When it's time to talk rates, bring the receipts.",
    },
    { ...claim, ...claimEn(x), takeaway: "Get your evidence in before the claims window slams shut." },
  ];
  const box = { ocean: "container", air: "shipment", road: "truck" }[x.mode];
  return {
    headline: `Others monitor your ${x.shipments}.\nWe protect their value.`,
    sub: `For years, the thermograph has been treated as a consumable. Put one in the ${box}, get a graph at the other end. Put Suply to work in your ${x.shipments} instead. It follows every one in real time, on any lane in the world, and goes looking for the margin you're losing while your cargo is still moving: problems you can still act on, freight charges you shouldn't pay, carriers that aren't performing, and ${
      {
        sending: "the evidence to answer a buyer's deduction or recover a loss from the carrier",
        receiving: "independent evidence to back a loss with your supplier or the carrier",
        either: "the evidence to settle a claim, a deduction or a dispute with a supplier, customer or carrier",
      }[x.role]
    }.`,
    stages,
    outcomesLabel: base.outcomesLabel,
    outcomes: base.outcomes,
  };
}

function es(x: Ctx, base: BaseStory): PersonalStory {
  const [analyze, audit, compare, claim] = base.stages;
  const route = x.ends ? ` entre ${x.ends.a} y ${x.ends.b}` : x.origin ? ` desde ${x.origin}` : "";
  const loaded = { ocean: "Contenedor cargado", air: "Envío preparado", road: "Camión cargado" }[x.mode];
  const charges = {
    ocean: "demoras, detenciones, almacenaje y recargos",
    air: "manipulación, almacenaje y recargos",
    road: "tiempos de espera, almacenaje y recargos",
  }[x.mode];
  const dwellPlace = x.hub ?? x.dest;
  const stages: StoryStage[] = [
    {
      ...analyze,
      short:
        x.role === "receiving"
          ? `Vea cuáles de sus ${x.shipments} entrantes${route} llegan tarde o en mal estado, para que las inspecciones vayan donde se necesitan.`
          : `Descubra dónde los retrasos, la exposición a temperaturas y las fallas operativas le cuestan calidad y precio a sus ${x.shipments}${route}.`,
      chainLabel: "Línea de tiempo de ejemplo",
      chain: [
        x.role === "receiving" ? `${loaded} donde su proveedor` : markIf(x.company ? `${loaded} en ${x.company}` : loaded, x.company),
        {
          ocean: x.originPort ? `Embarcado en el buque en ${x.originPort}` : "Embarcado en el buque",
          air: x.originPort ? `Embarcado en el avión en ${x.originPort}` : "Embarcado en el avión",
          road: "Cruce de frontera",
        }[x.mode],
        {
          ocean: x.hub ? `Retraso en puerto en ${x.hub}` : "Retraso en puerto",
          air: x.hub ? `Conexión perdida en ${x.hub}` : "Conexión perdida",
          road: "Espera en la frontera",
        }[x.mode],
        `Temperatura por encima de ${x.hi} °C`,
        x.role === "receiving"
          ? `Marcado para inspección a la llegada: tiempo de espera excesivo + exposición a temperaturas detrás de ${x.issue}`
          : `Causa de ${x.issue} identificada: tiempo de espera excesivo + exposición a temperaturas`,
      ],
      takeaway: "Actúe mientras la carga aún está en movimiento.",
    },
    {
      ...audit,
      short: `Contraste cada factura de flete de sus ${x.shipments} con lo que realmente ocurrió: ${charges}.`,
      chain: [
        "Factura de flete recibida",
        `Cargos contrastados con el historial de cada ${x.load}`,
        {
          ocean: x.dest ? `Demoras facturadas verificadas con los eventos del puerto de ${x.dest}` : "Demoras facturadas verificadas con los eventos del puerto",
          air: "Almacenaje facturado verificado con los eventos del aeropuerto",
          road: "Tiempo de espera facturado verificado con las horas de llegada y salida",
        }[x.mode],
        "Posible cobro excesivo señalado para revisión",
        "Posible cobro excesivo identificado. Disputa lista para revisión.",
      ],
      takeaway: `Impugne la factura de ${{ ocean: "demoras", air: "almacenaje", road: "tiempos de espera" }[x.mode]} que no cuadra.`,
    },
    {
      ...compare,
      short: `Sus transportistas saben exactamente cuánto valen para ellos sus ${x.shipments}${x.origin ? ` desde ${x.origin}` : ""}. Ahora usted sabrá cuánto vale el servicio que le dan: tiempos de tránsito, ${x.mode === "road" ? "esperas en frontera" : "tiempos de espera"} y cumplimiento de temperatura, transportista por transportista, ruta por ruta.`,
      chain: [
        `31 ${x.loads} analizados`,
        dwellPlace ? `Tiempo promedio en ${dwellPlace}: +7,2 h` : "Tiempo promedio en transbordo: +7,2 h",
        ...(x.mode === "ocean"
          ? [
              { text: "Maersk: 96% de cumplimiento", icon: "/maersk-favicon.png" },
              { text: "MSC: 89% de cumplimiento", icon: "/msc-favicon.png" },
            ]
          : x.mode === "air"
            ? ["Aerolínea A: 96% a tiempo", "Aerolínea B: 89% a tiempo"]
            : ["Transportista A: 96% a tiempo", "Transportista B: 89% a tiempo"]),
        {
          ocean: "Exposición recurrente identificada durante el transbordo",
          air: "Exposición recurrente identificada en las conexiones",
          road: "Esperas recurrentes identificadas en la frontera",
        }[x.mode],
        "Oportunidad: negociar mejores tarifas o trasladar volumen al servicio que cumple",
      ],
      takeaway: "Cuando llegue el momento de negociar tarifas, llegue con las pruebas en la mano.",
    },
    { ...claim, ...claimEs(x), takeaway: "Presente su evidencia antes de que se cierre de golpe el plazo de reclamo." },
  ];
  const box = { ocean: "el contenedor", air: "el envío", road: "el camión" }[x.mode];
  return {
    headline: `Otros monitorean sus ${x.shipments}.\nNosotros protegemos su valor.`,
    sub: `Durante años, el termógrafo se ha tratado como un consumible. Se pone uno en ${box} y se recibe una gráfica en destino. En cambio, ponga a Suply a trabajar en sus ${x.shipments}. Sigue cada uno en tiempo real, en cualquier ruta del mundo, y busca el margen que está perdiendo mientras su carga todavía está en movimiento: problemas en los que todavía puede actuar, cargos de flete que no debería pagar, transportistas que no cumplen y ${
      {
        sending: "la evidencia para responder a un descuento del comprador o recuperar del transportista una pérdida",
        receiving: "evidencia independiente para respaldar una pérdida ante su proveedor o el transportista",
        either: "la evidencia para resolver un reclamo, un descuento o una disputa con un proveedor, un cliente o un transportista",
      }[x.role]
    }.`,
    stages,
    outcomesLabel: base.outcomesLabel,
    outcomes: base.outcomes,
  };
}

export function personalStory(view: PersonalView, lang: Lang, base: BaseStory): PersonalStory {
  const x = context(view, lang);
  return lang === "es" ? es(x, base) : en(x, base);
}
