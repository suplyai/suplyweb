/*
 * The How it works hero: a logger's spreadsheet, the old way, becomes what
 * Suply makes of the same readings as the visitor scrolls. First the old way
 * weighs in: the sheet greys over while a selection hunts down it, a caption
 * says what the hours go on, and the carriers' sites and a vessel tracker
 * pile up on top, each with a chore everyone knows. Then the
 * clutter clears, a scan line sweeps the grey away and the readings that
 * matter light up. They pull together into one bright line, which shoots to
 * Balboa on the shipment's route, where it happened, and the new way bursts
 * open from there: the four outcomes those readings became, each lit in turn
 * as the visitor scrolls, the total to recover building as the money ones
 * come up. A switch above the stage says which way is on screen, and moves
 * across as the change happens. The stage is pinned while it plays; with
 * reduced motion it shows the end state, and the switch flips between the two.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  easeIn,
  easeInOut,
  easeOut,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionStyle,
  type MotionValue,
} from "framer-motion";
import { useProgressFromLoad } from "@/components/site/motion";
import { VOYAGES, WORLD_DOT_COLS, WORLD_DOT_ROWS } from "@/lib/voyageMap";
import { scrollToTarget } from "@/components/site/SmoothScroll";
import { cn } from "@/lib/utils";
import { READINGS, SPIKE, stamp } from "@/components/site/loggerReadings";
import { PORTAL_SETS, PortalWindow, portalText, type Portal, type PortalText } from "@/components/site/CarrierPortals";

type Lang = "en" | "es";

const CLAIM = 18400;
const TOTAL = 20550;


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
    then: "Then it's over to carrier websites and vessel trackers for the details.",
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
    then: "Después, a los sitios de navieras, aerolíneas y rastreo de buques para conseguir los detalles.",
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
 * that matter light up and the rest fall away. Those readings become a bar,
 * then a line, then a point of light that flies to Balboa on the map; the new
 * way bursts open from there, and each outcome takes the spotlight in turn.
 */
