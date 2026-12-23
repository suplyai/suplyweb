/*
 * What the Collective Intelligence maps draw on the dotted world: sea lanes and
 * flights, ships and aircraft moving along them, and the events that put cargo
 * at risk. Shapes are
 * placed in map units and drawn at a steady size in screen pixels (the `px`
 * of the map's frame), so they stay crisp as the camera closes in.
 *
 * Movement is SVG animation, which DotMap pauses when the map is off screen
 * or the visitor asks for less motion; ships then wait, spread along their
 * lanes.
 */
import type { CSSProperties, ReactNode } from "react";
import type { MapFrame } from "@/components/maps/DotMap";
import { arc, type Pt } from "@/lib/mercator";
import { cn } from "@/lib/utils";
import { laneLength, lanePath, seeded, smooth, type Lane } from "./geo";

export const INK = "#070707";
export const WARN = "#ffa25b";
export const WARN_DEEP = "#a35a12";
export const SIGNAL = "#45ed7d";
export const SIGNAL_DEEP = "#0c7a3d";

const fade = (on: boolean, delay = 0): CSSProperties => ({
  opacity: on ? 1 : 0,
  transition: `opacity 0.9s cubic-bezier(0.22, 1, 0.36, 1) ${on ? delay : 0}s`,
});

const paths = new Map<Lane, string>();
function pathOf(lane: Lane) {
  let d = paths.get(lane);
  if (!d) paths.set(lane, (d = lanePath(lane)));
  return d;
}

/** Children drawn in screen pixels, centred on a place. */
export function AtPx({ at, px, children, style }: { at: Pt; px: number; children: ReactNode; style?: CSSProperties }) {
  return (
    <g transform={`translate(${at.x} ${at.y}) scale(${px})`} style={style}>
      {children}
    </g>
  );
}

/** A shown or hidden group that fades. */
export function Show({ on, delay, children }: { on: boolean; delay?: number; children: ReactNode }) {
  return <g style={fade(on, delay)}>{children}</g>;
}

/** A route: solid by sea, dashed by air. */
export function Route({
  lane,
  px,
  color = INK,
  opacity = 0.14,
  width = 1.25,
  dashed,
  style,
}: {
  lane: Lane;
  px: number;
  color?: string;
  opacity?: number;
  width?: number;
  dashed?: boolean;
  style?: CSSProperties;
}) {
  return (
    <path
      d={pathOf(lane)}
      fill="none"
      stroke={color}
      strokeOpacity={opacity}
      strokeWidth={width * px}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={lane.air || dashed ? `${3.5 * px} ${4.5 * px}` : undefined}
      style={style}
    />
  );
}

/** Ships (or aircraft) moving along a route, spread out so the lane never looks empty. */
export function Movers({
  lane,
  px,
  color = INK,
  opacity = 0.6,
  size = 2.3,
  speed = 3,
  spacing = 24,
  seed = 1,
  reverse = false,
}: {
  lane: Lane;
  px: number;
  color?: string;
  opacity?: number;
  size?: number;
  /** Map units a second. */
  speed?: number;
  /** About how far apart, in map units. */
  spacing?: number;
  seed?: number;
  reverse?: boolean;
}) {
  const d = pathOf(lane);
  const len = laneLength(lane);
  const dur = len / (lane.air ? speed * 2.6 : speed);
  const n = Math.max(1, Math.round(len / spacing));
  const rand = seeded(seed * 97 + n);
  const back = reverse ? { keyPoints: "1;0", keyTimes: "0;1", calcMode: "linear" } : {};
  return (
    <g fill={color} fillOpacity={opacity}>
      {Array.from({ length: n }, (_, i) => (
        <g key={i}>
          <animateMotion
            dur={`${dur.toFixed(2)}s`}
            begin={`${(-((i + rand() * 0.7) / n) * dur).toFixed(2)}s`}
            repeatCount="indefinite"
            path={d}
            {...back}
          />
          <circle r={size * px} />
        </g>
      ))}
    </g>
  );
}

/** A ring that swells and fades, again and again. */
export function Pulse({
  at,
  px,
  color = WARN,
  from = 5,
  to = 22,
  dur = 2.8,
  begin = 0,
  width = 1.5,
}: {
  at: Pt;
  px: number;
  color?: string;
  from?: number;
  to?: number;
  dur?: number;
  begin?: number;
  width?: number;
}) {
  return (
    <AtPx at={at} px={px}>
      <circle r={from} fill="none" stroke={color} strokeWidth={width}>
        <animate attributeName="r" values={`${from};${to}`} dur={`${dur}s`} begin={`${begin}s`} repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.95;0" dur={`${dur}s`} begin={`${begin}s`} repeatCount="indefinite" />
      </circle>
    </AtPx>
  );
}

