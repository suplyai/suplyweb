import { useMemo, type ComponentProps } from "react";
import { easeIn, easeInOut, easeOut, motion, useTransform, type MotionValue } from "framer-motion";
import { cn } from "@/lib/utils";
import { PORTAL_SETS, PortalWindow, portalText, type Portal, type PortalPlaces, type PortalText } from "@/components/site/CarrierPortals";
import { READINGS, SPIKE, stamp } from "@/components/site/loggerReadings";

/**
 * The old way, before the journey starts: the logger's spreadsheet where the
 * map will be, and beside it, where the outcomes will be, the hours it costs
 * and the carrier sites piling up one after another. Then the sites are
 * swiped away, the readings that matter light up, and a scan line wipes the
 * sheet away to the map: the journey takes over from there.
 *
 * Everything here is driven by `pro`, the visitor's way through this opening
 * stretch of the pinned panel, from 0 to 1.
 */

type Lang = "en" | "es";
type Mode = "ocean" | "air";

/** Where each part plays, as a share of the opening stretch. */
const PT = {
  drift: [0, 0.8],
  hunt: [0.02, 0.62],
  then: [0.12, 0.2],
  // The sites pile up one after another, hold, then go the way they came: the last one opened first.
  site: (i: number) => [0.08 + i * 0.075, 0.16 + i * 0.075] as const,
  leave: (i: number) => [0.56 + (4 - i) * 0.03, 0.62 + (4 - i) * 0.03] as const,
  captionOut: [0.66, 0.76],
  // The grey lifts and the readings that matter light up; then the scan line wipes the sheet away.
  spot: [0.66, 0.74],
  sweep: [0.74, 0.94],
  // The journey's own content comes in as the scan line passes the middle, so the column is never left empty.
  journeyIn: [0.79, 0.93],
} as const;

/** When the journey's own content comes in over the last of the opening. */
export const JOURNEY_IN = PT.journeyIn;

const COPY = {
  en: {
    file: "logger_export_20418.csv",
    question: "2,880 readings. Which ones matter?",
    cols: ["Date", "Time", "Temp (°C)", "RH (%)"],
    hours: "Your team spends hours trawling through endless spreadsheets, trying to work out what went wrong and where.",
    then: {
      ocean: "Then it's over to carrier websites and vessel trackers for the details.",
      air: "Then it's over to airline websites and flight trackers for the details.",
    },
  },
  es: {
    file: "exportacion_registrador_20418.csv",
    question: "2.880 lecturas. ¿Cuáles importan?",
    cols: ["Fecha", "Hora", "Temp. (°C)", "HR (%)"],
    hours: "Su equipo pasa horas revisando hojas de cálculo interminables para averiguar qué salió mal y dónde.",
    then: {
      ocean: "Después, a los sitios de las navieras y de rastreo de buques para conseguir los detalles.",
      air: "Después, a los sitios de las aerolíneas y de rastreo de vuelos para conseguir los detalles.",
    },
  },
} as const;

/** What the opening says, for screen readers: the hours, then the carrier sites. */
export function prologueSummary(lang: Lang, mode: Mode) {
  const c = COPY[lang];
  return `${c.hours} ${c.then[mode]}`;
}

const num = (v: number, lang: Lang) => (lang === "es" ? v.toFixed(1).replace(".", ",") : v.toFixed(1));
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/* ------------------------------------------------------------------ */

const GRID = "grid grid-cols-[2.25rem_minmax(0,1.25fr)_minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,0.9fr)] md:grid-cols-[3rem_repeat(4,minmax(0,1fr))_repeat(3,minmax(0,0.8fr))]";

