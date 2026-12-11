import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { Check, Plane, Ship } from "lucide-react";
import { useLang } from "@/i18n/LangContext";
import { cn } from "@/lib/utils";
import { EASE, EASE_EXPO } from "@/components/site/motion";
import { Arrow, SmartLink } from "@/components/site/primitives";
import { scrollToTarget } from "@/components/site/SmoothScroll";
import { worldDots } from "@/components/explainers/VoyageMap";
import { WORLD_DOT_COLS, WORLD_DOT_ROWS } from "@/lib/voyageMap";
import type { Place } from "@/personalisation/geo";
import type { PersonalView } from "@/personalisation/resolve";
import { commodityNoun } from "@/personalisation/labels";

type Lang = "en" | "es";
type Kind = "warning" | "rates" | "fees" | "claim";
type Pt = { x: number; y: number };

/* ------------------------------------------------------------------ */
/* The map: the same dotted Mercator world as the How it works voyage. */
/* ------------------------------------------------------------------ */

const RAD = Math.PI / 180;
const merc = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * RAD) / 2));
const TOP = merc(80);
/** One map unit is one dot step: 2 degrees of longitude. Columns start at 236°W (124°E), rows at 80°N. */
const project = (lat: number, lng: number): Pt => ({ x: (lng + 236) / 2, y: (TOP - merc(lat)) / (2 * RAD) });

/** Each place's longitude, shifted by whole turns so every leg takes the short way round (Chile to China crosses the Pacific). */
function unwrap(places: Place[]): Pt[] {
  let prev = places[0].lng;
  return places.map((p, i) => {
    let lng = p.lng;
    if (i > 0) {
      while (lng - prev > 180) lng -= 360;
      while (prev - lng > 180) lng += 360;
    }
    prev = lng;
    return project(p.lat, lng);
  });
}

/** A leg's gentle arc: bowed north on an east–west leg, west on a north–south one (out over the ocean on most lanes). */
function controlFor(a: Pt, b: Pt): Pt {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  let nx = -dy / len;
  let ny = dx / len;
  if (Math.abs(dx) >= Math.abs(dy) ? ny > 0 : nx > 0) {
    nx = -nx;
    ny = -ny;
  }
  const bow = len * 0.16;
  return { x: (a.x + b.x) / 2 + nx * bow, y: (a.y + b.y) / 2 + ny * bow };
}

interface Route {
  d: string;
  /** Points along the route with the share of its length travelled at each. */
  samples: { x: number; y: number; f: number }[];
  /** Share of the route's length at each stop. */
  at: number[];
  stops: Pt[];
  box: { x0: number; x1: number; y0: number; y1: number };
}

function buildRoute(places: Place[]): Route {
  const stops = unwrap(places);
  const raw: Pt[] = [stops[0]];
  let d = `M${stops[0].x.toFixed(2)} ${stops[0].y.toFixed(2)}`;
  const legEnds: number[] = [0];
  for (let i = 1; i < stops.length; i++) {
    const a = stops[i - 1];
    const b = stops[i];
    const c = controlFor(a, b);
    d += `Q${c.x.toFixed(2)} ${c.y.toFixed(2)} ${b.x.toFixed(2)} ${b.y.toFixed(2)}`;
    for (let k = 1; k <= 64; k++) {
      const t = k / 64;
      const u = 1 - t;
      raw.push({ x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y });
    }
    legEnds.push(raw.length - 1);
  }
  const lens = [0];
  for (let i = 1; i < raw.length; i++) lens.push(lens[i - 1] + Math.hypot(raw[i].x - raw[i - 1].x, raw[i].y - raw[i - 1].y));
  const total = lens[lens.length - 1] || 1;
  const samples = raw.map((p, i) => ({ ...p, f: lens[i] / total }));
  const xs = raw.map((p) => p.x);
  const ys = raw.map((p) => p.y);
  return {
    d,
    samples,
    at: legEnds.map((i) => samples[i].f),
    stops,
    box: { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) },
  };
}

function pointAt(route: Route, f: number): Pt {
  const s = route.samples;
  const v = Math.max(0, Math.min(1, f));
  let lo = 0;
  let hi = s.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (s[mid].f <= v) lo = mid;
    else hi = mid;
  }
  const a = s[lo];
  const b = s[hi];
  const k = b.f > a.f ? (v - a.f) / (b.f - a.f) : 0;
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
}

