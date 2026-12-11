import { useEffect, useId, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { EASE_EXPO } from "@/components/site/motion";
import { cn } from "@/lib/utils";
import { VOYAGES, WORLD_DOT_COLS, WORLD_DOT_ROWS } from "@/lib/voyageMap";

export type VoyageMode = keyof typeof VOYAGES;

/**
 * The part of the map both voyages fit in, with room for the port names.
 * Everything outside it still draws (the SVG overflows), so the dotted world
 * fills whatever box holds the map, out to the card's edges.
 */
const VB = { x: 69.5, y: 35, w: 60, h: 44.5 };
const ASPECT = VB.w / VB.h;

/** Where the shipment sits along the route in each of the four phases. */
function progressFor(mode: VoyageMode, phase: number) {
  const hub = VOYAGES[mode].hub;
  return [0, hub * 0.55, hub, 1][Math.max(0, Math.min(3, phase))];
}

function pointAt(mode: VoyageMode, t: number) {
  const s = VOYAGES[mode].samples;
  const n = s.length / 2 - 1;
  const f = Math.max(0, Math.min(1, t)) * n;
  const i = Math.min(n - 1, Math.floor(f));
  const k = f - i;
  return { x: s[i * 2] + (s[i * 2 + 2] - s[i * 2]) * k, y: s[i * 2 + 1] + (s[i * 2 + 3] - s[i * 2 + 1]) * k };
}

const pctX = (x: number) => `${((x - VB.x) / VB.w) * 100}%`;
const pctY = (y: number) => `${((y - VB.y) / VB.h) * 100}%`;

/** Every land dot as one path of zero-length strokes, drawn round by the line caps. Built once, in the browser. */
let worldPath: string | null = null;
export function worldDots() {
  if (worldPath) return worldPath;
  let d = "";
  WORLD_DOT_ROWS.forEach((hex, row) => {
    const off = row % 2 ? 0.5 : 0;
    for (let c = 0; c < WORLD_DOT_COLS; c++) {
      if ((parseInt(hex[c >> 2], 16) >> (3 - (c & 3))) & 1) d += `M${c + off} ${row}h0`;
    }
  });
  return (worldPath = d);
}

type Align = "r" | "l" | "t";
const LABEL_SHIFT: Record<Align, string> = {
  r: "translate(0.75rem, -50%)",
  l: "translate(calc(-100% - 0.75rem), -50%)",
  t: "translate(-50%, calc(-100% - 0.7rem))",
};
const ALIGN: Record<VoyageMode, [Align, Align, Align]> = { ocean: ["r", "l", "t"], air: ["r", "l", "t"] };

/**
 * A dotted map of the voyage behind the phase timeline: the planned route,
 * the stretch already travelled, the hub where the excursion happened, and
 * the shipment itself, moving with the active phase. Decorative: the
 * timeline beside it carries the information.
 */
export function VoyageMap({
  mode,
  phase,
  stops,
  className,
}: {
  mode: VoyageMode;
  phase: number;
  /** Port or airport names: origin, hub, destination. */
  stops: [string, string, string];
  className?: string;
}) {
  const reduced = useReducedMotion();
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const route = VOYAGES[mode];
  const target = progressFor(mode, phase);

  const [dots, setDots] = useState("");
  useEffect(() => setDots(worldDots()), []);

  const t = useMotionValue(target);
  useEffect(() => {
    const run = animate(t, target, { duration: reduced ? 0 : 1.2, ease: EASE_EXPO });
    return () => run.stop();
  }, [t, target, reduced]);
  const left = useTransform(t, (v) => pctX(pointAt(mode, v).x));
  const top = useTransform(t, (v) => pctY(pointAt(mode, v).y));

  return (
    <div
      aria-hidden
      className={cn("pointer-events-none relative", className)}
      style={{ aspectRatio: `${VB.w} / ${VB.h}`, width: `min(100cqw, calc(100cqh * ${ASPECT.toFixed(4)}))` }}
    >
      <svg viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`} className="absolute inset-0 h-full w-full overflow-visible">
        <defs>
          {/* The land fades out below the route, so the timeline underneath reads cleanly. */}
          <linearGradient id={`${uid}-fade`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={VB.y + VB.h * 0.72} y2={VB.y + VB.h * 1.5}>
            <stop offset="0" stopColor="#fff" />
            <stop offset="1" stopColor="#000" />
          </linearGradient>
          <mask id={`${uid}-mask`} maskUnits="userSpaceOnUse" x={-20} y={-20} width={WORLD_DOT_COLS + 40} height={WORLD_DOT_ROWS.length + 40}>
            <rect x={-20} y={-20} width={WORLD_DOT_COLS + 40} height={WORLD_DOT_ROWS.length + 40} fill={`url(#${uid}-fade)`} />
          </mask>
        </defs>
        <path
          d={dots}
          mask={`url(#${uid}-mask)`}
          fill="none"
          stroke="#fff"
          strokeOpacity={0.26}
          strokeWidth={0.5}
          strokeLinecap="round"
          className="transition-opacity duration-1000"
          style={{ opacity: dots ? 1 : 0 }}
        />
        <path d={route.d} fill="none" stroke="#fff" strokeOpacity={0.3} strokeWidth={0.22} strokeDasharray="0.55 0.8" strokeLinecap="round" />
        <motion.path
          d={route.d}
          fill="none"
          stroke="#fff"
          strokeWidth={0.32}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={false}
          animate={{ pathLength: Math.max(target, 0.0001) }}
          transition={{ duration: reduced ? 0 : 1.2, ease: EASE_EXPO }}
        />
      </svg>

      {route.stops.map((s, i) => (
        <span key={i} className="absolute" style={{ left: pctX(s.x), top: pctY(s.y) }}>
          {i === 1 ? (
            <>
              <span className="absolute -left-3 -top-3 h-6 w-6 animate-ping-slow rounded-full bg-warning/50" />
              <span className="absolute -left-[0.3125rem] -top-[0.3125rem] block h-2.5 w-2.5 rounded-full border-2 border-ink bg-warning" />
            </>
          ) : (
            <span className="absolute -left-1 -top-1 block h-2 w-2 rounded-full border border-white/70 bg-ink" />
          )}
          <span
            className={cn(
              "absolute left-0 top-0 whitespace-nowrap text-[0.75rem] leading-none md:text-[0.8125rem]",
              i === 1 ? "text-warning" : "text-white/60",
            )}
            style={{ transform: LABEL_SHIFT[ALIGN[mode][i]] }}
          >
            {stops[i]}
          </span>
        </span>
      ))}

      <motion.span
        className="absolute -ml-[0.4375rem] -mt-[0.4375rem] block h-3.5 w-3.5 rounded-full border-[3px] border-ink bg-white shadow-[0_0_0_5px_rgba(255,255,255,0.14)]"
        style={{ left, top }}
      />
    </div>
  );
}
