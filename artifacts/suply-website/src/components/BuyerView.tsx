import React from "react";
import { Anchor, Check, Container, Eye, Lock, Package, Plane, PlaneLanding, PlaneTakeoff, Ship, Truck, Warehouse, Waves } from "lucide-react";
import type { CommodityId } from "../personalisation/types";
import type { JourneyTrace, MilestoneIcon } from "../personalisation/trace";
import type { ShipperRole } from "../personalisation/resolve";

/**
 * "Choose who sees each shipment": who can follow it, what they see and from where.
 * Built on the route just above it, so the stops, ports and mode are the same. The
 * general page opens for anyone, then works through an exporter sharing with their
 * buyer; a known exporter shares with their buyer, an importer (or a visitor placed at
 * the receiving end) with the customers they supply, and anyone else in plain terms.
 */

type Lang = "en" | "es";

export interface BuyerContext {
  /** The lane's destination country, as written in a sentence; null when we don't know it. */
  country: string | null;
  receiving: boolean;
  /** Which way their cargo moves; "example" for the general page's worked example. */
  role: ShipperRole | "example";
  commodity: CommodityId;
}

const ICONS: Record<MilestoneIcon, typeof Anchor> = {
  container: Container,
  package: Package,
  port: Anchor,
  vessel: Ship,
  sea: Waves,
  takeoff: PlaneTakeoff,
  plane: Plane,
  landing: PlaneLanding,
  truck: Truck,
  store: Warehouse,
};

/** What the receiver gets ready before the cargo lands. */
function planning(commodity: CommodityId | undefined, lang: Lang): string {
  const es = lang === "es";
  if (commodity === "bananas" || commodity === "avocados" || commodity === "mangoes")
    return es ? "cámaras de maduración, personal y ventas" : "ripening rooms, labour and sales";
  if (commodity === "pharma") return es ? "recepción, almacenamiento y distribución" : "receiving, storage and distribution";
  if (commodity === "flowers") return es ? "cámaras frías, personal y pedidos" : "cold rooms, labour and orders";
  return es ? "cámaras frías, personal y ventas" : "cold storage, labour and sales";
}

type Stop = { event: string; short: string; icon: MilestoneIcon };
type Point = "first" | "handover" | "arrival";

type Side = ShipperRole | "example";

