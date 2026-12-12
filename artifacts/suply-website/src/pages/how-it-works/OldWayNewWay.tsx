/*
 * The How it works hero: a logger's spreadsheet, the old way, becomes what
 * Suply makes of the same readings as the visitor scrolls. First the old way
 * weighs in: the sheet greys over while a selection hunts down it, a caption
 * says what the hours go on, and carrier websites pile up on top. Then the
 * clutter clears, a scan line sweeps the grey away, the readings that matter
 * light up, and the new way opens: the shipment's route draws in behind, and
 * the four readings that matter become what they're worth and what to do next. A switch above the stage says which way is
 * on screen, and moves across as the change happens. The stage is pinned while
 * it plays; with reduced motion it shows the end state, and the switch flips
 * between the two.
 */
import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useProgressFromLoad } from "@/components/site/motion";
import { VOYAGES, WORLD_DOT_COLS, WORLD_DOT_ROWS } from "@/lib/voyageMap";
import { scrollToTarget } from "@/components/site/SmoothScroll";
import { cn } from "@/lib/utils";

type Lang = "en" | "es";

/** Readings every 15 minutes from 21:00 on 2 November: temperature (°C) and relative humidity (%). Rows 20–26 are the excursion. */
const READINGS: Array<[number, number]> = [
  [1.1, 90.4], [1.3, 91.9], [1.2, 91.7], [1.2, 91.5], [1.0, 91.4], [0.8, 89.8], [1.0, 88.5], [1.1, 89.2],
  [1.2, 89.6], [1.4, 89.9], [1.1, 91.5], [1.0, 92.4], [0.9, 91.4], [0.8, 90.7], [1.2, 90.3], [1.3, 88.9],
  [1.2, 88.4], [1.3, 89.8], [0.9, 90.6], [0.9, 91.0], [2.9, 87.5], [4.6, 84.1], [6.4, 80.2], [7.8, 77.6],
  [7.5, 78.3], [5.6, 81.9], [3.4, 85.8], [0.9, 90.9], [1.2, 91.6], [1.2, 91.5], [1.3, 92.0], [1.3, 91.2],
  [0.9, 89.3], [0.9, 88.9], [1.0, 89.3], [1.0, 89.2], [1.4, 90.2], [1.3, 92.0], [1.1, 92.0], [1.1, 91.2],
  [0.8, 91.1], [0.9, 90.0], [1.2, 88.5], [1.2, 88.9], [1.4, 89.9], [1.2, 90.2], [0.9, 91.3], [1.0, 92.5],
];
const SPIKE: [number, number] = [20, 26];
const TOTAL = 20550;

function stamp(i: number): [string, string] {
  const minutes = 21 * 60 + i * 15;
  const day = minutes >= 24 * 60 ? 3 : 2;
  const m = minutes % (24 * 60);
  return [`2026-11-0${day}`, `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`];
}

