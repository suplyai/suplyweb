import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileMinus,
  FileText,
  Globe2,
  Handshake,
  Hourglass,
  MapPin,
  Plane,
  Receipt,
  Scale,
  ShieldCheck,
  Ship,
  Thermometer,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useLang } from "@/i18n/LangContext";
import { Layout } from "@/components/site/Layout";
import {
  Arrow,
  Button,
  ButtonLink,
  CheckIcon,
  DiagonalArrow,
  MediaFrame,
  PlusIcon,
  openCal,
} from "@/components/site/primitives";
import { CountUp, EASE, EASE_EXPO, Reveal, ScrollFill, SplitReveal, Stagger, StaggerItem } from "@/components/site/motion";
import { scrollToTarget } from "@/components/site/SmoothScroll";
import { PinnedSteps } from "@/components/explainers/PinnedSteps";
import { OldWayNewWay } from "./OldWayNewWay";
import { COMMODITY_PHOTO, IdentifierArt } from "./IdentifierArt";
import { VoyageMap } from "@/components/explainers/VoyageMap";
import { WORLD_DOT_COLS, WORLD_DOT_ROWS } from "@/lib/voyageMap";

// Data types
type CargoType = "roses" | "blueberries" | "avocados" | null;

interface CargoSpec {
  name: string;
  mode: "air" | "ocean";
  modeLabel: string;
  temp: string;
  /** Relative humidity the cargo keeps best at. */
  rh: string;
  spike: string;
  sustained: string;
  risk: string;
  biology: string;
}

const CARGO_SPECS_EN: Record<NonNullable<CargoType>, CargoSpec> = {
  roses: {
    name: "Cut Roses",
    mode: "air",
    modeLabel: "By air",
    temp: "1°C - 3°C",
    rh: "90–95% RH",
    spike: "45-min spike tolerance",
    sustained: "2-hour material deviation",
    risk: "Heat shortens vase life",
    biology: "Every hour above 3°C costs vase life. Temperature control prevents premature blooming.",
  },
  blueberries: {
    name: "Blueberries",
    mode: "air",
    modeLabel: "By air",
    temp: "0°C - 2°C",
    rh: "90–95% RH",
    spike: "30-min spike tolerance",
    sustained: "2-hour material deviation",
    risk: "Respiration heat risk",
    biology: "Generates own heat. A 30-minute spike to 4°C triggers specific alerts.",
  },
  avocados: {
    name: "Avocados",
    mode: "ocean",
    modeLabel: "By ocean",
    temp: "4°C - 6°C",
    rh: "85–90% RH",
    spike: "1-hour spike tolerance",
    sustained: "4-hour material deviation",
    risk: "Chilling injury risk",
    biology: "Damaged by cold as much as heat. A dip below 3°C matters as much as a spike above 8°C, so the profile watches both directions.",
  },
};

const CARGO_SPECS_ES: Record<NonNullable<CargoType>, CargoSpec> = {
  roses: {
    name: "Rosas Cortadas",
    mode: "air",
    modeLabel: "Por aire",
    temp: "1°C - 3°C",
    rh: "90–95 % HR",
    spike: "Tolerancia a picos de 45 min",
    sustained: "Desviación material de 2 horas",
    risk: "El calor acorta su vida en florero",
    biology: "Cada hora por encima de 3°C le resta vida en florero. El control de temperatura evita la floración prematura.",
  },
  blueberries: {
    name: "Arándanos",
    mode: "air",
    modeLabel: "Por aire",
    temp: "0°C - 2°C",
    rh: "90–95 % HR",
    spike: "Tolerancia a picos de 30 min",
    sustained: "Desviación material de 2 horas",
    risk: "Riesgo de calor por respiración",
    biology: "Genera su propio calor. Un pico de 30 minutos a 4°C activa alertas específicas.",
  },
  avocados: {
    name: "Aguacates",
    mode: "ocean",
    modeLabel: "Por mar",
    temp: "4°C - 6°C",
    rh: "85–90 % HR",
    spike: "Tolerancia a picos de 1 hora",
    sustained: "Desviación material de 4 horas",
    risk: "Riesgo de daño por frío",
    biology: "El frío lo daña tanto como el calor. Una caída por debajo de 3°C importa tanto como un pico por encima de 8°C, así que el perfil vigila ambas direcciones.",
  },
};


/** The ten scenes of the original walkthrough, now sections of one long page. */
const SCENES = ["intro", "picker", "paths", "onboarding", "profile", "alert", "phase", "verdict", "report", "beyond", "tally", "cta"] as const;
type Scene = (typeof SCENES)[number];
const sceneId = (s: Scene) => `hiw-${s}`;
/** Scenes 2–10 are the nine chapters. */
const FIRST_CHAPTER = 2;
const LAST_CHAPTER = 10;

const PHOTO = {
  air: "/cargopl1.webp",
  ocean: "/pexels-njeromin-12378286%20(1).jpg",
  network: "/Avianca_flowers.webp",
  transit: "/truckhero.webp",
  device: "/handecho.webp",
};

/** "Cut Roses" → "Cut roses": cargo and phase names read as sentence-case headings. */
const sentence = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

/** Chapter opening: headline, with the intro beside (split) or below (center). */
function ChapterHeader({
  title,
  intro,
  align = "split",
  className,
}: {
  title: string;
  intro?: ReactNode;
  align?: "split" | "center";
  className?: string;
}) {
  if (align === "center") {
    return (
      <div className={cn("mx-auto max-w-[52rem] text-center", className)}>
        <SplitReveal as="h2" text={title} className="type-h1" />
        {intro && (
          <Reveal delay={0.1}>
            <div className="text-xl-body mx-auto mt-6 max-w-[44rem] text-gray-60">{intro}</div>
          </Reveal>
        )}
      </div>
    );
  }
  return (
    // Title and intro share the content's left edge, so nothing floats between columns.
    <div className={cn("max-w-[52rem]", className)}>
      <SplitReveal as="h2" text={title} className="type-h1" />
      {intro && (
        <Reveal delay={0.1}>
          <div className="text-xl-body mt-6 max-w-[44rem] text-gray-60">{intro}</div>
        </Reveal>
      )}
    </div>
  );
}