function copyFor(lang: Lang, o: { side: Side; ocean: boolean; country: string | null; port: string; source: string; commodity?: CommodityId }) {
  const { side, ocean, country, port, source } = o;
  const plan = planning(o.commodity, lang);
  if (lang === "es") {
    const box = ocean ? "contenedores" : "envíos";
    const open = {
      title: "Elija quién ve cada envío.",
      body: "Elija quién puede seguir cada envío, qué puede ver y desde cuándo. Comparta los horarios de llegada con sus clientes y los registros de condición con los equipos que planifican las inspecciones.",
      points: [
        `ETA en vivo del ${ocean ? "buque" : "vuelo"} para que sus clientes planifiquen ${plan}.`,
        `Las condiciones en tránsito muestran qué ${box} inspeccionar primero al llegar.`,
        `Menos correos de «¿dónde está el ${ocean ? "contenedor" : "envío"}?».`,
        "Todos trabajan con el mismo registro, no con capturas reenviadas.",
      ],
      kept: "Los paquetes de reclamo y los costos quedan con su equipo, salvo que usted decida compartirlos.",
    };
    if (side === "receiving")
      return {
        ...open,
        body: `Comparta cada envío entrante con los clientes que usted abastece y con los equipos que planifican las inspecciones: dónde está, cuándo llega a ${port} y en qué condición viene. Usted decide exactamente qué ven y desde qué punto.`,
        points: [
          `ETA en vivo del ${ocean ? "buque" : "vuelo"} para planificar pedidos, almacenamiento y ventas.`,
          `Las condiciones en tránsito muestran qué ${box} inspeccionar primero al llegar.`,
          "Menos llamadas de «¿cuándo llega?».",
          "Información de cada envío que otros proveedores no pueden ofrecer.",
        ],
        startsAt: "Usted elige desde dónde tienen visibilidad sus clientes",
        why: {
          first: `Desde que se ${ocean ? "llena" : "empaca"} donde su proveedor.`,
          handover: ocean
            ? "Desde que se embarca, donde usted suele asumir la carga en términos FOB."
            : "Desde que la aerolínea la acepta, donde usted suele asumir la carga en términos FCA.",
          arrival: `Desde que llega a ${port}.`,
        } as Record<Point, string>,
        sees: "Sus clientes lo ven",
        only: "Solo su equipo",
      };
    if (side === "either")
      return {
        ...open,
        startsAt: "Usted elige desde dónde empieza la visibilidad",
        why: {
          first: `Desde que se ${ocean ? "llena" : "empaca"} en ${source}.`,
          handover: ocean
            ? "Desde que se embarca, donde la responsabilidad suele pasar en términos FOB."
            : "Desde que la aerolínea la acepta, donde la responsabilidad suele pasar en términos FCA.",
          arrival: `Desde que llega a ${port}.`,
        } as Record<Point, string>,
        sees: "Lo ven",
        only: "Solo su equipo",
      };
    const buyerWhy = (who: "su" | "el") => ({
      first: `Desde que se ${ocean ? "llena" : "empaca"} en ${source}.`,
      handover: ocean
        ? `En términos FOB ${who} comprador asume la carga una vez embarcada, así que su vista empieza ahí.`
        : `En términos FCA ${who} comprador asume la carga cuando la aerolínea la acepta, así que su vista empieza ahí.`,
      arrival:
        who === "su"
          ? `Para términos en los que usted responde hasta la llegada, su vista empieza en ${port}.`
          : `Para términos en los que el exportador responde hasta la llegada, la vista del comprador empieza en ${port}.`,
    }) as Record<Point, string>;
    if (side === "example")
      return {
        ...open,
        startsAt: "En este ejemplo, un exportador elige desde dónde tiene visibilidad su comprador",
        why: buyerWhy("el"),
        sees: "El comprador lo ve",
        only: "Solo el exportador",
      };
    return {
      ...open,
      title: country ? `Su comprador en ${country} también lo ve.` : open.title,
      body: `Comparta lo que Suply sabe de cada envío con su comprador: dónde está, cuándo llega a ${port} y en qué condición viene. Usted decide exactamente qué ve y desde qué punto, según quién sea responsable de la carga.`,
      points: [
        `ETA en vivo del ${ocean ? "buque" : "vuelo"} para que su comprador planifique ${plan}.`,
        `Las condiciones en tránsito muestran qué ${box} priorizar al llegar.`,
        `Menos correos de «¿dónde está el ${ocean ? "contenedor" : "envío"}?».`,
        "Información de cada envío que otros proveedores no pueden ofrecer.",
      ],
      startsAt: "Usted elige desde dónde tiene visibilidad su comprador",
      why: buyerWhy("su"),
      sees: "Su comprador lo ve",
      only: "Solo su equipo",
    };
  }
  const box = ocean ? "containers" : "shipments";
  const open = {
    title: "Choose who sees each shipment.",
    body: "Choose who can follow each shipment, what they can see and when access starts. Share arrival times with customers and condition records with the teams planning inspections.",
    points: [
      `Live ${ocean ? "vessel" : "flight"} ETAs help customers plan ${plan}.`,
      `In-transit conditions show which ${box} to inspect first on arrival.`,
      `Fewer “where’s the ${ocean ? "container" : "shipment"}?” emails.`,
      "Everyone works from the same record, not forwarded screenshots.",
    ],
    kept: "Claim packs and costs stay with your team unless you choose to share them.",
  };
  if (side === "receiving")
    return {
      ...open,
      body: `Share each inbound shipment with the customers you supply and the teams planning inspections: where it is, when it reaches ${port} and what condition it's in. You decide exactly what they see, and from which point.`,
      points: [
        `Live ${ocean ? "vessel" : "flight"} ETAs help you and your customers plan orders, storage and sales.`,
        `In-transit conditions show which ${box} to inspect first on arrival.`,
        "Fewer “when’s it due?” calls.",
        "Shipment insight other suppliers can’t offer.",
      ],
      startsAt: "You choose where your customers get visibility",
      why: {
        first: `From the moment it's ${ocean ? "stuffed" : "packed"} at your supplier.`,
        handover: ocean
          ? "From the moment it's loaded, where you usually take over on FOB terms."
          : "From the moment the airline accepts it, where you usually take over on FCA terms.",
        arrival: `From the moment it reaches ${port}.`,
      } as Record<Point, string>,
      sees: "Your customers see this",
      only: "Your team only",
    };
  if (side === "either")
    return {
      ...open,
      startsAt: "You choose where visibility starts",
      why: {
        first: `From the moment it's ${ocean ? "stuffed" : "packed"} at ${source}.`,
        handover: ocean
          ? "From the moment it's loaded, where responsibility usually passes on FOB terms."
          : "From the moment the airline accepts it, where responsibility usually passes on FCA terms.",
        arrival: `From the moment it reaches ${port}.`,
      } as Record<Point, string>,
      sees: "Shared",
      only: "Your team only",
    };
  const buyerWhy = (who: "your" | "the") =>
    ({
      first: `From the moment it's ${ocean ? "stuffed" : "packed"} at ${source}.`,
      handover: ocean
        ? `On FOB terms ${who} buyer takes over once it's loaded, so their view starts there.`
        : `On FCA terms ${who} buyer takes over once the airline accepts it, so their view starts there.`,
      arrival:
        who === "your"
          ? `For terms where you're responsible until it arrives, their view starts at ${port}.`
          : `For terms where the exporter is responsible until it arrives, the buyer's view starts at ${port}.`,
    }) as Record<Point, string>;
  if (side === "example")
    return {
      ...open,
      startsAt: "In this example, an exporter chooses where their buyer gets visibility",
      why: buyerWhy("the"),
      sees: "The buyer sees this",
      only: "Exporter only",
    };
  return {
    ...open,
    title: country ? `Your buyer in ${country} sees it too.` : open.title,
    body: `Share what Suply knows about each shipment with your buyer: where it is, when it reaches ${port} and what condition it's in. You decide exactly what they see, and from which point, depending on who's responsible for the cargo.`,
    points: [
      `Live ${ocean ? "vessel" : "flight"} ETAs help your buyer plan ${plan}.`,
      `In-transit conditions show which ${box} to prioritise on arrival.`,
      `Fewer “where’s the ${ocean ? "container" : "shipment"}?” emails.`,
      "Shipment insight other suppliers can’t offer.",
    ],
    startsAt: "You choose where your buyer gets visibility",
    why: buyerWhy("your"),
    sees: "Your buyer sees this",
    only: "Your team only",
  };
}

