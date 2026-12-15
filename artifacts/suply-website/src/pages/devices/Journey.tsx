/*
 * The interactive journey on the Devices page: one illustrative shipment, by sea
 * or by air, carried by Pulse or Echo. It shows when the device can reach Suply,
 * and how much of the temperature Suply has seen so far.
 *
 * Time and screen position differ. Each stage gets a share of the width that
 * suits its label, not its length in days, and the playhead moves evenly across
 * the screen. It pauses briefly when a reading is sent in one go and at the
 * warning, so the moment registers.
 *
 * Pulse keeps every reading while out of range, and they sweep in when it
 * reconnects. Echo keeps only the highest temperature it reaches while out of
 * range: when it's picked up again, that ceiling is drawn over the gap, and the
 * line itself stays unknown.
 */
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import {
  BellOff,
  BellRing,
  Container,
  Package,
  Pause,
  Plane,
  Play,
  RotateCcw,
  Ship,
  Truck,
  Warehouse,
  type LucideIcon,
} from "lucide-react";
import type { Lang } from "../../i18n/translations";
import type { DeviceId, DevicesCopy, RouteId } from "./copy";
import { cn } from "@/lib/utils";

type Win = [number, number];

interface Stage {
  /** Where the stage ends, as a share of the journey's time. */
  to: number;
  /** Its share of the width. */
  weight: number;
  open?: boolean;
  icon: LucideIcon;
}

interface Route {
  days: number;
  startHour: number;
  stages: Stage[];
  /** When each device can reach Suply, as shares of the journey's time. */
  live: Record<DeviceId, Win[]>;
  base: number;
  peak: number;
  yMax: number;
  grid: number[];
  incident: { at: number; width: number };
}

const ROUTES: Record<RouteId, Route> = {
  // 20 days, Callao to Rotterdam via Balboa. The reefer stops on the quay at Balboa at 02:00.
  ocean: {
    days: 20,
    startHour: 6,
    stages: [
      { to: 0.05, weight: 1, icon: Package },
      { to: 0.12, weight: 1, icon: Container },
      { to: 0.33, weight: 1.6, open: true, icon: Ship },
      { to: 0.43, weight: 1.1, icon: Container },
      { to: 0.87, weight: 2.2, open: true, icon: Ship },
      { to: 0.94, weight: 1, icon: Container },
      { to: 1, weight: 0.9, icon: Warehouse },
    ],
    live: {
      pulse: [
        [0, 0.135],
        [0.315, 0.445],
        [0.85, 1],
      ],
      echo: [
        [0, 0.035],
        [0.955, 1],
      ],
    },
    base: 1,
    peak: 7.8,
    yMax: 9,
    grid: [0, 4, 8],
    incident: { at: 188 / 480, width: 0.018 },
  },
  // Two and a half days, Nairobi to Amsterdam. The roses wait on the tarmac at 13:20.
  air: {
    days: 2.5,
    startHour: 12,
    stages: [
      { to: 0.14, weight: 1, icon: Package },
      { to: 0.24, weight: 0.9, icon: Truck },
      { to: 0.38, weight: 1.1, icon: Warehouse },
      { to: 0.46, weight: 1.1, icon: Plane },
      { to: 0.6, weight: 1.6, open: true, icon: Plane },
      { to: 0.78, weight: 1.1, icon: Warehouse },
      { to: 1, weight: 1, icon: Truck },
    ],
    live: {
      pulse: [
        [0, 0.46],
        [0.6, 1],
      ],
      echo: [
        [0, 0.46],
        [0.6, 1],
      ],
    },
    base: 2,
    peak: 14,
    yMax: 16,
    grid: [0, 8, 16],
    incident: { at: 25.3333 / 60, width: 0.03 },
  },
};

const READINGS_PER_DAY = 144; // every 10 minutes
const PICKUPS_PER_DAY = 300; // "hundreds of times a day", while a phone or gateway is near
const SWEEP = 0.03; // how long, in journey time, the backlog takes to sweep in
const DURATION_MS = 15000;
const N = 560;

// Layout of the chart, in pixels from its top.
const ROUTE_Y = 14;
const L1 = { top: 50, h: 28 };
const L2 = { top: 112, bottom: 252 };
const H = 262;
const LABEL_ROW = 30;