/** The takeaway under a chapter, with optional detail that opens inside the same card. */
function Outcome({
  children,
  more,
  className,
  tone = "sage",
}: {
  children: ReactNode;
  more?: ReactNode;
  className?: string;
  tone?: "sage" | "white";
}) {
  const { lang } = useLang();
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();
  const id = `outcome-more-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const es = lang === "es";
  return (
    <Reveal
      className={cn(
        "mt-10 flex max-w-[44rem] items-start gap-4 rounded-[1.25rem] p-5 text-left md:gap-5 md:p-6",
        tone === "sage" ? "bg-sage-10" : "bg-white/75",
        className,
      )}
    >
      <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink text-signal">
        <Arrow className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1 pt-1">
        <p className="text-l-body text-ink">{children}</p>
        {more && (
          <>
            <motion.div
              id={id}
              initial={false}
              animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
              transition={reduced ? { duration: 0 } : { duration: 0.5, ease: EASE_EXPO, opacity: { duration: 0.3 } }}
              aria-hidden={!open}
              inert={!open}
              className="overflow-hidden"
            >
              <div className="text-body pt-3 text-gray-60">{more}</div>
            </motion.div>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls={id}
              className="group -mb-2 mt-1 inline-flex min-h-11 items-center gap-2.5 text-[0.9375rem] font-medium text-ink"
            >
              <span
                aria-hidden
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full transition-colors duration-300 ease-brand",
                  open
                    ? "bg-ink text-white"
                    : tone === "sage"
                      ? "bg-white group-hover:bg-ink group-hover:text-white"
                      : "border border-gray-30 group-hover:border-ink",
                )}
              >
                <PlusIcon className={cn("h-3 w-3 transition-transform duration-500 ease-brand", open && "rotate-45")} />
              </span>
              {open ? (es ? "Ver menos" : "Show less") : es ? "Saber más" : "Learn more"}
            </button>
          </>
        )}
      </div>
    </Reveal>
  );
}

function Chips({ items, className, dark }: { items: string[]; className?: string; dark?: boolean }) {
  return (
    <Stagger as="ul" className={cn("flex flex-wrap gap-2", className)} stagger={0.035}>
      {items.map((item) => (
        <StaggerItem
          as="li"
          key={item}
          y={10}
          className={cn(
            "rounded-full border px-3.5 py-2 text-[0.875rem] leading-tight",
            dark ? "border-white/15 bg-white/10 text-white" : "border-gray-20 bg-white text-ink",
          )}
        >
          {item}
        </StaggerItem>
      ))}
    </Stagger>
  );
}

function IconBadge({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span aria-hidden className={cn("flex h-12 w-12 items-center justify-center rounded-full [&_svg]:h-5 [&_svg]:w-5", className)}>
      {children}
    </span>
  );
}

type Step = { title: ReactNode; body?: ReactNode; flag?: boolean };

/** The numbered list beside a pinned scene. Titles jump to their step while pinned. */
function StepList({
  steps,
  active,
  pinned,
  goTo,
  icon,
}: {
  steps: Step[];
  active: number;
  pinned: boolean;
  goTo: (i: number) => void;
  icon?: ReactNode;
}) {
  return (
    <ol className="relative">
      {steps.map((s, i) => {
        const current = i === active;
        const done = pinned && i < active;
        const lit = !pinned || current;
        const titleClass = cn(
          "type-h4 text-left transition-colors duration-500",
          lit || done ? "text-ink" : "text-gray-40",
        );
        return (
          <li key={i} className="relative flex gap-5 pb-8 last:pb-0" aria-current={pinned && current ? "step" : undefined}>
            {i < steps.length - 1 && (
              <span aria-hidden className="absolute bottom-0 left-5 top-12 w-px -translate-x-1/2 bg-gray-20">
                <span
                  className={cn(
                    "absolute inset-0 origin-top bg-ink transition-transform duration-700 ease-expo",
                    !pinned || i < active ? "scale-y-100" : "scale-y-0",
                  )}
                />
              </span>
            )}
            <span
              aria-hidden
              className={cn(
                "mono relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[0.8125rem] transition-colors duration-500",
                s.flag && lit
                  ? "bg-warning text-ink"
                  : current || !pinned
                    ? "bg-ink text-white"
                    : done
                      ? "bg-ink text-signal"
                      : "border border-gray-30 bg-white text-gray-50",
              )}
            >
              {icon ?? (done ? <CheckIcon className="h-3.5 w-3.5" /> : i + 1)}
            </span>
            <div className="min-w-0 pt-1.5">
              {pinned ? (
                <button type="button" onClick={() => goTo(i)} className={cn(titleClass, "block hover:text-ink")}>
                  {s.title}
                </button>
              ) : (
                <p className={titleClass}>{s.title}</p>
              )}
              {s.body && (
                <div
                  className={cn(
                    "text-body mt-2 max-w-[30rem] transition-[color,opacity] duration-500",
                    lit ? "text-gray-60" : "text-gray-60 opacity-45",
                  )}
                >
                  {s.body}
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/** A small reading trace for the three filters: defrost dip, brief spike, sustained deviation. */
function Trace({ kind }: { kind: "defrost" | "spike" | "sustained" }) {
  const reduced = useReducedMotion();
  const base = {
    defrost: "M0 46 C30 46 60 44 92 46 S112 47 120 52 S134 68 146 66 S158 48 172 46 S240 45 280 46",
    spike: "M0 48 C40 48 80 46 120 47 S138 48 142 40 S148 10 152 12 S158 44 164 47 S240 48 280 46",
    sustained: "M0 47 C30 47 60 46 84 47 S100 44 110 30 S124 14 140 15 S200 16 230 14 S262 15 280 16",
  }[kind];
  const alert = kind === "sustained";
  const draw = reduced
    ? {}
    : {
        initial: { pathLength: 0 },
        whileInView: { pathLength: 1 },
        viewport: { once: true, margin: "0px 0px -10% 0px" },
        transition: { duration: 1.6, ease: EASE_EXPO, delay: 0.2 },
      };
  return (
    <svg viewBox="0 0 280 80" fill="none" aria-hidden className="h-20 w-full overflow-visible">
      <rect x="0" y="28" width="280" height="32" rx="4" fill="currentColor" opacity="0.06" />
      <path d="M0 28H280M0 60H280" stroke="currentColor" strokeOpacity="0.28" strokeDasharray="2 4" />
      {alert && <rect x="110" y="6" width="170" height="22" fill="var(--color-error)" opacity="0.14" />}
      <motion.path
        d={base}
        stroke={alert ? "var(--color-error)" : "currentColor"}
        strokeOpacity={alert ? 1 : 0.8}
        strokeWidth="1.75"
        strokeLinecap="round"
        {...draw}
      />
      {!alert && (
        <circle
          cx={kind === "defrost" ? 140 : 150}
          cy={kind === "defrost" ? 64 : 14}
          r="9"
          stroke="currentColor"
          strokeOpacity="0.45"
          strokeDasharray="2 3"
        />
      )}
    </svg>
  );
}

/** Floating chapter control: previous and next, progress, and the cargo in play. */
/** The Suply device, held up in a hand, rising a little as the card scrolls through. */
function DeviceCard({ title, body }: { title: string; body: string }) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduced ? ["0%", "0%"] : ["10%", "-6%"]);
  return (
    <article
      ref={ref}
      className="group relative flex h-[32rem] flex-col overflow-hidden rounded-[1.5rem] bg-gray-5 sm:h-[34rem] md:h-[26rem] md:flex-row lg:h-[36rem] lg:flex-col"
    >
      <div className="relative z-10 p-6 md:w-1/2 md:p-9 lg:w-auto">
        <h3 className="type-h3">{title}</h3>
        <p className="text-body mt-4 max-w-[30rem] text-gray-60">{body}</p>
      </div>
      <div className="relative min-h-0 flex-1">
        <motion.img
          src={PHOTO.device}
          alt=""
          loading="lazy"
          width={1395}
          height={1127}
          style={{ y }}
          className="absolute -bottom-[14%] left-1/2 w-[118%] max-w-none -translate-x-[46%] object-contain transition-transform duration-[1.4s] ease-brand group-hover:scale-[1.03] md:-bottom-[30%] md:w-[128%] md:-translate-x-[42%] lg:-bottom-[14%] lg:w-[118%] lg:-translate-x-[46%]"
        />
      </div>
    </article>
  );
}

/** Mercator position on the dot grid: one unit is two degrees of longitude, rows start at 80°N. */
const MERC = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
const gridPos = (lon: number, lat: number) => ({ x: (lon + 236) / 2, y: (MERC(80) - MERC(lat)) / ((2 * Math.PI) / 180) });

/** Ports and airports Suply readings come in from, as lit points on the map. */
const LIT: [number, number][] = [
  [-77.1, -12.05], [-79.9, -2.2], [-79.57, 8.95], [-75.5, 10.4], [-74.1, 4.7], [-71.6, -33.0], [-46.3, -23.96],
  [-80.2, 25.8], [-74.0, 40.7], [-118.2, 33.75], [4.48, 51.92], [0.48, 51.5], [9.99, 53.55], [-5.45, 36.13],
  [-0.33, 39.45], [18.42, -33.92], [31.03, -29.86], [39.67, -4.04], [55.27, 25.2], [103.8, 1.29],
];

/** The map's window: the Americas, Europe and Africa, out to the Gulf. */
const NET = { x: 59, y: 22, w: 90, h: 76 };

/** Land dots with at least one neighbour, so lone islands don't sit as stray dots in the sea. Built once, in the browser. */
let netDotsPath: string | null = null;
function netDots() {
  if (netDotsPath) return netDotsPath;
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
      if ([-1, 0, 1].some((dr) => [-1, 0, 1].some((dc) => (dr || dc) && on(row + dr, col + dc)))) d += `M${col + off} ${row}h0`;
    }
  });
  return (netDotsPath = d);
}

/** A dark dotted map with Suply's lit points pulsing on it, and the words along the bottom. */
function NetworkCard({ title, body }: { title: string; body: string }) {
  const reduced = useReducedMotion();
  const [dots, setDots] = useState("");
  useEffect(() => setDots(netDots()), []);
  return (
    <article className="relative isolate flex h-[32rem] flex-col justify-end overflow-hidden rounded-[1.5rem] bg-ink text-white sm:h-[34rem] md:h-[30rem] lg:h-[36rem]">
      <svg
        aria-hidden="true"
        viewBox={`${NET.x} ${NET.y} ${NET.w} ${NET.h}`}
        preserveAspectRatio="xMidYMin meet"
        className="absolute inset-x-0 top-0 -z-10 h-[78%] w-full md:h-[82%]"
      >
        <path
          d={dots}
          fill="none"
          stroke="#fff"
          strokeOpacity={0.2}
          strokeWidth={0.62}
          strokeLinecap="round"
          className="transition-opacity duration-1000"
          style={{ opacity: dots ? 1 : 0 }}
        />
        {LIT.map(([lon, lat], i) => {
          const { x, y } = gridPos(lon, lat);
          return (
            <g key={i}>
              {!reduced && (
                <circle cx={x} cy={y} r={0.6} fill="var(--color-signal)">
                  <animate attributeName="r" values="0.6;2.6" dur="2.8s" begin={`${(i * 0.37) % 2.8}s`} repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.55;0" dur="2.8s" begin={`${(i * 0.37) % 2.8}s`} repeatCount="indefinite" />
                </circle>
              )}
              <circle cx={x} cy={y} r={0.62} fill="var(--color-signal)" />
            </g>
          );
        })}
      </svg>
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-gradient-to-t from-ink via-ink/85 to-transparent" />
      <div className="p-6 md:p-9">
        <h3 className="type-h3">{title}</h3>
        <p className="text-body mt-4 max-w-[30rem] text-white/75">{body}</p>
      </div>
    </article>
  );
}

/** The truck photo fills the card, set low so it clears the words; its sky fades into the ink behind them. */
function QuestionsCard({ title, body }: { title: string; body: string }) {
  return (
    <article className="group relative isolate flex h-[32rem] flex-col overflow-hidden rounded-[1.5rem] bg-ink text-white sm:h-[34rem] md:h-[30rem] lg:h-[36rem]">
      <img
        src={PHOTO.transit}
        alt=""
        loading="lazy"
        className="absolute inset-x-0 top-[34%] -z-10 h-[80%] w-full object-cover object-[35%_center] transition-transform duration-[1.4s] ease-brand [-webkit-mask-image:linear-gradient(to_bottom,transparent,#000_32%)] [mask-image:linear-gradient(to_bottom,transparent,#000_32%)] group-hover:scale-[1.04] md:top-[40%] md:h-[66%] lg:top-[38%] lg:h-[68%]"
      />
      <div className="p-6 md:p-9">
        <h3 className="type-h3">{title}</h3>
        <p className="text-body mt-4 max-w-[30rem] text-white/80">{body}</p>
      </div>
    </article>
  );
}

interface TallyRow {
  icon: LucideIcon;
  title: string;
  detail: string;
  /** A sum counted towards the total, a sum that isn't, or a plain result. */
  value: string;
  kind: "counted" | "context" | "result";
  note?: string;
}

/** One stretch of the ledger's thread, from this stop's centre to the next, drawn over its share of the scroll. */
function Thread({ progress, range }: { progress: MotionValue<number>; range: [number, number] }) {
  const scaleY = useTransform(progress, range, [0, 1]);
  return (
    <span
      aria-hidden
      className="absolute -bottom-9 left-5 top-9 w-px -translate-x-1/2 bg-gray-20 sm:-bottom-10 sm:top-10"
    >
      <motion.span style={{ scaleY }} className="absolute inset-0 origin-top bg-ink" />
    </span>
  );
}

/** Shipment 20418 from the hero, every outcome in the order it happens, then the sum. */
function TallyLedger({
  head,
  lane,
  rows,
  totalLabel,
  totalNote,
  total,
}: {
  head: string;
  lane: string;
  rows: TallyRow[];
  totalLabel: string;
  totalNote: string;
  total: string;
}) {
  const reduced = useReducedMotion();
  const list = useRef<HTMLDivElement>(null);
  // The thread between the stages draws in as the ledger scrolls up.
  const { scrollYProgress } = useScroll({ target: list, offset: ["start 0.8", "end 0.65"] });
  const fill = useTransform(scrollYProgress, [0, 1], [reduced ? 1 : 0, 1]);
  return (
    <div className="rounded-[2rem] bg-gray-5 p-2 sm:p-3">
      <div className="rounded-[1.5rem] bg-white px-5 pb-6 pt-5 sm:px-8 sm:pb-8 sm:pt-7">
        <div className="flex items-center gap-3 border-b border-gray-10 pb-5 sm:pb-6">
          <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink text-white">
            <Ship className="h-[1.125rem] w-[1.125rem]" strokeWidth={1.6} />
          </span>
          <div className="min-w-0">
            <p className="text-[1rem] font-medium leading-tight text-ink">{head}</p>
            <p className="mt-0.5 truncate text-[0.875rem] text-gray-60">{lane}</p>
          </div>
        </div>
        <div ref={list}>
          <Stagger as="ol" className="py-2" stagger={0.08}>
            {rows.map((r, i) => (
              <StaggerItem
                as="li"
                key={r.title}
                y={14}
                className="relative grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 py-4 sm:grid-cols-[2.5rem_minmax(0,1fr)_auto] sm:gap-x-6 sm:py-5"
              >
                {i < rows.length - 1 && <Thread progress={fill} range={[i / (rows.length - 1), (i + 1) / (rows.length - 1)]} />}
                <span
                  aria-hidden
                  className={cn(
                    "relative flex h-10 w-10 items-center justify-center rounded-full ring-4 ring-white",
                    r.kind === "counted" ? "bg-signal-soft text-signal-deep" : "bg-gray-5 text-ink",
                  )}
                >
                  <r.icon className="h-[1.125rem] w-[1.125rem]" strokeWidth={1.6} />
                </span>
                <div className="min-w-0 pt-0.5">
                  <p className="text-[1.0625rem] font-medium leading-snug text-ink">{r.title}</p>
                  <p className="mt-1 text-[0.9375rem] leading-relaxed text-gray-60">{r.detail}</p>
                </div>
                <div className="col-start-2 mt-3 sm:col-start-3 sm:mt-0 sm:pt-0.5 sm:text-right">
                  {r.kind === "result" ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-5 px-3 py-1.5 text-[0.875rem] leading-tight text-ink">
                      <CheckIcon className="h-3 w-3 text-signal-deep" />
                      {r.value}
                    </span>
                  ) : (
                    <>
                      <p
                        className={cn(
                          "text-[1.3125rem] leading-tight tracking-[-0.02em] tabular-nums",
                          r.kind === "counted" ? "font-medium text-ink" : "text-gray-60",
                        )}
                      >
                        {r.value}
                      </p>
                      {r.note && <p className="mt-0.5 text-[0.8125rem] text-gray-60">{r.note}</p>}
                    </>
                  )}
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
        <div className="flex flex-col gap-2 border-t-2 border-ink pt-5 sm:flex-row sm:items-end sm:justify-between sm:gap-6 sm:pt-6">
          <div>
            <p className="type-h5">{totalLabel}</p>
            <p className="mt-1 text-[0.875rem] text-gray-60">{totalNote}</p>
          </div>
          <p className="type-h2 tabular-nums">
            <CountUp value={total} />
          </p>
        </div>
      </div>
    </div>
  );
}

function ChapterDock({
  visible,
  chapter,
  labels,
  onPrev,
  onNext,
  prevLabel,
  nextLabel,
  cargo,
  cargoOptions,
  onCargo,
  cargoGroupLabel,
}: {
  visible: boolean;
  chapter: number;
  labels: string[];
  onPrev: () => void;
  onNext: () => void;
  prevLabel: string;
  nextLabel: string;
  cargo: CargoType;
  cargoOptions: { id: NonNullable<CargoType>; label: string }[];
  onCargo: (c: NonNullable<CargoType>) => void;
  cargoGroupLabel: string;
}) {
  const reduced = useReducedMotion();
  // Portalled to <body>: the page's <main> keeps a transform from its entry animation,
  // which would otherwise pin this "fixed" bar to the page instead of the viewport.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return createPortal(
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-40 hidden justify-center lg:flex">
      <AnimatePresence>
        {visible && (
          <motion.div
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 24 }}
            transition={{ duration: 0.5, ease: EASE_EXPO }}
            className="glass-light pointer-events-auto flex items-center gap-1 rounded-full p-1.5"
          >
            <button
              type="button"
              onClick={onPrev}
              aria-label={prevLabel}
              className="flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-gray-10"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />
            </button>
            <div className="w-[20rem] px-2">
              <div className="relative h-5 overflow-hidden">
                <AnimatePresence initial={false} mode="popLayout">
                  <motion.p
                    key={chapter}
                    initial={reduced ? false : { y: 14, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={reduced ? undefined : { y: -14, opacity: 0 }}
                    transition={{ duration: 0.4, ease: EASE_EXPO }}
                    className="truncate text-[0.875rem] leading-5 text-ink"
                  >
                    {labels[chapter]}
                  </motion.p>
                </AnimatePresence>
              </div>
              <div className="mt-1.5 flex gap-1" aria-hidden>
                {labels.map((l, i) => (
                  <span
                    key={l}
                    className={cn(
                      "h-[3px] flex-1 rounded-full transition-colors duration-500",
                      i < chapter ? "bg-ink/45" : i === chapter ? "bg-ink" : "bg-gray-20",
                    )}
                  />
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={onNext}
              aria-label={nextLabel}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-white transition-colors hover:bg-gray-80"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
            </button>
            <span aria-hidden className="mx-1.5 h-6 w-px bg-gray-20" />
            <div role="group" aria-label={cargoGroupLabel} className="flex gap-0.5">
              {cargoOptions.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  aria-pressed={cargo === o.id}
                  onClick={() => onCargo(o.id)}
                  className={cn(
                    "h-10 rounded-full px-3.5 text-[0.875rem] transition-colors duration-300",
                    cargo === o.id ? "bg-ink text-white" : "text-gray-60 hover:bg-gray-10 hover:text-ink",
                  )}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>,
    document.body,
  );
}

export default function HowItWorksPage() {
  const { lang } = useLang();
  const es = lang === "es";
  const L = useCallback((en: string, esStr: string) => (es ? esStr : en), [es]);
  const CARGO_SPECS = es ? CARGO_SPECS_ES : CARGO_SPECS_EN;
  const homeHref = es ? "/es" : "/";
  const reduced = useReducedMotion();

  const [cargo, setCargo] = useState<CargoType>(null);
  const [activeScene, setActiveScene] = useState(0);
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sceneEls = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    return () => {
      if (advanceTimer.current) clearTimeout(advanceTimer.current);
    };
  }, []);

  // Track the scene that crosses the middle of the viewport.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const i = sceneEls.current.indexOf(e.target as HTMLElement);
          if (i >= 0) setActiveScene(i);
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    sceneEls.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  const goTo = useCallback((i: number) => {
    const el = sceneEls.current[Math.max(0, Math.min(SCENES.length - 1, i))];
    if (el) scrollToTarget(el);
  }, []);
  const goNext = useCallback(() => goTo(activeScene + 1), [goTo, activeScene]);
  const goPrev = useCallback(() => goTo(activeScene - 1), [goTo, activeScene]);

  // Keyboard navigation: the arrow keys step between scenes.
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable='true']")) return;
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goNext, goPrev]);

  const sceneRef = (s: Scene) => (el: HTMLElement | null) => {
    sceneEls.current[SCENES.indexOf(s)] = el;
  };

  const pickCargo = (c: NonNullable<CargoType>, advance: boolean) => {
    setCargo(c);
    if (advanceTimer.current) clearTimeout(advanceTimer.current);
    if (!advance) return;
    advanceTimer.current = setTimeout(() => {
      advanceTimer.current = null;
      goTo(SCENES.indexOf("paths"));
    }, 400);
  };

  const spec = cargo ? CARGO_SPECS[cargo] : null;
  const isAir = spec?.mode === "air";
  const cargoIds = ["roses", "blueberries", "avocados"] as NonNullable<CargoType>[];

  const chapterTitles = [
    es ? "Junto a la carga. En todo el mundo." : "At the edge. Anywhere in the world.",
    es ? "Tres identificadores. Todo el trayecto." : "Three identifiers. The whole journey.",
    es ? "No todos los picos son iguales." : "Not all spikes are created equal.",
    es ? "Solo alertas que importan" : "Meaningful alerts only",
    es ? "Dónde ocurrió lo cambia todo." : "Where it happened changes everything.",
    L("The verdict", "El veredicto"),
    es ? "La evidencia que su asegurador necesita." : "The evidence your insurer needs.",
    es ? "Más allá del reclamo." : "Beyond the claim.",
    es ? "Un envío, de principio a fin." : "One shipment, end to end.",
  ];

  const questions = es
    ? ["¿Qué salió mal?", "¿Dónde ocurrió?", "¿Por qué importa?", "¿Quién cobra?"]
    : ["What went wrong?", "Where did it happen?", "Why does it matter?", "Who gets paid?"];

  const identifiers = [
    {
      title: isAir ? L("Air waybill", "Guía aérea") : L("Container number", "Número de contenedor"),
      body: isAir
        ? L("Resolves to flight numbers and airport-to-airport tracking.", "Se resuelve en números de vuelo y tracking de aeropuerto a aeropuerto.")
        : L("Resolves to carrier milestones and deep-sea AIS tracking.", "Se resuelve en hitos del transportista y tracking AIS de alta mar."),
    },
    {
      title: L("Suply ID", "ID de Suply"),
      body: L("Links your shipment to the Suply readings travelling with it.", "Vincula su envío con las lecturas de Suply que viajan con él."),
    },
    {
      title: L("Commodity type", "Tipo de producto"),
      body: cargo ? (
        <span className="inline-flex items-center gap-2 rounded-full bg-signal-soft py-1 pl-1.5 pr-3 text-ink">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ink text-signal">
            <CheckIcon className="h-3 w-3" />
          </span>
          <span className="text-[0.875rem] font-medium">{es ? `Perfil de ${spec?.name} aplicado` : `${spec?.name} Profile Applied`}</span>
        </span>
      ) : (
        L("e.g. Roses, Blueberries, Avocados", "p. ej. rosas, arándanos, aguacates")
      ),
    },
  ];

  const reconstructed = isAir
    ? es
      ? [
          "Hitos del transportista",
          "Tracking de vuelo, del despegue al aterrizaje",
          "Detección de reprogramación entre vuelos",
          "Medición de tránsito en aeropuerto y espera en pista",
        ]
      : [
          "Carrier milestones",
          "Flight tracking, departure to touchdown",
          "Rebooking detection between flights",
          "Airport transit and tarmac dwell measurement",
        ]
    : es
      ? [
          "Hitos del transportista",
          "Posiciones AIS por satélite: alta mar, no solo cerca de costa",
          "Detección de transbordos",
          "Medición de espera en puerto",
        ]
      : [
          "Carrier milestones",
          "Satellite AIS vessel positions: deep sea, not just near shore",
          "Transshipment detection",
          "Port dwell measurement",
        ];

  const phases = (isAir
    ? es
      ? [
          ["Aeropuerto de origen", "De la creación al despegue del primer vuelo", false],
          ["Tramo de vuelo", "Mientras está confirmado a bordo de un vuelo identificado", false],
          ["Tránsito en aeropuerto", "Entre vuelos, en pista y en terminales de carga. Aquí se esconden la mayoría de las excursiones.", true],
          ["Post-llegada", "Se excluye automáticamente del veredicto, así que lo que pasa después de la entrega nunca se atribuye al trayecto. Viene de fábrica, no es un ajuste.", false],
        ]
      : [
          ["Origin Airport", "Creation to wheels-up on the first flight", false],
          ["Flight Leg", "While confirmed aboard a named flight", false],
          ["Airport Transit", "Between flights, on the tarmac and in cargo terminals. This is where most excursions hide.", true],
          ["Post-Arrival", "Automatically excluded from the verdict, so what happens after delivery is never counted against the journey. Baked in, not a setting.", false],
        ]
    : es
      ? [
          ["Puerto de origen", "De la creación a la primera salida confirmada", false],
          ["Tramo de buque", "Mientras está confirmado a bordo de un buque identificado", false],
          ["Espera en puerto", "Durante el transbordo entre tramos. Aquí se esconden la mayoría de las excursiones.", true],
          ["Post-llegada", "Se excluye automáticamente del veredicto, así que lo que pasa después de la entrega nunca se atribuye al trayecto. Viene de fábrica, no es un ajuste.", false],
        ]
      : [
          ["Origin Port", "Creation to first confirmed departure", false],
          ["Vessel Leg", "While confirmed aboard a named vessel", false],
          ["Port Dwell", "During transshipment between legs. This is where most excursions hide.", true],
          ["Post-Arrival", "Automatically excluded from the verdict, so what happens after delivery is never counted against the journey. Baked in, not a setting.", false],
        ]) as [string, string, boolean][];

  const beyond: { icon: LucideIcon; title: string; body: string; from: string[] }[] = es
    ? [
        {
          icon: Hourglass,
          title: "Cargos portuarios",
          body: "Los días libres de cada contenedor se cuentan desde sus hitos reales, según su acuerdo con el transportista. Se le avisa antes de que empiecen los cargos, y cada día facturado se verifica contra cuándo salió de verdad.",
          from: ["Descarga", "Retiro del puerto", "Devolución del vacío", "Su acuerdo con el transportista"],
        },
        {
          icon: Receipt,
          title: "Facturas de flete",
          body: "Cada línea se verifica contra lo acordado, las tarifas publicadas y lo que realmente pasó. Las tarifas sobre lo acordado, los duplicados y los cargos que nadie pidió se presentan con la evidencia.",
          from: ["Sus tarifas acordadas", "Tarifas publicadas", "Tiempo real en puerto", "Términos de venta"],
        },
        {
          icon: FileMinus,
          title: "Descuentos del comprador",
          body: "Su comprador ve las mismas lecturas, frente a los términos de la venta. Si la carga llegó bien, puede demostrarlo. Si no, sabe quién la tenía en ese momento.",
          from: ["Lecturas por etapa", "Términos de venta", "Lo que encontró el receptor"],
        },
        {
          icon: Handshake,
          title: "Revisión de transportistas",
          body: "Cada llegada se mide contra la fecha prometida al cargar, y cada problema de temperatura contra quién tenía la carga. Ruta por ruta, se convierte en el paquete para su próxima negociación.",
          from: ["Llegada prometida y real", "Tiempos de tránsito", "Quién tenía la carga"],
        },
      ]
    : [
        {
          icon: Hourglass,
          title: "Port charges",
          body: "Every container's free time is counted from its real milestones, under your own agreement with the carrier. You're warned before charges start, and every day billed is checked against when it actually left.",
          from: ["Discharge", "Gate-out", "Empty return", "Your carrier agreement"],
        },
        {
          icon: Receipt,
          title: "Freight invoices",
          body: "Every line is checked against what you agreed, the published tariffs and what actually happened. Rates above agreed, duplicates and charges nobody asked for are raised with the evidence.",
          from: ["Your agreed rates", "Published tariffs", "Real time at port", "Sale terms"],
        },
        {
          icon: FileMinus,
          title: "Buyer deductions",
          body: "Your buyer sees the same readings, set against the terms of the sale. If the cargo arrived fine, you can show it. If it didn't, you know who had it at the time.",
          from: ["Readings at every stage", "Sale terms", "What the receiver found"],
        },
        {
          icon: Handshake,
          title: "Carrier review",
          body: "Every arrival is measured against the date promised at loading, and every temperature problem against who had the cargo. Lane by lane, it becomes the pack for your next rate conversation.",
          from: ["Promised and actual arrival", "Transit times", "Who had the cargo"],
        },
      ];

  // The hero's shipment, in the order things happen to it. Only the claim and the port charges count to the total.
  const tally: TallyRow[] = es
    ? [
        {
          icon: Thermometer,
          title: "Aviso temprano",
          detail: "Subió de 1 °C a 7,8 °C en el puerto de trasbordo. Se avisó a tiempo para pedir a la terminal que revisara el equipo.",
          value: "US$46.000",
          kind: "context",
          note: "de carga en juego",
        },
        {
          icon: Scale,
          title: "Reclamo de carga",
          detail: "Ocurrió bajo la custodia de la terminal. Paquete de reclamo enviado dentro del plazo de aviso.",
          value: "US$18.400",
          kind: "counted",
        },
        {
          icon: FileMinus,
          title: "Descuento del comprador",
          detail: "Su comprador vio el mismo registro, así que la pérdida va al reclamo y no a una disputa.",
          value: "Sin disputa",
          kind: "result",
        },
        {
          icon: Hourglass,
          title: "Cargos portuarios",
          detail: "Le facturaron 9 días en la terminal. El contenedor salió el día 6.",
          value: "US$2.150",
          kind: "counted",
        },
        {
          icon: Receipt,
          title: "Factura de flete",
          detail: "Cada línea verificada contra su acuerdo. Nada que reclamar esta vez.",
          value: "Verificada",
          kind: "result",
        },
        {
          icon: Handshake,
          title: "Revisión de navieras",
          detail: "4 días tarde frente a la fecha prometida al cargar, la tercera vez en esta ruta.",
          value: "En el paquete",
          kind: "result",
        },
      ]
    : [
        {
          icon: Thermometer,
          title: "Early warning",
          detail: "Up from 1°C to 7.8°C at the transshipment port. Flagged in time to ask the terminal to check the unit.",
          value: "US$46,000",
          kind: "context",
          note: "of cargo at stake",
        },
        {
          icon: Scale,
          title: "Cargo claim",
          detail: "It happened on the terminal's watch. Claim pack sent inside the notice window.",
          value: "US$18,400",
          kind: "counted",
        },
        {
          icon: FileMinus,
          title: "Buyer deduction",
          detail: "Your buyer saw the same record, so the loss goes to the claim, not to a dispute.",
          value: "No dispute",
          kind: "result",
        },
        {
          icon: Hourglass,
          title: "Port charges",
          detail: "Billed for 9 days at the terminal. The container left on day 6.",
          value: "US$2,150",
          kind: "counted",
        },
        {
          icon: Receipt,
          title: "Freight invoice",
          detail: "Every line checked against your agreement. Nothing to raise this time.",
          value: "Checked",
          kind: "result",
        },
        {
          icon: Handshake,
          title: "Carrier review",
          detail: "4 days late against the date promised at loading, the third time on this lane.",
          value: "In the meeting pack",
          kind: "result",
        },
      ];

  const artCommodity: NonNullable<CargoType> = cargo ?? "avocados";
  const artSpec = CARGO_SPECS[artCommodity];

  const ModeIcon = isAir ? Plane : Ship;
  const chapterIndex = activeScene - FIRST_CHAPTER;

  return (
    <Layout lang={lang}>
      {/* Intro */}
      <section id={sceneId("intro")} ref={sceneRef("intro")} className="pt-14 md:pt-24">
        <div className="container-x text-center">
          <SplitReveal
            as="h1"
            trigger="mount"
            text={es ? "Resultados.\nNo más paneles." : "Outcomes.\nNot more dashboards."}
            className="type-display mx-auto max-w-[64rem]"
          />
          <Reveal delay={0.25} y={16}>
            <p className="text-xl-body mx-auto mt-7 max-w-[42rem] text-gray-60">
              {L(
                "We are not a sensor company. We are not a tracking company. Sensors and tracking are inputs. What we sell is the judgment layer that answers four questions:",
                "No somos una empresa de sensores. No somos una empresa de tracking. Los sensores y el tracking son insumos. Lo que vendemos es la capa de juicio que responde cuatro preguntas:"
              )}
            </p>
          </Reveal>
          <Stagger
            as="ul"
            delay={0.35}
            stagger={0.07}
            className="mx-auto mt-8 grid max-w-[46rem] grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:justify-center"
          >
            {questions.map((q) => (
              <StaggerItem
                as="li"
                key={q}
                y={12}
                className="flex items-center justify-center rounded-[1rem] border border-gray-20 bg-white px-3.5 py-3 text-center text-[0.9375rem] leading-tight sm:rounded-full sm:px-4 sm:py-2.5"
              >
                {q}
              </StaggerItem>
            ))}
          </Stagger>
        </div>
        <OldWayNewWay lang={es ? "es" : "en"} />
        <div className="container-x section">
          <ScrollFill
            text={L(
              "How does Suply work? Suply travels with the cargo and records temperature and humidity throughout the journey. The platform judges the data against 120+ commodity profiles, tags every excursion to a journey phase and custodian, and issues a signed verdict.",
              "¿Cómo funciona Suply? Suply viaja con la carga y registra la temperatura y la humedad durante todo el trayecto. La plataforma juzga los datos contra más de 120 perfiles de producto, etiqueta cada excursión con una fase del trayecto y un custodio, y emite un veredicto firmado."
            )}
            className="max-w-[62rem] text-[1.75rem] leading-[1.18] tracking-[-0.03em] md:text-[2.5rem] md:leading-[1.12]"
          />
        </div>
      </section>

      {/* Picker */}
      <section id={sceneId("picker")} ref={sceneRef("picker")} className="pb-24 md:pb-36">
        <div className="container-x">
          <div className="mx-auto max-w-[52rem] text-center">
            <SplitReveal as="h2" text={L("Choose your cargo", "Elija su carga")} className="type-h1" />
            <Reveal delay={0.1}>
              <p className="text-xl-body mx-auto mt-6 max-w-[40rem] text-gray-60">
                {L(
                  "Temperature means nothing without biology. Suply works with every type of commodity: pick one of these examples to see how.",
                  "La temperatura no significa nada sin biología. Suply trabaja con todo tipo de producto: elija uno de estos ejemplos para ver cómo.",
                )}
              </p>
            </Reveal>
          </div>
          <Stagger className="mt-12 grid gap-3 md:mt-16 md:grid-cols-3 md:gap-4" stagger={0.08}>
            {cargoIds.map((c) => {
              const s = CARGO_SPECS[c];
              const selected = cargo === c;
              const Icon = s.mode === "air" ? Plane : Ship;
              return (
                <StaggerItem key={c}>
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() => pickCargo(c, true)}
                    className={cn(
                      "group relative flex h-full min-h-[15rem] w-full flex-col rounded-[1.5rem] p-6 text-left transition-[background-color,color,box-shadow] duration-500 ease-brand md:min-h-[21rem] md:p-7",
                      selected ? "bg-ink text-white" : "bg-gray-5 text-ink hover:bg-gray-10",
                    )}
                  >
                    <span className={cn("flex items-center gap-2 text-[0.875rem]", selected ? "text-white/60" : "text-gray-50")}>
                      <Icon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
                      {s.modeLabel}
                    </span>
                    <span className="mt-auto block pt-10">
                      <span className="type-h2 block">{sentence(s.name)}</span>
                      <span className={cn("mt-2 block text-[0.9375rem]", selected ? "text-white/70" : "text-gray-60")}>{s.risk}</span>
                    </span>
                    <span className="mt-6 flex items-center justify-between gap-4">
                      <span
                        className={cn(
                          "mono rounded-full px-3 py-1.5 text-[0.8125rem]",
                          selected ? "bg-white/10 text-white" : "bg-white text-ink",
                        )}
                      >
                        {s.temp}
                      </span>
                      <span
                        aria-hidden
                        className={cn(
                          "icon-btn transition-[background-color,color,transform] duration-500 ease-brand",
                          selected ? "bg-signal text-ink" : "bg-white text-ink group-hover:bg-ink group-hover:text-white",
                        )}
                      >
                        {selected ? (
                          <CheckIcon />
                        ) : (
                          <DiagonalArrow className="transition-transform duration-500 ease-brand group-hover:rotate-45" />
                        )}
                      </span>
                    </span>
                  </button>
                </StaggerItem>
              );
            })}
          </Stagger>
          <div className="mt-8 flex min-h-5 justify-center" aria-live="polite">
            {!cargo && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-balance text-center text-[0.875rem] text-gray-50">
                {L(
                  "Three examples from the 120+ commodity profiles Suply works with. Select one to continue.",
                  "Tres ejemplos de los más de 120 perfiles de producto con los que trabaja Suply. Seleccione uno para continuar.",
                )}
              </motion.p>
            )}
          </div>
        </div>
      </section>

      {/* Chapter 01: readings at the edge, connected anywhere. No hardware detail on purpose. */}
      <section id={sceneId("paths")} ref={sceneRef("paths")} className="border-t border-gray-20">
        <div className="container-x section">
          <ChapterHeader
            title={es ? "Junto a la carga.\nEn todo el mundo." : "At the edge.\nAnywhere in the world."}
            intro={L(
              "It starts with a Suply device inside your shipment. It records temperature and humidity right beside your cargo, the whole way, and connects in any country in the world.",
              "Todo empieza con un dispositivo Suply dentro de su envío. Registra la temperatura y la humedad junto a su carga durante todo el trayecto, y se conecta en cualquier país del mundo."
            )}
          />
          {/* Three cards: the device in the shipment, the network it reports over, and what its readings answer. */}
          <Stagger className="mt-14 grid gap-4 md:mt-20 md:grid-cols-2 lg:grid-cols-3 lg:gap-5" stagger={0.1}>
            <StaggerItem className="md:col-span-2 lg:col-span-1">
              <DeviceCard
                title={L("Our device, in your shipment", "Nuestro dispositivo, en su envío")}
                body={L(
                  "A Suply device goes in with your cargo before it ships, in the container or on the pallet. From there it records temperature and humidity from inside the shipment, origin to arrival.",
                  "Un dispositivo Suply viaja con su carga desde antes del embarque, en el contenedor o en el pallet. Desde ahí registra la temperatura y la humedad dentro del envío, del origen a la llegada."
                )}
              />
            </StaggerItem>
            <StaggerItem>
              <NetworkCard
                title={L("Connected in any country", "Conectado en cualquier país")}
                body={L(
                  "Suply connects globally, wherever your shipment goes. Readings reach us on the way, so if one drifts you know while there's still time to react.",
                  "Suply se conecta en todo el mundo, vaya donde vaya su envío. Las lecturas nos llegan durante el trayecto, así que si una se desvía, usted lo sabe mientras aún hay tiempo para reaccionar."
                )}
              />
            </StaggerItem>
            <StaggerItem>
              <QuestionsCard
                title={L("The bigger questions", "Las grandes preguntas")}
                body={L(
                  "Temperature and humidity from inside the shipment, origin to arrival. That's what lets Suply answer the bigger questions: what happened, where it happened, who's responsible and what to do next.",
                  "Temperatura y humedad desde dentro del envío, del origen a la llegada. Eso es lo que permite a Suply responder las grandes preguntas: qué pasó, dónde pasó, quién es responsable y qué hacer después."
                )}
              />
            </StaggerItem>
          </Stagger>
          <Outcome>
            {L(
              "Wherever your cargo goes, you get the same thing: one record, from any country, that a decision or a claim can rest on.",
              "Vaya donde vaya su carga, usted obtiene lo mismo: un registro, desde cualquier país, sobre el que puede apoyarse una decisión o un reclamo."
            )}
          </Outcome>
        </div>
      </section>

      {/* Chapter 02: the setup */}
      <section id={sceneId("onboarding")} ref={sceneRef("onboarding")} className="bg-gray-5">
        <div className="container-x pt-24 lg:pt-36">
          <ChapterHeader
            title={es ? "Tres identificadores.\nTodo el trayecto." : "Three identifiers.\nThe whole journey."}
            intro={
              isAir
                ? L(
                    "Air waybill, Suply ID, commodity type. That is everything we need from you. No integration, no data feed, no IT project.",
                    "Guía aérea, ID de Suply, tipo de producto. Eso es todo lo que necesitamos de usted. Sin integraciones, sin feeds de datos, sin proyectos de IT."
                  )
                : L(
                    "Container number, Suply ID, commodity type. That is everything we need from you. No integration, no data feed, no IT project.",
                    "Número de contenedor, ID de Suply, tipo de producto. Eso es todo lo que necesitamos de usted. Sin integraciones, sin feeds de datos, sin proyectos de IT."
                  )
            }
          />
        </div>
        <PinnedSteps count={3} staticIndex={2}>
          {({ active, pinned, goTo: goToStep }) => (
            <div className="container-x w-full pt-14 lg:pt-0">
              <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-8">
                <div className="lg:col-span-5">
                  <StepList steps={identifiers} active={active} pinned={pinned} goTo={goToStep} />
                </div>
                <div className="lg:col-span-7">
                  {pinned ? (
                    // Wide screens: one frame, the drawing for the step in view, the three steps along its top.
                    <MediaFrame innerClassName="relative flex h-[min(40rem,78vh)] flex-col overflow-hidden bg-white">
                      {/* On the commodity step, a photo of the cargo fills the frame behind its card. */}
                      <AnimatePresence initial={false}>
                        {active === 2 && (
                          <motion.div
                            key={artCommodity}
                            aria-hidden
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: reduced ? 0 : 0.8, ease: EASE }}
                            className="pointer-events-none absolute inset-0"
                          >
                            <motion.img
                              src={COMMODITY_PHOTO[artCommodity]}
                              alt=""
                              initial={reduced ? false : { scale: 1.08 }}
                              animate={{ scale: 1 }}
                              transition={{ duration: 1.8, ease: EASE_EXPO }}
                              className="h-full w-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-b from-ink/25 via-ink/5 to-ink/30" />
                          </motion.div>
                        )}
                      </AnimatePresence>
                      <ul className="relative flex flex-wrap gap-2 p-5 md:p-6">
                        {identifiers.map((idf, i) => {
                          const state = i < active ? "done" : i === active ? "active" : "todo";
                          return (
                            <li
                              key={i}
                              className={cn(
                                "flex items-center gap-2.5 rounded-full py-1.5 pl-1.5 pr-4 text-[0.875rem] transition-[background-color,color,box-shadow] duration-500",
                                state === "todo" ? "bg-gray-5 text-gray-60" : "bg-white text-ink shadow-[0_12px_30px_-16px_rgba(7,7,7,0.45)] ring-1 ring-gray-10",
                              )}
                            >
                              <span
                                aria-hidden
                                className={cn(
                                  "mono flex h-7 w-7 items-center justify-center rounded-full text-[0.6875rem] transition-colors duration-500",
                                  state === "done" ? "bg-ink text-signal" : state === "active" ? "bg-signal text-ink" : "bg-white text-gray-60",
                                )}
                              >
                                {state === "done" ? <CheckIcon className="h-3 w-3" /> : i + 1}
                              </span>
                              {idf.title}
                            </li>
                          );
                        })}
                      </ul>
                      <div className="relative min-h-0 flex-1">
                        <AnimatePresence initial={false}>
                          <motion.div
                            key={`${active}-${artCommodity}-${isAir ? "air" : "ocean"}`}
                            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -16 }}
                            transition={{ duration: reduced ? 0 : 0.7, ease: EASE_EXPO }}
                            className="absolute inset-0 px-6 py-2 md:px-10"
                          >
                            <IdentifierArt step={active} air={isAir} commodity={artCommodity} spec={artSpec} lang={lang} />
                          </motion.div>
                        </AnimatePresence>
                      </div>
                      <div className="relative m-3 rounded-[1.25rem] bg-ink p-5 text-white md:m-4 md:p-6">
                        <p className="text-[0.9375rem] text-white/75">
                          {L("From those three, we reconstruct automatically:", "A partir de esos tres, reconstruimos automáticamente:")}
                        </p>
                        <Chips key={isAir ? "air" : "ocean"} items={reconstructed} dark className="mt-4" />
                      </div>
                    </MediaFrame>
                  ) : (
                    // Elsewhere: each identifier drawn on its own card, then what Suply rebuilds from them.
                    <div className="grid gap-3">
                      {identifiers.map((idf, i) =>
                        i === 2 ? (
                          <Reveal key={i} delay={i * 0.06} className="relative overflow-hidden rounded-[1.5rem] bg-gray-10 px-4 pb-4 pt-44 sm:h-[20rem] sm:p-8">
                            <img
                              src={COMMODITY_PHOTO[artCommodity]}
                              alt=""
                              aria-hidden
                              loading="lazy"
                              className="absolute inset-0 h-full w-full object-cover"
                            />
                            <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-ink/30" />
                            <IdentifierArt step={i} air={isAir} commodity={artCommodity} spec={artSpec} lang={lang} className="relative" />
                          </Reveal>
                        ) : (
                          <Reveal key={i} delay={i * 0.06} className="rounded-[1.5rem] bg-white px-4 py-5 sm:h-[20rem] sm:px-8">
                            <IdentifierArt step={i} air={isAir} commodity={artCommodity} spec={artSpec} lang={lang} />
                          </Reveal>
                        ),
                      )}
                      <Reveal className="rounded-[1.5rem] bg-ink p-5 text-white md:p-6">
                        <p className="text-[0.9375rem] text-white/75">
                          {L("From those three, we reconstruct automatically:", "A partir de esos tres, reconstruimos automáticamente:")}
                        </p>
                        <Chips key={isAir ? "air" : "ocean"} items={reconstructed} dark className="mt-4" />
                      </Reveal>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </PinnedSteps>
        <div className="container-x pb-24 lg:pb-36">
          <Outcome
            className="lg:mt-14"
            more={
              isAir
                ? L(
                    "When your freight is rebooked onto another flight, we detect it automatically because we are already tracking that flight. That is how we identify rebookings and measure airport transit time.",
                    "Cuando su carga se reprograma en otro vuelo, lo detectamos automáticamente porque ya estamos siguiendo ese vuelo. Así identificamos reprogramaciones y medimos el tiempo de tránsito en aeropuerto."
                  )
                : L(
                    "When the carrier moves your container onto another vessel, we detect it automatically because we are already tracking that vessel. That is how we identify transshipments and measure port dwell.",
                    "Cuando el transportista mueve su contenedor a otro buque, lo detectamos automáticamente porque ya estamos siguiendo ese buque. Así identificamos transbordos y medimos la espera en puerto."
                  )
            }
          >
            {isAir
              ? L(
                  "The entire journey is reconstructed for you, which flight, which airport, which leg, without your team lifting a finger or connecting a single system.",
                  "Todo el trayecto se reconstruye por usted, qué vuelo, qué aeropuerto, qué tramo, sin que su equipo mueva un dedo ni conecte un solo sistema."
                )
              : L(
                  "The entire journey is reconstructed for you, which vessel, which port, which leg, without your team lifting a finger or connecting a single system.",
                  "Todo el trayecto se reconstruye por usted, qué buque, qué puerto, qué tramo, sin que su equipo mueva un dedo ni conecte un solo sistema."
                )}
          </Outcome>
        </div>
      </section>

      {/* Chapter 03: the rulebook */}
      <section id={sceneId("profile")} ref={sceneRef("profile")}>
        <div className="container-x section grid gap-12 lg:grid-cols-12 lg:items-start lg:gap-8">
          <div className="order-2 lg:sticky lg:top-[max(6rem,calc(50vh-19rem))] lg:order-1 lg:col-span-6">
            <Reveal>
              <div className="relative overflow-hidden rounded-[2rem] bg-sage-10 px-4 py-14 sm:px-10 md:py-20 lg:px-14">
                <div aria-hidden className="dot-grid-ink absolute inset-0 opacity-80 mask-fade-b" />
                <AnimatePresence initial={false}>
                  {spec && (
                    <motion.span
                      key={spec.mode}
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[0.875rem] text-gray-60"
                    >
                      <ModeIcon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
                      {spec.modeLabel}
                    </motion.span>
                  )}
                </AnimatePresence>
                <div className="relative mx-auto max-w-[26rem] rounded-[1.5rem] bg-white p-6 shadow-[0_40px_80px_-48px_rgba(7,7,7,0.55)] md:p-8">
                  <div className="flex items-center justify-end gap-4">
                    <ShieldCheck className="h-5 w-5 text-signal-deep" strokeWidth={1.6} aria-hidden />
                  </div>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={cargo ?? "none"}
                      initial={reduced ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduced ? undefined : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.4, ease: EASE }}
                    >
                      <h3 className="type-h2 mt-3">{spec ? sentence(spec.name) : L("Cargo", "Carga")}</h3>
                      <dl className="mt-8">
                        <div className="flex items-baseline justify-between gap-4 border-b border-gray-20 pb-4">
                          <dt className="text-[0.875rem] text-gray-50">{L("Target Range", "Rango objetivo")}</dt>
                          <dd className="mono text-[1.25rem] tracking-[-0.02em]">{spec?.temp || "0°C - 2°C"}</dd>
                        </div>
                        <div className="flex items-baseline justify-between gap-4 border-b border-gray-20 py-4">
                          <dt className="shrink-0 text-[0.875rem] text-gray-50">{L("Spike Tolerance", "Tolerancia a picos")}</dt>
                          <dd className="mono text-right text-[0.9375rem]">{spec?.spike || "30 min"}</dd>
                        </div>
                        <div className="pt-4">
                          <dt className="text-[0.875rem] text-gray-50">{L("Biology", "Biología")}</dt>
                          <dd className="text-body mt-2 text-gray-60">
                            {spec?.biology || L("Specific biological traits dictate the alert rules.", "Los rasgos biológicos específicos dictan las reglas de alerta.")}
                          </dd>
                        </div>
                      </dl>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </Reveal>
          </div>
          <div className="order-1 lg:order-2 lg:col-span-5 lg:col-start-8 lg:pt-6">
            <SplitReveal as="h2" text={es ? "No todos los picos\nson iguales." : "Not all spikes\nare created equal."} className="type-h1" />
            <Reveal delay={0.1}>
              <p className="text-xl-body mt-6 text-gray-60">
                {L(
                  "A temperature reading on its own is meaningless. 28°C is fine for dry goods and catastrophic for live lobster. So every shipment is judged against a commodity profile: 120+ of them, across nine product categories.",
                  "Una lectura de temperatura por sí sola no significa nada. 28°C está bien para carga seca y es catastrófico para langosta viva. Por eso cada envío se juzga contra un perfil de producto: más de 120, en nueve categorías."
                )}
              </p>
            </Reveal>
            <Reveal delay={0.12}>
              <p className="mb-4 mt-10 text-[0.9375rem] font-medium text-ink">{L("Each profile carries", "Cada perfil incluye")}</p>
            </Reveal>
            <Chips
              items={
                es
                  ? [
                      "Setpoint del reefer",
                      "Bandas de alerta",
                      "Rango de humedad",
                      "Vida útil",
                      "Tasa de respiración",
                      "Riesgo de daño por frío",
                      "Reglas de picos y sostenidos",
                      "Specs de mar vs aire",
                    ]
                  : [
                      "Reefer setpoint",
                      "Alert bands",
                      "Humidity range",
                      "Shelf life",
                      "Respiration rate",
                      "Chilling-injury risk",
                      "Spike & sustained rules",
                      "Ocean vs air specs",
                    ]
              }
            />
            <Outcome
              more={
                L(
                  "You can override any field if your spec is tighter than standard, or create a fully private custom profile for a novel packaging format, a proprietary blend, or a pharmaceutical product. When a shipment is created, the platform resolves its spec through a hierarchy: master profile with your overrides applied, then custom profile, then a simple fallback.",
                  "Puede sobrescribir cualquier campo si su spec es más estricta que la estándar, o crear un perfil personalizado totalmente privado para un formato de empaque nuevo, una mezcla propietaria o un producto farmacéutico. Cuando se crea un envío, la plataforma resuelve su spec por jerarquía: perfil maestro con sus ajustes aplicados, luego perfil personalizado, luego un respaldo simple."
                )
              }
            >
              {L(
                "When we say \"in breach\", we mean outside the thresholds this specific commodity requires, with tolerance for its biology. That is what turns readings into evidence.",
                "Cuando decimos \"en incumplimiento\", queremos decir fuera de los umbrales que este producto específico requiere, con tolerancia para su biología. Eso es lo que convierte lecturas en evidencia."
              )}
            </Outcome>
          </div>
        </div>
      </section>

      {/* Chapter 04: the filter */}
      <section id={sceneId("alert")} ref={sceneRef("alert")} className="section bg-sage-20">
        <div className="container-x">
          <ChapterHeader
            align="center"
            title={es ? "Solo alertas que importan" : "Meaningful alerts only"}
            intro={L(
              "Most platforms alert on every reading over threshold. That is noise, and noise gets ignored. Every reading we receive passes through three filters before anyone gets paged.",
              "La mayoría de las plataformas alertan con cada lectura fuera de umbral. Eso es ruido, y el ruido se ignora. Cada lectura que recibimos pasa por tres filtros antes de que alguien reciba un aviso."
            )}
          />
          <Stagger className="mt-14 grid gap-3 md:mt-20 md:grid-cols-3 md:gap-4" stagger={0.1}>
            {[
              {
                kind: "defrost" as const,
                title: L("1. Defrost cycles", "1. Ciclos de descongelamiento"),
                body: L(
                  "Below-minimum readings within 2.5°C of the floor, lasting under 60 minutes. That's the reefer's normal cooling cycle. Otherwise every frozen shipment would \"breach\" daily.",
                  "Lecturas por debajo del mínimo dentro de 2,5°C del piso, con duración menor a 60 minutos. Ese es el ciclo normal de enfriamiento del reefer. De lo contrario, cada envío congelado estaría \"en incumplimiento\" a diario."
                ),
              },
              {
                kind: "spike" as const,
                title: L("2. Brief spikes", "2. Picos breves"),
                body: es
                  ? `Excursiones por debajo de la tolerancia a picos del producto (${spec ? spec.spike.toLowerCase() : "normalmente 30 minutos"}). Una puerta que se abre o un fallo del sensor, no una falla.`
                  : `Excursions under the commodity's spike tolerance (${spec ? spec.spike : "typically 30 minutes"}). A door opening or a sensor glitch, not a failure.`,
              },
              {
                kind: "sustained" as const,
                title: L("3. Sustained deviations", "3. Desviaciones sostenidas"),
                body: es
                  ? `Excursiones que superan el umbral sostenido (${spec ? spec.sustained.toLowerCase() : "normalmente 2 horas"}). Territorio real, material, de reclamos de alto riesgo.`
                  : `Excursions past the sustained threshold (${spec ? spec.sustained : "typically 2 hours"}). Real, material, high-risk claim territory.`,
              },
            ].map((f) => {
              const alert = f.kind === "sustained";
              return (
                <StaggerItem
                  as="article"
                  key={f.kind}
                  className={cn(
                    "flex flex-col rounded-[1.5rem] p-6 text-white md:min-h-[23rem] md:p-7",
                    alert ? "bg-ink shadow-[0_40px_80px_-50px_rgba(7,7,7,0.8)]" : "bg-sage-60/90",
                  )}
                >
                  <div className={alert ? "text-white" : "text-white/90"}>
                    <Trace kind={f.kind} />
                  </div>
                  <h3 className="type-h4 mt-8">{f.title}</h3>
                  <p className={cn("text-body mt-3", alert ? "text-white/75" : "text-white/70")}>{f.body}</p>
                  <div className="mt-auto pt-8">
                    {alert ? (
                      <span className="inline-flex items-center gap-2 rounded-full bg-error px-3 py-1.5 text-[0.875rem] font-medium text-ink">
                        <AlertTriangle className="h-3.5 w-3.5" strokeWidth={2} aria-hidden />
                        {L("Alert Sent", "Alerta enviada")}
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-white/10 px-3 py-1.5 text-[0.875rem] font-medium text-white/75">
                        {L("Filtered Out", "Filtrado")}
                      </span>
                    )}
                  </div>
                </StaggerItem>
              );
            })}
          </Stagger>
          <Reveal className="mt-6 flex flex-wrap justify-center gap-2">
            {[
              L("One alert per problem, not a new one every few minutes", "Una alerta por problema, no una nueva cada pocos minutos"),
              L("No one hears about the same thing twice", "Nadie recibe dos avisos por lo mismo"),
            ].map((t) => (
              <span key={t} className="rounded-full bg-white/60 px-4 py-2.5 text-[0.875rem] leading-tight text-ink">
                {t}
              </span>
            ))}
          </Reveal>
          <div className="flex justify-center">
            <Outcome tone="white">
              {L(
                "If we send an alert, act on it. If we don't, trust that nothing warranting your attention has happened. This is where the intelligence layer earns its keep.",
                "Si enviamos una alerta, actúe. Si no, confíe en que no ha pasado nada que merezca su atención. Aquí es donde la capa de inteligencia se gana su lugar."
              )}
            </Outcome>
          </div>
        </div>
      </section>

      {/* Chapter 05: the map */}
      <section id={sceneId("phase")} ref={sceneRef("phase")}>
        <div className="container-x pt-24 lg:pt-36">
          <ChapterHeader
            title={es ? "Dónde ocurrió\nlo cambia todo." : "Where it happened\nchanges everything."}
            intro={L(
              "Every journey is split into a formal phase model, and every excursion is tagged to the phase it happened in, because a 6°C spike in Houston in July with 38°C ambient is not the same event as an identical spike in Rotterdam in November.",
              "Cada trayecto se divide en un modelo formal de fases, y cada excursión se etiqueta con la fase en la que ocurrió, porque un pico de 6°C en Houston en julio con 38°C de ambiente no es el mismo evento que un pico idéntico en Róterdam en noviembre."
            )}
          />
        </div>
        <PinnedSteps count={4} staticIndex={2}>
          {({ active, pinned, goTo: goToStep }) => (
            <div className="container-x w-full pt-14 lg:pt-0">
              <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-8">
                <div className="lg:col-span-5">
                  <StepList
                    steps={phases.map(([name, desc, highlight]) => ({ title: sentence(name), body: desc, flag: highlight }))}
                    active={active}
                    pinned={pinned}
                    goTo={goToStep}
                    icon={<MapPin className="h-4 w-4" strokeWidth={1.75} />}
                  />
                </div>
                <div className="lg:col-span-7">
                  <div className="relative flex flex-col overflow-hidden rounded-[2rem] bg-ink p-6 text-white md:p-10 lg:h-[min(34rem,70vh)]">
                    {/* The voyage on a dotted map, moving with the timeline below. */}
                    <div className="relative flex h-[14rem] flex-none items-center justify-center pt-10 [container-type:size] sm:h-[16rem] md:h-[17rem] md:pt-0 lg:h-auto lg:min-h-0 lg:flex-1">
                      <VoyageMap
                        key={isAir ? "air" : "ocean"}
                        mode={isAir ? "air" : "ocean"}
                        phase={active}
                        stops={
                          isAir
                            ? ["Bogotá", "Miami", L("Amsterdam", "Ámsterdam")]
                            : ["Callao", "Balboa", L("Rotterdam", "Róterdam")]
                        }
                      />
                    </div>
                    <div className="absolute right-6 top-6 z-10 flex md:right-10 md:top-10">
                      <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[0.875rem] text-white/80 backdrop-blur-sm">
                        <ModeIcon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
                        {isAir ? L("Air Freight", "Carga aérea") : L("Ocean Freight", "Carga marítima")}
                      </span>
                    </div>
                    <div className="relative pt-6">
                      <div className="flex justify-between text-[0.875rem] text-white/50">
                        <span>{L("Origin", "Origen")}</span>
                        <span>{L("Arrival", "Llegada")}</span>
                      </div>
                      <div className="relative mt-12 h-12">
                        <div className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 gap-1.5">
                          {phases.map(([name, , highlight], i) => (
                            <span
                              key={name}
                              className={cn(
                                "h-1.5 flex-1 rounded-full transition-colors duration-700",
                                highlight
                                  ? i <= active
                                    ? "bg-warning"
                                    : "bg-warning/40"
                                  : i < active
                                    ? "bg-white/60"
                                    : i === active
                                      ? "bg-white"
                                      : "bg-white/15",
                              )}
                            />
                          ))}
                        </div>
                        <span className="absolute left-[62.5%] top-1/2 -translate-x-1/2 -translate-y-1/2">
                          <span className="absolute -inset-3 animate-ping-slow rounded-full bg-warning/50" aria-hidden />
                          <span className="relative block h-3 w-3 rounded-full border-2 border-ink bg-warning" aria-hidden />
                          <span className="absolute bottom-full left-1/2 mb-5 -translate-x-1/2 whitespace-nowrap rounded-full bg-warning px-3 py-1 text-[0.875rem] font-medium text-ink">
                            {isAir ? L("Airport transit", "Tránsito en aeropuerto") : L("Transshipment", "Transbordo")}
                          </span>
                        </span>
                        <motion.span
                          aria-hidden
                          className="absolute top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink shadow-[0_10px_30px_-10px_rgba(0,0,0,0.8)]"
                          initial={false}
                          animate={{ left: `${((active + 0.5) / phases.length) * 100}%` }}
                          transition={{ duration: reduced ? 0 : 0.9, ease: EASE_EXPO }}
                        >
                          <ModeIcon className="h-4 w-4" strokeWidth={1.75} />
                        </motion.span>
                      </div>
                      <p className="mt-4 text-[0.875rem] leading-snug text-white sm:hidden">{sentence(phases[active][0])}</p>
                      <div className="mt-4 hidden grid-cols-4 gap-1.5 sm:grid">
                        {phases.map(([name], i) => (
                          <span
                            key={name}
                            className={cn(
                              "text-[0.875rem] leading-snug transition-colors duration-500",
                              i === active ? "text-white" : "text-white/45",
                            )}
                          >
                            {sentence(name)}
                          </span>
                        ))}
                      </div>
                    </div>
                    <p className="type-h4 relative mt-10 flex items-start gap-3 text-white">
                      <span aria-hidden className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-warning" />
                      {isAir
                        ? L("Excursion detected during airport transit.", "Excursión detectada durante el tránsito en aeropuerto.")
                        : L("Excursion detected during port dwell.", "Excursión detectada durante la espera en puerto.")}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </PinnedSteps>
        <div className="container-x pb-24 lg:pb-36">
          <Outcome
            className="lg:mt-14"
            more={
              isAir
                ? L(
                    "Phases are computed automatically from carrier milestones and live flight tracking, so we know which flight your freight is on at any point and when it moves between them. Every GPS check-in is checked against our ports and airports database, so we know whether the shipment is somewhere expected. For ocean freight the phases are origin port, vessel leg, port dwell, and post-arrival.",
                    "Las fases se calculan automáticamente a partir de los hitos del transportista y el tracking de vuelos en vivo, así que sabemos en qué vuelo va su carga en cada momento y cuándo se mueve entre ellos. Cada registro GPS se verifica contra nuestra base de datos de puertos y aeropuertos, así que sabemos si el envío está en un lugar esperado. Para carga marítima las fases son puerto de origen, tramo de buque, espera en puerto y post-llegada."
                  )
                : L(
                    "Phases are computed automatically from carrier milestones and our own satellite-AIS vessel tracking, so we know which vessel your container is on at any point and when it moves between them. Every GPS check-in is checked against our ports and airports database, so we know whether the shipment is somewhere expected. For air freight the phases are origin airport, flight leg, airport transit, and post-arrival.",
                    "Las fases se calculan automáticamente a partir de los hitos del transportista y nuestro propio tracking AIS satelital de buques, así que sabemos en qué buque va su contenedor en cada momento y cuándo se mueve entre ellos. Cada registro GPS se verifica contra nuestra base de datos de puertos y aeropuertos, así que sabemos si el envío está en un lugar esperado. Para carga aérea las fases son aeropuerto de origen, tramo de vuelo, tránsito en aeropuerto y post-llegada."
                  )
            }
          >
            {L(
              "Every excursion is placed at sea, in a port, or on the tarmac, then cross-referenced against our ports database and enriched with ambient weather. That placement is what determines who is responsible.",
              "Cada excursión se ubica en el mar, en un puerto o en la pista, luego se cruza con nuestra base de datos de puertos y se enriquece con el clima ambiente. Esa ubicación es lo que determina quién es responsable."
            )}
          </Outcome>
        </div>
      </section>

      {/* Chapter 06: the judgment */}
      <section id={sceneId("verdict")} ref={sceneRef("verdict")} className="section bg-gray-5">
        <div className="container-x">
          <ChapterHeader
            align="center"
            title={L("The verdict", "El veredicto")}
            intro={L(
              "Three levels, precisely defined, computed automatically from the data. No one at Suply decides it.",
              "Tres niveles, definidos con precisión, calculados automáticamente a partir de los datos. Nadie en Suply lo decide."
            )}
          />
          <Stagger className="mt-14 grid gap-3 md:mt-20 md:grid-cols-3 md:gap-x-4 md:gap-y-0" stagger={0.1}>
            {[
              {
                key: "spec",
                icon: <CheckCircle2 strokeWidth={1.6} />,
                badge: "bg-signal-soft text-signal-deep",
                card: "bg-white",
                title: L("In spec", "En spec"),
                body: L(
                  "No excursions survived the noise filter. Shipment arrived exactly as intended.",
                  "Ninguna excursión sobrevivió al filtro de ruido. El envío llegó exactamente como debía."
                ),
              },
              {
                key: "borderline",
                icon: <AlertOctagon strokeWidth={1.6} />,
                badge: "bg-warning-light text-warning-deep",
                card: "bg-white",
                title: L("Borderline", "Al límite"),
                body: L(
                  "At least one real excursion, but every one was spike-only, under 30 minutes each. Inspect on receipt.",
                  "Al menos una excursión real, pero todas fueron solo picos, de menos de 30 minutos cada una. Inspeccione al recibir."
                ),
              },
              {
                key: "compromised",
                icon: <AlertTriangle strokeWidth={1.6} />,
                badge: "bg-error text-ink",
                card: "bg-ink text-white",
                title: L("Compromised", "Comprometido"),
                body: L(
                  "Any excursion of 30 minutes or more, or one that ended without temperature ever recovering into range.",
                  "Cualquier excursión de 30 minutos o más, o una que terminó sin que la temperatura volviera nunca al rango."
                ),
              },
            ].map((v) => (
              // On wider screens each card spans three shared rows, so the titles line up whatever the body length.
              <StaggerItem
                as="article"
                key={v.key}
                className={cn("flex min-h-[14rem] flex-col rounded-[1.5rem] p-6 md:row-span-3 md:grid md:min-h-0 md:grid-rows-subgrid lg:p-8", v.card)}
              >
                <IconBadge className={v.badge}>{v.icon}</IconBadge>
                <h3 className="type-h2 mt-auto pt-12 md:mt-0 md:pt-40 md:max-lg:text-[1.625rem]">{v.title}</h3>
                <p className={cn("text-body mt-3", v.key === "compromised" ? "text-white/75" : "text-gray-60")}>{v.body}</p>
              </StaggerItem>
            ))}
          </Stagger>
          <div className="mx-auto max-w-[44rem]">
            <Outcome
              more={
                L(
                  "For pallets or reefer containers monitored at several points, verdicts roll up: by default the worst-performing point sets the unit verdict, and the overall shipment verdict is the worst of its units. This is tunable for high-density deployments.",
                  "Para pallets o contenedores reefer monitoreados en varios puntos, los veredictos se consolidan: por defecto el punto con peor desempeño define el veredicto de la unidad, y el veredicto general del envío es el peor de sus unidades. Esto es ajustable para despliegues de alta densidad."
                )
              }
            >
              {L(
                "You, your counterparty, and your insurer all read the same verdict, computed the same way, from the same data. Nothing to argue about.",
                "Usted, su contraparte y su asegurador leen el mismo veredicto, calculado de la misma forma, con los mismos datos. No hay nada que discutir."
              )}
            </Outcome>
          </div>
        </div>
      </section>

      {/* Chapter 07: the evidence */}
      <section id={sceneId("report")} ref={sceneRef("report")}>
        <div className="container-x section grid gap-14 lg:grid-cols-12 lg:items-start lg:gap-8">
          <div className="lg:sticky lg:top-[max(6rem,calc(50vh-20rem))] lg:col-span-6">
            <Reveal>
              <div className="relative overflow-hidden rounded-[2rem] bg-gray-5 px-5 pb-24 pt-12 sm:px-12 md:pb-28 md:pt-16">
                <div className="relative mx-auto flex aspect-[3/4] max-w-[23rem] flex-col rounded-[1.25rem] border border-gray-20 bg-white p-6 shadow-[0_40px_80px_-50px_rgba(7,7,7,0.6)] md:p-8">
                  <div className="flex items-center justify-between border-b border-ink pb-4">
                    <span className="type-h4">{L("Suply report", "Informe Suply")}</span>
                    <FileText className="h-5 w-5" strokeWidth={1.6} aria-hidden />
                  </div>
                  <div className="mt-6 space-y-3" aria-hidden>
                    <div className="h-2.5 w-1/3 rounded-full bg-gray-10" />
                    <div className="h-2.5 w-1/2 rounded-full bg-gray-10" />
                  </div>
                  <div className="mt-7 rounded-[1rem] bg-signal-soft p-5">
                    <span className="block text-[0.875rem] font-medium text-signal-deep">{L("Verdict", "Veredicto")}</span>
                    <span className="type-h2 mt-2 flex items-center gap-3">
                      <CheckCircle2 className="h-7 w-7 text-signal-deep" strokeWidth={1.6} aria-hidden />
                      {L("In spec", "En spec")}
                    </span>
                  </div>
                  <svg viewBox="0 0 200 48" fill="none" aria-hidden className="mt-6 h-12 w-full text-gray-30">
                    <rect x="0" y="14" width="200" height="22" rx="3" fill="currentColor" opacity="0.18" />
                    <path d="M0 26 C20 25 30 22 46 24 S70 30 88 26 S112 20 130 25 S170 27 200 24" stroke="var(--color-ink)" strokeWidth="1.4" />
                  </svg>
                  <div className="mt-auto space-y-2.5" aria-hidden>
                    <div className="h-2 w-full rounded-full bg-gray-5" />
                    <div className="h-2 w-5/6 rounded-full bg-gray-5" />
                    <div className="h-2 w-4/6 rounded-full bg-gray-5" />
                  </div>
                </div>
                <Reveal delay={0.35} y={24} className="absolute bottom-6 right-4 max-w-[17.5rem] sm:right-8 md:bottom-8">
                  <div className="rounded-[1.25rem] bg-ink p-5 text-white shadow-[0_30px_60px_-30px_rgba(7,7,7,0.8)]">
                    <p className="text-[0.9375rem] font-medium text-white">{L("AI Observations", "Observaciones de IA")}</p>
                    <p className="mt-3 text-[0.875rem] leading-relaxed text-white/75">
                      {L(
                        "\"Temperature held well for 95% of the journey. Minor spike at origin port consistent with normal reefer defrost cycle.\"",
                        "\"La temperatura se mantuvo bien durante el 95% del trayecto. Pico menor en el puerto de origen consistente con un ciclo normal de descongelamiento del reefer.\""
                      )}
                    </p>
                  </div>
                </Reveal>
              </div>
            </Reveal>
          </div>
          <div className="lg:col-span-5 lg:col-start-8 lg:pt-6">
            <SplitReveal as="h2" text={es ? "La evidencia\nque su asegurador necesita." : "The evidence\nyour insurer needs."} className="type-h1" />
            <Reveal delay={0.1}>
              <p className="text-xl-body mt-6 text-gray-60">
                {L(
                  "One PDF, designed for professional use. The document you send to your insurer, claims adjuster, auditor, or quality team.",
                  "Un solo PDF, diseñado para uso profesional. El documento que envía a su asegurador, ajustador de reclamos, auditor o equipo de calidad."
                )}
              </p>
            </Reveal>
            <Reveal delay={0.12}>
              <p className="mb-4 mt-10 text-[0.9375rem] font-medium text-ink">{L("Inside every report", "Dentro de cada informe")}</p>
            </Reveal>
            <Chips
              items={
                es
                  ? [
                      "Historial completo de lecturas, cada punto monitoreado",
                      "Línea de tiempo de hitos del transportista",
                      isAir ? "Posiciones de vuelo" : "Posiciones del buque",
                      "Clima ambiente en cada evento",
                      "Observaciones de IA: hallazgos vs contraevidencia",
                      "Línea de tiempo del trayecto con marcadores de excursiones",
                      "Exportación CSV",
                    ]
                  : [
                      "Full readings history, every point monitored",
                      "Carrier milestone timeline",
                      isAir ? "Flight positions" : "Vessel positions",
                      "Ambient weather at each event",
                      "AI observations: findings vs counter-evidence",
                      "Journey timeline with excursion markers",
                      "CSV export",
                    ]
              }
            />
            <Outcome
              more={
                es
                  ? `La IA recibe la spec resuelta, las métricas de excursión, la clasificación de patrones, el contexto de fase y la posición y velocidad ${isAir ? "del vuelo" : "del buque"}. Tiene instrucciones de mantener un lenguaje mesurado, evitar recomendar acciones y nunca afirmar daño como un hecho salvo que los datos lo justifiquen claramente. La contraevidencia, como temperaturas que se mantuvieron el 95% del trayecto, se señala de forma explícita.`
                  : <>The AI is given the resolved spec, excursion metrics, pattern classification, phase context, and {isAir ? "flight" : "vessel"} position and speed. It is instructed to keep language measured, to avoid recommending actions, and to never state damage as fact unless the data clearly warrants it. Counter-evidence, like temperatures holding for 95% of the journey, is called out explicitly.</>
              }
            >
              {L(
                "You don't have to explain the data. The report makes the case for you, and the counter-evidence keeps it honest, so the other side trusts it too.",
                "No tiene que explicar los datos. El informe presenta el caso por usted, y la contraevidencia lo mantiene honesto, así la otra parte también confía en él."
              )}
            </Outcome>
          </div>
        </div>
      </section>

      {/* Chapter 08: the evidence behind the other outcomes */}
      <section id={sceneId("beyond")} ref={sceneRef("beyond")} className="section bg-gray-5">
        <div className="container-x">
          <ChapterHeader
            title={es ? "Más allá\ndel reclamo." : "Beyond\nthe claim."}
            intro={L(
              "The record that wins a claim does the rest of the work too. Here's how Suply gathers the evidence behind every other outcome.",
              "El registro que gana un reclamo también hace el resto del trabajo. Así reúne Suply la evidencia detrás de cada uno de los demás resultados."
            )}
          />
          <Stagger className="mt-14 grid gap-3 md:mt-20 md:grid-cols-2 md:gap-4" stagger={0.08}>
            {beyond.map((b) => (
              <StaggerItem as="article" key={b.title} className="flex flex-col rounded-[1.5rem] bg-white p-6 md:p-8">
                <div className="flex items-center gap-4">
                  <IconBadge className="bg-gray-5 text-ink">
                    <b.icon strokeWidth={1.6} />
                  </IconBadge>
                  <h3 className="type-h4">{b.title}</h3>
                </div>
                <p className="text-body mt-5 text-gray-60">{b.body}</p>
                <ul className="mt-auto flex flex-wrap gap-2 pt-6">
                  {b.from.map((f) => (
                    <li
                      key={f}
                      className="inline-flex items-center gap-1.5 rounded-full border border-gray-20 px-3 py-1.5 text-[0.8125rem] leading-tight text-ink"
                    >
                      <CheckIcon className="h-3 w-3 text-signal-deep" />
                      {f}
                    </li>
                  ))}
                </ul>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Chapter 09: the whole shipment, added up */}
      <section id={sceneId("tally")} ref={sceneRef("tally")}>
        <div className="container-x section">
          <ChapterHeader
            align="center"
            title={es ? "Un envío,\nde principio a fin." : "One shipment,\nend to end."}
            intro={L(
              "Back to the shipment at the top of the page. From the first reading to the next carrier meeting, here's everything Suply did with it, added up.",
              "Volvamos al envío del inicio de la página. De la primera lectura a la próxima reunión con la naviera, esto es todo lo que Suply hizo con él, sumado."
            )}
          />
          <Reveal className="mx-auto mt-14 max-w-[54rem] md:mt-20">
            <TallyLedger
              head={L("Shipment 20418", "Envío 20418")}
              lane={L("Blueberries · Callao → Rotterdam", "Arándanos · Callao → Rotterdam")}
              rows={tally}
              totalLabel={L("To recover on this shipment", "Por recuperar en este envío")}
              totalNote={L("Cargo claim and port charges", "Reclamo de carga y cargos portuarios")}
              total={es ? "US$20.550" : "US$20,550"}
            />
          </Reveal>
          <Reveal delay={0.1} className="mt-10 flex justify-center">
            <ButtonLink href="/calculator" variant="outline-lg">
              {L("Calculate it for your shipments", "Calcúlelo para sus envíos")}
            </ButtonLink>
          </Reveal>
        </div>
      </section>

      {/* Closing */}
      <section id={sceneId("cta")} ref={sceneRef("cta")} className="border-t border-gray-20">
        <div className="container-x section text-center">
          <Reveal y={16}>
            <span aria-hidden className="mx-auto flex h-16 w-16 items-center justify-center rounded-[1.25rem] bg-ink text-signal">
              <ShieldCheck className="h-7 w-7" strokeWidth={1.5} />
            </span>
          </Reveal>
          <SplitReveal
            as="h2"
            text={es ? "La imagen,\nno el ruido." : "The picture,\nnot the noise."}
            className="type-display mx-auto mt-10 max-w-[56rem]"
          />
          <Reveal delay={0.1}>
            <p className="text-xl-body mx-auto mt-8 max-w-[46rem] text-gray-60">
              {L(
                "The cold chain loses tens of billions a year, not because data isn't captured, but because it lands as a PDF in an archive, disconnected from the decisions that need it. Excursions get filed, not resolved.",
                "La cadena de frío pierde decenas de miles de millones al año, no porque los datos no se capturen, sino porque terminan como un PDF en un archivo, desconectados de las decisiones que los necesitan. Las excursiones se archivan, no se resuelven."
              )}
            </p>
          </Reveal>
          <Reveal delay={0.15}>
            <p className="text-xl-body mx-auto mt-5 max-w-[46rem] text-ink">
              {L(
                "We give every party the same evidence-grade record of what happened, when, where, and why it matters.",
                "Le damos a cada parte el mismo registro con calidad de evidencia de qué pasó, cuándo, dónde y por qué importa."
              )}
            </p>
          </Reveal>
          <Reveal delay={0.2}>
            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button onClick={openCal}>{L("Talk to us", "Hable con nosotros")}</Button>
              <ButtonLink href={homeHref} variant="outline-lg" arrow={false}>
                {L("Back to home", "Volver al inicio")}
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </section>

      <ChapterDock
        visible={activeScene >= FIRST_CHAPTER && activeScene <= LAST_CHAPTER}
        chapter={Math.max(0, Math.min(chapterTitles.length - 1, chapterIndex))}
        labels={chapterTitles}
        onPrev={goPrev}
        onNext={goNext}
        prevLabel={L("Previous step", "Paso anterior")}
        nextLabel={L("Next step", "Paso siguiente")}
        cargo={cargo}
        cargoOptions={cargoIds.map((id) => ({ id, label: sentence(CARGO_SPECS[id].name) }))}
        onCargo={(c) => pickCargo(c, false)}
        cargoGroupLabel={L("Choose your cargo", "Elija su carga")}
      />
    </Layout>
  );
}