export function BuyerView({ trace, buyer, companyShort }: { trace: JourneyTrace; buyer: BuyerContext | null; companyShort: string | null }) {
  const lang = trace.lang;
  const es = lang === "es";
  const ocean = trace.legs.some((l) => l.icon === "vessel");
  const side: Side = buyer?.role ?? "example";
  const receiving = side === "receiving";

  // The route's own stops, from stuffing or packing: added when the route above starts at the port.
  const stops = React.useMemo<Stop[]>(() => {
    const list: Stop[] = trace.legs.map((l) => ({ event: l.event, short: l.short, icon: l.icon }));
    const packed = list[0] && (list[0].icon === "container" || list[0].icon === "package");
    // Someone receiving the cargo didn't pack it: their supplier did.
    if (packed && receiving) list[0] = { ...list[0], short: es ? "Su proveedor" : "Your supplier" };
    if (list[0] && !packed) {
      list.unshift({
        event: ocean ? (es ? "Llenado" : "Stuffing") : es ? "Empaque" : "Packing",
        short: receiving
          ? es ? "Su proveedor" : "Your supplier"
          : side === "sending"
            ? es ? "Su empacadora" : "Your packhouse"
            : es ? "Empacadora" : "Packhouse",
        icon: ocean ? "container" : "package",
      });
    }
    return list;
  }, [trace, ocean, es, receiving, side]);

  // Three places the view can start: at the packhouse, where the buyer takes over (FOB loading, FCA acceptance), or on arrival.
  const at: Record<Point, number> = React.useMemo(() => {
    const handover = stops.findIndex((s) => s.icon === (ocean ? "vessel" : "takeoff"));
    let arrival = -1;
    stops.forEach((s, i) => {
      if (s.icon === (ocean ? "port" : "landing") && i > handover) arrival = i;
    });
    return { first: 0, handover, arrival };
  }, [stops, ocean]);
  const points = (["first", "handover", "arrival"] as Point[]).filter((p, i, all) => at[p] >= 0 && all.findIndex((q) => at[q] === at[p]) === i);
  const initial: Point = receiving ? "arrival" : "handover";
  const [point, setPoint] = React.useState<Point>(points.includes(initial) ? initial : points[0]);
  const from = at[point] ?? 0;

  const port = at.arrival >= 0 ? stops[at.arrival].short : es ? "destino" : "its destination";
  const source = companyShort ?? (side === "sending" ? (es ? "su empacadora" : "your packhouse") : es ? "la empacadora" : "the packhouse");
  const c = copyFor(lang, { side, ocean, country: buyer?.country ?? null, port, source, commodity: buyer?.commodity });
  const labelId = React.useId();

  return (
    <div className="mt-20 md:mt-28 lg:mt-32" data-track="buyer-view">
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <h3 className="type-h2 text-balance">{c.title}</h3>
          <p className="text-l-body mt-6 max-w-[32rem] text-gray-60">{c.body}</p>
          <ul className="mt-8 flex max-w-[32rem] flex-col gap-4">
            {c.points.map((line) => (
              <li key={line} className="flex items-start gap-3 text-base leading-[1.5]">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sage-20 text-sage-60" aria-hidden="true">
                  <Check className="h-3 w-3" strokeWidth={2.5} />
                </span>
                {line}
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-7">
          <div className="surface-panel bg-gray-5 p-5 sm:p-8">
            <p id={labelId} className="text-base font-medium">
              {c.startsAt}
            </p>
            <div role="radiogroup" aria-labelledby={labelId} className="mt-4 flex flex-wrap gap-2">
              {points.map((p) => {
                const on = p === point;
                return (
                  <button
                    key={p}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setPoint(p)}
                    className={`inline-flex min-h-11 items-center rounded-full border px-4 text-[0.9375rem] font-medium transition-colors duration-300 ease-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                      on ? "border-ink bg-ink text-white" : "border-gray-30 bg-white text-ink hover:border-ink"
                    }`}
                  >
                    {stops[at[p]].event}
                  </button>
                );
              })}
            </div>
            <p className="mt-4 min-h-[3em] text-[0.9375rem] leading-[1.5] text-gray-60" aria-live="polite">
              {c.why[point]}
            </p>

            <ol className="mt-4 overflow-hidden rounded-2xl bg-white ring-1 ring-gray-10">
              {stops.map((s, i) => {
                const Icon = ICONS[s.icon];
                const shared = i >= from;
                return (
                  <li key={`${s.event}-${i}`} className="flex items-center gap-3 border-t border-gray-10 px-4 py-3 first:border-t-0 sm:gap-4 sm:px-5">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors duration-300 ${
                        shared ? "bg-sage-20 text-ink" : "bg-gray-5 text-gray-40 ring-1 ring-gray-20"
                      }`}
                      aria-hidden="true"
                    >
                      <Icon className="h-4 w-4" strokeWidth={1.8} />
                    </span>
                    <span className="min-w-0 flex-1 leading-[1.3]">
                      <span className={`block text-sm transition-colors duration-300 ${shared ? "text-gray-50" : "text-gray-40"}`}>{s.event}</span>
                      <span className={`block truncate text-[0.9375rem] font-medium transition-colors duration-300 ${shared ? "text-ink" : "text-gray-40"}`}>{s.short}</span>
                    </span>
                    <span className={`flex shrink-0 items-center gap-1.5 text-sm transition-colors duration-300 ${shared ? "font-medium text-ink" : "text-gray-50"}`}>
                      {shared ? <Eye className="h-4 w-4" aria-hidden="true" /> : <Lock className="h-3.5 w-3.5" aria-hidden="true" />}
                      <span className="hidden sm:inline">{shared ? c.sees : c.only}</span>
                      <span className="sr-only sm:hidden">{shared ? c.sees : c.only}</span>
                    </span>
                  </li>
                );
              })}
            </ol>
            <p className="mt-5 text-sm leading-[1.5] text-gray-60">{c.kept}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