const INK = "#070707";
const DEEP = "#0c7a3d";

const isLive = (t: number, wins: Win[]) => wins.some(([a, b]) => t >= a && t <= b);

function offlineWins(wins: Win[]): Win[] {
  const out: Win[] = [];
  let at = 0;
  for (const [a, b] of wins) {
    if (a > at) out.push([at, a]);
    at = b;
  }
  if (at < 1) out.push([at, 1]);
  return out;
}

function maps(route: Route) {
  const total = route.stages.reduce((s, st) => s + st.weight, 0);
  const knots = [{ t: 0, u: 0 }];
  let acc = 0;
  for (const st of route.stages) {
    acc += st.weight;
    knots.push({ t: st.to, u: acc / total });
  }
  const interp = (v: number, from: "t" | "u", to: "t" | "u") => {
    if (v <= 0) return 0;
    if (v >= 1) return 1;
    for (let i = 1; i < knots.length; i++) {
      const a = knots[i - 1];
      const b = knots[i];
      if (v <= b[from]) return a[to] + ((v - a[from]) / (b[from] - a[from])) * (b[to] - a[to]);
    }
    return 1;
  };
  return { uOf: (t: number) => interp(t, "t", "u"), tOf: (u: number) => interp(u, "u", "t"), knots };
}

function temperature(route: Route, t: number) {
  const k = route.yMax / 9;
  const noise = (0.16 * Math.sin(t * 97 + 0.4) + 0.1 * Math.sin(t * 251 + 1.3) + 0.05 * Math.sin(t * 613)) * k;
  const x = (t - route.incident.at) / route.incident.width;
  let bump = 0;
  if (x > 0 && x < 1) bump = x < 0.3 ? 1 - (1 - x / 0.3) ** 2 : 1 - ((x - 0.3) / 0.7) ** 2;
  return route.base + noise + bump * (route.peak - route.base);
}

/** The highest temperature between a and b: all Echo keeps while out of range. */
function highest(route: Route, a: number, b: number) {
  let m = -Infinity;
  for (let k = 0; k <= 400; k++) m = Math.max(m, temperature(route, a + ((b - a) * k) / 400));
  return m;
}

const NONE = 0;
const KNOWN = 1;
const PENDING = 2;

/** What Suply knows of the reading taken at time t, once the journey has reached p. */
function stateAt(route: Route, device: DeviceId, t: number, p: number) {
  if (t > p) return NONE;
  const wins = route.live[device];
  if (isLive(t, wins)) return KNOWN;
  if (device === "echo") return NONE;
  const next = wins.findIndex(([a]) => a > t);
  if (next <= 0) return PENDING;
  const gapStart = wins[next - 1][1];
  const back = wins[next][0];
  if (p < back) return PENDING;
  const f = Math.min(1, (p - back) / SWEEP);
  return t <= gapStart + (back - gapStart) * f ? KNOWN : PENDING;
}

