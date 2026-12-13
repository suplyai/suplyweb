import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type AnimationPlaybackControls,
  type MotionStyle,
  type MotionValue,
} from "framer-motion";
import { Check, Plane, Ship } from "lucide-react";
import { useLang } from "@/i18n/LangContext";
import { cn } from "@/lib/utils";
import { EASE, EASE_EXPO } from "@/components/site/motion";
import { Arrow, SmartLink } from "@/components/site/primitives";
import { scrollToTarget } from "@/components/site/SmoothScroll";
import { holdHeader } from "@/components/site/SiteHeader";
import aviancaIcon from "@/assets/compat/avianca.png";
import unitedIcon from "@/assets/compat/united-airlines.png";
import { worldDots } from "@/components/explainers/VoyageMap";
import { WORLD_DOT_COLS, WORLD_DOT_ROWS } from "@/lib/voyageMap";
import { countryName, type Place } from "@/personalisation/geo";
import type { PersonalView } from "@/personalisation/resolve";
import { capitalise, commodityNoun } from "@/personalisation/labels";
import type { Assumptions } from "@/savings/model";
import { JourneyReceipt } from "./JourneyReceipt";
import { JOURNEY_IN, OPENING_VH, PrologueColumn, PrologueSheet, PrologueStage, PrologueSwitch, prologueSummary } from "./JourneyPrologue";

type Lang = "en" | "es";
type Kind = "warning" | "fees" | "quality" | "claim" | "learn" | "rates";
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

type ViewBox = { x: number; y: number; w: number; h: number };

/** How much closer the port view is than the whole route. */
const PORT_ZOOM = 2.6;

/**
 * Close in on the arrival port, where the bill, the buyer and the claim all
 * play out. The port sits back from the middle, on the side the route comes
 * in from, so the findings beside it have room on the other side.
 */
function portViewBoxFor(route: Route, size: { w: number; h: number }, whole: ViewBox): ViewBox {
  const end = route.stops[route.stops.length - 1];
  const ahead = tangentAt(route, 1);
  const w = Math.max(whole.w / PORT_ZOOM, size.w / 30);
  const h = w / (size.w / size.h);
  const phone = size.w < 560;
  const ax = ahead.x >= 0 ? (phone ? 0.2 : 0.38) : phone ? 0.8 : 0.62;
  // Findings stack below the port, or above it when the route arrives heading north.
  const ay = ahead.y < -0.6 ? 0.66 : ahead.y > 0.6 ? 0.3 : 0.4;
  return { x: end.x - w * ax, y: end.y - h * ay, w, h };
}

/** Partway between two views: the centre moves evenly and the zoom changes at a steady rate. */
function between(a: ViewBox, b: ViewBox, t: number): ViewBox {
  const w = a.w * Math.pow(b.w / a.w, t);
  const h = a.h * Math.pow(b.h / a.h, t);
  const cx = a.x + a.w / 2 + (b.x + b.w / 2 - a.x - a.w / 2) * t;
  const cy = a.y + a.h / 2 + (b.y + b.h / 2 - a.y - a.h / 2) * t;
  return { x: cx - w / 2, y: cy - h / 2, w, h };
}

/** The land at twice the detail, one bit array per half-row, decoded once for every map on the page. */
let fineBits: Uint8Array[] | null = null;
let fineLoad: Promise<Uint8Array[]> | null = null;
function loadFineLand() {
  return (fineLoad ??= import("@/lib/voyageMapFine").then(({ FINE_DOT_ROWS }) => {
    fineBits = FINE_DOT_ROWS.map((row) => Uint8Array.from(atob(row), (ch) => ch.charCodeAt(0)));
    return fineBits;
  }));
}

/**
 * The dots between the coarse ones inside part of the map: the detail that
 * appears as the map closes in. Coarse dots are left out, since the world map
 * already draws them. Columns wrap round the globe, so any stretch of map works.
 */
function fineDots(bits: Uint8Array[], box: ViewBox): string {
  let d = "";
  const r0 = Math.max(0, Math.floor(box.y * 2));
  const r1 = Math.min(bits.length - 1, Math.ceil((box.y + box.h) * 2));
  for (let r = r0; r <= r1; r++) {
    const off = r % 2 ? 0.25 : 0;
    const row = bits[r];
    const c1 = Math.ceil((box.x + box.w - off) * 2);
    for (let c = Math.floor((box.x - off) * 2); c <= c1; c++) {
      // On the coarse grid: even half-rows, on every other column, alternating row by row.
      if (r % 2 === 0 && (((c - r / 2) % 2) + 2) % 2 === 0) continue;
      const k = (((c - 56) % 360) + 360) % 360;
      if ((row[k >> 3] >> (7 - (k & 7))) & 1) d += `M${c / 2 + off} ${r / 2}h0`;
    }
  }
  return d;
}

/* ------------------------------------------------------------------ */
/* The journey and its four outcomes.                                   */
/* ------------------------------------------------------------------ */

