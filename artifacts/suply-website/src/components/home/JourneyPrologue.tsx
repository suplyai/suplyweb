import { useMemo, type ComponentProps } from "react";
import { easeIn, easeInOut, easeOut, motion, useTransform, type MotionValue } from "framer-motion";
import { Check } from "lucide-react";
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

/** The opening's length (vh): the old way, then the turn to the new. */
export const OPENING_VH = 244;
const at = (vh: number) => vh / OPENING_VH;

/** Where each part plays, as a share of the opening stretch. */
const PT = {
  // The hours it costs light up word by word, while the sheet scrolls on behind.
  read: [at(2), at(28)],
  drift: [0, at(160)],
  hunt: [at(3), at(131)],
  // The grey is at its heaviest by here.
  heavy: at(120),
  then: [at(46), at(60)],
  // The sites pile up one after another, hold, then go the way they came: the last one opened first.
  site: (i: number) => [at(40 + i * 12.75), at(53 + i * 12.75)] as const,
  leave: (i: number) => [at(121 + (4 - i) * 5.1), at(131.5 + (4 - i) * 5.1)] as const,
  captionOut: [at(138), at(152)],
  // The grey lifts and the readings that matter light up.
  spot: [at(138), at(152)],
  // The turn: the switch slides over to the new way, and outcomes take the place of data;
  // then how: what Suply tracks to get there.
  flip: [at(150), at(162)],
  turn: [at(156), at(174)],
  how: [at(182), at(192)],
  // Then the scan line wipes the sheet away to the map.
  sweep: [at(196), at(226)],
  turnOut: [at(214), at(224)],
  switchOut: [at(216), at(226)],
  // The journey's own content comes in as the turn leaves, so the column is never left empty.
  journeyIn: [at(220), at(240)],
} as const;

/** When the journey's own content comes in over the last of the opening. */
export const JOURNEY_IN = PT.journeyIn;

const COPY = {
  en: {
    file: "logger_export_20418.csv",
    question: "2,880 readings. Which ones matter?",
    cols: ["Date", "Time", "Temp (°C)", "RH (%)"],
    ways: ["The old way", "With Suply"],
    hours: "Your team spends hours trawling through endless spreadsheets, trying to work out what went wrong and where.",
    turn: "With Suply, you get outcomes, not data: what went wrong, where, and what you can do about it.",
    how: {
      ocean:
        "Suply tracks the vessel, every container milestone and who had the cargo, alongside the readings from inside the container, and puts it all together for you.",
      air: "Suply tracks the flight, every handover and who had the cargo, alongside the readings from inside the shipment, and puts it all together for you.",
    },
    then: {
      ocean: "Then it's over to carrier websites and vessel trackers for the details.",
      air: "Then it's over to airline websites and flight trackers for the details.",
    },
  },
  es: {
    file: "exportacion_registrador_20418.csv",
    question: "2.880 lecturas. ¿Cuáles importan?",
    cols: ["Fecha", "Hora", "Temp. (°C)", "HR (%)"],
    ways: ["La forma antigua", "Con Suply"],
    hours: "Su equipo pasa horas revisando hojas de cálculo interminables para averiguar qué salió mal y dónde.",
    turn: "Con Suply, obtiene resultados, no datos: qué salió mal, dónde y qué puede hacer al respecto.",
    how: {
      ocean:
        "Suply sigue el buque, cada hito del contenedor y quién tenía la carga, junto con las lecturas desde dentro del contenedor, y lo reúne todo por usted.",
      air: "Suply sigue el vuelo, cada traspaso y quién tenía la carga, junto con las lecturas desde dentro del envío, y lo reúne todo por usted.",
    },
    then: {
      ocean: "Después, a los sitios de las navieras y de rastreo de buques para conseguir los detalles.",
      air: "Después, a los sitios de las aerolíneas y de rastreo de vuelos para conseguir los detalles.",
    },
  },
} as const;