const COPY = {
  en: {
    ways: [
      { title: "The old way", sub: "Hours in spreadsheets" },
      { title: "With Suply", sub: "Answers in minutes" },
    ],
    file: "logger_export_20418.csv",
    question: "2,880 readings. Which ones matter?",
    cols: ["Date", "Time", "Temp (°C)", "RH (%)"],
    hours: "Your team spends hours trawling through endless spreadsheets, trying to work out what went wrong and where.",
    then: "Then it's over to carrier websites for the details.",
    sites: ["Track & trace", "Terminal portal", "Vessel schedule"],
    shipment: "Shipment 20418",
    lane: "Blueberries · Callao → Rotterdam",
    toRecover: "to recover on this shipment",
    answer: "2,880 readings. These four matter.",
    ports: ["Callao", "Balboa", "Rotterdam"],
    cards: [
      {
        label: "Early warning",
        amount: "US$46,000",
        unit: "of cargo at stake",
        body: "Up from 1°C to 7.8°C since 02:00, at the transshipment port. Ask the terminal to check the unit now.",
        action: "Alert the terminal",
      },
      {
        label: "Cargo claim",
        amount: "US$18,400",
        unit: "",
        body: "It happened on the terminal's watch. Your claim pack is ready, inside the notice window.",
        action: "Send claim pack",
      },
      {
        label: "Port charges",
        amount: "US$2,150",
        unit: "",
        body: "Billed for 9 days at the terminal. The container left on day 6.",
        action: "Dispute the charge",
      },
      {
        label: "Carrier review",
        amount: "4 days late",
        unit: "",
        body: "Against the date promised at loading, the third time on this lane.",
        action: "Add to meeting pack",
      },
    ],
    summary:
      "A logger's spreadsheet of temperature and humidity readings becomes what Suply makes of them: an early warning with US$46,000 of cargo at stake, a US$18,400 cargo claim ready to send, US$2,150 of port charges to dispute, and a late arrival for the carrier review. US$20,550 to recover on one shipment.",
  },
  es: {
    ways: [
      { title: "La forma antigua", sub: "Horas en hojas de cálculo" },
      { title: "Con Suply", sub: "Respuestas en minutos" },
    ],
    file: "exportacion_registrador_20418.csv",
    question: "2.880 lecturas. ¿Cuáles importan?",
    cols: ["Fecha", "Hora", "Temp. (°C)", "HR (%)"],
    hours: "Su equipo pasa horas revisando hojas de cálculo interminables para averiguar qué salió mal y dónde.",
    then: "Después, a los sitios web de las navieras para conseguir los detalles.",
    sites: ["Rastreo", "Portal de la terminal", "Itinerario del buque"],
    shipment: "Envío 20418",
    lane: "Arándanos · Callao → Rotterdam",
    toRecover: "por recuperar en este envío",
    answer: "2.880 lecturas. Estas cuatro importan.",
    ports: ["Callao", "Balboa", "Rotterdam"],
    cards: [
      {
        label: "Aviso temprano",
        amount: "US$46.000",
        unit: "de carga en juego",
        body: "Subió de 1 °C a 7,8 °C desde las 02:00, en el puerto de trasbordo. Pida a la terminal que revise el equipo ahora.",
        action: "Avisar a la terminal",
      },
      {
        label: "Reclamo de carga",
        amount: "US$18.400",
        unit: "",
        body: "Ocurrió bajo la custodia de la terminal. Su paquete de reclamo está listo, dentro del plazo de aviso.",
        action: "Enviar el reclamo",
      },
      {
        label: "Cargos portuarios",
        amount: "US$2.150",
        unit: "",
        body: "Le facturaron 9 días en la terminal. El contenedor salió el día 6.",
        action: "Disputar el cargo",
      },
      {
        label: "Revisión de navieras",
        amount: "4 días tarde",
        unit: "",
        body: "Frente a la fecha prometida al cargar, la tercera vez en esta ruta.",
        action: "Agregar al paquete",
      },
    ],
    summary:
      "La hoja de cálculo de un registrador, con lecturas de temperatura y humedad, se convierte en lo que Suply saca de ellas: un aviso temprano con US$46.000 de carga en juego, un reclamo de carga de US$18.400 listo para enviar, US$2.150 en cargos portuarios por disputar y una llegada tardía para la revisión de navieras. US$20.550 por recuperar en un solo envío.",
  },
} as const;

const num = (v: number, lang: Lang) => (lang === "es" ? v.toFixed(1).replace(".", ",") : v.toFixed(1));
const money = (v: number, lang: Lang) => {
  const s = Math.round(v).toLocaleString("en-US");
  return `US$${lang === "es" ? s.replace(/,/g, ".") : s}`;
};

/**
 * Where each part of the story plays, as a share of the pinned scroll. The old
 * way builds (the sheet greys, the hours caption, carrier sites piling up),
 * then clears; the switch turns, a scan line sweeps the sheet, the readings
 * that matter light up and the rest fall away, and the new way opens in a
 * flash of light with what they're worth.
 */
const T = {
  drift: [0, 0.3],
  hunt: [0.02, 0.27],
  dim: [0, 0.26],
  hours: [0.03, 0.08],
  site: (i: number) => [0.09 + i * 0.035, 0.13 + i * 0.035] as const,
  then: [0.13, 0.17],
  clear: [0.27, 0.31],
  flip: [0.29, 0.34],
  sweep: [0.31, 0.39],
  spot: [0.35, 0.4],
  isolate: [0.4, 0.45],
  fade: [0.45, 0.5],
  bloom: [0.46, 0.56],
  wash: [0.47, 0.54],
  route: [0.5, 0.76],
  head: [0.52, 0.62],
  card: (i: number) => [0.55 + i * 0.05, 0.67 + i * 0.05] as const,
  count: [0.58, 0.84],
} as const;
/** Where each side of the switch takes the story. */
const REST = [0.21, 0.92] as const;

