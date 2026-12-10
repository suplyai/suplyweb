import React from "react";
import { Anchor, Check, Container, Eye, Lock, Package, Plane, PlaneLanding, PlaneTakeoff, Ship, Truck, Warehouse, Waves } from "lucide-react";
import type { CommodityId } from "../personalisation/types";
import type { JourneyTrace, MilestoneIcon } from "../personalisation/trace";

/**
 * "Your buyer sees it too": the exporter shares what Suply knows about each shipment
 * with their customer, from the point that customer takes responsibility. Built on the
 * route just above it, so the stops, ports and mode are the same. An importer (or a
 * visitor placed at the receiving end) shares it onward with the customers they supply.
 */

type Lang = "en" | "es";

export interface BuyerContext {
  /** The lane's destination country, as written in a sentence; null when we don't know it. */
  country: string | null;
  receiving: boolean;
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

function copyFor(lang: Lang, o: { ocean: boolean; receiving: boolean; country: string | null; port: string; source: string; commodity?: CommodityId }) {
  const { ocean, receiving, country, port, source } = o;
  const plan = planning(o.commodity, lang);
  if (lang === "es") {
    return receiving
      ? {
          title: "Sus clientes también lo ven.",
          body: `Comparta lo que Suply sabe de cada envío entrante con los clientes que usted abastece: dónde está, cuándo llega a ${port} y en qué condición viene. Usted decide exactamente qué ven y desde qué punto.`,
          points: [
            `Un seguimiento preciso del ${ocean ? "buque les dice exactamente cuándo atraca" : "vuelo les dice exactamente cuándo aterriza"}, para planificar pedidos, almacenamiento y ventas.`,
            `Saben qué ${ocean ? "contenedores" : "envíos"} priorizar al llegar, porque ven las condiciones que vivió cada uno.`,
            "Se acaban las llamadas preguntando cuándo llega.",
            "Usted les da una inteligencia que sus otros proveedores no pueden darles.",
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
          kept: "Los paquetes de reclamo y los costos quedan con su equipo, salvo que usted decida compartirlos.",
        }
      : {
          title: country ? `Su comprador en ${country} también lo ve.` : "Su comprador también lo ve.",
          body: `Comparta lo que Suply sabe de cada envío con su comprador: dónde está, cuándo llega a ${port} y en qué condición viene. Usted decide exactamente qué ve y desde qué punto, según quién sea responsable de la carga.`,
          points: [
            `Un seguimiento preciso del ${ocean ? "buque le dice exactamente cuándo atraca" : "vuelo le dice exactamente cuándo aterriza"}, para planificar ${plan}.`,
            `Sabe qué ${ocean ? "contenedores" : "envíos"} priorizar al llegar, porque ve las condiciones que vivió cada uno.`,
            `Se acaban los correos preguntando dónde está el ${ocean ? "contenedor" : "envío"}.`,
            "Usted le da una inteligencia que sus otros proveedores no pueden darle.",
          ],
          startsAt: "Usted elige desde dónde tiene visibilidad su comprador",
          why: {
            first: `Desde que se ${ocean ? "llena" : "empaca"} en ${source}.`,
            handover: ocean
              ? "En términos FOB su comprador asume la carga una vez embarcada, así que su vista empieza ahí."
              : "En términos FCA su comprador asume la carga cuando la aerolínea la acepta, así que su vista empieza ahí.",
            arrival: `Para términos en los que usted responde hasta la llegada, su vista empieza en ${port}.`,
          } as Record<Point, string>,
          sees: "Su comprador lo ve",
          only: "Solo su equipo",
          kept: "Los paquetes de reclamo y los costos quedan con su equipo, salvo que usted decida compartirlos.",
        };
  }
  return receiving
    ? {
        title: "Your customers see it too.",
        body: `Share what Suply knows about each inbound shipment with the customers you supply: where it is, when it reaches ${port} and what condition it's in. You decide exactly what they see, and from which point.`,
        points: [
          `Accurate ${ocean ? "vessel tracking tells them exactly when it docks" : "flight tracking tells them exactly when it lands"}, so they can plan orders, storage and sales.`,
          `They know which ${ocean ? "containers" : "shipments"} need priority when they land, because they can see the conditions each one went through.`,
          "No more calls asking when it's due.",
          "You give them intelligence their other suppliers can't.",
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
        kept: "Claim packs and costs stay with your team unless you choose to share them.",
      }
    : {
        title: country ? `Your buyer in ${country} sees it too.` : "Your buyer sees it too.",
        body: `Share what Suply knows about each shipment with your buyer: where it is, when it reaches ${port} and what condition it's in. You decide exactly what they see, and from which point, depending on who's responsible for the cargo.`,
        points: [
          `Accurate ${ocean ? "vessel tracking tells them exactly when it docks" : "flight tracking tells them exactly when it lands"}, so they can plan ${plan}.`,
          `They know which ${ocean ? "containers" : "shipments"} need priority when they land, because they can see the conditions each one went through.`,
          `No more emails asking where the ${ocean ? "container" : "shipment"} is.`,
          "You give them intelligence their other suppliers can't.",
        ],
        startsAt: "You choose where your buyer gets visibility",
        why: {
          first: `From the moment it's ${ocean ? "stuffed" : "packed"} at ${source}.`,
          handover: ocean
            ? "On FOB terms your buyer takes over once it's loaded, so their view starts there."
            : "On FCA terms your buyer takes over once the airline accepts it, so their view starts there.",
          arrival: `For terms where you're responsible until it arrives, their view starts at ${port}.`,
        } as Record<Point, string>,
        sees: "Your buyer sees this",
        only: "Your team only",
        kept: "Claim packs and costs stay with your team unless you choose to share them.",
      };
}

export function BuyerView({ trace, buyer, companyShort }: { trace: JourneyTrace; buyer: BuyerContext | null; companyShort: string | null }) {
  const lang = trace.lang;
  const es = lang === "es";
  const ocean = trace.legs.some((l) => l.icon === "vessel");
  const receiving = Boolean(buyer?.receiving);

  // The route's own stops, from stuffing or packing: added when the route above starts at the port.
  const stops = React.useMemo<Stop[]>(() => {
    const list: Stop[] = trace.legs.map((l) => ({ event: l.event, short: l.short, icon: l.icon }));
    const packed = list[0] && (list[0].icon === "container" || list[0].icon === "package");
    // Someone receiving the cargo didn't pack it: their supplier did.
    if (packed && receiving) list[0] = { ...list[0], short: es ? "Su proveedor" : "Your supplier" };
    if (list[0] && !packed) {
      list.unshift({
        event: ocean ? (es ? "Llenado" : "Stuffing") : es ? "Empaque" : "Packing",
        short: receiving ? (es ? "Su proveedor" : "Your supplier") : es ? "Su empacadora" : "Your packhouse",
        icon: ocean ? "container" : "package",
      });
    }
    return list;
  }, [trace, ocean, es, receiving]);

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
  const source = companyShort ?? (es ? "su empacadora" : "your packhouse");
  const c = copyFor(lang, { ocean, receiving, country: buyer?.country ?? null, port, source, commodity: buyer?.commodity });
  const labelId = React.useId();

  return (
    <div className="mt-[clamp(72px,9vw,128px)]" data-track="buyer-view">
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <h3 className="!text-[40px] leading-[0.94] [text-wrap:balance] sm:!text-[52px] lg:!text-[64px]">{c.title}</h3>
          <p className="mt-6 max-w-[520px] text-[17px] leading-[1.6] text-suply-black/75">{c.body}</p>
          <ul className="mt-7 flex max-w-[520px] flex-col gap-3.5">
            {c.points.map((line) => (
              <li key={line} className="flex items-start gap-3 text-[16px] font-semibold leading-[1.45]">
                <span className="mt-[2px] flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-suply-mint" aria-hidden="true">
                  <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                </span>
                {line}
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-[22px] border border-suply-black/[0.06] bg-suply-off-white p-5 sm:p-8">
            <p id={labelId} className="text-[15px] font-semibold">
              {c.startsAt}
            </p>
            <div role="radiogroup" aria-labelledby={labelId} className="mt-3 flex flex-wrap gap-2">
              {points.map((p) => {
                const on = p === point;
                return (
                  <button
                    key={p}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setPoint(p)}
                    className={`cursor-pointer rounded-full border px-4 py-2 text-[14px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-suply-black focus-visible:ring-offset-2 ${
                      on ? "border-suply-black bg-suply-black text-suply-white" : "border-suply-black/20 bg-suply-white text-suply-black hover:border-suply-black/60"
                    }`}
                  >
                    {stops[at[p]].event}
                  </button>
                );
              })}
            </div>
            <p className="mt-3 min-h-[3em] text-[14px] leading-[1.5] text-suply-black/65" aria-live="polite">
              {c.why[point]}
            </p>

            <ol className="mt-4 divide-y divide-suply-black/[0.07] border-y border-suply-black/[0.07]">
              {stops.map((s, i) => {
                const Icon = ICONS[s.icon];
                const shared = i >= from;
                return (
                  <li key={`${s.event}-${i}`} className="flex items-center gap-3 py-2.5 sm:gap-4">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 ${
                        shared ? "border-transparent bg-suply-mint text-suply-black" : "border-suply-black/10 bg-suply-white text-suply-black/30"
                      }`}
                      aria-hidden="true"
                    >
                      <Icon className="h-4 w-4" strokeWidth={1.9} />
                    </span>
                    <span className="min-w-0 flex-1 leading-[1.3]">
                      <span className={`block text-[13px] transition-colors duration-300 ${shared ? "text-suply-black/60" : "text-suply-black/35"}`}>{s.event}</span>
                      <span className={`block truncate text-[15px] font-semibold transition-colors duration-300 ${shared ? "text-suply-black" : "text-suply-black/35"}`}>{s.short}</span>
                    </span>
                    <span className={`flex shrink-0 items-center gap-1.5 text-[13px] transition-colors duration-300 ${shared ? "font-semibold text-suply-black" : "text-suply-black/40"}`}>
                      {shared ? <Eye className="h-4 w-4" aria-hidden="true" /> : <Lock className="h-3.5 w-3.5" aria-hidden="true" />}
                      <span className="hidden sm:inline">{shared ? c.sees : c.only}</span>
                      <span className="sr-only sm:hidden">{shared ? c.sees : c.only}</span>
                    </span>
                  </li>
                );
              })}
            </ol>
            <p className="mt-5 text-[14px] leading-[1.5] text-suply-black/65">{c.kept}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