/** Pinned scroll the story plays over, in vh: the stage's height comes on top (see the wrapper's height). */
const SPAN = 432;
const at = (vh: number) => vh / SPAN;
const T = {
  drift: [0, at(104)],
  hunt: [at(5), at(96)],
  dim: [0, at(92)],
  hours: [at(10), at(24)],
  // The sheet has the screen to itself for a while; then five carrier sites pile up beside it, one after another.
  site: (i: number) => [at(46 + i * 9), at(56 + i * 9)] as const,
  then: [at(52), at(63)],
  // On a phone the caption gives up its first line to the second, so the sites have the room.
  fold: [at(52), at(64)],
  // The pile holds a moment, then the sites close one by one, the last one opened first.
  leave: (i: number) => [at(110 + (4 - i) * 4), at(118 + (4 - i) * 4)] as const,
  clear: [at(128), at(138)],
  flip: [at(132), at(146)],
  sweep: [at(138), at(174)],
  spot: [at(162), at(180)],
  isolate: [at(180), at(196)],
  take: [at(197), at(200)],
  // The change itself, given about twice the scroll it had, so it can be followed.
  squash: [at(200), at(218)],
  wash: [at(200), at(226)],
  shrink: [at(218), at(230)],
  travel: [at(221), at(252)],
  land: [at(251), at(255)],
  ring: [at(251), at(275)],
  bloom: [at(251), at(279)],
  route: [at(255), at(312)],
  head: [at(259), at(283)],
  card: (i: number) => [at(273 + i * 8), at(293 + i * 8)] as const,
  focus: (i: number) => [at(324 + i * 24), at(348 + i * 24)] as const,
} as const;
/** How long one outcome's spotlight takes to hand over to the next. */
const EDGE = at(4);
const FOCUS_ON = T.focus(0)[0];
const FOCUS_OFF = T.focus(3)[1];
/** Where each side of the switch takes the story. */
const REST = [at(96), 0.97] as const;
/** The bar the readings that matter become: as a line, then as the point that lands on Balboa (px). */
const LINE = 6;
const DOT = 14;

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
    <div ref={ref} className="container-wide relative mt-14 h-[520vh] md:mt-20">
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
  const dim = useTransform(progress, [...T.dim], [0.25, 1]);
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
  const sheetOpacity = useTransform(progress, [...T.take], [1, 0]);
  const wash = useTransform(progress, [...T.wash], [0, 1]);
  const portals = useMemo(() => portalText(lang, PLACES), [lang]);

  // Where the lit readings sit once the sheet has drifted, and where Balboa sits on the map, in the stage's own pixels.
  const stageRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const driftRef = useRef<HTMLDivElement>(null);
  const spikeRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const balboaRef = useRef<HTMLSpanElement>(null);
  const fromX = useMotionValue(0);
  const fromY = useMotionValue(0);
  const fromW = useMotionValue(0);
  const fromH = useMotionValue(0);
  const toX = useMotionValue(0);
  const toY = useMotionValue(0);
  const measure = useCallback(() => {
    const stage = stageRef.current;
    const view = viewRef.current;
    const sheet = driftRef.current;
    const spike = spikeRef.current;
    const balboa = balboaRef.current;
    if (!stage || !view || !sheet || !spike || !balboa) return;
    // Offsets ignore transforms; the sheet ends its drift 20% of its height up.
    fromX.set(view.offsetLeft + sheet.offsetLeft + spike.offsetLeft);
    fromY.set(view.offsetTop + sheet.offsetTop + spike.offsetTop - 0.2 * sheet.offsetHeight);
    fromW.set(spike.offsetWidth);
    fromH.set(spike.offsetHeight);
    // The stage may be scaled as it arrives, so measure the map in screen pixels and scale back.
    const box = stage.getBoundingClientRect();
    const k = box.width / stage.offsetWidth || 1;
    const at = balboa.getBoundingClientRect();
    toX.set((at.left - box.left) / k);
    toY.set((at.top - box.top) / k);
  }, [fromX, fromY, fromW, fromH, toX, toY]);
  useEffect(() => {
    let frame = 0;
    const later = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    later();
    const observer = new ResizeObserver(later);
    [stageRef.current, mapRef.current, spikeRef.current].forEach((el) => el && observer.observe(el));
    window.addEventListener("load", later);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("load", later);
    };
  }, [measure]);
  // Early measurements can be off while the page settles, so measure again each time the story comes up to the change.
  const armed = useRef(true);
  useMotionValueEvent(progress, "change", (v) => {
    const near = v >= T.spot[0] && v <= T.land[1];
    if (near && armed.current) measure();
    armed.current = !near;
  });

  // The lit readings become one bar, the bar a bright line, and the line a point of light that arcs over to Balboa.
  const squash = useTransform(progress, [...T.squash], [0, 1], { ease: easeInOut });
  const shrink = useTransform(progress, [...T.shrink], [0, 1], { ease: easeIn });
  const travel = useTransform(progress, [...T.travel], [0, 1], { ease: easeInOut });
  const pulseW = useTransform([fromW, shrink], ([w, k]: number[]) => w + (DOT - w) * k);
  const pulseH = useTransform([fromH, squash, shrink], ([h, q, k]: number[]) => {
    const line = h + (LINE - h) * q;
    return line + (DOT - line) * k;
  });
  const pulseX = useTransform([fromX, fromW, toX, travel, pulseW], ([x, w, tx, t, pw]: number[]) => {
    const sx = x + w / 2;
    return sx + (tx - sx) * t - pw / 2;
  });
  const pulseY = useTransform([fromX, fromY, fromW, fromH, toX, toY, travel, pulseH], ([x, y, w, h, tx, ty, t, ph]: number[]) => {
    const sx = x + w / 2;
    const sy = y + h / 2;
    const arc = Math.min(140, Math.hypot(tx - sx, ty - sy) * 0.35);
    return sy + (ty - sy) * t - Math.sin(Math.PI * t) * arc - ph / 2;
  });
  const pulseOpacity = useTransform(progress, [T.take[0], T.take[1], T.land[0], T.land[1]], [0, 1, 1, 0]);
  const pulseBg = useTransform(progress, [T.squash[0], T.squash[0] + 0.012], ["#070707", "#45ed7d"]);
  const pulseGlow = useTransform(squash, (q) => `0 0 ${28 * q}px ${8 * q}px rgba(69,237,125,${0.6 * q})`);
  const pulseRadius = useTransform(squash, (q) => q * 999);
  // Where it lands, a ring of light runs out and the new way floods in from there.
  const ringR = useTransform(progress, [...T.ring], [DOT / 2, 760], { ease: easeOut });
  const ringOpacity = useTransform(progress, [T.ring[0], T.ring[0] + 0.006, T.ring[1]], [0, 1, 0]);
  const ringX = useTransform([toX, ringR], ([x, r]: number[]) => x - r);
  const ringY = useTransform([toY, ringR], ([y, r]: number[]) => y - r);
  const ringSize = useTransform(ringR, (r) => r * 2);
  const bloomScale = useTransform(progress, [...T.bloom], [0.04, 3], { ease: easeOut });
  const bloomOpacity = useTransform(progress, [T.bloom[0], T.bloom[0] + 0.02, T.bloom[1]], [0, 1, 0]);

  const headOpacity = useTransform(progress, [...T.head], [0, 1]);
  const headY = useTransform(progress, [...T.head], [24, 0]);
  // The total arrives with the cargo claim, and steps up again with the port charges.
  const claimAt = T.focus(1)[0];
  const chargesAt = T.focus(2)[0];
  const totalOpacity = useTransform(progress, [claimAt - EDGE, claimAt + EDGE], [0, 1]);
  const total = useTransform(progress, [claimAt, claimAt + 0.025, chargesAt, chargesAt + 0.025], [0, CLAIM, CLAIM, TOTAL]);
  const totalText = useTransform(total, (v) => money(v, lang));

  return (
    <div ref={stageRef} className="relative h-full overflow-hidden bg-white">
      {/* The old way: a logger export, every reading in a cell. */}
      <motion.div style={{ opacity: sheetOpacity }} className="absolute inset-0 flex flex-col font-mono">
        <motion.div style={{ opacity: chrome }} className="flex h-11 shrink-0 items-center gap-3 border-b border-gray-20 bg-gray-5 px-4">
          <span className="flex gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-gray-30" />
            <span className="h-2.5 w-2.5 rounded-full bg-gray-30" />
            <span className="h-2.5 w-2.5 rounded-full bg-gray-30" />
          </span>
          <span className="truncate text-[0.8125rem] text-gray-60">{c.file}</span>
          <span className="ml-auto hidden font-sans text-[0.875rem] text-gray-50 sm:inline">{c.question}</span>
        </motion.div>
        <div ref={viewRef} className="relative min-h-0 flex-1 overflow-hidden">
          <motion.div ref={driftRef} style={{ y: drift }} className="relative text-[0.75rem] tabular-nums sm:text-[0.8125rem]">
            <Row cells={["", "A", "B", "C", "D", "E", "F", "G"]} head style={{ opacity: others }} />
            <Row cells={["1", ...c.cols, "", "", ""]} bold style={{ opacity: others }} />
            {READINGS.slice(0, SPIKE[0]).map(([t, h], i) => (
              <Row key={i} cells={[String(i + 2), ...stamp(i), num(t, lang), num(h, lang), "", "", ""]} style={{ opacity: others }} />
            ))}
            <div ref={spikeRef}>
              {READINGS.slice(SPIKE[0], SPIKE[1] + 1).map(([t, h], k) => {
                const i = SPIKE[0] + k;
                return (
                  <Row
                    key={i}
                    cells={[String(i + 2), ...stamp(i), num(t, lang), num(h, lang), "", "", ""]}
                    style={{ backgroundColor: spikeBg, color: spikeInk }}
                  />
                );
              })}
            </div>
            {READINGS.slice(SPIKE[1] + 1).map(([t, h], k) => {
              const i = SPIKE[1] + 1 + k;
              return <Row key={i} cells={[String(i + 2), ...stamp(i), num(t, lang), num(h, lang), "", "", ""]} style={{ opacity: others }} />;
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
        {PORTALS.map((portal, i) => (
          <SiteWindow key={portal.id} portal={portal} text={portals} lang={lang} index={i} p={progress} />
        ))}
        <HoursCaption c={c} p={progress} />
      </motion.div>

      <motion.div style={{ top: lineTop, opacity: lineOpacity }} className="pointer-events-none absolute inset-x-0 z-10">
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-signal/25 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-[2px] bg-signal shadow-[0_0_24px_6px_rgba(69,237,125,0.55)]" />
      </motion.div>

      {/* The new way: the route behind, and the readings that matter turned into money and next steps. */}
      <motion.div style={{ opacity: wash }} className="absolute inset-0 bg-gray-5" />
      <motion.div style={{ x: toX, y: toY }} className="pointer-events-none absolute left-0 top-0 h-0 w-0">
        <motion.div
          style={{ scale: bloomScale, opacity: bloomOpacity }}
          className="absolute -left-[20rem] -top-[20rem] h-[40rem] w-[40rem] rounded-full bg-[radial-gradient(circle,#ffffff_0%,#ffffff_36%,rgba(236,250,241,0.7)_52%,rgba(255,255,255,0)_70%)]"
        />
      </motion.div>
      <div className="absolute inset-0 flex flex-col gap-3 p-4 sm:gap-5 sm:p-8 lg:gap-6 lg:px-12 lg:py-10">
        <div className="relative flex min-h-0 flex-1 flex-col">
          <motion.div style={{ opacity: headOpacity, y: headY }} className="relative z-10 flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
            <div>
              <p className="text-[0.8125rem] text-gray-60 sm:text-[0.875rem] lg:text-[0.9375rem]">
                {c.shipment} · {c.lane}
              </p>
              <p className="mt-1 text-[1.25rem] font-medium leading-tight tracking-[-0.02em] sm:text-[1.5rem] lg:text-[1.75rem]">{c.answer}</p>
            </div>
            <motion.p style={{ opacity: totalOpacity }} className="sm:text-right">
              <motion.span className="block text-[1.75rem] leading-none tracking-[-0.03em] tabular-nums sm:text-[2.5rem] lg:text-[3.25rem]">{totalText}</motion.span>
              <span className="mt-1.5 block text-[0.8125rem] text-gray-60 lg:mt-2 lg:text-[0.9375rem]">{c.toRecover}</span>
            </motion.p>
          </motion.div>
          {/* Under the heading on narrow stages; behind it, between the heading and the total, on wide ones. */}
          <motion.div
            ref={mapRef}
            style={{ opacity: wash }}
            className="relative flex min-h-0 flex-1 items-center justify-center [container-type:size] lg:absolute lg:inset-0"
          >
            <RouteMap p={progress} ports={c.ports} stopRef={balboaRef} />
          </motion.div>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4 lg:gap-y-0">
          {c.cards.map((card, i) => (
            <OutcomeCard key={card.label} card={card} index={i} p={progress} />
          ))}
        </div>
      </div>

      {/* The readings that matter, on their way to where it happened. */}
      <div className="pointer-events-none absolute inset-0 z-10">
        <motion.span
          style={{ x: ringX, y: ringY, width: ringSize, height: ringSize, opacity: ringOpacity }}
          className="absolute left-0 top-0 rounded-full border-2 border-signal shadow-[0_0_30px_rgba(69,237,125,0.45),inset_0_0_30px_rgba(69,237,125,0.3)]"
        />
        <motion.span
          style={{ x: pulseX, y: pulseY, width: pulseW, height: pulseH, opacity: pulseOpacity, backgroundColor: pulseBg, boxShadow: pulseGlow, borderRadius: pulseRadius }}
          className="absolute left-0 top-0"
        />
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
  const fold = useTransform(p, [...T.fold], [0, 1]);
  const minute = useTransform(p, [0, T.clear[1]], [0, 360 * 9]);
  const hour = useTransform(p, [0, T.clear[1]], [0, 360 * 0.75]);
  return (
    <motion.div
      style={{ opacity: first, y: firstY, "--fold": fold } as MotionStyle}
      className="absolute inset-x-3 bottom-3 z-10 flex gap-4 rounded-[1.25rem] bg-ink/95 p-4 text-white shadow-[0_30px_70px_-30px_rgba(7,7,7,0.9)] sm:inset-x-auto sm:bottom-8 sm:left-8 sm:max-w-[30rem] sm:p-6 lg:bottom-10 lg:left-10 lg:max-w-[33rem]"
    >
      <span aria-hidden="true" className="relative mt-0.5 block h-9 w-9 shrink-0 rounded-full border-2 border-white/80 sm:h-11 sm:w-11">
        <motion.span style={{ rotate: hour }} className="absolute bottom-1/2 left-[calc(50%-1px)] block h-[28%] w-[2px] origin-bottom rounded-full bg-white" />
        <motion.span style={{ rotate: minute }} className="absolute bottom-1/2 left-[calc(50%-1px)] block h-[38%] w-[2px] origin-bottom rounded-full bg-white/70" />
        <span className="absolute left-1/2 top-1/2 -ml-[3px] -mt-[3px] block h-1.5 w-1.5 rounded-full bg-white" />
      </span>
      <span className="min-w-0">
        <span className="block overflow-hidden text-[1rem] leading-snug tracking-[-0.01em] max-sm:[max-height:calc((1-var(--fold))*12rem)] max-sm:[opacity:calc(1-var(--fold)*2)] sm:text-[1.1875rem] lg:text-[1.3125rem]">
          {c.hours}
        </span>
        <motion.span
          style={{ opacity: second }}
          className="mt-2 block text-[0.9375rem] leading-snug text-white/65 max-sm:[color:rgb(255_255_255/calc(0.65+var(--fold)*0.35))] max-sm:[margin-top:calc((1-var(--fold))*0.5rem)] sm:text-[1.0625rem] lg:text-[1.125rem]"
        >
          {c.then}
        </motion.span>
      </span>
    </motion.div>
  );
}

/** The sites a shipper ends up on for one shipment's details: the lines, the airlines and a vessel tracker. */
const PORTALS = PORTAL_SETS.mixed;
/** Where the shipment in the story went, as the carrier sites name it. */
const PLACES = { from: "Callao", via: "Balboa", to: "Rotterdam" };

/**
 * Where each site lands from a tablet up: in two staggered columns over the
 * sheet's empty columns on the right, clear of the readings and the caption.
 * A phone has no room for columns, so there the sites stack as a deck.
 */
const SITE_POS: Record<string, string> = {
  maersk: "sm:right-[10%] sm:top-[6%] lg:right-[19%]",
  msc: "sm:right-[2%] sm:top-[14%]",
  avianca: "sm:right-[10%] sm:top-[44%] lg:right-[19%]",
  united: "sm:right-[2%] sm:top-[38%]",
  marinetraffic: "sm:right-[6%] sm:top-[60%]",
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * One carrier site, popping up over the sheet: its own icon and address, and
 * the chore it means. On a phone the sites stack as a deck: each one rises in
 * from below and reads in full in front, each one opened after it pushes it
 * back a step (its tab still showing above), and when the pile clears they are
 * swiped away one by one, bringing the one behind forward. They stay solid
 * while they move, so no window's text shows through another's.
 */
function SiteWindow({ portal, text, lang, index, p }: { portal: Portal; text: PortalText; lang: Lang; index: number; p: MotionValue<number> }) {
  const [a, b] = T.site(index);
  const [c0, d] = T.leave(index);
  // Opaque early in its rise, so the window it lands on doesn't show through it.
  const opacity = useTransform(p, [a, a + (b - a) * 0.4, c0, d], [0, 1, 1, 0]);
  const y = useTransform(p, [a, b, c0, d], [26, 0, 0, -14]);
  const scale = useTransform(p, [a, b, c0, d], [0.92, 1, 1, 0.95]);
  // How many steps back in the phone's deck: the sites opened after this one and not yet closed.
  const depth = useTransform(p, (v) => {
    let n = 0;
    for (let j = index + 1; j < PORTALS.length; j++) {
      const [ja, jb] = T.site(j);
      const [jc, jd] = T.leave(j);
      n += clamp01((v - ja) / (jb - ja)) - clamp01((v - jc) / (jd - jc));
    }
    return n;
  });
  const rise = useTransform(p, [a, b], [0, 1], { ease: easeOut });
  const gone = useTransform(p, [c0, d], [0, 1], { ease: easeIn });
  return (
    <motion.div
      style={{ opacity, y, scale, "--depth": depth, "--rise": rise, "--gone": gone } as MotionStyle}
      className={cn(
        "absolute inset-x-3 top-[3.75rem] mx-auto max-w-[22rem] max-sm:opacity-100! max-sm:[transform:none]! sm:left-auto sm:mx-0 sm:w-[40%] lg:w-[25%]",
        portal.kind === "map" && "sm:max-w-[26rem] sm:w-[46%] lg:w-[32%]",
        SITE_POS[portal.id],
      )}
    >
      {/* On a phone: up from below, a step back and a little smaller for each site in front (gone past the second), and swiped off to the right. */}
      <PortalWindow
        portal={portal}
        text={text}
        lang={lang}
        className="max-sm:h-[14.5rem] max-sm:origin-top max-sm:[opacity:min(calc(3_-_var(--depth)),calc(var(--rise)_*_8),calc((1_-_var(--gone))_*_3))] max-sm:[transform:translate(calc(var(--gone)_*_112%),calc((1_-_var(--rise))_*_13rem_-_var(--depth)_*_1.75rem))_rotate(calc(var(--gone)_*_5deg))_scale(calc(1_-_var(--depth)_*_0.045))]"
      />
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
function RouteMap({ p, ports, stopRef }: { p: MotionValue<number>; ports: readonly string[]; stopRef?: React.Ref<HTMLSpanElement> }) {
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
        <span key={i} ref={i === 1 ? stopRef : undefined} className="absolute" style={{ left: mapX(stop.x), top: mapY(stop.y) }}>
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

/** The resting outline of a white card, gray-10, turning signal green in the spotlight. */
const ringColour = (f: number) => `rgb(${Math.round(241 - 172 * f)},${Math.round(239 - 2 * f)},${Math.round(237 - 112 * f)})`;

/**
 * One outcome, led by what it's worth: in a row of four on wide stages (where
 * the cards share rows, so amounts, text and buttons line up), two by two
 * below that, and on phones just the label and the sum. Each takes the
 * spotlight in turn as the page scrolls: it lifts, takes a green outline and
 * its next step fills in, while the others step back.
 */
function OutcomeCard({ card, index, p }: { card: Copy["cards"][number]; index: number; p: MotionValue<number> }) {
  const [a, b] = T.card(index);
  const [from, to] = T.focus(index);
  const urgent = index === 0;
  const enter = useTransform(p, [a, b], [0, 1]);
  const focus = useTransform(p, [from - EDGE, from + EDGE, to - EDGE, to + EDGE], [0, 1, 1, 0]);
  const anyFocus = useTransform(p, [FOCUS_ON - EDGE, FOCUS_ON + EDGE, FOCUS_OFF - EDGE, FOCUS_OFF + EDGE], [0, 1, 1, 0]);
  const opacity = useTransform([enter, focus, anyFocus], ([n, f, o]: number[]) => n * (1 - 0.55 * (o - f)));
  const y = useTransform([enter, focus], ([n, f]: number[]) => (1 - n) * 56 - 14 * f);
  const scale = useTransform(focus, [0, 1], [1, 1.035]);
  const boxShadow = useTransform(focus, (f) =>
    urgent
      ? `0 0 0 ${2 * f}px rgba(69,237,125,${f}), 0 ${24 + 12 * f}px ${50 + 16 * f}px -28px rgba(7,7,7,${0.55 * f})`
      : `0 0 0 ${1 + f}px ${ringColour(f)}, 0 ${20 + 14 * f}px ${50 + 16 * f}px -30px rgba(7,7,7,${0.35 + 0.2 * f})`,
  );
  const pillBg = useTransform(focus, [0, 1], ["rgba(7,7,7,0)", "rgba(7,7,7,1)"]);
  const pillInk = useTransform(focus, [0, 1], ["#070707", "#ffffff"]);
  const pillLine = useTransform(focus, [0, 1], ["#e8e5e3", "#070707"]);
  return (
    <motion.div
      style={{ opacity, y, scale, boxShadow }}
      className={cn(
        "flex flex-col rounded-[1.25rem] p-3.5 sm:p-5 lg:row-span-4 lg:grid lg:grid-rows-subgrid lg:p-6",
        urgent ? "bg-ink text-white" : "bg-white",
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
        <motion.span
          style={urgent ? undefined : { backgroundColor: pillBg, color: pillInk, borderColor: pillLine }}
          className={cn(
            "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-[0.8125rem] font-medium leading-none",
            urgent ? "bg-signal text-ink" : "border",
          )}
        >
          {card.action}
          <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M3 8h10M9 4l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </motion.span>
      </div>
    </motion.div>
  );
}