function Row({ cells, head, bold, style }: { cells: string[]; head?: boolean; bold?: boolean; style?: ComponentProps<typeof motion.div>["style"] }) {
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
 * Over the map: the logger's export, every reading in a cell, greying over
 * as the hours go by while a selection hunts down it. Then the grey lifts,
 * the readings that matter light up, and a scan line wipes it all away to
 * the map underneath.
 */
export function PrologueSheet({ pro, setpoint, lang, className }: { pro: MotionValue<number>; setpoint: number; lang: Lang; className?: string }) {
  const c = COPY[lang];
  // The logger reads around this cargo's own setpoint.
  const rows = useMemo(() => READINGS.map(([t, h]) => [setpoint + (t - 1), h] as const), [setpoint]);
  const drift = useTransform(pro, [...PT.drift], ["0%", "-18%"]);
  const dim = useTransform(pro, [0, 0.55, PT.spot[0], PT.spot[1]], [0.08, 0.78, 0.78, 0.12]);
  const huntRow = useTransform(pro, [...PT.hunt], [0, 17]);
  const huntTop = useTransform(huntRow, (v) => `${(Math.round(v) + 2) * 1.75}rem`);
  const huntOpacity = useTransform(pro, [PT.hunt[0], PT.hunt[0] + 0.02, PT.spot[0], PT.spot[1]], [0, 1, 1, 0]);
  const others = useTransform(pro, [...PT.spot], [1, 0.4]);
  const spikeBg = useTransform(pro, [...PT.spot], ["rgba(7,7,7,0)", "rgba(7,7,7,1)"]);
  const spikeInk = useTransform(pro, [...PT.spot], ["#070707", "#45ed7d"]);
  const sweep = useTransform(pro, [...PT.sweep], [0, 100], { ease: easeInOut });
  const clip = useTransform(sweep, (v) => `inset(${v}% 0 0 0)`);
  const lineTop = useTransform(sweep, (v) => `${v}%`);
  const lineOpacity = useTransform(pro, [PT.sweep[0], PT.sweep[0] + 0.01, PT.sweep[1] - 0.01, PT.sweep[1]], [0, 1, 1, 0]);
  const gone = useTransform(pro, (v) => (v >= PT.sweep[1] ? "hidden" : "visible"));

  return (
    <motion.div aria-hidden style={{ visibility: gone }} className={cn("pointer-events-none absolute inset-0 z-10", className)}>
      <motion.div style={{ clipPath: clip }} className="absolute inset-0 flex flex-col bg-white font-mono">
        <div className="flex h-11 shrink-0 items-center gap-3 border-b border-gray-20 bg-gray-5 px-4">
          <span className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-gray-30" />
            <span className="h-2.5 w-2.5 rounded-full bg-gray-30" />
            <span className="h-2.5 w-2.5 rounded-full bg-gray-30" />
          </span>
          <span className="truncate text-[0.8125rem] text-gray-60">{c.file}</span>
          <span className="ml-auto hidden font-sans text-[0.875rem] text-gray-50 sm:inline">{c.question}</span>
        </div>
        <div className="relative min-h-0 flex-1 overflow-hidden">
          <motion.div style={{ y: drift }} className="relative text-[0.75rem] tabular-nums sm:text-[0.8125rem]">
            <Row cells={["", "A", "B", "C", "D", "E", "F", "G"]} head style={{ opacity: others }} />
            <Row cells={["1", ...c.cols, "", "", ""]} bold style={{ opacity: others }} />
            {rows.map(([t, h], i) => {
              const spike = i >= SPIKE[0] && i <= SPIKE[1];
              return (
                <Row
                  key={i}
                  cells={[String(i + 2), ...stamp(i), num(t, lang), num(h, lang), "", "", ""]}
                  style={spike ? { backgroundColor: spikeBg, color: spikeInk } : { opacity: others }}
                />
              );
            })}
            <motion.span style={{ top: huntTop, opacity: huntOpacity }} className="absolute inset-x-0 h-7 border-2 border-gray-60 bg-ink/[0.06] transition-[top] duration-200 ease-out" />
          </motion.div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white to-transparent" />
        </div>
        {/* The grey of the old way, heavier as the hours go by. */}
        <motion.div style={{ opacity: dim }} className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(38,38,38,0.52),rgba(7,7,7,0.74))]" />
      </motion.div>
      {/* The scan line, wiping the sheet away to the map. */}
      <motion.div style={{ top: lineTop, opacity: lineOpacity }} className="absolute inset-x-0">
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-signal/25 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-[2px] bg-signal shadow-[0_0_24px_6px_rgba(69,237,125,0.55)]" />
      </motion.div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */

/** How far a window behind steps up, so its tab still shows (px), and how far below a new one starts its rise. */
const PEEK = 28;
const RISE = 208;

/**
 * The carrier sites as a deck: each one rises in from below and reads in full
 * in front, each one opened after it pushes it back a step (its tab still
 * showing above, and gone past the second), and when the pile clears they are
 * swiped away one by one, bringing the one behind forward. They stay solid
 * while they move, so no window's text shows through another's.
 */
export function PrologueDeck({
  pro,
  mode,
  places,
  lang,
  className,
}: {
  pro: MotionValue<number>;
  mode: Mode;
  places: PortalPlaces;
  lang: Lang;
  className?: string;
}) {
  const portals = PORTAL_SETS[mode];
  const text = useMemo(() => portalText(lang, places), [lang, places]);
  return (
    <div aria-hidden className={cn("pointer-events-none", className)}>
      <div className="relative h-full">
        {portals.map((portal, i) => (
          <DeckWindow key={portal.id} portal={portal} text={text} lang={lang} index={i} count={portals.length} pro={pro} />
        ))}
      </div>
    </div>
  );
}

function DeckWindow({
  portal,
  text,
  lang,
  index,
  count,
  pro,
}: {
  portal: Portal;
  text: PortalText;
  lang: Lang;
  index: number;
  count: number;
  pro: MotionValue<number>;
}) {
  const [a, b] = PT.site(index);
  const [c0, d] = PT.leave(index);
  // Steps back: the sites opened after this one and not yet closed.
  const depth = useTransform(pro, (v) => {
    let n = 0;
    for (let j = index + 1; j < count; j++) {
      const [ja, jb] = PT.site(j);
      const [jc, jd] = PT.leave(j);
      n += clamp01((v - ja) / (jb - ja)) - clamp01((v - jc) / (jd - jc));
    }
    return n;
  });
  const rise = useTransform(pro, [a, b], [0, 1], { ease: easeOut });
  const gone = useTransform(pro, [c0, d], [0, 1], { ease: easeIn });
  const y = useTransform([rise, depth], ([r, k]: number[]) => (1 - r) * RISE - k * PEEK);
  const x = useTransform(gone, (g) => `${g * 112}%`);
  const rotate = useTransform(gone, (g) => g * 5);
  const scale = useTransform(depth, (k) => 1 - k * 0.045);
  const opacity = useTransform([rise, depth, gone], ([r, k, g]: number[]) => clamp01(Math.min(r * 8, 3 - k, (1 - g) * 3)));
  return (
    <motion.div style={{ x, y, rotate, scale, opacity }} className="absolute inset-x-0 top-0 origin-top">
      <PortalWindow portal={portal} text={text} lang={lang} className="h-[14.5rem]" />
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */

/** A clock running as the page scrolls: the hours going by. */
function Clock({ pro, className }: { pro: MotionValue<number>; className?: string }) {
  const minute = useTransform(pro, [0, PT.captionOut[1]], [0, 360 * 9]);
  const hour = useTransform(pro, [0, PT.captionOut[1]], [0, 360 * 0.75]);
  return (
    <span aria-hidden className={cn("relative block shrink-0 rounded-full border-2", className)}>
      <motion.span style={{ rotate: hour }} className="absolute bottom-1/2 left-[calc(50%-1px)] block h-[28%] w-[2px] origin-bottom rounded-full bg-current" />
      <motion.span style={{ rotate: minute }} className="absolute bottom-1/2 left-[calc(50%-1px)] block h-[38%] w-[2px] origin-bottom rounded-full bg-current opacity-70" />
      <span className="absolute left-1/2 top-1/2 -ml-[3px] -mt-[3px] block h-1.5 w-1.5 rounded-full bg-current" />
    </span>
  );
}

/**
 * Where the outcomes will be, on a wide screen: the hours the old way costs,
 * then the carrier sites piling up below.
 */
export function PrologueColumn({ pro, mode, places, lang }: { pro: MotionValue<number>; mode: Mode; places: PortalPlaces; lang: Lang }) {
  const c = COPY[lang];
  const out = useTransform(pro, [...PT.captionOut], [1, 0]);
  const then = useTransform(pro, [...PT.then], [0, 1]);
  const thenY = useTransform(pro, [...PT.then], [10, 0]);
  const gone = useTransform(pro, (v) => (v >= PT.journeyIn[1] ? "hidden" : "visible"));
  return (
    <motion.div aria-hidden style={{ visibility: gone }} className="pointer-events-none absolute inset-0 flex flex-col">
      <motion.div style={{ opacity: out }} className="mt-5 flex gap-4 border-t border-gray-10 pt-5 xl:mt-6 xl:pt-6">
        <Clock pro={pro} className="mt-1 h-9 w-9 border-ink text-ink xl:h-10 xl:w-10" />
        <div className="min-w-0">
          <p className="text-pretty text-[1.125rem] leading-snug tracking-[-0.01em] text-ink xl:text-[1.25rem]">{c.hours}</p>
          <motion.p style={{ opacity: then, y: thenY }} className="mt-3 text-pretty text-[0.9375rem] leading-relaxed text-gray-60 xl:text-[1rem]">
            {c.then[mode]}
          </motion.p>
        </div>
      </motion.div>
      {/* Room above for the tabs behind; a site swiped away leaves at the column's edge, not over the sheet. */}
      <PrologueDeck pro={pro} mode={mode} places={places} lang={lang} className="-mx-4 mt-[4.5rem] h-[14.5rem] shrink-0 overflow-x-clip px-4 xl:-mx-6 xl:px-6" />
    </motion.div>
  );
}

/**
 * On a phone or tablet the opening has the map's room and the outcome card's
 * together: the sheet behind, the carrier sites piling up at the top, and the
 * hours at the bottom, giving way to the carrier sites as they arrive.
 */
export function PrologueStage({
  pro,
  setpoint,
  mode,
  places,
  lang,
  className,
}: {
  pro: MotionValue<number>;
  setpoint: number;
  mode: Mode;
  places: PortalPlaces;
  lang: Lang;
  className?: string;
}) {
  const c = COPY[lang];
  const out = useTransform(pro, [...PT.captionOut], [1, 0]);
  const hours = useTransform(pro, [...PT.then], [1, 0]);
  const then = useTransform(pro, [...PT.then], [0, 1]);
  const gone = useTransform(pro, (v) => (v >= PT.journeyIn[1] ? "hidden" : "visible"));
  return (
    <motion.div aria-hidden style={{ visibility: gone }} className={cn("pointer-events-none overflow-hidden rounded-[1.5rem]", className)}>
      <PrologueSheet pro={pro} setpoint={setpoint} lang={lang} />
      <PrologueDeck pro={pro} mode={mode} places={places} lang={lang} className="absolute inset-x-3 top-14 z-20 mx-auto h-[14.5rem] max-w-[22rem]" />
      <motion.div style={{ opacity: out }} className="absolute inset-x-2 bottom-2 z-20 flex gap-3 rounded-[1.25rem] bg-ink p-4 text-white shadow-[0_30px_70px_-30px_rgba(7,7,7,0.9)] md:p-5">
        <Clock pro={pro} className="mt-0.5 h-8 w-8 border-white/80 text-white" />
        {/* One line at a time, in the same place: the hours, then the carrier sites. */}
        <div className="grid min-w-0 text-pretty text-[0.9375rem] leading-snug tracking-[-0.01em]">
          <motion.p style={{ opacity: hours }} className="[grid-area:1/1]">
            {c.hours}
          </motion.p>
          <motion.p style={{ opacity: then }} className="[grid-area:1/1]">
            {c.then[mode]}
          </motion.p>
        </div>
      </motion.div>
    </motion.div>
  );
}