function Segmented<T extends string>({
  id,
  label,
  value,
  onChange,
  options,
}: {
  id: string;
  label: string;
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string; icon?: LucideIcon }[];
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-full bg-gray-5 p-1">
      {options.map((o) => {
        const on = o.value === value;
        const Icon = o.icon;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={cn(
              "relative rounded-full px-4 py-2 text-[0.9375rem] transition-colors duration-300",
              on ? "text-white" : "text-gray-60 hover:text-ink",
            )}
          >
            {on && (
              <motion.span
                layoutId={`${id}-pill`}
                className="absolute inset-0 rounded-full bg-ink"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            )}
            <span className="relative inline-flex items-center gap-2">
              {Icon && <Icon className="h-4 w-4" strokeWidth={1.6} aria-hidden />}
              {o.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function AlertCard({ alert, missed, className }: { alert: { title: string; body: string; foot: string }; missed: boolean; className?: string }) {
  const Icon = missed ? BellOff : BellRing;
  return (
    <div
      className={cn(
        "rounded-[1.25rem] p-4",
        missed
          ? "border border-dashed border-gray-30 bg-gray-5 text-gray-60"
          : "bg-white text-ink shadow-[0_24px_48px_-24px_rgb(7_7_7/0.35)] ring-1 ring-ink/10",
        className,
      )}
    >
      <div className="flex items-center gap-2.5">
        <span
          className={cn(
            "grid h-7 w-7 shrink-0 place-items-center rounded-full",
            missed ? "bg-gray-20 text-gray-60" : "bg-ink text-signal",
          )}
        >
          <Icon className="h-3.5 w-3.5" strokeWidth={2} aria-hidden />
        </span>
        <span className="text-[0.9375rem] font-medium">{alert.title}</span>
      </div>
      <p className="mt-2.5 text-[0.9375rem] leading-snug">{alert.body}</p>
      <p className={cn("mt-2 text-[0.8125rem] leading-snug", missed ? "text-gray-50" : "text-gray-60")}>{alert.foot}</p>
    </div>
  );
}

export function Journey({ c, lang }: { c: DevicesCopy["journey"]; lang: Lang }) {
  const reduced = useReducedMotion();
  const rawId = useId();
  const id = rawId.replace(/[^a-zA-Z0-9]/g, "");
  const locale = lang === "es" ? "es-ES" : "en-GB";
  const [routeId, setRouteId] = useState<RouteId>("ocean");
  const [device, setDevice] = useState<DeviceId>("pulse");
  const [u, setU] = useState(0);
  const [playing, setPlaying] = useState(false);
  const uRef = useRef(0);
  const panelRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(960);
  const inView = useInView(panelRef, { once: true, amount: 0.35 });

  const route = ROUTES[routeId];
  const { uOf, tOf, knots } = useMemo(() => maps(route), [route]);
  const p = tOf(u);
  const wins = route.live[device];
  const gaps = useMemo(() => offlineWins(wins), [wins]);
  const alertAt = route.incident.at + route.incident.width * 0.3;
  const missed = !isLive(route.incident.at, wins);

  // Each time the device is heard from again after a gap, and the highest temperature in that gap.
  const returns = useMemo(
    () => wins.slice(1).map(([a], i) => ({ from: wins[i][1], at: a, high: highest(route, wins[i][1], a) })),
    [route, wins],
  );

  // Pauses: each time the device is heard from again, and at the warning.
  const holds = useMemo(() => {
    const list = [{ u: uOf(alertAt), ms: 1900 }];
    for (const r of returns) list.push({ u: uOf(r.at) + 0.012, ms: 900 });
    return list.sort((a, b) => a.u - b.u);
  }, [uOf, alertAt, returns]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(260, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const setPos = (v: number) => {
    uRef.current = v;
    setU(v);
  };

  // Start (or start again) whenever the panel is first seen or the choice changes.
  useEffect(() => {
    if (reduced) {
      setPos(1);
      setPlaying(false);
      return;
    }
    if (!inView) return;
    setPos(0);
    setPlaying(true);
  }, [inView, reduced, routeId, device]);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    let hold = 0;
    const step = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      if (hold > 0) {
        hold -= dt;
      } else {
        const prev = uRef.current;
        let next = Math.min(1, prev + dt / DURATION_MS);
        const h = holds.find((x) => prev < x.u && next >= x.u);
        if (h) {
          next = h.u;
          hold = h.ms;
        }
        setPos(next);
        if (next >= 1) {
          setPlaying(false);
          return;
        }
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing, holds]);

  const X = (t: number) => uOf(t) * W;
  const Y = (v: number) => L2.bottom - (v / route.yMax) * (L2.bottom - L2.top);
  const cx = u * W;

  // The temperature lines: what Suply has, and (Pulse) what waits on the device.
  const { known, pending } = useMemo(() => {
    const paths = { [KNOWN]: "", [PENDING]: "" } as Record<number, string>;
    const lastIdx = { [KNOWN]: -2, [PENDING]: -2 } as Record<number, number>;
    let prev = { x: 0, y: 0, s: NONE };
    for (let k = 0; k <= N; k++) {
      const uu = k / N;
      const t = tOf(uu);
      const s = stateAt(route, device, t, p);
      const pt = { x: uu * W, y: Y(temperature(route, t)), s };
      if (s !== NONE) {
        if (lastIdx[s] === k - 1) paths[s] += `L${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
        else if (k > 0 && prev.s !== NONE) paths[s] += `M${prev.x.toFixed(1)} ${prev.y.toFixed(1)}L${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
        else paths[s] += `M${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
        lastIdx[s] = k;
      }
      prev = pt;
    }
    return { known: paths[KNOWN], pending: paths[PENDING] };
    // Y depends only on route, which tOf already tracks.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route, device, p, W, tOf]);

  const stageIndex = Math.max(0, route.stages.findIndex((s) => p <= s.to));
  const StageIcon = route.stages[stageIndex].icon;
  const liveNow = isLive(p, wins);
  const nowState = stateAt(route, device, p, p);

  // The figures under the chart.
  const hours = route.startHour + p * route.days * 24;
  const pad = (n: number) => String(n).padStart(2, "0");
  const clock = c.stats.day(Math.floor(hours / 24) + 1, `${pad(Math.floor(hours % 24))}:${pad(Math.floor(((hours % 1) * 60) / 10) * 10)}`);
  const lastEnd = wins.filter(([, b]) => b < p).at(-1)?.[1] ?? 0;
  const since = (p - lastEnd) * route.days * 24;
  const lastHeard = liveNow
    ? c.stats.justNow
    : since < 1
      ? c.stats.minAgo(Math.max(5, Math.round((since * 60) / 5) * 5))
      : since < 48
        ? c.stats.hAgo(Math.round(since))
        : c.stats.daysAgo((since / 24).toLocaleString(locale, { maximumFractionDigits: 1, minimumFractionDigits: 1 }));
  const waiting = liveNow ? 0 : Math.floor(since * 6);
  const pickups = Math.floor(
    wins.reduce((s, [a, b]) => s + Math.max(0, Math.min(b, p) - a), 0) * route.days * PICKUPS_PER_DAY,
  );

  const degrees = (v: number) => {
    const n = v.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    return lang === "es" ? `${n} °C` : `${n}°C`;
  };

  // Shown for a moment when the device is heard from again: Pulse's readings
  // sent in one go, or the highest temperature Echo kept.
  const sent = returns.find((r) => p >= r.at && u - uOf(r.at) < 0.075);
  const sentLabel = !sent
    ? ""
    : device === "pulse"
      ? c.sent(Math.round((sent.at - sent.from) * route.days * READINGS_PER_DAY).toLocaleString(locale))
      : c.peak(degrees(sent.high));
  const sentW = sentLabel.length * 7 + 34;

  const offlineLabel =
    routeId === "ocean" ? (device === "pulse" ? c.offline.pulseSea : c.offline.echoSea) : device === "pulse" ? c.offline.pulseFlight : c.offline.echoFlight;

  const showAlert = p >= alertAt;
  // The full card while the moment is fresh; then a pin at the spike, so the trace stays clear.
  const cardOpen = showAlert && u - uOf(alertAt) < 0.14;
  const alert = c.alerts[routeId][device];
  const xInc = X(route.incident.at);
  const cardW = 288;
  const cardLeft = xInc + 18 + cardW <= W ? xInc + 18 : Math.max(0, xInc - 18 - cardW);

  const restart = () => {
    if (reduced) return setPos(1);
    setPos(0);
    setPlaying(true);
  };

  return (
    <div ref={panelRef} className="rounded-[1.5rem] bg-white p-5 shadow-[0_40px_80px_-48px_rgb(7_7_7/0.35)] ring-1 ring-ink/5 sm:p-8 md:rounded-[2rem] md:p-10">
      <div className="flex flex-wrap items-center gap-3">
        <Segmented<RouteId>
          id={`${id}-route`}
          label={c.routeLabel}
          value={routeId}
          onChange={setRouteId}
          options={[
            { value: "ocean", label: c.routes.ocean.name, icon: Ship },
            { value: "air", label: c.routes.air.name, icon: Plane },
          ]}
        />
        <Segmented<DeviceId>
          id={`${id}-device`}
          label={c.deviceLabel}
          value={device}
          onChange={setDevice}
          options={[
            { value: "pulse", label: "Pulse" },
            { value: "echo", label: "Echo" },
          ]}
        />
        {!reduced && (
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => (u >= 1 ? restart() : setPlaying((v) => !v))}
              className="grid h-10 w-10 place-items-center rounded-full bg-gray-5 text-ink transition-colors hover:bg-gray-10"
              aria-label={playing ? c.pause : c.play}
            >
              {playing ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}
            </button>
            <button
              type="button"
              onClick={restart}
              className="grid h-10 w-10 place-items-center rounded-full bg-gray-5 text-ink transition-colors hover:bg-gray-10"
              aria-label={c.replay}
            >
              <RotateCcw className="h-4 w-4" aria-hidden />
            </button>
          </div>
        )}
      </div>
      <p className="mt-4 text-[0.9375rem] text-gray-60">{c.routes[routeId].detail}</p>

      <div ref={wrapRef} className="relative mt-6 select-none md:mt-8">
        {/* Stage names along the top */}
        <div className="relative hidden md:block" style={{ height: LABEL_ROW }} aria-hidden>
          {route.stages.map((s, i) => {
            const from = knots[i].u;
            const to = knots[i + 1].u;
            return (
              <span
                key={i}
                className={cn(
                  "absolute top-0 -translate-x-1/2 whitespace-nowrap text-[0.8125rem] transition-colors duration-300",
                  i === stageIndex ? "font-medium text-ink" : i < stageIndex ? "text-gray-60" : "text-gray-40",
                )}
                style={{ left: ((from + to) / 2) * W }}
              >
                {c.routes[routeId].stages[i]}
              </span>
            );
          })}
        </div>
        <div className="mb-3 flex items-center gap-2 text-[0.9375rem] font-medium md:hidden" aria-hidden>
          <StageIcon className="h-4 w-4" strokeWidth={1.6} />
          {c.routes[routeId].stages[stageIndex]}
        </div>

        <div className="relative">
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="block max-w-full overflow-visible" aria-hidden>
            <defs>
              <pattern id={`${id}-tick`} width={device === "echo" ? 3.4 : 7} height={L1.h} patternUnits="userSpaceOnUse" x="0" y={L1.top}>
                <rect x="0.6" y="3" width="1.5" height={L1.h - 6} rx="0.75" fill={DEEP} />
              </pattern>
              <pattern id={`${id}-hatch`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="6" stroke="#cac6c3" strokeWidth="1.1" />
              </pattern>
            </defs>

            {/* Sea and flight stages, shaded */}
            {route.stages.map((s, i) =>
              s.open ? (
                <rect key={i} x={knots[i].u * W} y={0} width={(knots[i + 1].u - knots[i].u) * W} height={H} fill="#edf2ed" />
              ) : null,
            )}
            {knots.slice(1, -1).map((k, i) => (
              <line key={i} x1={k.u * W} x2={k.u * W} y1={ROUTE_Y} y2={H} stroke="#e8e5e3" strokeWidth="1" />
            ))}

            {/* The route, and how far along it the shipment is */}
            <line x1={0} x2={W} y1={ROUTE_Y} y2={ROUTE_Y} stroke="#cac6c3" strokeWidth="2" strokeDasharray="1 6" strokeLinecap="round" />
            <line x1={0} x2={cx} y1={ROUTE_Y} y2={ROUTE_Y} stroke={INK} strokeWidth="2" strokeLinecap="round" />
            {knots.map((k, i) => (
              <circle
                key={i}
                cx={Math.min(W - 4, Math.max(4, k.u * W))}
                cy={ROUTE_Y}
                r="3.5"
                fill={k.u <= u ? INK : "#fff"}
                stroke={k.u <= u ? INK : "#cac6c3"}
                strokeWidth="1.5"
              />
            ))}

            {/* Lane 1: when the device can reach Suply */}
            <text x={0} y={L1.top - 9} fontSize="12" fill="#777574">
              {c.lanes.connection}
            </text>
            {wins.map(([a, b], i) =>
              a < p ? (
                <rect key={`l${i}`} x={X(a)} y={L1.top} width={Math.max(0, X(Math.min(b, p)) - X(a))} height={L1.h} fill={`url(#${id}-tick)`} />
              ) : null,
            )}
            {gaps.map(([a, b], i) => {
              if (a >= p) return null;
              const w = X(b) - X(a);
              const [full, short] = offlineLabel;
              const text = w - 20 > full.length * 6.4 ? full : w - 20 > short.length * 6.4 ? short : "";
              return (
                <g key={`g${i}`}>
                  <rect x={X(a)} y={L1.top} width={Math.max(0, X(Math.min(b, p)) - X(a))} height={L1.h} fill={`url(#${id}-hatch)`} opacity="0.9" />
                  {text && p >= (a + b) / 2 && (
                    <motion.text
                      x={(X(a) + X(b)) / 2}
                      y={L1.top + L1.h / 2 + 4}
                      fontSize="12"
                      textAnchor="middle"
                      fill="#474747"
                      initial={reduced ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      style={{ paintOrder: "stroke", stroke: "#fff", strokeWidth: 5, strokeLinejoin: "round" }}
                    >
                      {text}
                    </motion.text>
                  )}
                </g>
              );
            })}

            {/* Lane 2: the temperature Suply has seen */}
            <text x={0} y={L2.top - 12} fontSize="12" fill="#777574">
              {c.lanes.temperature}
            </text>
            {route.grid.map((v) => (
              <g key={v}>
                <line
                  x1={0}
                  x2={W}
                  y1={Y(v)}
                  y2={Y(v)}
                  stroke="#e8e5e3"
                  strokeWidth="1"
                  strokeDasharray={v === 0 ? undefined : "3 5"}
                />
                <text x={W} y={Y(v) - 5} fontSize="11" textAnchor="end" fill="#8c8988">
                  {lang === "es" ? `${v} °C` : `${v}°C`}
                </text>
              </g>
            ))}
            {/* Echo: the highest temperature it kept, drawn over the gap once it's picked up again */}
            {device === "echo" &&
              returns.map((r) => {
                if (p < r.at) return null;
                const f = reduced ? 1 : Math.min(1, (p - r.at) / SWEEP);
                const x1 = X(r.at);
                const x0 = x1 - f * (x1 - X(r.from));
                const y = Y(r.high);
                // The label sits inside the gap when it fits; otherwise just after it, clear of the trace before.
                const label = c.peakLine(degrees(r.high));
                const labelW = label.length * 6.6;
                const inside = x1 - X(r.from) - 16 >= labelW;
                const lx = inside ? x1 - 8 : Math.min(W, x1 + 6 + labelW);
                return (
                  <g key={r.at}>
                    <rect x={x0} y={y} width={Math.max(0, x1 - x0)} height={L2.bottom - y} fill={INK} fillOpacity="0.045" />
                    <line x1={x0} x2={x1} y1={y} y2={y} stroke={INK} strokeWidth="1.5" strokeDasharray="5 4" />
                    {f >= 1 && (
                      <motion.text
                        x={lx}
                        y={y - 8}
                        fontSize="12"
                        textAnchor="end"
                        fill={INK}
                        initial={reduced ? false : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        style={{ paintOrder: "stroke", stroke: "#fff", strokeWidth: 5, strokeLinejoin: "round" }}
                      >
                        {label}
                      </motion.text>
                    )}
                  </g>
                );
              })}
            <path d={pending} fill="none" stroke="#8c8988" strokeWidth="1.6" strokeDasharray="2 4" strokeLinecap="round" />
            <path d={known} fill="none" stroke={INK} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />

            {/* The playhead */}
            <line x1={cx} x2={cx} y1={ROUTE_Y} y2={L2.bottom} stroke={INK} strokeOpacity="0.18" strokeWidth="1" />
            {nowState !== NONE && u > 0 && u < 1 && (
              <circle
                cx={cx}
                cy={Y(temperature(route, p))}
                r="4"
                fill={nowState === KNOWN ? INK : "#fff"}
                stroke={nowState === KNOWN ? "#fff" : "#8c8988"}
                strokeWidth="2"
              />
            )}
          </svg>

          {/* The shipment itself, riding the route */}
          <div
            className="pointer-events-none absolute top-0 -translate-x-1/2 -translate-y-1/2"
            style={{ left: Math.min(W - 16, Math.max(16, cx)), top: ROUTE_Y }}
            aria-hidden
          >
            <span className="relative grid h-8 w-8 place-items-center rounded-full bg-ink text-white shadow-[0_6px_16px_-6px_rgb(7_7_7/0.6)]">
              {liveNow && !reduced && <span className="absolute inset-0 animate-ping-slow rounded-full ring-2 ring-signal" />}
              <StageIcon className="h-4 w-4" strokeWidth={1.7} />
              <span
                className={cn(
                  "absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-white transition-colors",
                  liveNow ? "bg-signal" : "bg-gray-30",
                )}
              />
            </span>
          </div>

          <AnimatePresence>
            {sent && (
              <motion.span
                key={sent.at}
                className="pointer-events-none absolute inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-ink px-3 py-1.5 text-[0.8125rem] text-white shadow-[0_10px_24px_-12px_rgb(7_7_7/0.6)]"
                style={{ left: Math.max(0, Math.min(X(sent.at) + 6, W - sentW)), top: L1.top - 2 }}
                initial={reduced ? false : { opacity: 0, y: 6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.35 }}
                aria-hidden
              >
                <span className="h-1.5 w-1.5 rounded-full bg-signal" />
                {sentLabel}
              </motion.span>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {showAlert && !cardOpen && (
              <motion.span
                key={`${routeId}-${device}-pin`}
                className={cn(
                  "pointer-events-none absolute hidden -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[0.8125rem] md:inline-flex",
                  missed ? "border border-dashed border-gray-30 bg-white text-gray-60" : "bg-ink text-white shadow-[0_8px_18px_-10px_rgb(7_7_7/0.6)]",
                )}
                style={{ left: Math.min(W - 90, Math.max(90, xInc)), top: Y(route.peak) - 38 }}
                initial={reduced ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                aria-hidden
              >
                {missed ? (
                  <BellOff className="h-3.5 w-3.5" strokeWidth={2} />
                ) : (
                  <BellRing className="h-3.5 w-3.5 text-signal" strokeWidth={2} />
                )}
                {alert.title}
              </motion.span>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {cardOpen && (
              <motion.div
                key={`${routeId}-${device}`}
                className="absolute hidden md:block"
                style={{ left: cardLeft, top: L2.top - 4, width: cardW }}
                initial={reduced ? false : { opacity: 0, y: 10, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ type: "spring", stiffness: 380, damping: 28 }}
              >
                <AlertCard alert={alert} missed={missed} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <input
          type="range"
          min={0}
          max={1000}
          value={Math.round(u * 1000)}
          onChange={(e) => {
            setPlaying(false);
            setPos(Number(e.target.value) / 1000);
          }}
          aria-label={c.scrub}
          aria-valuetext={`${c.routes[routeId].stages[stageIndex]}, ${clock}`}
          className="mt-4 block h-6 w-full cursor-pointer accent-ink"
        />
      </div>

      <AnimatePresence initial={false}>
        {showAlert && (
          <motion.div
            key={`${routeId}-${device}-m`}
            className="mt-4 md:hidden"
            initial={reduced ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
          >
            <AlertCard alert={alert} missed={missed} />
          </motion.div>
        )}
      </AnimatePresence>

      <dl className="mt-6 grid gap-5 border-t border-gray-20 pt-6 sm:grid-cols-3 md:mt-8 md:pt-8">
        <div>
          <dt className="text-[0.875rem] text-gray-60">{c.stats.clock}</dt>
          <dd className="mt-1.5 text-[1.5rem] tabular-nums tracking-[-0.02em] md:text-[1.75rem]">{clock}</dd>
        </div>
        <div>
          <dt className="text-[0.875rem] text-gray-60">{c.stats.lastHeard(device === "pulse" ? "Pulse" : "Echo")}</dt>
          <dd className="mt-1.5 flex items-center gap-2.5 text-[1.5rem] tabular-nums tracking-[-0.02em] md:text-[1.75rem]">
            <span className={cn("h-2.5 w-2.5 shrink-0 rounded-full transition-colors", liveNow ? "bg-signal" : "bg-gray-30")} />
            {lastHeard}
          </dd>
        </div>
        <div>
          <dt className="text-[0.875rem] text-gray-60">{device === "pulse" ? c.stats.waiting : c.stats.pickups}</dt>
          <dd className="mt-1.5 text-[1.5rem] tabular-nums tracking-[-0.02em] md:text-[1.75rem]">
            {(device === "pulse" ? waiting : pickups).toLocaleString(locale)}
          </dd>
        </div>
      </dl>

      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={`${routeId}-${device}`}
          className="text-l-body mt-6 max-w-[52rem] text-gray-70 md:mt-8"
          initial={reduced ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.3 }}
        >
          {c.captions[routeId][device]}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