export function OldWayNewWay({ lang }: { lang: Lang }) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const c = COPY[lang];
  // The story plays while the stage is pinned; the frame grows in as it arrives.
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const { scrollYProgress: arriving } = useScroll({ target: ref, offset: ["start end", "start start"] });
  const grow = useTransform(useProgressFromLoad(arriving), [0, 1], [0.92, 1]);
  // With reduced motion the switch flips the stage itself, at once.
  const manual = useMotionValue(1);

  /** Scroll to where the story shows one way or the other. */
  const show = (way: 0 | 1) => {
    if (reduced) {
      manual.set(way ? 1 : REST[0]);
      return;
    }
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    scrollToTarget(top + (el.offsetHeight - window.innerHeight) * REST[way]);
  };

  if (reduced) {
    return (
      <div ref={ref} className="container-wide relative mt-14 md:mt-20">
        <p className="sr-only">{c.summary}</p>
        <Frame className="h-[44rem] max-h-[calc(100svh-var(--header-h)-6rem)] min-h-[38rem]" bar={<WaySwitch c={c} p={manual} onPick={show} />}>
          <Stage c={c} lang={lang} p={manual} />
        </Frame>
      </div>
    );
  }

  return (
    <div ref={ref} className="container-wide relative mt-14 h-[320vh] md:mt-20">
      <p className="sr-only">{c.summary}</p>
      <motion.div
        style={{ scale: grow }}
        className="sticky top-[calc(var(--header-h)+1rem)] flex h-[calc(100svh-var(--header-h)-2rem)] max-h-[58rem] origin-top flex-col will-change-transform"
      >
        <Frame className="min-h-0 flex-1" bar={<WaySwitch c={c} p={p} onPick={show} />}>
          <Stage c={c} lang={lang} p={p} />
        </Frame>
      </motion.div>
    </div>
  );
}

/**
 * The old way or the new: an ink thumb sits on the way on screen and slides
 * across as the story turns from one to the other. Each side takes the story
 * there.
 */
function WaySwitch({ c, p, onPick }: { c: Copy; p: MotionValue<number>; onPick: (way: 0 | 1) => void }) {
  const side = useTransform(p, [...T.flip], [0, 1]);
  const x = useTransform(side, (v) => `${v * 100}%`);
  const [now, setNow] = useState<0 | 1>(side.get() > 0.5 ? 1 : 0);
  useMotionValueEvent(side, "change", (v) => setNow(v > 0.5 ? 1 : 0));
  const ink = [useTransform(side, [0, 1], ["#ffffff", "#4f4d4c"]), useTransform(side, [0, 1], ["#4f4d4c", "#ffffff"])];
  const sub = [
    useTransform(side, [0, 1], ["rgba(255,255,255,0.75)", "rgba(79,77,76,0.8)"]),
    useTransform(side, [0, 1], ["rgba(79,77,76,0.8)", "rgba(255,255,255,0.75)"]),
  ];
  return (
    <div className="relative grid w-full max-w-[34rem] grid-cols-2 rounded-[1.25rem] bg-gray-5 p-1">
      <motion.span
        aria-hidden="true"
        style={{ x }}
        className="absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-[1rem] bg-ink shadow-[0_8px_20px_-10px_rgb(7_7_7/0.6)]"
      />
      {c.ways.map((way, i) => (
        <button
          key={way.title}
          type="button"
          aria-pressed={now === i}
          onClick={() => onPick(i as 0 | 1)}
          className="relative rounded-[1rem] px-3 py-2.5 text-center sm:py-3"
        >
          <motion.span style={{ color: ink[i] }} className="block text-[1rem] font-semibold leading-tight tracking-[-0.01em] sm:text-[1.125rem]">
            {way.title}
          </motion.span>
          <motion.span style={{ color: sub[i] }} className="mt-1 block text-[0.75rem] font-medium leading-tight sm:text-[0.8125rem]">
            {way.sub}
          </motion.span>
        </button>
      ))}
    </div>
  );
}