const bare = (p: Place, lang: Lang) => (lang === "es" ? p.nameEs ?? p.name : p.name).split(/\s*[,(·]/)[0];

type OutcomeLink = Kind | "air-fees";
const OUTCOME_HREF: Record<OutcomeLink, string> = {
  warning: "/outcomes",
  fees: "/outcomes#demurrage",
  "air-fees": "/outcomes#audit",
  quality: "/outcomes#deductions",
  claim: "/outcomes#claims",
  learn: "/outcomes#learn",
  rates: "/outcomes#carriers",
};

interface JourneyEvent {
  kind: Kind;
  /** Share of the route where it happens. */
  f: number;
  /** After the cargo has arrived: looking back on the journey. */
  after?: boolean;
  /** Which stop it shows beside: 0 origin, 1 hub, last destination; -1 for open sea or air. */
  stop: number;
  /** What happened on this journey, pinned to the map where it happened. */
  tag: string;
  title: string;
  /** What Suply does about it. */
  detail: string;
  href: string;
  /** Carriers whose service it weighs up, each shown by its icon. */
  carriers?: Carrier[];
}

/** A carrier by its icon: `fill` for an icon that is its own coloured tile, drawn to the edge of the circle. */
interface Carrier {
  name: string;
  icon: string;
  fill?: boolean;
}

/** The carriers the rates outcome weighs up: lines and airlines a visitor will know. */
const CARRIERS: Record<"ocean" | "air", Carrier[]> = {
  ocean: [
    { name: "Maersk", icon: "/maersk-favicon.png", fill: true },
    { name: "MSC", icon: "/msc-com-brandmark.svg" },
  ],
  air: [
    { name: "Avianca", icon: aviancaIcon },
    { name: "United", icon: unitedIcon, fill: true },
  ],
};

/**
 * The outcomes in the order a shipment meets them: a problem caught on the
 * way, the bill at the port, the buyer's view of the cargo, the claim, and
 * then, looking back, what the journey teaches and what it's worth at the
 * next rate talks.
 */
function eventsFor(mode: "ocean" | "air", route: Route, names: string[], hasHub: boolean, lang: Lang): JourneyEvent[] {
  const es = lang === "es";
  const hub = hasHub ? names[1] : null;
  const last = route.stops.length - 1;
  const prefix = es ? "/es" : "";
  const href = (k: OutcomeLink) => prefix + OUTCOME_HREF[k];
  const ocean = mode === "ocean";
  // By sea, the cargo is most at risk in port, waiting for its next vessel: at the
  // transshipment hub, or at the port of loading on a direct sailing.
  const port = hub ?? names[0];
  return [
    {
      kind: "warning",
      ...(ocean && hub ? { f: route.at[1], stop: 1 } : { f: 0, stop: 0 }),
      tag: ocean
        ? es ? `Temperatura en aumento en ${port}` : `Temperature rising at ${port}`
        : es ? "Demasiado calor en la pista" : "Too warm on the tarmac",
      title: es ? "Evite la pérdida a tiempo" : "Stop the loss early",
      detail: es
        ? "Las lecturas se comparan con lo que necesita esta carga, no con un límite genérico. Su equipo se entera mientras el envío sigue en camino, con tiempo para actuar."
        : "Readings are checked against what this cargo needs, not a generic limit. Your team hears about it while the shipment is still moving, with time to act.",
      href: href("warning"),
    },
    {
      kind: "fees",
      f: 1,
      stop: last,
      tag: ocean
        ? es ? "6 días de demoras facturados" : "6 days' demurrage billed"
        : es ? "3 días de almacenaje facturados" : "3 days' storage billed",
      title: ocean
        ? es ? "Reduzca demoras y detenciones" : "Cut demurrage & detention fees"
        : es ? "Recupere sobrecargos de flete" : "Recover freight overcharges",
      detail: ocean
        ? es
          ? "Los tiempos reales de llegada, descarga y retiro se comparan con cada cargo de la factura. Si los días facturados no coinciden, la disputa está lista para enviar."
          : "The real arrival, discharge and pick-up times are checked against every charge on the invoice. When the days billed don't match, the dispute is ready to send."
        : es
          ? "Cada cargo se compara con lo que realmente pasó: cuándo aterrizó la carga y cuándo se retiró. Si un cargo no cuadra, la disputa está lista para enviar."
          : "Each charge is checked against what really happened: when the cargo landed and when it was collected. When a charge doesn't add up, the dispute is ready to send.",
      href: href(ocean ? "fees" : "air-fees"),
    },
    {
      kind: "quality",
      f: 1,
      after: true,
      stop: last,
      tag: es ? "Calidad disputada a la llegada" : "Quality disputed on arrival",
      title: es ? "Resuelva disputas de calidad" : "Settle quality disputes",
      detail: es
        ? "Ambas partes de la venta ven el mismo registro, junto a sus términos: si las condiciones se mantuvieron en rango y de quién era el riesgo en ese momento. La disputa se resuelve con evidencia, no con la palabra de nadie."
        : "Both sides of the sale see the same record, set against its terms: whether conditions stayed in range, and whose risk it was at the time. The dispute is settled on evidence, not on anyone's word.",
      href: href("quality"),
    },
    {
      kind: "claim",
      f: 1,
      after: true,
      stop: last,
      tag: es ? "Reclamo abierto por el daño" : "Claim opened for the damage",
      title: es ? "Recupere más en reclamos de carga" : "Recover more on cargo claims",
      detail: es
        ? "Nuestra inteligencia muestra cuándo cambiaron las condiciones, por cuánto tiempo y quién tenía la carga, y controla los plazos de aviso. Su expediente de reclamo está listo en minutos, con evidencia que transportistas y aseguradoras toman en serio."
        : "Our intelligence shows when conditions changed, for how long and who had the cargo, and keeps track of the notice deadlines. Your claim pack is ready in minutes, with evidence carriers and insurers act on.",
      href: href("claim"),
    },
    {
      kind: "learn",
      f: 0,
      after: true,
      stop: 0,
      tag: es ? "Lecciones para el próximo envío" : "Lessons for the next shipment",
      title: es ? "Aprenda de cada envío" : "Learn from every shipment",
      detail: es
        ? "Cada trayecto muestra dónde y por qué su carga perdió calidad y dinero: en qué etapa, en qué lugar, en manos de quién. En una temporada, le dice qué rutas, transbordos y prácticas cambiar."
        : "Every journey shows where and why your cargo lost quality and money: at which stage, in which place, in whose hands. Over a season, it tells you which routes, transfers and practices to change.",
      href: href("learn"),
    },
    {
      kind: "rates",
      after: true,
      carriers: CARRIERS[ocean ? "ocean" : "air"],
      ...(hub ? { f: route.at[1], stop: 1 } : ocean ? { f: 0, stop: 0 } : { f: 0.5, stop: -1 }),
      tag: ocean
        ? hub
          ? es ? `19 horas de espera en ${hub}` : `Held 19 hours at ${hub}`
          : es ? "Zarpó 19 horas tarde" : "Sailed 19 hours late"
        : hub
          ? es ? `Conexión perdida en ${hub}` : `Missed connection at ${hub}`
          : es ? "Vuelo con 5 horas de retraso" : "Flight 5 hours late",
      title: es ? "Negocie mejores tarifas y servicio" : "Negotiate better rates and service",
      detail: es
        ? "Cada demora se mide y se atribuye al proveedor responsable. En una temporada, usted ve cómo rinde realmente cada transportista y agente de carga en sus rutas, y lo lleva a la mesa de negociación."
        : "Every delay is timed and put down to the provider responsible. Over a season you see how each carrier and forwarder really performs on your lanes, and take that to the negotiating table.",
      href: href("rates"),
    },
  ];
}

/**
 * The old way comes first: the opening stretch of the pinned panel (vh), and
 * the panel's whole scroll on phones and tablets and on a wide screen (vh,
 * as in the wrapper's height). The journey keeps the rest, as it always had.
 */
const WRAP_VH = { narrow: 684, wide: 724 };

/** The visitor's progress through the journey's stretch, on a wide screen: the outcomes on the way are timed as if the shipment set off at LEAD and arrived at LEAD + TRAVEL. */
const LEAD = 0.05;
const TRAVEL = 0.5;

/** When each outcome is reached: on the way where it happens, then the ones after arrival spread over the rest. */
function eventTimes(events: JourneyEvent[]): number[] {
  const afterCount = events.filter((e) => e.after).length;
  const start = LEAD + TRAVEL + 0.1;
  const step = afterCount > 1 ? (0.95 - start) / (afterCount - 1) : 0;
  let k = 0;
  const out: number[] = [];
  events.forEach((e, i) => {
    const base = e.after ? start + step * k++ : LEAD + TRAVEL * e.f + 0.02;
    out.push(Math.min(0.97, Math.max(base, i ? out[i - 1] + 0.06 : 0)));
  });
  return out;
}

/**
 * On phones and tablets one outcome shows at a time, so each gets an even
 * share of the stretch: none waits through the whole voyage, and the ones at
 * port no longer race past.
 */
function evenTimes(events: JourneyEvent[]): number[] {
  const first = 0.16;
  const last = 0.9;
  const n = events.length;
  return events.map((_, i) => (n > 1 ? first + (i * (last - first)) / (n - 1) : first));
}

/**
 * How far the shipment has travelled at each point of the stretch, with even
 * pacing: it reaches each outcome on the way just as that outcome opens, and
 * has arrived before the first one after arrival.
 */
function travelKeys(events: JourneyEvent[], times: number[]): [number, number][] {
  const keys: [number, number][] = [[0.03, 0]];
  events.forEach((e, i) => {
    if (e.after) return;
    const v = Math.max(e.f, keys[keys.length - 1][1]);
    keys.push([times[i], v]);
    // At a port on the way the cargo waits for its next vessel, and that's where the trouble starts: it stays a while.
    if (e.stop > 0 && v < 1) {
      const next = times.find((t, k) => k > i && t > times[i]) ?? 0.97;
      keys.push([times[i] + Math.min(0.05, (next - times[i]) / 2), v]);
    }
  });
  if (keys[keys.length - 1][1] < 1) {
    const after = events.findIndex((e) => e.after);
    keys.push([after >= 0 ? times[after] : 0.97, 1]);
  }
  return keys;
}

/** Reads the shipment's progress off those keys, in a straight line between them. */
function along(keys: [number, number][], j: number): number {
  if (j <= keys[0][0]) return keys[0][1];
  for (let k = 1; k < keys.length; k++) {
    const [t0, v0] = keys[k - 1];
    const [t1, v1] = keys[k];
    if (j <= t1) return t1 > t0 ? v0 + ((v1 - v0) * (j - t0)) / (t1 - t0) : v1;
  }
  return keys[keys.length - 1][1];
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => v * v * (3 - 2 * v);

/** The map's muted grey, and the soft edge that keeps place names legible on it. */
const MAP_BG = "#e6e6e4";
const NAME_HALO = `0 0 3px ${MAP_BG}, 0 0 6px ${MAP_BG}, 0 0 10px ${MAP_BG}`;

/**
 * The panel's size as it rises into place: the page's content width at
 * first, then most of the screen, framed by a margin, once it's pinned.
 */
function panelSize(vw: number, vh: number, e: number) {
  const wide = vw >= 1024;
  const pad = vw < 768 ? 16 : 24;
  const from = { w: Math.min(vw, 1328) - 2 * pad, h: wide ? Math.min(736, vh - 112) : vh - 156 };
  // Wide rather than tall: tall enough for the outcomes beside it, and no taller.
  const toW = Math.min(vw - 48, 2240);
  const to = wide ? { w: toW, h: Math.min(vh - 40, Math.max(800, toW / 2.1), 920) } : { w: vw - 16, h: vh - 84 };
  return { w: from.w + (to.w - from.w) * e, h: from.h + (to.h - from.h) * e };
}

export interface JourneyOutcomesProps {
  /** The visitor's tailored view, or the worked example's. Needs an ocean or air lane. */
  view: PersonalView;
  /** The company's logo, on a tailored page: shown with its name above the lane. */
  mark?: ReactNode;
  /** A smaller logo for the receipt at the end. */
  receiptMark?: ReactNode;
  /** Loads a year and the visitor's own figures, for the receipt of savings at the end: the calculator's numbers. */
  savings: { shipments: number; assumptions?: Assumptions };
  className?: string;
}

/**
 * One shipment's journey, origin to destination, and the places on it where
 * Suply protects its value: a problem caught on the way, the bill at the
 * port, the buyer's view of the cargo and the claim, then what the journey
 * teaches and what it's worth at the next rate talks. It opens on the old
 * way: the logger's spreadsheet where the map will be, and the carrier sites
 * piling up where the outcomes will be, until a scan line wipes the sheet
 * away to the map. The panel grows as it scrolls in and stays pinned while
 * the shipment travels the map; each outcome opens beside it as it's
 * reached. Then, as the page moves on, a receipt of the savings found prints
 * out from under the map.
 */
export function JourneyOutcomes({ view, mark, receiptMark, savings, className }: JourneyOutcomesProps) {
  const { lang } = useLang();
  const l: Lang = lang === "es" ? "es" : "en";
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
  // The carrier sites in the opening name the same places as the lane.
  const portalPlaces = useMemo(
    () => ({ from: names[0] ?? "", via: hasHub ? names[1] : null, to: names[names.length - 1] ?? "" }),
    [names, hasHub],
  );
  const events = useMemo(() => (route ? eventsFor(mode, route, names, hasHub, l) : []), [route, mode, names, hasHub, l]);
  // The receipt tells the journey in the order it happened: what went on along the way, then the arrival and after.
  const receiptLines = useMemo(() => {
    const onTheWay = events.filter((e) => e.kind === "warning" || e.kind === "rates").sort((a, b) => a.f - b.f);
    const after = (["fees", "quality", "claim", "learn"] as const).flatMap((k) => events.filter((e) => e.kind === k));
    return [...onTheWay, ...after].map((e) => ({ kind: e.kind, tag: e.tag }));
  }, [events]);
  // Phones and tablets show one outcome at a time: they're paced evenly, and the header is kept clear.
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023.98px)");
    const on = () => setNarrow(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  const times = useMemo(() => (narrow ? evenTimes(events) : eventTimes(events)), [events, narrow]);
  const keys = useMemo(() => travelKeys(events, times), [events, times]);

  const wrapRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const [reached, setReached] = useState(0);
  const travel = useMotionValue(0);
  /** The visitor's way through the opening, the old way, from 0 to 1. */
  const pro = useMotionValue(0);
  // The journey's own content comes in as the sheet is wiped away, and can't be clicked before.
  const journeyIn = useTransform(pro, [...JOURNEY_IN], [0, 1]);
  const journeyY = useTransform(pro, [...JOURNEY_IN], [16, 0]);
  const journeyHit = useTransform(pro, (v) => (v >= JOURNEY_IN[1] ? "auto" : "none"));
  /** The opening's share of the pinned scroll. */
  const opening = OPENING_VH / ((narrow ? WRAP_VH.narrow : WRAP_VH.wide) - 100);
  /** How far the panel has moved on since it unpinned (px): negative while it's still pinned. The receipt prints from this. */
  const released = useMotionValue(0);
  // Before the page measures itself: the content width, as the page lays it out.
  const width = useMotionValue<string>("min(100% - 2rem, 80rem)");
  const height = useMotionValue<string>("min(46rem, 100svh - 7rem)");
  const { scrollY } = useScroll();

  // Without motion: the whole journey at once, every outcome found.
  useEffect(() => {
    if (!reduced) return;
    travel.set(1);
    pro.set(1);
    setReached(events.length);
  }, [reduced, travel, pro, events.length]);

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
    // A phone's address bar comes and goes as the page scrolls. The pinned frame is the small
    // viewport, which doesn't, so the panel is sized to that and never jumps.
    const vh = narrow ? m.p.height : window.innerHeight;
    const vw = document.documentElement.clientWidth;
    // Grows as it rises into place, and is full size by the time it's pinned.
    const e = smooth(clamp01((0.8 * vh - (m.w.top - m.top)) / (0.8 * vh)));
    const s = panelSize(vw, vh, e);
    width.set(`${Math.round(s.w)}px`);
    height.set(`${Math.round(s.h)}px`);
    // Then, once pinned, the scroll drives the old way, and then the journey.
    const all = m.span > 0 ? clamp01((m.p.top - m.w.top) / m.span) : 1;
    pro.set(clamp01(all / opening));
    const j = clamp01((all - opening) / (1 - opening));
    travel.set(along(keys, j));
    const n = times.filter((t) => j >= t).length;
    setReached((prev) => (prev === n ? prev : n));
    // While it's pinned on a phone, scrolling back a little doesn't bring the header down over it.
    holdHeader(narrow && m.w.top <= m.top + 1 && m.w.bottom >= m.p.bottom - 1);
    released.set(m.top + m.p.height - m.w.bottom);
  }, [reduced, measure, width, height, travel, pro, opening, times, keys, narrow, released]);

  useMotionValueEvent(scrollY, "change", update);
  useEffect(() => () => holdHeader(false), []);

  // The gap under the pinned panel, so the receipt's slot sits right against it when the panel moves on.
  const [tuck, setTuck] = useState(0);
  useEffect(() => {
    if (reduced) return;
    const place = () => {
      const pin = pinRef.current;
      if (!pin) return;
      const vw = document.documentElement.clientWidth;
      const wide = vw >= 1024;
      const pinH = pin.offsetHeight;
      const final = panelSize(vw, wide ? window.innerHeight : pinH, 1);
      // The pinned frame's padding: 1.25rem top and bottom on wide screens; 0.5rem and 4.25rem below that.
      const css = getComputedStyle(pin);
      const top = parseFloat(css.paddingTop) || 0;
      const bottom = parseFloat(css.paddingBottom) || 0;
      const gap = Math.max(0, Math.round(bottom + (pinH - top - bottom - final.h) / 2));
      setTuck((prev) => (prev === gap ? prev : gap));
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [reduced]);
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
      // On a phone, land a quarter of the way into it, so a small nudge of the page doesn't step back out.
      const into = narrow ? ((times[i + 1] ?? 1) - times[i]) * 0.25 : 0.02;
      const j = Math.min(1, times[i] + into);
      const all = opening + j * (1 - opening);
      scrollToTarget(Math.ceil(window.scrollY + m.w.top - m.top + all * m.span));
    },
    [measure, reduced, times, narrow, opening],
  );

  if (!route || !places) return null;
  const active = Math.max(0, reached - 1);
  const intro =
    l === "es"
      ? "Dónde Suply protege el valor de este envío, desde la primera alerta hasta su próxima negociación."
      : "Where Suply protects the value of this shipment, from the first warning to your next rate negotiation.";
  const header = (compact: boolean) => (
    <RouteHeader view={view} mark={mark} places={places} names={names} mode={mode} travel={travel} lang={l} compact={compact} />
  );

  return (
    <div className={cn("relative", className)}>
      {/* Phones and tablets show one outcome at a time: all of them, in full, for screen readers. */}
      {!reduced && (
        <ul className="sr-only lg:hidden">
          {events.map((ev) => (
            <li key={ev.kind}>
              {ev.title}. {ev.tag}. {ev.detail}
              {ev.carriers && ` ${analysed(l)} ${ev.carriers.map((c) => c.name).join(", ")}.`}
            </li>
          ))}
        </ul>
      )}
      {!reduced && <p className="sr-only">{prologueSummary(l, mode)}</p>}
      <div ref={wrapRef} className={cn("relative", !reduced && "h-[684vh] lg:h-[724vh]")}>
        <div
          ref={pinRef}
          className={cn(
            reduced ? "container-x" : "sticky top-0 flex h-[100svh] flex-col items-center justify-center pb-[4.25rem] pt-2 lg:py-5",
          )}
        >
          <motion.div
            style={reduced ? undefined : { width, height }}
            className={cn(
              "flex max-w-full flex-col gap-2 rounded-[2rem] bg-white p-2 md:p-2.5 lg:flex-row lg:gap-3 lg:p-3",
              reduced && "lg:min-h-[48rem]",
            )}
          >
            {/* The lane, and the outcomes found along it */}
            <div
              className={cn(
                "min-h-0 shrink-0 flex-col px-3 pb-4 pt-4 lg:flex lg:w-[27rem] lg:px-4 lg:pb-5 lg:pt-5 xl:w-[31rem] xl:px-6 xl:pb-7 xl:pt-7 2xl:w-[33rem]",
                reduced ? "flex" : "hidden",
              )}
            >
              {header(false)}
              {/* The old way first, where the outcomes will be; they come in as the sheet is wiped away. */}
              <div className="relative flex min-h-0 flex-1 flex-col">
                <FittedOutcomes
                  intro={intro}
                  events={events}
                  reached={reached}
                  reduced={reduced}
                  onPick={goTo}
                  lang={l}
                  style={reduced ? undefined : { opacity: journeyIn, y: journeyY, pointerEvents: journeyHit }}
                />
                {!reduced && <PrologueColumn pro={pro} mode={mode} places={portalPlaces} lang={l} />}
              </div>
            </div>
            {!reduced && <div className="px-2 pt-2 md:px-3 lg:hidden">{header(true)}</div>}

            {/* The map, and below it on a phone or tablet the outcome card. On a wide screen this wrapper steps aside. */}
            <div className="relative flex min-h-0 min-w-0 flex-1 flex-col gap-2 lg:contents">
              <div
                className={cn("relative isolate min-h-0 min-w-0 flex-1 overflow-hidden rounded-[1.5rem]", reduced && "min-h-[22rem]")}
                style={{ backgroundColor: MAP_BG }}
              >
                <JourneyMap route={route} names={names} events={events} reached={reached} active={active} travel={travel} mode={mode} reduced={reduced} />
                {!reduced && <PrologueSheet pro={pro} setpoint={view.preset.setpoint} lang={l} className="hidden lg:block" />}
                {!reduced && <PrologueSwitch pro={pro} lang={l} className="absolute inset-x-0 top-[4.25rem] z-20 hidden lg:flex" />}
              </div>

              {!reduced && (
                <motion.div style={{ opacity: journeyIn, pointerEvents: journeyHit }} className="lg:hidden">
                  <OutcomeCard events={events} reached={reached} active={active} lang={l} onPick={goTo} />
                </motion.div>
              )}
              {/* On a phone or tablet the old way has the map's room and the card's together. */}
              {!reduced && (
                <PrologueStage pro={pro} setpoint={view.preset.setpoint} mode={mode} places={portalPlaces} lang={l} className="absolute inset-0 z-10 lg:hidden" />
              )}
            </div>
          </motion.div>
        </div>
      </div>
      <JourneyReceipt
        view={view}
        mode={mode}
        from={names[0]}
        to={names[names.length - 1]}
        carrier={CARRIERS[mode][0]}
        lines={receiptLines}
        savings={savings}
        mark={receiptMark}
        lang={l}
        reduced={reduced}
        tuck={tuck}
        released={released}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */

/**
 * Who, what and where: the company (or the cargo), then the lane as a line
 * from origin to destination that fills as the shipment travels.
 */
function RouteHeader({
  view,
  mark,
  places,
  names,
  mode,
  travel,
  lang,
  compact,
}: {
  view: PersonalView;
  mark?: ReactNode;
  places: Place[];
  names: string[];
  mode: "ocean" | "air";
  travel: MotionValue<number>;
  lang: Lang;
  compact: boolean;
}) {
  const es = lang === "es";
  const cargo = capitalise(commodityNoun(view, lang));
  const by = mode === "air" ? (es ? "Carga aérea" : "Air freight") : es ? "Carga marítima" : "Ocean freight";
  const company = mark ? view.company?.name : null;
  const ModeIcon = mode === "air" ? Plane : Ship;
  const last = places.length - 1;
  const hub = places.length === 3 ? names[1] : null;
  const fill = useTransform(travel, (v) => v);
  const arrived = useTransform(travel, (v) => (v >= 0.999 ? 1 : 0));
  return (
    <div>
      {/* Who and what */}
      <div className="flex items-center gap-3">
        {mark ? (
          <span className="inline-flex shrink-0">{mark}</span>
        ) : (
          <span aria-hidden className={cn("flex shrink-0 items-center justify-center rounded-[0.625rem] bg-gray-5 text-ink", compact ? "h-8 w-8" : "h-10 w-10")}>
            <ModeIcon className="h-4 w-4" strokeWidth={1.75} />
          </span>
        )}
        <span className="min-w-0 leading-tight">
          <span className={cn("block truncate font-medium text-ink", compact ? "text-[0.9375rem]" : "text-[1rem]")}>{company ?? cargo}</span>
          <span className="mt-0.5 block truncate text-[0.8125rem] text-gray-50">{company ? `${cargo} · ${by}` : by}</span>
        </span>
      </div>

      {/* Where: origin to destination, filling as it travels */}
      <div className={cn("grid grid-cols-[auto_minmax(2.5rem,1fr)_auto] items-center gap-x-3", compact ? "mt-3" : "mt-5 [@media(max-height:760px)]:mt-4")}>
        <span className={cn("font-medium leading-tight tracking-[-0.02em] text-ink", compact ? "text-[1.0625rem]" : "text-[1.25rem] xl:text-[1.5rem]")}>
          {names[0]}
        </span>
        <span aria-hidden className="relative flex h-3 items-center">
          <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-gray-10" />
          <motion.span className="absolute inset-x-0 top-1/2 h-0.5 origin-left -translate-y-1/2 rounded-full bg-ink" style={{ scaleX: fill }} />
          <span className="absolute left-0 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink" />
          <span className="absolute right-0 top-1/2 h-2 w-2 -translate-y-1/2 translate-x-1/2 rounded-full border-2 border-ink bg-white" />
          <motion.span className="absolute right-0 top-1/2 h-2 w-2 -translate-y-1/2 translate-x-1/2 rounded-full bg-ink" style={{ opacity: arrived }} />
        </span>
        <span className={cn("text-right font-medium leading-tight tracking-[-0.02em] text-ink", compact ? "text-[1.0625rem]" : "text-[1.25rem] xl:text-[1.5rem]")}>
          {names[last]}
        </span>
        {!compact && (
          <>
            <span className="mt-1.5 text-[0.8125rem] text-gray-50">{countryName(places[0].country, lang)}</span>
            <span className="mt-1.5 truncate text-center text-[0.8125rem] text-gray-50">{hub ? (es ? `vía ${hub}` : `via ${hub}`) : ""}</span>
            <span className="mt-1.5 text-right text-[0.8125rem] text-gray-50">{countryName(places[last].country, lang)}</span>
          </>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

type Side = "r" | "l";

function JourneyMap({
  route,
  names,
  events,
  reached,
  active,
  travel,
  mode,
  reduced,
}: {
  route: Route;
  names: string[];
  events: JourneyEvent[];
  reached: number;
  active: number;
  travel: MotionValue<number>;
  mode: "ocean" | "air";
  reduced: boolean;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const boxRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 720, h: 600 });
  const [dots, setDots] = useState("");
  useEffect(() => setDots(worldDots()), []);
  // The map follows its frame as the panel grows, showing more of the world rather than stretching.
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width > 0 && height > 0) setSize((s) => (s.w === width && s.h === height ? s : { w: width, h: height }));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // The whole route while the shipment travels; the arrival port while its outcomes play out there.
  const last = route.stops.length - 1;
  const atPort = !reduced && reached > 0 && events[active]?.stop === last;
  const whole = viewBoxFor(route, size);
  const target = atPort ? portViewBoxFor(route, size, whole) : whole;
  const [vb, setVb] = useState<ViewBox>(target);
  const onScreen = useRef<ViewBox>(target);
  const focus = useRef(atPort);
  const move = useRef<AnimationPlaybackControls | null>(null);
  useEffect(() => {
    const changed = focus.current !== atPort;
    focus.current = atPort;
    if (!changed) {
      // The frame grew or the lane changed: follow at once, unless the camera is mid-move.
      if (!move.current) {
        onScreen.current = target;
        setVb(target);
      }
      return;
    }
    move.current?.stop();
    const from = onScreen.current;
    move.current = animate(0, 1, {
      duration: 1.3,
      ease: [0.65, 0, 0.35, 1],
      onUpdate: (t) => {
        onScreen.current = between(from, target, t);
        setVb(onScreen.current);
      },
      onComplete: () => {
        move.current = null;
      },
    });
    // The target's numbers say everything about it, whatever object holds them.
  }, [atPort, target.x, target.y, target.w, target.h]);
  useEffect(() => () => move.current?.stop(), []);
  /** Map units per screen pixel, so lines keep the same weight however far the map is zoomed. */
  const px = vb.w / size.w;
  // Closing in, the dots keep their size on screen and the land between them fills in, so the
  // port reads as clearly as the whole route did.
  const dotPx = Math.min(0.5 / (whole.w / size.w), 6.5);
  const port = portViewBoxFor(route, size, whole);
  const zoom = Math.min(1, Math.max(0, Math.log(whole.w / vb.w) / Math.log(whole.w / port.w)));
  const [fine, setFine] = useState(fineBits);
  useEffect(() => {
    if (!fine && !reduced) loadFineLand().then(setFine, () => {});
  }, [fine, reduced]);
  // Everything the camera can see on its way between the two views, in whole map units.
  const reach = {
    x: Math.floor(Math.min(whole.x, port.x)) - 1,
    y: Math.floor(Math.min(whole.y, port.y)) - 1,
    x1: Math.ceil(Math.max(whole.x + whole.w, port.x + port.w)) + 1,
    y1: Math.ceil(Math.max(whole.y + whole.h, port.y + port.h)) + 1,
  };
  const wanted = atPort || zoom > 0;
  const detail = useMemo(
    () => (fine && wanted ? fineDots(fine, { x: reach.x, y: reach.y, w: reach.x1 - reach.x, h: reach.y1 - reach.y }) : ""),
    [fine, wanted, reach.x, reach.y, reach.x1, reach.y1],
  );
  const pctX = (x: number) => ((x - vb.x) / vb.w) * 100;
  const pctY = (y: number) => ((y - vb.y) / vb.h) * 100;
  const left = useTransform(travel, (v) => `${pctX(pointAt(route, v).x)}%`);
  const top = useTransform(travel, (v) => `${pctY(pointAt(route, v).y)}%`);
  const drawn = useTransform(travel, (v) => Math.max(0.0001, v));

  // Each place on the map, with the outcomes found there. Open-sea or in-flight outcomes get a pin of their own.
  const pins = useMemo(() => {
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
  }, [route, names, events, last]);

  const wraps = vb.x < 0 || vb.x + vb.w > WORLD_DOT_COLS;
  const rows = WORLD_DOT_ROWS.length;
  // A phone-width map spells out only the latest finding.
  const phone = size.w < 560;

  return (
    <div ref={boxRef} aria-hidden className="pointer-events-none absolute inset-0">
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
        <g className="transition-opacity duration-1000" style={{ opacity: dots ? 1 : 0 }} fill="none" stroke="#070707" strokeOpacity={0.17} strokeWidth={dotPx * px} strokeLinecap="round">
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
        {detail && zoom > 0 && (
          <path
            d={detail}
            fill="none"
            stroke="#070707"
            strokeOpacity={0.17}
            strokeWidth={dotPx * px}
            strokeLinecap="round"
            style={{ opacity: Math.pow(zoom, 1.5) }}
          />
        )}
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
        // A long finding wraps rather than running off the edge of the map.
        const fit = Math.max(120, (side === "r" ? roomR : roomL) - (vert === "c" ? 28 : 6) - 12);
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
              // Closed in on the port, findings elsewhere step aside: they may sit at the edge of the frame.
              style={{ transform: `translate(${along}, ${across})`, opacity: pin.key === `stop-${last}` ? 1 : 1 - zoom, maxWidth: fit < 272 ? fit : undefined }}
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
                      "items-center gap-2 rounded-[0.875rem] bg-white py-1.5 pl-2.5 pr-3.5 text-[0.8125rem] leading-tight text-ink shadow-[0_10px_30px_-12px_rgba(7,7,7,0.3)] transition-opacity duration-500 md:text-[0.875rem]",
                      !phone || i === active ? "flex" : "hidden",
                      // The latest finding stands out; earlier ones step back.
                      i === active || reduced ? "opacity-100" : "opacity-70",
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

/** Beside the map on a wide screen: the outcomes, the latest one open with what happened and what Suply does. */
/**
 * How much the outcomes give up to fit a short column, in turn: nothing, the intro, some
 * room between the rows, the carriers, the tags.
 */
type Fit = 0 | 1 | 2 | 3 | 4;

/**
 * The intro and the outcomes, fitted to the column, so whichever outcome is open clears
 * the bottom of the panel. It measures the tallest one ahead of time (hidden copies, laid
 * out like the real ones) and gives up only as much as it must: more on a short screen or
 * in a longer language, nothing where there's room.
 */
function FittedOutcomes({
  intro,
  events,
  reached,
  reduced,
  onPick,
  lang,
  style,
}: {
  intro: string;
  events: JourneyEvent[];
  reached: number;
  reduced: boolean;
  onPick: (i: number) => void;
  lang: Lang;
  style?: MotionStyle;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);
  const [fonts, setFonts] = useState(0);
  useEffect(() => {
    const el = box.current;
    if (!el || reduced) return;
    const ro = new ResizeObserver(([entry]) => setHeight(Math.round(entry.contentRect.height)));
    ro.observe(el);
    // Text set in the fallback font measures differently: measure again once the real one is in.
    void document.fonts?.ready.then(() => setFonts(1));
    return () => ro.disconnect();
  }, [reduced]);
  const key = `${height}|${fonts}|${lang}|${events.map((e) => e.tag).join("|")}`;
  const [fitted, setFitted] = useState<{ key: string; fit: Fit }>({ key: "", fit: 0 });
  const fit: Fit = reduced ? 0 : fitted.key === key ? fitted.fit : 0;
  useLayoutEffect(() => {
    const el = box.current;
    const ol = el?.querySelector<HTMLElement>("[data-fit=list]");
    if (reduced || !el || !ol || !height) return;
    const rows = [...ol.querySelectorAll<HTMLElement>("[data-fit=row]")];
    const tallest = Math.max(0, ...[...el.querySelectorAll<HTMLElement>("[data-fit=copy]")].map((c) => c.offsetHeight));
    // Everything above the list, the list's top line, every row closed with its line beneath, and the tallest outcome open.
    const need = ol.offsetTop + 1 + rows.reduce((sum, r) => sum + r.offsetHeight + 1, 0) + tallest;
    if (need > el.clientHeight && fit < 4) setFitted({ key, fit: (fit + 1) as Fit });
  }, [key, fit, reduced, height]);

  return (
    <motion.div ref={box} style={style} className={cn("relative", !reduced && "min-h-0 flex-1")}>
      {fit < 1 && <p className="mt-4 max-w-[30rem] text-pretty text-[0.9375rem] leading-relaxed text-gray-60 xl:text-[1rem]">{intro}</p>}
      <OutcomeList events={events} reached={reached} reduced={reduced} onPick={onPick} lang={lang} fit={fit} />
      {!reduced && (
        <div aria-hidden className="pointer-events-none invisible absolute inset-x-0 top-0 h-0 overflow-hidden">
          {events.map((ev) => (
            <div key={ev.kind} data-fit="copy">
              <OutcomeDetail ev={ev} lang={lang} fit={fit} copy />
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}

function OutcomeList({
  events,
  reached,
  reduced,
  onPick,
  lang,
  fit,
}: {
  events: JourneyEvent[];
  reached: number;
  reduced: boolean;
  onPick: (i: number) => void;
  lang: Lang;
  fit: Fit;
}) {
  return (
    <ol data-fit="list" className={cn("border-t border-gray-10", fit >= 2 ? "mt-4" : "mt-5 xl:mt-6")}>
      {events.map((ev, i) => {
        const lit = i < reached;
        // Before the shipment sets off, the first one is already open: what's coming.
        const open = reduced || i === Math.max(0, reached - 1);
        const head = (
          <>
            <Step n={i + 1} lit={lit} />
            <span
              className={cn(
                "text-[1rem] font-medium leading-snug tracking-[-0.01em] transition-colors duration-500 xl:text-[1.0625rem]",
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
              <div className="flex items-center gap-3.5 py-3.5">{head}</div>
            ) : (
              <button
                type="button"
                data-fit="row"
                onClick={() => onPick(i)}
                className={cn("group flex w-full items-center gap-3.5 text-left", fit >= 2 ? "py-2.5" : "py-3 xl:py-3.5")}
              >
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
                  <OutcomeDetail ev={ev} lang={lang} fit={fit} />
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

/** An open outcome: what happened, what Suply does about it, and where to read more. A `copy` is only measured, never seen. */
function OutcomeDetail({ ev, lang, fit, copy = false }: { ev: JourneyEvent; lang: Lang; fit: Fit; copy?: boolean }) {
  const more = (
    <>
      {learnMore(lang)}
      <Arrow className="h-3 w-3 transition-transform duration-300 group-hover/more:translate-x-0.5" />
    </>
  );
  return (
    <div className="pb-4 pl-[2.625rem] xl:pb-5">
      {fit < 4 && (
        <p className="inline-flex items-center gap-2 rounded-full bg-gray-5 py-1.5 pl-2.5 pr-3 text-[0.8125rem] leading-tight text-ink">
          <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-warning" />
          {ev.tag}
        </p>
      )}
      <p className={cn("max-w-[30rem] text-pretty text-[0.9375rem] leading-relaxed text-gray-60 xl:text-[1rem]", fit < 4 && "mt-3")}>{ev.detail}</p>
      {ev.carriers && fit < 3 && <Carriers list={ev.carriers} lang={lang} />}
      {copy ? (
        <span className="mt-3 inline-flex items-center gap-2 text-[0.875rem] font-medium">{more}</span>
      ) : (
        <SmartLink href={ev.href} className="group/more mt-3 inline-flex items-center gap-2 text-[0.875rem] font-medium text-ink">
          {more}
        </SmartLink>
      )}
    </div>
  );
}

/** Shown with the carriers an outcome weighs up. */
const analysed = (lang: Lang) => (lang === "es" ? "Servicio analizado:" : "Service analysed:");

/** The carriers an outcome weighs up, each by its icon and name, arriving one after the other. */
function Carriers({ list, lang, onGrey = false, className }: { list: Carrier[]; lang: Lang; onGrey?: boolean; className?: string }) {
  return (
    <div className={cn("mt-3 flex flex-wrap items-center gap-x-2 gap-y-1.5", className)}>
      <span className="text-[0.8125rem] text-gray-50">{analysed(lang)}</span>
      {list.map((c, k) => (
        <motion.span
          key={c.name}
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 + k * 0.14, duration: 0.5, ease: EASE_EXPO }}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full py-1 pl-1 pr-2.5 text-[0.8125rem] leading-none text-ink",
            onGrey ? "bg-white" : "bg-gray-5",
          )}
        >
          <span
            className={cn(
              "flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white",
              !c.fill && "ring-1 ring-inset ring-gray-20",
            )}
          >
            <img src={c.icon} alt="" width={20} height={20} className={c.fill ? "h-full w-full object-cover" : "h-3.5 w-3.5 object-contain"} />
          </span>
          {c.name}
        </motion.span>
      ))}
    </div>
  );
}

/** The phone card slides the way the journey went: forward from the right, back from the left. */
const SLIDE = {
  enter: (d: number) => ({ opacity: 0, x: 36 * d }),
  center: { opacity: 1, x: 0 },
  exit: (d: number) => ({ opacity: 0, x: -28 * d }),
};

/** One outcome on a phone: its step and title, what Suply does, and any carriers it weighs up. */
function CardBody({ ev, n, lit, lang, link = false }: { ev: JourneyEvent; n: number; lit: boolean; lang: Lang; link?: boolean }) {
  return (
    <>
      <div className="flex items-center gap-3">
        <Step n={n} lit={lit} />
        <span className="min-w-0 flex-1 text-[1rem] font-medium leading-snug tracking-[-0.01em] text-ink">{ev.title}</span>
        {link ? (
          <SmartLink
            href={ev.href}
            tabIndex={-1}
            aria-label={`${learnMore(lang)}: ${ev.title}`}
            className="icon-btn relative h-8 w-8 shrink-0 border border-gray-20 bg-white text-ink before:absolute before:-inset-2"
          >
            <Arrow className="h-3 w-3" />
          </SmartLink>
        ) : (
          <span className="h-8 w-8 shrink-0" />
        )}
      </div>
      <p className="mt-2.5 text-[0.875rem] leading-relaxed text-gray-60">{ev.detail}</p>
      {ev.carriers && <Carriers list={ev.carriers} lang={lang} onGrey />}
    </>
  );
}

/**
 * Below the map on phones and tablets: the latest outcome, with the rest as
 * dots. Swiping the card, or tapping a dot, moves the journey to the next or
 * chosen outcome, by scrolling the page there, so the page and the panel
 * never disagree.
 */
function OutcomeCard({
  events,
  reached,
  active,
  lang,
  onPick,
}: {
  events: JourneyEvent[];
  reached: number;
  active: number;
  lang: Lang;
  onPick: (i: number) => void;
}) {
  const ev = events[active];
  // Which way the journey last moved, so the card slides with it.
  const [last, setLast] = useState({ active, dir: 1 });
  if (last.active !== active) setLast({ active, dir: active > last.active ? 1 : -1 });
  const dir = last.active !== active ? (active > last.active ? 1 : -1) : last.dir;
  const swipe = useRef<{ x: number; y: number } | null>(null);
  // Before the first outcome is reached, the next one along is the first.
  const at = reached === 0 ? -1 : active;
  const step = (by: number) => {
    const i = Math.max(0, Math.min(events.length - 1, at + by));
    if (i !== at) onPick(i);
  };
  return (
    <div className="lg:hidden" aria-hidden>
      <div className="-my-1 flex justify-center">
        {events.map((e, i) => (
          <button key={e.kind} type="button" tabIndex={-1} onClick={() => onPick(i)} className="flex h-7 items-center px-[3px]">
            <span className={cn("block h-1.5 rounded-full transition-all duration-500", i < reached ? "w-5 bg-ink" : "w-1.5 bg-gray-30")} />
          </button>
        ))}
      </div>
      <div
        className="grid touch-pan-y select-none overflow-hidden rounded-[1.5rem]"
        // A drag with a mouse would otherwise pick up the text, and the next swipe would drag it away.
        onDragStart={(e) => e.preventDefault()}
        onPointerDown={(e) => {
          swipe.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={(e) => {
          const s = swipe.current;
          swipe.current = null;
          if (!s) return;
          const dx = e.clientX - s.x;
          const dy = e.clientY - s.y;
          if (Math.abs(dx) > 40 && Math.abs(dx) > 1.5 * Math.abs(dy)) step(dx < 0 ? 1 : -1);
        }}
        onPointerCancel={() => {
          swipe.current = null;
        }}
      >
        {/* Every card, unseen, so the space is the tallest one's and the map never resizes as they change. */}
        {events.map((e, i) => (
          <div key={e.kind} className="invisible p-4 [grid-area:1/1] md:p-5">
            <CardBody ev={e} n={i + 1} lit={false} lang={lang} />
          </div>
        ))}
        <AnimatePresence initial={false} custom={dir}>
          <motion.div
            key={ev.kind}
            custom={dir}
            variants={SLIDE}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.45, ease: EASE }}
            className="rounded-[1.5rem] bg-gray-5 p-4 [grid-area:1/1] md:p-5"
          >
            <CardBody ev={ev} n={active + 1} lit={reached > 0} lang={lang} link />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
