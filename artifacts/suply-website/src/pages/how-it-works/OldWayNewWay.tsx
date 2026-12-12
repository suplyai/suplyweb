/*
 * The How it works hero: a logger's spreadsheet, the old way, becomes what
 * Suply makes of the same readings as the visitor scrolls: what happened, the
 * money in it and what to do next. A switch above the stage says which way is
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
    shipment: "Shipment 20418",
    lane: "Blueberries · Callao → Rotterdam",
    toRecover: "to recover on this shipment",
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
    shipment: "Envío 20418",
    lane: "Arándanos · Callao → Rotterdam",
    toRecover: "por recuperar en este envío",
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
 * Where each part of the story plays, as a share of the pinned scroll: a short
 * look at the old way, the switch to Suply, Suply picking out the readings that
 * matter, then what they're worth.
 */
const T = {
  drift: [0, 0.32],
  flip: [0.17, 0.25],
  spot: [0.25, 0.35],
  fade: [0.37, 0.51],
  head: [0.45, 0.57],
  card: (i: number) => [0.47 + i * 0.06, 0.61 + i * 0.06] as const,
  count: [0.53, 0.79],
} as const;
/** Where each side of the switch takes the story. */
const REST = [0.06, 0.86] as const;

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
      manual.set(way);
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
    <div ref={ref} className="container-wide relative mt-14 h-[240vh] md:mt-20">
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
  const others = useTransform(progress, [...T.spot], [1, 0.28]);
  const spikeBg = useTransform(progress, [...T.spot], ["rgba(7,7,7,0)", "rgba(7,7,7,1)"]);
  const spikeInk = useTransform(progress, [...T.spot], ["#070707", "#ffffff"]);
  const sheetOpacity = useTransform(progress, [...T.fade], [1, 0.16]);
  const sheetScale = useTransform(progress, [...T.fade], [1, 0.95]);
  const wash = useTransform(progress, [...T.fade], [0, 0.88]);
  const headOpacity = useTransform(progress, [...T.head], [0, 1]);
  const headY = useTransform(progress, [...T.head], [24, 0]);
  const total = useTransform(progress, [...T.count], [0, TOTAL]);
  const totalText = useTransform(total, (v) => money(v, lang));

  return (
    <div className="relative h-full overflow-hidden">
      {/* The old way: a logger export, every reading in a cell. */}
      <motion.div style={{ opacity: sheetOpacity, scale: sheetScale }} className="absolute inset-0 flex origin-center flex-col font-mono">
        <div className="flex h-11 shrink-0 items-center gap-3 border-b border-gray-20 bg-gray-5 px-4">
          <span className="flex gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-gray-30" />
            <span className="h-2.5 w-2.5 rounded-full bg-gray-30" />
            <span className="h-2.5 w-2.5 rounded-full bg-gray-30" />
          </span>
          <span className="truncate text-[0.8125rem] text-gray-60">{c.file}</span>
          <span className="ml-auto hidden font-sans text-[0.875rem] text-gray-50 sm:inline">{c.question}</span>
        </div>
        <div className="relative min-h-0 flex-1 overflow-hidden">
          <motion.div style={{ y: drift }} className="text-[0.75rem] tabular-nums sm:text-[0.8125rem]">
            <Row cells={["", "A", "B", "C", "D", "E", "F", "G"]} head />
            <Row cells={["1", ...c.cols, "", "", ""]} bold />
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
          </motion.div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white to-transparent" />
        </div>
      </motion.div>

      {/* The new way: the same readings, turned into money and next steps. */}
      <motion.div style={{ opacity: wash }} className="absolute inset-0 bg-gray-5" />
      <div className="absolute inset-0 flex flex-col justify-center gap-4 p-4 sm:p-8 md:gap-6 lg:gap-9 lg:p-14">
        <motion.div style={{ opacity: headOpacity, y: headY }} className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <div>
            <p className="text-[0.875rem] text-gray-60 lg:text-[0.9375rem]">{c.lane}</p>
            <p className="mt-0.5 text-[1.125rem] font-medium sm:text-[1.25rem] lg:text-[1.5rem]">{c.shipment}</p>
          </div>
          <p className="sm:text-right">
            <motion.span className="block text-[1.75rem] leading-none tracking-[-0.03em] tabular-nums sm:text-[2.5rem] lg:text-[3.25rem]">{totalText}</motion.span>
            <span className="mt-1.5 block text-[0.875rem] text-gray-60 lg:mt-2 lg:text-[0.9375rem]">{c.toRecover}</span>
          </p>
        </motion.div>
        <div className="grid gap-2.5 md:grid-cols-2 md:gap-4 lg:gap-5">
          {c.cards.map((card, i) => (
            <OutcomeCard key={card.label} card={card} index={i} p={progress} />
          ))}
        </div>
      </div>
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

/** Two columns of cards, from the md breakpoint up. */
function useWide(): boolean {
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const q = window.matchMedia("(min-width: 768px)");
    const on = () => setWide(q.matches);
    on();
    q.addEventListener("change", on);
    return () => q.removeEventListener("change", on);
  }, []);
  return wide;
}

function OutcomeCard({ card, index, p }: { card: Copy["cards"][number]; index: number; p: MotionValue<number> }) {
  const [a, b] = T.card(index);
  // Each card rises into place; side by side, the two columns then drift at their own pace.
  const wide = useWide();
  const drift = wide ? (index % 2 ? -18 : -8) : 0;
  const opacity = useTransform(p, [a, b], [0, 1]);
  const y = useTransform(p, [a, b, 1], [56, 0, drift]);
  const urgent = index === 0;
  return (
    <motion.div
      style={{ opacity, y }}
      className={cn(
        "flex flex-col rounded-[1.25rem] p-4 sm:p-5 lg:p-7",
        urgent ? "bg-ink text-white" : "bg-white shadow-[0_20px_50px_-30px_rgba(7,7,7,0.35)] ring-1 ring-gray-10",
        index === 3 && "hidden md:flex",
      )}
    >
      <p className={cn("flex items-center gap-2 text-[0.875rem]", urgent ? "text-white/70" : "text-gray-60")}>
        {urgent && (
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-signal" />
          </span>
        )}
        {card.label}
      </p>
      <p className={cn("mt-1.5 text-[0.875rem] leading-[1.45] sm:text-[0.9375rem] lg:mt-2 lg:text-[1rem]", urgent ? "text-white/80" : "text-gray-60")}>{card.body}</p>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-x-4 gap-y-2 sm:mt-4 lg:mt-6">
        <p className="leading-none">
          <span className="text-[1.375rem] tracking-[-0.025em] tabular-nums sm:text-[1.75rem] lg:text-[2.25rem]">{card.amount}</span>
          {card.unit && <span className={cn("ml-1.5 text-[0.8125rem]", urgent ? "text-white/60" : "text-gray-50")}>{card.unit}</span>}
        </p>
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[0.8125rem] font-medium leading-none",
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