/** The illustration's frame: the switch along its top, the story beneath it. */
function Frame({ className, bar, children }: { className?: string; bar: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className={cn("media-frame", className)}>
      <div className="media-frame-ring h-full">
        <div className="media-frame-inner flex h-full flex-col bg-white">
          <div className="flex shrink-0 justify-center p-2.5 sm:p-3.5">{bar}</div>
          <div className="relative min-h-0 flex-1" aria-hidden="true">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

type Copy = (typeof COPY)[Lang];

/** Both states, layered: p drives the change from one to the other. */
function Stage({ c, lang, p: progress }: { c: Copy; lang: Lang; p: MotionValue<number> }) {
  const drift = useTransform(progress, [...T.drift], ["0%", "-20%"]);
  // The old way weighs in: the sheet greys over, and a selection hunts down it, never reaching the readings that matter.
  const dim = useTransform(progress, [...T.dim], [0.45, 1]);
  const huntRow = useTransform(progress, [...T.hunt], [0, 17]);
  const huntTop = useTransform(huntRow, (v) => `${(Math.round(v) + 2) * 1.75}rem`);
  const huntOpacity = useTransform(progress, [T.hunt[0], T.hunt[0] + 0.02, ...T.clear], [0, 1, 1, 0]);
  const oldOpacity = useTransform(progress, [...T.clear], [1, 0]);
  const oldScale = useTransform(progress, [...T.clear], [1, 0.94]);
  // The turn: a scan line sweeps down and wipes the grey away behind it.
  const sweep = useTransform(progress, [...T.sweep], [0, 100]);
  const dimClip = useTransform(sweep, (v) => `inset(${v}% 0 0 0)`);
  const lineTop = useTransform(sweep, (v) => `${v}%`);
  const lineOpacity = useTransform(progress, [T.sweep[0], T.sweep[0] + 0.01, T.sweep[1] - 0.01, T.sweep[1]], [0, 1, 1, 0]);
  // The readings that matter light up; the rest dim, then fall away.
  const others = useTransform(progress, [T.spot[0], T.spot[1], ...T.isolate], [1, 0.28, 0.28, 0]);
  const chrome = useTransform(progress, [...T.isolate], [1, 0]);
  const spikeBg = useTransform(progress, [...T.spot], ["rgba(7,7,7,0)", "rgba(7,7,7,1)"]);
  const spikeInk = useTransform(progress, [...T.spot], ["#070707", "#45ed7d"]);
  const sheetOpacity = useTransform(progress, [...T.fade], [1, 0]);
  const sheetScale = useTransform(progress, [...T.fade], [1, 0.88]);
  const wash = useTransform(progress, [...T.wash], [0, 1]);
  // Light floods in as the new way opens.
  const bloomScale = useTransform(progress, [...T.bloom], [0.3, 3]);
  const bloomOpacity = useTransform(progress, [T.bloom[0], T.bloom[0] + 0.035, T.bloom[1]], [0, 1, 0]);
  const headOpacity = useTransform(progress, [...T.head], [0, 1]);
  const headY = useTransform(progress, [...T.head], [24, 0]);
  const total = useTransform(progress, [...T.count], [0, TOTAL]);
  const totalText = useTransform(total, (v) => money(v, lang));

  return (
    <div className="relative h-full overflow-hidden bg-white">
      {/* The old way: a logger export, every reading in a cell. */}
      <motion.div style={{ opacity: sheetOpacity, scale: sheetScale }} className="absolute inset-0 flex origin-center flex-col font-mono">
        <motion.div style={{ opacity: chrome }} className="flex h-11 shrink-0 items-center gap-3 border-b border-gray-20 bg-gray-5 px-4">
          <span className="flex gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-gray-30" />
            <span className="h-2.5 w-2.5 rounded-full bg-gray-30" />
            <span className="h-2.5 w-2.5 rounded-full bg-gray-30" />
          </span>
          <span className="truncate text-[0.8125rem] text-gray-60">{c.file}</span>
          <span className="ml-auto hidden font-sans text-[0.875rem] text-gray-50 sm:inline">{c.question}</span>
        </motion.div>
        <div className="relative min-h-0 flex-1 overflow-hidden">
          <motion.div style={{ y: drift }} className="relative text-[0.75rem] tabular-nums sm:text-[0.8125rem]">
            <Row cells={["", "A", "B", "C", "D", "E", "F", "G"]} head style={{ opacity: others }} />
            <Row cells={["1", ...c.cols, "", "", ""]} bold style={{ opacity: others }} />
            {READINGS.map(([t, h], i) => {
              const spike = i >= SPIKE[0] && i <= SPIKE[1];
              return (
                <Row
                  key={i}
                  cells={[String(i + 2), ...stamp(i), num(t, lang), num(h, lang), "", "", ""]}
                  style={spike ? { backgroundColor: spikeBg, color: spikeInk } : { opacity: others }}
                />
              );
            })}
            <motion.span
              style={{ top: huntTop, opacity: huntOpacity }}
              className="absolute inset-x-0 h-7 border-2 border-gray-60 bg-ink/[0.06] transition-[top] duration-200 ease-out"
            />
          </motion.div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white to-transparent" />
        </div>
        {/* The grey of the old way: heavier as the hours go by, wiped away by the scan line. */}
        <motion.div
          style={{ opacity: dim, clipPath: dimClip }}
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(38,38,38,0.52),rgba(7,7,7,0.74))]"
        />
      </motion.div>

      {/* What the hours go on: the caption, and carrier websites piling up over the sheet. */}
      <motion.div style={{ opacity: oldOpacity, scale: oldScale }} className="pointer-events-none absolute inset-0 origin-center">
        {c.sites.map((site, i) => (
          <SiteWindow key={site} title={site} index={i} p={progress} />
        ))}
        <HoursCaption c={c} p={progress} />
      </motion.div>

      <motion.div style={{ top: lineTop, opacity: lineOpacity }} className="pointer-events-none absolute inset-x-0 z-10">
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-signal/25 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-[2px] bg-signal shadow-[0_0_24px_6px_rgba(69,237,125,0.55)]" />
      </motion.div>

      {/* The new way: the route behind, and the readings that matter turned into money and next steps. */}
      <motion.div style={{ opacity: wash }} className="absolute inset-0 bg-gray-5" />
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <motion.div
          style={{ scale: bloomScale, opacity: bloomOpacity }}
          className="aspect-square w-[min(48rem,120%)] shrink-0 rounded-full bg-[radial-gradient(circle,#ffffff_0%,#ffffff_36%,rgba(236,250,241,0.7)_52%,rgba(255,255,255,0)_70%)]"
        />
      </div>
      <div className="absolute inset-0 flex flex-col gap-3 p-4 sm:gap-5 sm:p-8 lg:gap-6 lg:px-12 lg:py-10">
        <div className="relative flex min-h-0 flex-1 flex-col">
          <motion.div style={{ opacity: headOpacity, y: headY }} className="relative z-10 flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
            <div>
              <p className="text-[0.8125rem] text-gray-60 sm:text-[0.875rem] lg:text-[0.9375rem]">
                {c.shipment} · {c.lane}
              </p>
              <p className="mt-1 text-[1.25rem] font-medium leading-tight tracking-[-0.02em] sm:text-[1.5rem] lg:text-[1.75rem]">{c.answer}</p>
            </div>
            <p className="sm:text-right">
              <motion.span className="block text-[1.75rem] leading-none tracking-[-0.03em] tabular-nums sm:text-[2.5rem] lg:text-[3.25rem]">{totalText}</motion.span>
              <span className="mt-1.5 block text-[0.8125rem] text-gray-60 lg:mt-2 lg:text-[0.9375rem]">{c.toRecover}</span>
            </p>
          </motion.div>
          {/* Under the heading on narrow stages; behind it, between the heading and the total, on wide ones. */}
          <motion.div
            style={{ opacity: wash }}
            className="relative flex min-h-0 flex-1 items-center justify-center [container-type:size] lg:absolute lg:inset-0"
          >
            <RouteMap p={progress} ports={c.ports} />
          </motion.div>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4 lg:gap-y-0">
          {c.cards.map((card, i) => (
            <OutcomeCard key={card.label} card={card} index={i} p={progress} />
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * The caption over the old way: where the hours go, with a clock running as
 * the page scrolls, then the second line as the carrier sites pile up.
 */
function HoursCaption({ c, p }: { c: Copy; p: MotionValue<number> }) {
  const first = useTransform(p, [...T.hours], [0, 1]);
  const firstY = useTransform(p, [...T.hours], [18, 0]);
  const second = useTransform(p, [...T.then], [0, 1]);
  const minute = useTransform(p, [0, T.clear[1]], [0, 360 * 9]);
  const hour = useTransform(p, [0, T.clear[1]], [0, 360 * 0.75]);
  return (
    <motion.div
      style={{ opacity: first, y: firstY }}
      className="absolute inset-x-3 bottom-3 z-10 flex gap-4 rounded-[1.25rem] bg-ink/95 p-4 text-white shadow-[0_30px_70px_-30px_rgba(7,7,7,0.9)] sm:inset-x-auto sm:bottom-8 sm:left-8 sm:max-w-[30rem] sm:p-6 lg:bottom-10 lg:left-10 lg:max-w-[33rem]"
    >
      <span aria-hidden="true" className="relative mt-0.5 block h-9 w-9 shrink-0 rounded-full border-2 border-white/80 sm:h-11 sm:w-11">
        <motion.span style={{ rotate: hour }} className="absolute bottom-1/2 left-[calc(50%-1px)] block h-[28%] w-[2px] origin-bottom rounded-full bg-white" />
        <motion.span style={{ rotate: minute }} className="absolute bottom-1/2 left-[calc(50%-1px)] block h-[38%] w-[2px] origin-bottom rounded-full bg-white/70" />
        <span className="absolute left-1/2 top-1/2 -ml-[3px] -mt-[3px] block h-1.5 w-1.5 rounded-full bg-white" />
      </span>
      <span className="min-w-0">
        <span className="block text-[1rem] leading-snug tracking-[-0.01em] sm:text-[1.1875rem] lg:text-[1.3125rem]">{c.hours}</span>
        <motion.span style={{ opacity: second }} className="mt-2 block text-[0.9375rem] leading-snug text-white/65 sm:text-[1.0625rem] lg:text-[1.125rem]">
          {c.then}
        </motion.span>
      </span>
    </motion.div>
  );
}

/** Where each carrier site lands over the sheet: cascading down from the top right. */
const SITE_POS = [
  "right-3 top-3 sm:right-[7%] sm:top-[7%]",
  "right-6 top-12 sm:right-[4%] sm:top-[19%]",
  "right-9 top-[5.25rem] sm:right-[10%] sm:top-[31%]",
];

/** One carrier website, greyed like the rest of the old way, popping up over the sheet. */
function SiteWindow({ title, index, p }: { title: string; index: number; p: MotionValue<number> }) {
  const [a, b] = T.site(index);
  const opacity = useTransform(p, [a, b], [0, 1]);
  const y = useTransform(p, [a, b], [22, 0]);
  const scale = useTransform(p, [a, b], [0.94, 1]);
  return (
    <motion.div
      style={{ opacity, y, scale }}
      className={cn(
        "absolute w-[72%] max-w-[22rem] overflow-hidden rounded-xl bg-gray-10 font-sans shadow-[0_28px_60px_-28px_rgba(7,7,7,0.75)] ring-1 ring-gray-30 sm:w-[38%]",
        SITE_POS[index],
      )}
    >
      <div className="flex items-center gap-2 border-b border-gray-30 bg-gray-20 px-3 py-2">
        <span className="flex gap-1" aria-hidden="true">
          <span className="h-2 w-2 rounded-full bg-gray-30" />
          <span className="h-2 w-2 rounded-full bg-gray-30" />
          <span className="h-2 w-2 rounded-full bg-gray-30" />
        </span>
        <span className="truncate rounded-full bg-white/70 px-2.5 py-0.5 text-[0.6875rem] text-gray-60 sm:text-[0.75rem]">{title}</span>
      </div>
      <div className="space-y-2 p-3 sm:space-y-2.5 sm:p-4">
        <div className="flex items-center gap-2">
          <span className="h-6 flex-1 rounded-md bg-white ring-1 ring-gray-20" />
          <span className="h-6 w-12 rounded-md bg-gray-30" />
        </div>
        {index === 1 ? (
          <div className="flex h-12 items-center justify-center">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-gray-30 border-t-gray-50 motion-reduce:animate-none" />
          </div>
        ) : (
          <>
            <span className="block h-2 w-[86%] rounded-full bg-gray-20" />
            <span className="block h-2 w-[64%] rounded-full bg-gray-20" />
            <span className="block h-2 w-[74%] rounded-full bg-gray-20" />
          </>
        )}
      </div>
    </motion.div>
  );
}

/** Land dots with at least one neighbour, so lone islands don't sit as stray dots in the sea. Built once, in the browser. */
let landPath: string | null = null;
function landDots() {
  if (landPath) return landPath;
  const on = (row: number, col: number) => {
    const hex = WORLD_DOT_ROWS[row];
    if (!hex || col < 0 || col >= WORLD_DOT_COLS) return false;
    return ((parseInt(hex[col >> 2], 16) >> (3 - (col & 3))) & 1) === 1;
  };
  let d = "";
  WORLD_DOT_ROWS.forEach((_, row) => {
    const off = row % 2 ? 0.5 : 0;
    for (let col = 0; col < WORLD_DOT_COLS; col++) {
      if (!on(row, col)) continue;
      const near = [-1, 0, 1].some((dr) => [-1, 0, 1].some((dc) => (dr || dc) && on(row + dr, col + dc)));
      if (near) d += `M${col + off} ${row}h0`;
    }
  });
  return (landPath = d);
}

/** The part of the map the route sits in, with room for the port names. */
const MAP = { x: 64, y: 33, w: 72, h: 47 };
const mapX = (x: number) => `${((x - MAP.x) / MAP.w) * 100}%`;
const mapY = (y: number) => `${((y - MAP.y) / MAP.h) * 100}%`;

function pointAt(t: number) {
  const s = VOYAGES.ocean.samples;
  const n = s.length / 2 - 1;
  const f = Math.max(0, Math.min(1, t)) * n;
  const i = Math.min(n - 1, Math.floor(f));
  const k = f - i;
  return { x: s[i * 2] + (s[i * 2 + 2] - s[i * 2]) * k, y: s[i * 2 + 1] + (s[i * 2 + 3] - s[i * 2 + 1]) * k };
}

/** Where each port's name sits beside its dot: Callao to the right, Balboa to the left, Rotterdam above. */
const PORT_LABEL = ["translate(0.7rem, -50%)", "translate(calc(-100% - 0.7rem), -50%)", "translate(-50%, calc(-100% - 0.65rem))"];

/**
 * Shipment 20418's route on a muted dotted map: Callao, the transshipment at
 * Balboa where the early warning came from, and Rotterdam. The line draws in
 * and the shipment travels it as the story turns. The dots run on past the
 * route's box to fill the stage.
 */
function RouteMap({ p, ports }: { p: MotionValue<number>; ports: readonly string[] }) {
  const [dots, setDots] = useState("");
  useEffect(() => setDots(landDots()), []);
  const route = VOYAGES.ocean;
  const drawn = useTransform(p, [...T.route], [0, 1]);
  const left = useTransform(drawn, (v) => mapX(pointAt(v).x));
  const top = useTransform(drawn, (v) => mapY(pointAt(v).y));
  return (
    <div
      className="relative"
      style={{ aspectRatio: `${MAP.w} / ${MAP.h}`, width: `min(100cqw, calc(100cqh * ${(MAP.w / MAP.h).toFixed(4)}))` }}
    >
      <svg viewBox={`${MAP.x} ${MAP.y} ${MAP.w} ${MAP.h}`} className="absolute inset-0 h-full w-full overflow-visible">
        <path
          d={dots}
          fill="none"
          stroke="#070707"
          strokeOpacity={0.12}
          strokeWidth={0.5}
          strokeLinecap="round"
          className="transition-opacity duration-1000"
          style={{ opacity: dots ? 1 : 0 }}
        />
        <path d={route.d} fill="none" stroke="#070707" strokeOpacity={0.25} strokeWidth={0.22} strokeDasharray="0.55 0.8" strokeLinecap="round" />
        <motion.path d={route.d} fill="none" stroke="#070707" strokeWidth={0.34} strokeLinecap="round" strokeLinejoin="round" style={{ pathLength: drawn }} />
      </svg>
      {route.stops.map((stop, i) => (
        <span key={i} className="absolute" style={{ left: mapX(stop.x), top: mapY(stop.y) }}>
          {i === 1 ? (
            <>
              <span className="absolute -left-3 -top-3 h-6 w-6 animate-ping-slow rounded-full bg-signal/50" />
              <span className="absolute -left-[0.3125rem] -top-[0.3125rem] block h-2.5 w-2.5 rounded-full border-2 border-ink bg-signal" />
            </>
          ) : (
            <span className="absolute -left-1 -top-1 block h-2 w-2 rounded-full border-2 border-ink bg-white" />
          )}
          <span
            className="absolute left-0 top-0 whitespace-nowrap text-[0.75rem] leading-none text-gray-60 md:text-[0.8125rem]"
            style={{ transform: PORT_LABEL[i] }}
          >
            {ports[i]}
          </span>
        </span>
      ))}
      <motion.span
        className="absolute -ml-[0.4375rem] -mt-[0.4375rem] block h-3.5 w-3.5 rounded-full border-[3px] border-ink bg-white shadow-[0_0_0_5px_rgba(7,7,7,0.08)]"
        style={{ left, top }}
      />
    </div>
  );
}

const GRID = "grid grid-cols-[2.25rem_minmax(0,1.25fr)_minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,0.9fr)] md:grid-cols-[3rem_repeat(4,minmax(0,1fr))_repeat(3,minmax(0,0.8fr))]";

function Row({
  cells,
  head,
  bold,
  style,
}: {
  cells: string[];
  head?: boolean;
  bold?: boolean;
  style?: React.ComponentProps<typeof motion.div>["style"];
}) {
  return (
    <motion.div style={style} className={cn(GRID, "h-7 border-b border-gray-10", head && "bg-gray-5 text-gray-50", bold && "font-medium")}>
      {cells.map((cell, j) => (
        <span
          key={j}
          className={cn(
            "flex items-center truncate border-r border-gray-10 px-2",
            j === 0 && "justify-center bg-gray-5 text-gray-50",
            head && "justify-center",
            j > 4 && "hidden md:flex",
          )}
        >
          {cell}
        </span>
      ))}
    </motion.div>
  );
}

/**
 * One outcome, led by what it's worth: in a row of four on wide stages (where
 * the cards share rows, so amounts, text and buttons line up), two by two
 * below that, and on phones just the label and the sum.
 */
function OutcomeCard({ card, index, p }: { card: Copy["cards"][number]; index: number; p: MotionValue<number> }) {
  const [a, b] = T.card(index);
  const opacity = useTransform(p, [a, b], [0, 1]);
  const y = useTransform(p, [a, b], [56, 0]);
  const urgent = index === 0;
  return (
    <motion.div
      style={{ opacity, y }}
      className={cn(
        "flex flex-col rounded-[1.25rem] p-3.5 sm:p-5 lg:row-span-4 lg:grid lg:grid-rows-subgrid lg:p-6",
        urgent ? "bg-ink text-white" : "bg-white shadow-[0_20px_50px_-30px_rgba(7,7,7,0.35)] ring-1 ring-gray-10",
      )}
    >
      <p className={cn("flex items-center gap-2 text-[0.8125rem] sm:text-[0.875rem]", urgent ? "text-white/70" : "text-gray-60")}>
        {urgent && (
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-signal" />
          </span>
        )}
        {card.label}
      </p>
      <p className="mt-2 sm:mt-3">
        <span className="block text-[1.375rem] leading-none tracking-[-0.025em] tabular-nums sm:text-[1.875rem] xl:text-[2.25rem]">{card.amount}</span>
        {card.unit && <span className={cn("mt-1.5 block text-[0.75rem] sm:text-[0.8125rem]", urgent ? "text-white/60" : "text-gray-50")}>{card.unit}</span>}
      </p>
      <p className={cn("mt-3 hidden text-[0.875rem] leading-[1.45] sm:block lg:text-[0.9375rem]", urgent ? "text-white/80" : "text-gray-60")}>{card.body}</p>
      <div className="mt-auto hidden pt-4 sm:block lg:mt-0 lg:pt-5">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-[0.8125rem] font-medium leading-none",
            urgent ? "bg-signal text-ink" : "border border-gray-20 text-ink",
          )}
        >
          {card.action}
          <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M3 8h10M9 4l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
    </motion.div>
  );
}