/** What the opening says, for screen readers: the hours, the carrier sites, then the turn to the new way. */
export function prologueSummary(lang: Lang, mode: Mode) {
  const c = COPY[lang];
  return `${c.hours} ${c.then[mode]} ${c.turn} ${c.how[mode]}`;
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
export function PrologueSheet({
  pro,
  setpoint,
  lang,
  compact = false,
  className,
}: {
  pro: MotionValue<number>;
  setpoint: number;
  lang: Lang;
  /** A phone's short sheet: the readings that matter scroll up into view as they light up. */
  compact?: boolean;
  className?: string;
}) {
  const c = COPY[lang];
  // The logger reads around this cargo's own setpoint.
  const rows = useMemo(() => READINGS.map(([t, h]) => [setpoint + (t - 1), h] as const), [setpoint]);
  const drift = useTransform(
    pro,
    compact ? [0, PT.spot[0], PT.spot[1]] : [...PT.drift],
    compact ? ["0%", "-16%", "-40%"] : ["0%", "-18%"],
  );
  const dim = useTransform(pro, [0, PT.heavy, PT.spot[0], PT.spot[1]], [0.08, 0.78, 0.78, 0.12]);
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

/** A word of the statement, dim until the scroll reaches it. */
function Word({ word, pro, at }: { word: string; pro: MotionValue<number>; at: [number, number] }) {
  const opacity = useTransform(pro, at, [0.16, 1]);
  return (
    <>
      <motion.span style={{ opacity }}>{word}</motion.span>{" "}
    </>
  );
}

/** The statement, lighting up word by word as the page scrolls through `range`. */
function Statement({ text, pro, range }: { text: string; pro: MotionValue<number>; range: readonly [number, number] }) {
  const words = text.split(" ");
  const [a, b] = range;
  const each = (b - a) * 0.3;
  const step = words.length > 1 ? (b - a - each) / (words.length - 1) : 0;
  return (
    <>
      {words.map((w, i) => (
        <Word key={i} word={w} pro={pro} at={[a + i * step, a + i * step + each]} />
      ))}
    </>
  );
}

/** The opening's statements: large, so the old way and the turn to the new can't be missed. */
const STATEMENT = "mt-5 text-pretty text-[1.625rem] leading-[1.14] tracking-[-0.025em] text-ink xl:text-[1.875rem] 2xl:text-[2.125rem]";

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

/** The new way's mark, beside the turn: the clock's place, with the answer in it. */
function Tick({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("flex shrink-0 items-center justify-center rounded-full border-2", className)}>
      <Check className="h-[55%] w-[55%]" strokeWidth={2.5} />
    </span>
  );
}

/**
 * The old way or the new, floating over the sheet: the ink thumb sits on the
 * old way through the opening and slides across at the turn, then the switch
 * leaves with the sheet.
 */
export function PrologueSwitch({ pro, lang, className }: { pro: MotionValue<number>; lang: Lang; className?: string }) {
  const c = COPY[lang];
  const side = useTransform(pro, [...PT.flip], [0, 1], { ease: easeInOut });
  const x = useTransform(side, (v) => `${v * 100}%`);
  const ink = [useTransform(side, [0, 1], ["#ffffff", "#4f4d4c"]), useTransform(side, [0, 1], ["#4f4d4c", "#ffffff"])];
  const opacity = useTransform(pro, [...PT.switchOut], [1, 0]);
  const gone = useTransform(pro, (v) => (v >= PT.switchOut[1] ? "hidden" : "visible"));
  return (
    <motion.div aria-hidden style={{ opacity, visibility: gone }} className={cn("pointer-events-none justify-center", className)}>
      <div className="relative grid grid-cols-2 rounded-full bg-white p-1 shadow-[0_14px_40px_-14px_rgba(7,7,7,0.55)]">
        <motion.span style={{ x }} className="absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-ink" />
        {c.ways.map((way, i) => (
          <motion.span
            key={way}
            style={{ color: ink[i] }}
            className="relative whitespace-nowrap px-3.5 py-1.5 text-center text-[0.8125rem] font-semibold tracking-[-0.01em] sm:px-5 sm:py-2 sm:text-[0.9375rem]"
          >
            {way}
          </motion.span>
        ))}
      </div>
    </motion.div>
  );
}

/**
 * Where the outcomes will be, on a wide screen: the hours the old way costs,
 * then the carrier sites piling up below; at the turn, what the same data
 * becomes with Suply, in the same place.
 */
export function PrologueColumn({ pro, mode, places, lang }: { pro: MotionValue<number>; mode: Mode; places: PortalPlaces; lang: Lang }) {
  const c = COPY[lang];
  const out = useTransform(pro, [...PT.captionOut], [1, 0]);
  const then = useTransform(pro, [...PT.then], [0, 1]);
  const thenY = useTransform(pro, [...PT.then], [10, 0]);
  const turn = useTransform(pro, [PT.turn[0] - at(4), PT.turn[0], PT.turnOut[0], PT.turnOut[1]], [0, 1, 1, 0]);
  const turnY = useTransform(pro, [PT.turn[0] - at(4), PT.turn[0]], [10, 0]);
  const how = useTransform(pro, [...PT.how], [0, 1]);
  const howY = useTransform(pro, [...PT.how], [10, 0]);
  const gone = useTransform(pro, (v) => (v >= PT.journeyIn[1] ? "hidden" : "visible"));
  return (
    <motion.div aria-hidden style={{ visibility: gone }} className="pointer-events-none absolute inset-0 flex flex-col">
      <div className="relative mt-5 border-t border-gray-10 pt-6 xl:mt-6 xl:pt-7">
        <motion.div style={{ opacity: out }}>
          <Clock pro={pro} className="h-10 w-10 border-ink text-ink xl:h-11 xl:w-11" />
          <p className={STATEMENT}>
            <Statement text={c.hours} pro={pro} range={PT.read} />
          </p>
          <motion.p style={{ opacity: then, y: thenY }} className="mt-4 text-pretty text-[1rem] leading-relaxed text-gray-60 xl:text-[1.0625rem]">
            {c.then[mode]}
          </motion.p>
        </motion.div>
        {/* The turn, in the hours' place. */}
        <motion.div style={{ opacity: turn, y: turnY }} className="absolute inset-x-0 top-6 xl:top-7">
          <Tick className="h-10 w-10 border-ink text-ink xl:h-11 xl:w-11" />
          <p className={STATEMENT}>
            <Statement text={c.turn} pro={pro} range={PT.turn} />
          </p>
          <motion.p style={{ opacity: how, y: howY }} className="mt-4 text-pretty text-[1rem] leading-relaxed text-gray-60 xl:text-[1.0625rem]">
            {c.how[mode]}
          </motion.p>
        </motion.div>
      </div>
      {/* Room above for the tabs behind; a site swiped away leaves at the column's edge, not over the sheet. */}
      <PrologueDeck pro={pro} mode={mode} places={places} lang={lang} className="-mx-4 mt-auto mb-2 h-[14.5rem] shrink-0 overflow-x-clip px-4 xl:-mx-6 xl:px-6" />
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
  const out = useTransform(pro, [...PT.turnOut], [1, 0]);
  // One line gives way before the next comes in, so the two never show through each other.
  const half = (PT.then[0] + PT.then[1]) / 2;
  const hours = useTransform(pro, [PT.then[0], half], [1, 0]);
  const then = useTransform(pro, [half, PT.then[1], PT.captionOut[0], PT.captionOut[1]], [0, 1, 1, 0]);
  const clock = useTransform(pro, [...PT.captionOut], [1, 0]);
  const howHalf = (PT.how[0] + PT.how[1]) / 2;
  const turn = useTransform(pro, [PT.turn[0] - at(4), PT.turn[0], PT.how[0], howHalf], [0, 1, 1, 0]);
  const tick = useTransform(pro, [PT.turn[0] - at(4), PT.turn[0]], [0, 1]);
  const how = useTransform(pro, [howHalf, PT.how[1]], [0, 1]);
  const gone = useTransform(pro, (v) => (v >= PT.journeyIn[1] ? "hidden" : "visible"));
  return (
    <motion.div aria-hidden style={{ visibility: gone }} className={cn("pointer-events-none overflow-hidden rounded-[1.5rem]", className)}>
      <PrologueSheet pro={pro} setpoint={setpoint} lang={lang} compact />
      <PrologueSwitch pro={pro} lang={lang} className="absolute inset-x-0 top-2.5 z-30 flex" />
      <PrologueDeck pro={pro} mode={mode} places={places} lang={lang} className="absolute inset-x-3 top-[4.25rem] z-20 mx-auto h-[14.5rem] max-w-[22rem]" />
      <motion.div style={{ opacity: out }} className="absolute inset-x-2 bottom-2 z-20 flex gap-3 rounded-[1.25rem] bg-ink p-4 text-white shadow-[0_30px_70px_-30px_rgba(7,7,7,0.9)] md:p-5">
        <span className="relative mt-0.5 h-8 w-8 shrink-0">
          <motion.span style={{ opacity: clock }} className="absolute inset-0">
            <Clock pro={pro} className="h-8 w-8 border-white/80 text-white" />
          </motion.span>
          <motion.span style={{ opacity: tick }} className="absolute inset-0">
            <Tick className="h-8 w-8 border-white/80 text-white" />
          </motion.span>
        </span>
        {/* One line at a time, in the same place: the hours, the carrier sites, the turn, then how. */}
        <div className="grid min-w-0 text-pretty text-[1.0625rem] leading-[1.25] tracking-[-0.015em] md:text-[1.25rem]">
          <motion.p style={{ opacity: hours }} className="[grid-area:1/1]">
            <Statement text={c.hours} pro={pro} range={PT.read} />
          </motion.p>
          <motion.p style={{ opacity: then }} className="self-center [grid-area:1/1]">
            {c.then[mode]}
          </motion.p>
          <motion.p style={{ opacity: turn }} className="[grid-area:1/1]">
            <Statement text={c.turn} pro={pro} range={PT.turn} />
          </motion.p>
          <motion.p style={{ opacity: how }} className="self-center text-[0.9375rem] leading-snug text-white/85 md:text-[1.0625rem] [grid-area:1/1]">
            {c.how[mode]}
          </motion.p>
        </div>
      </motion.div>
    </motion.div>
  );
}