/** A place marker: a filled dot with a ring of the surface colour round it. */
export function Spot({
  at,
  px,
  color = INK,
  r = 4,
  ring = "#ffffff",
  style,
}: {
  at: Pt;
  px: number;
  color?: string;
  r?: number;
  ring?: string;
  style?: CSSProperties;
}) {
  return (
    <AtPx at={at} px={px} style={style}>
      <circle r={r + 2} fill={ring} />
      <circle r={r} fill={color} />
    </AtPx>
  );
}

/** Your shipment: an ink dot inside a live green ring. */
export function YourShipment({ at, px, dark = false, style }: { at: Pt; px: number; dark?: boolean; style?: CSSProperties }) {
  const core = dark ? "#ffffff" : INK;
  return (
    <g style={style}>
      <Pulse at={at} px={px} color={SIGNAL} from={7} to={26} dur={2.4} width={2} />
      <AtPx at={at} px={px}>
        <circle r={9} fill={dark ? INK : "#ffffff"} />
        <circle r={8} fill="none" stroke={SIGNAL} strokeWidth={2} />
        <circle r={4.5} fill={core} />
      </AtPx>
    </g>
  );
}

/** A warm patch of ocean, for El Niño. Sized in map units. */
export function WarmPool({ frame, at, rx, ry, name = "warm" }: { frame: MapFrame; at: Pt; rx: number; ry: number; name?: string }) {
  const id = `${frame.id}-${name}`;
  return (
    <g>
      <defs>
        <radialGradient id={id}>
          <stop offset="0" stopColor={WARN} stopOpacity="0.62" />
          <stop offset="0.5" stopColor={WARN} stopOpacity="0.28" />
          <stop offset="1" stopColor={WARN} stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx={at.x} cy={at.y} rx={rx} ry={ry} fill={`url(#${id})`}>
        <animate attributeName="opacity" values="0.7;1;0.7" dur="7s" repeatCount="indefinite" />
        <animate attributeName="rx" values={`${rx * 0.94};${rx * 1.04};${rx * 0.94}`} dur="9s" repeatCount="indefinite" />
      </ellipse>
    </g>
  );
}

/** Three spiral arms turning anticlockwise: a tropical storm in the northern hemisphere. */
export function Storm({ at, px, color = WARN, size = 24 }: { at: Pt; px: number; color?: string; size?: number }) {
  const arm = (() => {
    const pts: Pt[] = [];
    for (let i = 0; i <= 8; i++) {
      const t = (i / 8) * 2.1;
      const r = 4 + (size - 4) * (i / 8);
      pts.push({ x: Math.cos(t) * r, y: Math.sin(t) * r });
    }
    return smooth(pts);
  })();
  return (
    <AtPx at={at} px={px}>
      <circle r={size + 6} fill={WARN} fillOpacity={0.1} />
      <g>
        <animateTransform attributeName="transform" type="rotate" from="0" to="-360" dur="10s" repeatCount="indefinite" />
        {[0, 120, 240].map((a) => (
          <path key={a} d={arm} transform={`rotate(${a})`} fill="none" stroke={color} strokeWidth={2.25} strokeLinecap="round" />
        ))}
      </g>
      <circle r={3.5} fill={WARN_DEEP} />
    </AtPx>
  );
}

/** Rain falling: short slanted streaks, with lightning for a thunderstorm. */
export function Rain({ at, px, color = WARN_DEEP, lightning = false }: { at: Pt; px: number; color?: string; lightning?: boolean }) {
  const streaks = [
    [-14, -6],
    [-5, -12],
    [4, -4],
    [13, -10],
    [-9, 4],
    [9, 6],
  ];
  return (
    <AtPx at={at} px={px}>
      <circle r={22} fill={WARN} fillOpacity={0.12} />
      {streaks.map(([x, y], i) => (
        <line key={i} x1={x} y1={y} x2={x - 2.5} y2={y + 7} stroke={color} strokeWidth={1.6} strokeLinecap="round">
          <animate attributeName="opacity" values="0;1;0" dur="1.3s" begin={`${-i * 0.21}s`} repeatCount="indefinite" />
          <animateTransform attributeName="transform" type="translate" values="1.5 -5;-1.5 5" dur="1.3s" begin={`${-i * 0.21}s`} repeatCount="indefinite" />
        </line>
      ))}
      {lightning && (
        <path d="M2 -17L-4 -3L1 -3L-3 10" fill="none" stroke={color} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" opacity={0}>
          <animate attributeName="opacity" values="0;0;1;0;1;0;0" keyTimes="0;0.55;0.58;0.62;0.66;0.72;1" dur="3.4s" repeatCount="indefinite" />
        </path>
      )}
    </AtPx>
  );
}