const sub = (a: Pt, b: Pt): Pt => ({ x: a.x - b.x, y: a.y - b.y });
const scaleBy = (a: Pt, k: number): Pt => ({ x: a.x * k, y: a.y * k });
const unit = (a: Pt): Pt => {
  const l = Math.hypot(a.x, a.y);
  return l > 1e-6 ? { x: a.x / l, y: a.y / l } : { x: 1, y: 0 };
};

/** Which way the route runs at a point. */
function tangentAt(route: Route, f: number): Pt {
  const a = pointAt(route, Math.max(0, Math.min(1, f) - 0.008));
  const b = pointAt(route, Math.min(1, Math.max(0, f) + 0.008));
  return unit(sub(b, a));
}

/** Off a point partway along a leg: the outside of its arc, where nothing else is drawn. */
function bulgeAt(route: Route, f: number): Pt {
  let k = 0;
  while (k < route.at.length - 2 && route.at[k + 1] < f) k++;
  const a = route.stops[k];
  const b = route.stops[k + 1];
  const p = pointAt(route, f);
  const out = sub(p, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  const t = tangentAt(route, f);
  const n = { x: -t.y, y: t.x };
  return n.x * out.x + n.y * out.y >= 0 ? n : scaleBy(n, -1);
}

/** The part of the world to show: the route with room for its labels, stretched to the box's shape. */
function viewBoxFor(route: Route, size: { w: number; h: number }) {
  const { x0, x1, y0, y1 } = route.box;
  const aspect = size.w / size.h;
  // Never closer than about 12px a dot step, so a short lane (Bogotá to Miami) still reads as a map, not a few large dots.
  let w = Math.max(36, size.w / 12, (x1 - x0) * 1.4 + 12);
  let h = Math.max(24, size.h / 12, (y1 - y0) * 1.3 + 8);
  if (w / h < aspect) w = h * aspect;
  else h = w / aspect;
  return { x: (x0 + x1) / 2 - w / 2, y: (y0 + y1) / 2 - h / 2, w, h };
}

/* ------------------------------------------------------------------ */
/* The journey and its four outcomes.                                   */
/* ------------------------------------------------------------------ */

const bare = (p: Place, lang: Lang) => (lang === "es" ? p.nameEs ?? p.name : p.name).split(/\s*[,(·]/)[0];

const OUTCOME_HREF: Record<Kind | "air-fees", string> = {
  warning: "/outcomes",
  rates: "/outcomes#carriers",
  fees: "/outcomes#demurrage",
  "air-fees": "/outcomes#audit",
  claim: "/outcomes#claims",
};

interface JourneyEvent {
  kind: Kind;
  /** Share of the route where it happens. */
  f: number;
  /** After the cargo has arrived. */
  after?: boolean;
  /** Which stop it shows beside: 0 origin, 1 hub, last destination; -1 for open sea or air. */
  stop: number;
  /** What happened on this journey, pinned to the map where it happened. */
  tag: string;
  title: string;
  /** What Suply does about it. */
  detail: string;
  href: string;
}

/** Halfway along the longest leg: out at sea, well away from any port. */
function longestLegMiddle(route: Route): number {
  let best = 0;
  for (let k = 1; k < route.at.length - 1; k++) if (route.at[k + 1] - route.at[k] > route.at[best + 1] - route.at[best]) best = k;
  return (route.at[best] + route.at[best + 1]) / 2;
}

function eventsFor(mode: "ocean" | "air", route: Route, names: string[], hasHub: boolean, lang: Lang): JourneyEvent[] {
  const es = lang === "es";
  const hub = hasHub ? names[1] : null;
  const last = route.stops.length - 1;
  const hubF = hasHub ? route.at[1] : 0;
  const prefix = es ? "/es" : "";
  const href = (k: keyof typeof OUTCOME_HREF) => prefix + OUTCOME_HREF[k];
  const warning: JourneyEvent = {
    kind: "warning",
    ...(mode === "ocean" ? { f: longestLegMiddle(route), stop: -1 } : { f: 0, stop: 0 }),
    tag:
      mode === "ocean"
        ? es ? "Temperatura en aumento en el mar" : "Temperature rising at sea"
        : es ? "Demasiado calor en la pista" : "Too warm on the tarmac",
    title: es ? "Evite la pérdida a tiempo" : "Stop the loss early",
    detail: es
      ? "Las lecturas se comparan con lo que necesita esta carga, no con un límite genérico. Su equipo se entera mientras el envío sigue en camino, con tiempo para actuar."
      : "Readings are checked against what this cargo needs, not a generic limit. Your team hears about it while the shipment is still moving, with time to act.",
    href: href("warning"),
  };
  const rates: JourneyEvent = {
    kind: "rates",
    ...(hub ? { f: hubF, stop: 1 } : mode === "ocean" ? { f: 0, stop: 0 } : { f: 0.5, stop: -1 }),
    tag:
      mode === "ocean"
        ? hub
          ? es ? `19 horas de espera en ${hub}` : `Held 19 hours at ${hub}`
          : es ? "Zarpó 19 horas tarde" : "Sailed 19 hours late"
        : hub
          ? es ? `Conexión perdida en ${hub}` : `Missed connection at ${hub}`
          : es ? "Vuelo con 5 horas de retraso" : "Flight 5 hours late",
    title: es ? "Negocie mejores tarifas" : "Negotiate better rates",
    detail: es
      ? "Cada demora se mide y se atribuye al transportista responsable. En una temporada, usted ve cómo rinde realmente cada transportista en sus rutas y lo lleva a la negociación de tarifas."
      : "Every delay is timed and put down to the carrier responsible. Over a season you see how each carrier really performs on your lanes, and take that into your rate talks.",
    href: href("rates"),
  };
  const fees: JourneyEvent = {
    kind: "fees",
    f: 1,
    stop: last,
    tag:
      mode === "ocean"
        ? es ? "6 días de demoras facturados" : "6 days' demurrage billed"
        : es ? "3 días de almacenaje facturados" : "3 days' storage billed",
    title:
      mode === "ocean"
        ? es ? "Reduzca demoras y detenciones" : "Cut demurrage & detention fees"
        : es ? "Recupere sobrecargos de flete" : "Recover freight overcharges",
    detail:
      mode === "ocean"
        ? es
          ? "Los tiempos de llegada, descarga y retiro se comparan con cada cargo de la factura. Si los días facturados no coinciden, la disputa está lista para enviar."
          : "Arrival, discharge and pick-up times are checked against every charge on the invoice. When the days billed don't match, the dispute is ready to send."
        : es
          ? "Cada cargo se compara con lo que realmente pasó: cuándo aterrizó la carga y cuándo se retiró. Si un cargo no cuadra, la disputa está lista para enviar."
          : "Each charge is checked against what really happened: when the cargo landed and when it was collected. When a charge doesn't add up, the dispute is ready to send.",
    href: href(mode === "ocean" ? "fees" : "air-fees"),
  };
  const claim: JourneyEvent = {
    kind: "claim",
    f: 1,
    after: true,
    stop: last,
    tag: es ? "Llega fuera de condición" : "Arrives out of condition",
    title: es ? "Recupere más en reclamos de carga" : "Recover more on cargo claims",
    detail: es
      ? "El registro muestra cuándo cambiaron las condiciones y quién tenía la carga en ese momento. Su expediente de reclamo está listo en minutos, dentro del plazo de aviso."
      : "The record shows when conditions changed and who had the cargo at the time. Your claim pack is ready in minutes, well inside the notice window.",
    href: href("claim"),
  };
  return [warning, rates, fees, claim].sort((a, b) => a.f - b.f || Number(a.after ?? 0) - Number(b.after ?? 0));
}

/** The visitor's progress through the pinned stretch: the shipment sets off after LEAD and arrives at LEAD + TRAVEL. */
const LEAD = 0.06;
const TRAVEL = 0.72;

function eventTimes(events: JourneyEvent[]): number[] {
  const out: number[] = [];
  events.forEach((e, i) => {
    const base = e.after ? 0.9 : LEAD + TRAVEL * e.f + 0.02;
    out.push(Math.min(0.97, Math.max(base, i ? out[i - 1] + 0.07 : 0)));
  });
  return out;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** The map's muted grey, and the soft edge that keeps place names legible on it. */
const MAP_BG = "#e6e6e4";
const NAME_HALO = `0 0 3px ${MAP_BG}, 0 0 6px ${MAP_BG}, 0 0 10px ${MAP_BG}`;

export interface JourneyOutcomesProps {
  /** The visitor's tailored view, or the worked example's. Needs an ocean or air lane. */
  view: PersonalView;
  /** The company's logo beside the lane, on a tailored page. */
  mark?: ReactNode;
  className?: string;
}

/**
 * One shipment's journey, origin to destination, and the four places on it
 * where Suply finds money: an early warning, a carrier's delay, a port's bill
 * and a claim. A panel stays pinned while the page scrolls: the shipment
 * travels the map on the right, and each outcome opens on the left as it's
 * reached, with what happened and what Suply does about it.
 */
export function JourneyOutcomes({ view, mark, className }: JourneyOutcomesProps) {
  const { lang } = useLang();
  const l: Lang = lang === "es" ? "es" : "en";
  const es = l === "es";
  const reduced = Boolean(useReducedMotion());
  const lane = view.lane;
  const mode = view.mode === "air" ? "air" : "ocean";

  const places = useMemo(() => {
    if (!lane) return null;
    let hub = lane.hub && lane.hub.key !== lane.origin.key && lane.hub.key !== lane.destination.key ? lane.hub : null;
    // A hub right beside either end (Busan on the way to Shanghai) would crowd its labels: the lane is drawn direct.
    if (hub) {
      const [a, h, b] = unwrap([lane.origin, hub, lane.destination]);
      const ah = Math.hypot(h.x - a.x, h.y - a.y);
      const hb = Math.hypot(b.x - h.x, b.y - h.y);
      if (Math.min(ah, hb) < 0.12 * (ah + hb)) hub = null;
    }
    return hub ? [lane.origin, hub, lane.destination] : [lane.origin, lane.destination];
  }, [lane]);
  const route = useMemo(() => (places ? buildRoute(places) : null), [places]);
  const names = useMemo(() => (places ?? []).map((p) => bare(p, l)), [places, l]);
  const hasHub = (places?.length ?? 0) === 3;
  const events = useMemo(() => (route ? eventsFor(mode, route, names, hasHub, l) : []), [route, mode, names, hasHub, l]);
  const times = useMemo(() => eventTimes(events), [events]);

  const wrapRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 720, h: 600 });
  const [reached, setReached] = useState(0);
  const travel = useMotionValue(0);
  const scale = useMotionValue(0.94);
  const { scrollY } = useScroll();

  // Without motion: the whole journey at once, every outcome found.
  useEffect(() => {
    if (!reduced) return;
    travel.set(1);
    scale.set(1);
    setReached(events.length);
  }, [reduced, travel, scale, events.length]);

  const measure = useCallback(() => {
    const wrap = wrapRef.current;
    const pin = pinRef.current;
    if (!wrap || !pin) return null;
    const w = wrap.getBoundingClientRect();
    const p = pin.getBoundingClientRect();
    return { w, p, span: w.height - p.height, top: parseFloat(getComputedStyle(pin).top) || 0 };
  }, []);

  const update = useCallback(() => {
    if (reduced) return;
    const m = measure();
    if (!m) return;
    const vh = window.innerHeight;
    // Settles to full size as it rises into place.
    const e = clamp01((vh - m.p.top) / Math.max(1, vh - m.top));
    scale.set(0.94 + 0.06 * e * e * (3 - 2 * e));
    // Then, once pinned, the scroll drives the journey.
    const j = m.span > 0 ? clamp01((m.p.top - m.w.top) / m.span) : 1;
    travel.set(clamp01((j - LEAD) / TRAVEL));
    const n = times.filter((t) => j >= t).length;
    setReached((prev) => (prev === n ? prev : n));
  }, [reduced, measure, scale, travel, times]);

  useMotionValueEvent(scrollY, "change", update);
  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [update]);

  /** An outcome picked from the list scrolls the journey to it, so the page and the panel never disagree. */
  const goTo = useCallback(
    (i: number) => {
      const m = measure();
      if (!m || reduced) return;
      const j = Math.min(1, times[i] + 0.02);
      scrollToTarget(Math.ceil(window.scrollY + m.w.top - m.top + j * m.span));
    },
    [measure, reduced, times],
  );

  useEffect(() => {
    const el = mapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width > 0 && height > 0) setSize({ w: width, h: height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  if (!route || !places) return null;
  const active = Math.max(0, reached - 1);
  const cargo = commodityNoun(view, l);
  const laneLabel = `${cargo.charAt(0).toUpperCase()}${cargo.slice(1)} · ${names[0]} → ${names[names.length - 1]}`;
  const intro = es
    ? "Cuatro puntos de este trayecto donde suele perderse dinero, y lo que hace Suply en cada uno."
    : "Four points on this journey where money is usually lost, and what Suply does at each one.";
  const laneRow = (
    <div className="flex items-center justify-between gap-4">
      <p className="flex min-w-0 items-center gap-3 text-[1rem] font-medium leading-snug tracking-[-0.01em] text-ink md:text-[1.125rem]">
        {mark && <span className="inline-flex shrink-0">{mark}</span>}
        <span className="text-balance">{laneLabel}</span>
      </p>
      <span className="inline-flex h-8 shrink-0 items-center gap-2 rounded-full bg-gray-5 px-2.5 text-[0.8125rem] text-ink md:px-3.5">
        {mode === "air" ? <Plane className="h-3.5 w-3.5" aria-hidden /> : <Ship className="h-3.5 w-3.5" aria-hidden />}
        <span className="sr-only md:not-sr-only">{mode === "air" ? (es ? "Carga aérea" : "Air freight") : es ? "Carga marítima" : "Ocean freight"}</span>
      </span>
    </div>
  );

  return (
    <div className={cn("relative", className)}>
      {/* Phones and tablets show one outcome at a time: the four in full, for screen readers. */}
      {!reduced && (
        <ul className="sr-only lg:hidden">
          {events.map((ev) => (
            <li key={ev.kind}>
              {ev.title}. {ev.tag}. {ev.detail}
            </li>
          ))}
        </ul>
      )}
      <div ref={wrapRef} className={cn("relative", !reduced && "h-[300vh] lg:h-[320vh]")}>
        {/* Pinned below the header, centred in the screen where there's room. */}
        <div ref={pinRef} className={cn("container-x", !reduced && "sticky top-[4.75rem] lg:top-[max(5.5rem,calc(50svh_-_23rem))]")}>
          <motion.div
            style={{ scale }}
            className={cn(
              "flex flex-col gap-2 rounded-[2rem] bg-white p-2 will-change-transform md:p-2.5 lg:grid lg:grid-cols-12 lg:grid-rows-[minmax(0,1fr)] lg:gap-3 lg:p-3",
              reduced ? "lg:min-h-[44rem]" : "h-[calc(100svh_-_9.75rem)] lg:h-[min(46rem,calc(100svh_-_7rem))]",
            )}
          >
            {/* The lane, and the four outcomes found along it */}
            <div className={cn("min-h-0 flex-col px-3 pb-4 pt-4 lg:col-span-5 lg:flex lg:px-4 lg:pt-5 xl:px-6 xl:pt-7", reduced ? "flex" : "hidden")}>
              {laneRow}
              <p className="mt-3 max-w-[30rem] text-pretty text-[0.9375rem] leading-relaxed text-gray-60 xl:text-[1rem]">{intro}</p>
              <OutcomeList events={events} reached={reached} reduced={reduced} onPick={goTo} lang={l} />
            </div>
            {!reduced && <div className="px-2 pt-2 md:px-3 lg:hidden">{laneRow}</div>}

            <div
              ref={mapRef}
              className={cn("relative isolate min-h-0 flex-1 overflow-hidden rounded-[1.5rem] lg:col-span-7", reduced && "min-h-[22rem] lg:min-h-0")}
              style={{ backgroundColor: MAP_BG }}
            >
              <JourneyMap
                route={route}
                size={size}
                names={names}
                events={events}
                reached={reached}
                active={active}
                travel={travel}
                mode={mode}
                reduced={reduced}
              />
            </div>

            {!reduced && <OutcomeCard events={events} reached={reached} active={active} lang={l} />}
          </motion.div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

type Side = "r" | "l";

function JourneyMap({
  route,
  size,
  names,
  events,
  reached,
  active,
  travel,
  mode,
  reduced,
}: {
  route: Route;
  size: { w: number; h: number };
  names: string[];
  events: JourneyEvent[];
  reached: number;
  active: number;
  travel: MotionValue<number>;
  mode: "ocean" | "air";
  reduced: boolean;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [dots, setDots] = useState("");
  useEffect(() => setDots(worldDots()), []);
  const vb = viewBoxFor(route, size);
  /** Map units per screen pixel, so lines keep the same weight however far the map is zoomed. */
  const px = vb.w / size.w;
  const pctX = (x: number) => ((x - vb.x) / vb.w) * 100;
  const pctY = (y: number) => ((y - vb.y) / vb.h) * 100;
  const left = useTransform(travel, (v) => `${pctX(pointAt(route, v).x)}%`);
  const top = useTransform(travel, (v) => `${pctY(pointAt(route, v).y)}%`);
  const drawn = useTransform(travel, (v) => Math.max(0.0001, v));

  // Each place on the map, with the outcomes found there. Open-sea or in-flight outcomes get a pin of their own.
  const pins = useMemo(() => {
    const last = route.stops.length - 1;
    const list: { key: string; at: Pt; name: string | null; idx: number[]; free: Pt }[] = route.stops.map((p, i) => ({
      key: `stop-${i}`,
      at: p,
      name: names[i] ?? null,
      idx: [],
      // Away from the legs that meet here: behind the start, beyond the end, outside the bend at a hub.
      free:
        i === 0
          ? scaleBy(tangentAt(route, 0), -1)
          : i === last
            ? tangentAt(route, 1)
            : unit(sub(scaleBy(tangentAt(route, route.at[i] - 0.004), 1), tangentAt(route, route.at[i] + 0.004))),
    }));
    events.forEach((ev, i) => {
      if (ev.stop >= 0) list[Math.min(ev.stop, list.length - 1)].idx.push(i);
      else list.push({ key: `ev-${i}`, at: pointAt(route, ev.f), name: null, idx: [i], free: bulgeAt(route, ev.f) });
    });
    return list;
  }, [route, names, events]);

  const wraps = vb.x < 0 || vb.x + vb.w > WORLD_DOT_COLS;
  const rows = WORLD_DOT_ROWS.length;
  // A phone-width map spells out only the latest finding.
  const phone = size.w < 560;

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <svg viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        {wraps && (
          <defs>
            <clipPath id={`${uid}-w`}>
              <rect x={-400} y={-50} width={399.75} height={rows + 100} />
            </clipPath>
            <clipPath id={`${uid}-e`}>
              <rect x={WORLD_DOT_COLS - 0.25} y={-50} width={400} height={rows + 100} />
            </clipPath>
          </defs>
        )}
        <g className="transition-opacity duration-1000" style={{ opacity: dots ? 1 : 0 }} fill="none" stroke="#070707" strokeOpacity={0.17} strokeWidth={0.5} strokeLinecap="round">
          <path d={dots} />
          {/* Past either edge of the map, the world carries on. */}
          {wraps && (
            <>
              <g clipPath={`url(#${uid}-w)`}>
                <path d={dots} transform="translate(-180 0)" />
              </g>
              <g clipPath={`url(#${uid}-e)`}>
                <path d={dots} transform="translate(180 0)" />
              </g>
            </>
          )}
        </g>
        <path d={route.d} fill="none" stroke="#070707" strokeOpacity={0.3} strokeWidth={1.5 * px} strokeDasharray={`${3 * px} ${5 * px}`} strokeLinecap="round" />
        <motion.path
          d={route.d}
          fill="none"
          stroke="#070707"
          strokeWidth={2.5 * px}
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ pathLength: drawn }}
        />
      </svg>

      {pins.map((pin) => {
        const x = pctX(pin.at.x);
        const y = pctY(pin.at.y);
        // Labels go where the route isn't, unless that side has no room for them.
        const roomL = (x / 100) * size.w;
        const roomR = size.w - roomL;
        const roomU = (y / 100) * size.h;
        const roomD = size.h - roomU;
        const need = phone ? 170 : 240;
        // Height of what's shown beside the pin: its name and, on a phone, only the latest finding.
        const shown = pin.idx.filter((i) => i < reached && (!phone || i === active)).length;
        const needV = 36 + shown * 36;
        let side: Side = pin.free.x >= 0 ? "r" : "l";
        let vert: "u" | "c" | "d" = pin.free.y > 0.6 ? "d" : pin.free.y < -0.6 ? "u" : "c";
        const cramped = side === "r" ? roomR < need && roomL > roomR : roomL < need && roomR > roomL;
        if (cramped) {
          // No room on the open side: go above or below instead, on the side away from the route.
          side = side === "r" ? "l" : "r";
          if (vert === "c") vert = pin.free.y <= 0 ? "u" : "d";
        }
        if (vert === "u" && roomU < needV) vert = "d";
        if (vert === "d" && roomD < needV) vert = "u";
        const clear = pin.name ? "1.75rem" : "1rem";
        const along = vert === "c" ? (side === "r" ? clear : `-${clear}`) : side === "r" ? "-0.375rem" : "0.375rem";
        const across = vert === "c" ? (pin.name ? "-0.5rem" : "-50%") : vert === "d" ? clear : `calc(-100% - ${clear})`;
        const found = pin.idx.filter((i) => i < reached);
        const lit = found.length > 0;
        return (
          <div key={pin.key} className="absolute" style={{ left: `${x}%`, top: `${y}%` }}>
            {pin.idx.includes(active) && reached > 0 && !reduced && (
              <span className="absolute -left-4 -top-4 h-8 w-8 animate-ping-slow rounded-full bg-warning/40" />
            )}
            {pin.name ? (
              <span
                className={cn(
                  "absolute -left-[0.3125rem] -top-[0.3125rem] block h-2.5 w-2.5 rounded-full border-2 transition-colors duration-500",
                  lit ? "border-ink bg-warning" : "border-ink bg-white",
                )}
              />
            ) : (
              <AnimatePresence>
                {lit && (
                  <motion.span
                    initial={reduced ? false : { scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.5, ease: EASE_EXPO }}
                    className="absolute -left-[0.3125rem] -top-[0.3125rem] block h-2.5 w-2.5 rounded-full border-2 border-ink bg-warning"
                  />
                )}
              </AnimatePresence>
            )}
            <div
              className={cn(
                "absolute top-0 flex w-max max-w-[15.5rem] gap-1.5 md:max-w-[17rem]",
                side === "r" ? "left-0 items-start" : "right-0 items-end",
                vert === "u" ? "flex-col-reverse" : "flex-col",
              )}
              style={{ transform: `translate(${along}, ${across})` }}
            >
              {pin.name && (
                <span className="text-[0.75rem] leading-none text-gray-60 md:text-[0.8125rem]" style={{ textShadow: NAME_HALO }}>
                  {pin.name}
                </span>
              )}
              <AnimatePresence initial={false}>
                {found.map((i) => (
                  <motion.span
                    key={events[i].kind}
                    initial={reduced ? false : { opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5, ease: EASE_EXPO }}
                    className={cn(
                      "items-center gap-2 rounded-[0.875rem] bg-white py-1.5 pl-2.5 pr-3.5 text-[0.8125rem] leading-tight text-ink shadow-[0_10px_30px_-12px_rgba(7,7,7,0.3)] md:text-[0.875rem]",
                      !phone || i === active ? "flex" : "hidden",
                    )}
                  >
                    <span className="h-2 w-2 shrink-0 rounded-full bg-warning" />
                    {events[i].tag}
                  </motion.span>
                ))}
              </AnimatePresence>
            </div>
          </div>
        );
      })}

      {/* The shipment */}
      <motion.span
        className="absolute -ml-4 -mt-4 flex h-8 w-8 items-center justify-center rounded-full bg-ink text-white shadow-[0_0_0_6px_rgba(7,7,7,0.08)] md:-ml-[1.125rem] md:-mt-[1.125rem] md:h-9 md:w-9"
        style={{ left, top }}
      >
        {mode === "air" ? <Plane className="h-3.5 w-3.5" /> : <Ship className="h-3.5 w-3.5" />}
      </motion.span>
    </div>
  );
}

/* ------------------------------------------------------------------ */

/** An outcome's place in the journey: its number until it's reached, then a tick. */
function Step({ n, lit }: { n: number; lit: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[0.8125rem] tabular-nums transition-colors duration-500",
        lit ? "bg-signal text-ink" : "border border-gray-30 text-gray-50",
      )}
    >
      {lit ? <Check className="h-3.5 w-3.5" strokeWidth={2.75} /> : n}
    </span>
  );
}

const learnMore = (lang: Lang) => (lang === "es" ? "Saber más" : "Learn more");

/** Beside the map on a wide screen: the four outcomes, the latest one open with what happened and what Suply does. */
function OutcomeList({
  events,
  reached,
  reduced,
  onPick,
  lang,
}: {
  events: JourneyEvent[];
  reached: number;
  reduced: boolean;
  onPick: (i: number) => void;
  lang: Lang;
}) {
  return (
    <ol className="mt-6 border-t border-gray-10 xl:mt-8">
      {events.map((ev, i) => {
        const lit = i < reached;
        const open = reduced || i === reached - 1;
        const head = (
          <>
            <Step n={i + 1} lit={lit} />
            <span
              className={cn(
                "text-[1.0625rem] font-medium leading-snug tracking-[-0.01em] transition-colors duration-500 xl:text-[1.125rem]",
                lit ? "text-ink" : "text-gray-50 group-hover:text-ink",
              )}
            >
              {ev.title}
            </span>
          </>
        );
        return (
          <li key={ev.kind} className="border-b border-gray-10" aria-current={!reduced && open ? "step" : undefined}>
            {reduced ? (
              <div className="flex items-center gap-3.5 py-4">{head}</div>
            ) : (
              <button type="button" onClick={() => onPick(i)} className="group flex w-full items-center gap-3.5 py-3.5 text-left xl:py-4">
                {head}
              </button>
            )}
            <AnimatePresence initial={false}>
              {open && (
                <motion.div
                  key="detail"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.55, ease: EASE_EXPO }}
                  className="overflow-hidden"
                >
                  <div className="pb-5 pl-[2.625rem]">
                    <p className="inline-flex items-center gap-2 rounded-full bg-gray-5 py-1.5 pl-2.5 pr-3 text-[0.8125rem] leading-tight text-ink">
                      <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-warning" />
                      {ev.tag}
                    </p>
                    <p className="mt-3 max-w-[30rem] text-pretty text-[0.9375rem] leading-relaxed text-gray-60 xl:text-[1rem]">{ev.detail}</p>
                    <SmartLink href={ev.href} className="group/more mt-3 inline-flex items-center gap-2 text-[0.875rem] font-medium text-ink">
                      {learnMore(lang)}
                      <Arrow className="h-3 w-3 transition-transform duration-300 group-hover/more:translate-x-0.5" />
                    </SmartLink>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            {!open && (
              <p className="sr-only">
                {ev.tag}. {ev.detail}
              </p>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/** Below the map on phones and tablets: the latest outcome, with the four as dots. */
function OutcomeCard({ events, reached, active, lang }: { events: JourneyEvent[]; reached: number; active: number; lang: Lang }) {
  const ev = events[active];
  return (
    <div className="lg:hidden" aria-hidden>
      <div className="mb-2 mt-1 flex justify-center gap-1.5">
        {events.map((e, i) => (
          <span key={e.kind} className={cn("h-1.5 rounded-full transition-all duration-500", i < reached ? "w-5 bg-ink" : "w-1.5 bg-gray-30")} />
        ))}
      </div>
      <div className="grid">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div
            key={ev.kind}
            className="rounded-[1.5rem] bg-gray-5 p-4 [grid-area:1/1] md:p-5"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            <div className="flex items-center gap-3">
              <Step n={active + 1} lit={reached > 0} />
              <span className="min-w-0 flex-1 text-[1rem] font-medium leading-snug tracking-[-0.01em] text-ink">{ev.title}</span>
              <SmartLink
                href={ev.href}
                tabIndex={-1}
                aria-label={`${learnMore(lang)}: ${ev.title}`}
                className="pointer-events-auto icon-btn h-8 w-8 shrink-0 border border-gray-20 bg-white text-ink"
              >
                <Arrow className="h-3 w-3" />
              </SmartLink>
            </div>
            <p className="mt-2.5 text-[0.875rem] leading-relaxed text-gray-60">{ev.detail}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