/** Heat on the ground: a warm glow with haze rising from it. */
export function Heat({ at, px, color = WARN_DEEP }: { at: Pt; px: number; color?: string }) {
  const haze = "M0 0q3.2 -3.5 0 -7t0 -7";
  return (
    <AtPx at={at} px={px}>
      <circle r={25} fill={WARN} fillOpacity={0.12}>
        <animate attributeName="r" values="22;27;22" dur="3.6s" repeatCount="indefinite" />
      </circle>
      <circle r={12} fill={WARN} fillOpacity={0.28} />
      {[-8, 0, 8].map((x, i) => (
        <path key={x} d={haze} fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" opacity={0}>
          <animateTransform attributeName="transform" type="translate" values={`${x} 6;${x} -8`} dur="2.4s" begin={`${-i * 0.8}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;0.95;0" dur="2.4s" begin={`${-i * 0.8}s`} repeatCount="indefinite" />
        </path>
      ))}
      <circle r={3.5} fill={WARN_DEEP} />
    </AtPx>
  );
}

/** Closed airspace: a dashed zone, sized in map units, with a cross in a ring at its heart. */
export function ClosedAirspace({ at, px, rx, ry }: { at: Pt; px: number; rx: number; ry: number }) {
  return (
    <g>
      <ellipse
        cx={at.x}
        cy={at.y}
        rx={rx}
        ry={ry}
        fill={WARN}
        fillOpacity={0.14}
        stroke={WARN}
        strokeOpacity={0.9}
        strokeWidth={1.4 * px}
        strokeDasharray={`${3 * px} ${3.5 * px}`}
      >
        <animate attributeName="fill-opacity" values="0.1;0.2;0.1" dur="4s" repeatCount="indefinite" />
      </ellipse>
      <Closed at={at} px={px} />
    </g>
  );
}

/** A closed passage: a cross in a ring. */
export function Closed({ at, px }: { at: Pt; px: number }) {
  return (
    <g>
      <Pulse at={at} px={px} color={WARN} from={9} to={28} dur={2.6} />
      <AtPx at={at} px={px}>
        <circle r={9.5} fill="#fff2e9" stroke={WARN} strokeWidth={1.75} />
        <path d="M-3.6 -3.6L3.6 3.6M3.6 -3.6L-3.6 3.6" stroke={WARN_DEEP} strokeWidth={2} strokeLinecap="round" />
      </AtPx>
    </g>
  );
}

/** Ships waiting at anchor off a port. */
export function Queue({ at, px, count = 9, seed = 3, color = INK }: { at: Pt; px: number; count?: number; seed?: number; color?: string }) {
  const rand = seeded(seed);
  return (
    <AtPx at={at} px={px}>
      {Array.from({ length: count }, (_, i) => {
        const a = rand() * Math.PI * 2;
        const r = 6 + rand() * 16;
        return (
          <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r * 0.7} r={2.1} fill={color} fillOpacity={0.55}>
            <animate attributeName="fill-opacity" values="0.3;0.7;0.3" dur={`${2.4 + rand() * 1.6}s`} repeatCount="indefinite" />
          </circle>
        );
      })}
    </AtPx>
  );
}

/** A thread of intelligence from one place to another, with a spark running along it. */
export function Thread({
  from,
  to,
  px,
  color = INK,
  spark,
  opacity = 0.28,
  dur = 3.4,
  begin = 0,
  bow = 0.2,
}: {
  from: Pt;
  to: Pt;
  px: number;
  color?: string;
  spark?: string;
  opacity?: number;
  dur?: number;
  begin?: number;
  bow?: number;
}) {
  const { d } = arc(from, to, bow);
  const timing = { dur: `${dur}s`, begin: `${begin}s`, repeatCount: "indefinite" as const };
  return (
    <g>
      <path d={d} fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={1.1 * px} strokeDasharray={`${1.6 * px} ${3.4 * px}`} strokeLinecap="round" />
      <g fill={spark ?? color}>
        <animateMotion {...timing} path={d} calcMode="spline" keyPoints="0;1" keyTimes="0;1" keySplines="0.45 0 0.55 1" />
        <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.15;0.8;1" {...timing} />
        <circle r={2.8 * px} />
      </g>
    </g>
  );
}

/** Samples of where the network's evidence comes from: a scatter of past shipments round a place. */
export function Evidence({
  at,
  px,
  count = 14,
  spread = 18,
  seed = 5,
  color = WARN,
  ring = "#ffffff",
}: {
  at: Pt;
  px: number;
  count?: number;
  spread?: number;
  seed?: number;
  color?: string;
  ring?: string;
}) {
  const rand = seeded(seed);
  return (
    <AtPx at={at} px={px}>
      {Array.from({ length: count }, (_, i) => {
        const a = rand() * Math.PI * 2;
        const r = Math.sqrt(rand()) * spread;
        return (
          <g key={i} transform={`translate(${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)})`}>
            <circle r={3.6} fill={ring} />
            <circle r={2.4} fill={color}>
              <animate attributeName="opacity" values="1;0.45;1" dur={`${2 + rand() * 2}s`} begin={`${-rand() * 3}s`} repeatCount="indefinite" />
            </circle>
          </g>
        );
      })}
    </AtPx>
  );
}

type Side = "r" | "l" | "t" | "b" | "auto";
const SIDE: Record<Exclude<Side, "auto">, string> = {
  r: "translate(14px, -50%)",
  l: "translate(calc(-100% - 14px), -50%)",
  t: "translate(-50%, calc(-100% - 14px))",
  b: "translate(-50%, 14px)",
};

/** A label beside a place on the map. */
export function MapLabel({
  frame,
  at,
  side = "auto",
  on = true,
  tone = "light",
  accent,
  strong,
  delay = 0,
  children,
}: {
  frame: MapFrame;
  at: Pt;
  side?: Side;
  on?: boolean;
  tone?: "light" | "dark";
  /** A dot before the text, in the colour of what it names. */
  accent?: string;
  /** The label of the thing that matters most here. */
  strong?: boolean;
  delay?: number;
  children: ReactNode;
}) {
  const visible = on && frame.shows(at, -8);
  // Left of places in the right of the frame, right of the rest, below those near the top and above those near the bottom.
  const fx = (at.x - frame.vb.x) / frame.vb.w;
  const fy = (at.y - frame.vb.y) / frame.vb.h;
  let placed: Exclude<Side, "auto"> = side !== "auto" ? side : fy < 0.1 ? "b" : fy > 0.9 ? "t" : fx > 0.6 ? "l" : "r";
  // Keep the pill inside the frame: a label beside a place near an edge moves to its inner side.
  const wide = typeof children === "string" ? children.length * 7 + (accent ? 44 : 30) : 136;
  const left = fx * frame.w;
  const right = (1 - fx) * frame.w;
  if ((placed === "t" || placed === "b") && left < wide / 2 + 8) placed = "r";
  else if ((placed === "t" || placed === "b") && right < wide / 2 + 8) placed = "l";
  else if (placed === "r" && right < wide + 14 && left > right) placed = "l";
  else if (placed === "l" && left < wide + 14 && right > left) placed = "r";
  if (placed === "b" && (1 - fy) * frame.h < 44) placed = "t";
  else if (placed === "t" && fy * frame.h < 44) placed = "b";
  return (
    <span
      className={cn(
        "absolute inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[0.8125rem] font-medium leading-tight",
        tone === "dark" ? "bg-ink/80 text-white ring-1 ring-white/15 backdrop-blur-sm" : "bg-white/90 text-ink shadow-[0_2px_10px_rgba(7,7,7,0.08)] ring-1 ring-ink/5",
        strong && (tone === "dark" ? "bg-white text-ink ring-0" : "bg-ink text-white ring-0"),
      )}
      style={{ ...frame.pos(at), transform: SIDE[placed], ...fade(visible, delay) }}
    >
      {accent && <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: accent }} />}
      {children}
    </span>
  );
}

/** A call that won't happen: a ring with a line through it (a port omitted, a stop skipped). */
export function Skipped({ at, px, color = WARN_DEEP, ring = "#ffffff" }: { at: Pt; px: number; color?: string; ring?: string }) {
  return (
    <AtPx at={at} px={px}>
      <circle r={9} fill={ring} stroke={color} strokeWidth={1.75} />
      <path d="M-5.5 5.5L5.5 -5.5" stroke={color} strokeWidth={1.9} strokeLinecap="round" />
    </AtPx>
  );
}

/** Heavy swell: wave lines rolling past. */
export function Swell({ at, px, color = WARN_DEEP }: { at: Pt; px: number; color?: string }) {
  const wave = "M-22 0q5.5 -6 11 0t11 0t11 0t11 0";
  return (
    <AtPx at={at} px={px}>
      <circle r={24} fill={WARN} fillOpacity={0.1} />
      {[-8, 0, 8].map((y, i) => (
        <path key={y} d={wave} transform={`translate(0 ${y})`} fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" opacity={0.85 - i * 0.15}>
          <animateTransform attributeName="transform" type="translate" values={`-5.5 ${y};5.5 ${y};-5.5 ${y}`} dur={`${2.6 + i * 0.4}s`} repeatCount="indefinite" />
        </path>
      ))}
    </AtPx>
  );
}
