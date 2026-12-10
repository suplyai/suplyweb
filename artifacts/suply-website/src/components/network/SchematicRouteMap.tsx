/*
 * The schematic route map: a dot-matrix world drawn in SVG, used on the
 * route connectivity simulator whenever the live Mapbox map can't run (no
 * public token, or no WebGL). It flies to the selected lane, draws each leg
 * in its connectivity colour and marks the opportunistic check-ins, so the
 * page still tells the whole story without a map provider.
 *
 * Nothing here touches window or document during render: the dot grid and
 * the container size arrive in effects, so the prerendered HTML is light and
 * hydration matches.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { LANES, type Connectivity, type Lane, type Mode } from "@/data/hubble-lanes";
import { EASE, EASE_EXPO } from "@/components/site/motion";
import { DOT_COLS, DOT_LAT_TOP, DOT_ROWS, DOT_STEP } from "@/lib/worldDots";
import { STATUS } from "./status";

type Box = { x: number; y: number; w: number; h: number };
type Pt = [number, number]; // [lat, lng]

/** One path of zero-length segments: every land dot, plus a western copy of Asia and Oceania for Pacific lanes. */
function buildDots(): string {
  let d = "";
  DOT_ROWS.forEach((row, r) => {
    const lat = DOT_LAT_TOP - (r + 0.5) * DOT_STEP;
    const off = r % 2 ? DOT_STEP / 2 : 0;
    const y = (-lat).toFixed(1);
    for (let c = 0; c < DOT_COLS; c++) {
      const nib = parseInt(row[c >> 2] ?? "0", 16);
      if (!(nib & (8 >> (c & 3)))) continue;
      const lon = -180 + (c + 0.5) * DOT_STEP + off;
      d += `M${lon.toFixed(1)} ${y}h0`;
      if (lon > 40) d += `M${(lon - 360).toFixed(1)} ${y}h0`;
    }
  });
  return d;
}

const xy = ([lat, lng]: Pt, shift = 0): [number, number] => [lng + shift, -lat];

/** A smooth line through the waypoints. Flights get a gentle arc. */
function linePath(points: Pt[], mode: Mode, shift = 0): string {
  const p = points.map((pt) => xy(pt, shift));
  if (p.length < 2) return "";
  if (p.length === 2) {
    const [[x1, y1], [x2, y2]] = p;
    if (mode !== "air") return `M${x1} ${y1}L${x2} ${y2}`;
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    const dx = x2 - x1;
    const dy = y2 - y1;
    // Bow the arc towards the pole, as great-circle routes do on this projection.
    const k = 0.18;
    const cx = mx + dy * k * (dx >= 0 ? 1 : -1);
    const cy = my - Math.abs(dx) * k;
    return `M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}`;
  }
  // Catmull-Rom through every waypoint, as cubic Béziers.
  let d = `M${p[0][0]} ${p[0][1]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] ?? p[i];
    const p1 = p[i];
    const p2 = p[i + 1];
    const p3 = p[i + 2] ?? p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += `C${c1x} ${c1y} ${c2x} ${c2y} ${p2[0]} ${p2[1]}`;
  }
  return d;
}

function fitBox(pts: [number, number][], aspect: number): Box {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  // Never zoom in so far that the dot grid stops reading as land.
  let w = Math.max((maxX - minX) * 1.36, 76);
  let h = Math.max((maxY - minY) * 1.5, 42);
  if (w / h > aspect) h = w / aspect;
  else w = h * aspect;
  return { x: (minX + maxX) / 2 - w / 2, y: (minY + maxY) / 2 - h / 2, w, h };
}

function worldBox(aspect: number): Box {
  let h = 124;
  let w = h * aspect;
  if (w > 350) {
    w = 350;
    h = w / aspect;
  }
  // Centre on the Atlantic, where most example lanes run; narrow screens lean west to keep Latin America in view.
  const cx = aspect < 1.6 ? -28 : 2;
  const cy = -16;
  return { x: cx - w / 2, y: cy - h / 2, w, h };
}

const boxString = (b: Box) => `${b.x.toFixed(2)} ${b.y.toFixed(2)} ${b.w.toFixed(2)} ${b.h.toFixed(2)}`;

/** Place names for the map labels, from the lane label ("Lima → Amsterdam (via Bogotá)"). */
function endpoints(lane: Lane) {
  const [a = lane.origin, b = lane.destination] = lane.label.split("→").map((s) => s.replace(/\(.*\)/, "").trim());
  return { from: a, to: b };
}

/**
 * Pacific lanes run on extended western longitudes (Hong Kong at −245.8) but
 * end at a destination given in ordinary coordinates (+114.2). Move the
 * eastern points west too, so every leg of the lane is continuous.
 */
function normalise(lane: Lane): Lane {
  const pts = lane.segments.flatMap((s) => s.waypoints);
  if (!pts.some(([, lng]) => lng < -180)) return lane;
  const fix = (p: Pt): Pt => (p[1] > 0 ? [p[0], p[1] - 360] : p);
  return {
    ...lane,
    segments: lane.segments.map((s) => ({ ...s, waypoints: s.waypoints.map(fix), markerPoints: s.markerPoints.map(fix) })),
  };
}

function segLength(points: Pt[]) {
  let len = 0;
  for (let i = 1; i < points.length; i++) {
    len += Math.hypot(points[i][1] - points[i - 1][1], points[i][0] - points[i - 1][0]);
  }
  return len;
}

const LINE_PX: Record<Connectivity, number> = { high: 3, medium: 2.6, low: 2.6, none: 1.6 };

export function SchematicRouteMap({
  lane: laneIn,
  mode,
  note,
  noteVisible = false,
}: {
  lane: Lane | undefined;
  mode: Mode;
  /** Why the live map isn't showing. Read to screen readers; shown when noteVisible. */
  note: string;
  noteVisible?: boolean;
}) {
  const reduced = useReducedMotion();
  const lane = useMemo(() => (laneIn ? normalise(laneIn) : undefined), [laneIn]);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 1200, h: 460 });
  const [dots, setDots] = useState("");

  useEffect(() => {
    setDots(buildDots());
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) setSize({ w: r.width, h: r.height });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const aspect = size.w / size.h;

  const box = useMemo(() => {
    if (!lane) return worldBox(aspect);
    return fitBox(
      lane.segments.flatMap((s) => s.waypoints.map((p) => xy(p))),
      aspect,
    );
  }, [lane, aspect]);

  // User units per screen pixel at the target zoom, for line widths and labels.
  const upp = box.w / size.w;
  // Land dots grow a little as the map zooms in, so the grid keeps its texture.
  const dotPx = Math.min(Math.max((DOT_STEP / upp) * 0.3, 2.2), 4);

  // Faint arcs of every example lane in this mode, for the resting state.
  const idle = useMemo(
    () =>
      LANES.filter((l) => l.mode === mode).flatMap((raw) => {
        const l = normalise(raw);
        const pacific = l !== raw;
        return l.segments
          .filter((s) => s.waypoints.length > 1)
          .flatMap((s) => {
            const d = linePath(s.waypoints, mode);
            // Pacific lanes also enter from the right edge, over Asia.
            return pacific ? [d, linePath(s.waypoints, mode, 360)] : [d];
          });
      }),
    [mode],
  );
  const idleOrigins = useMemo(() => {
    const seen = new Set<string>();
    const out: [number, number][] = [];
    LANES.filter((l) => l.mode === mode).forEach((l) => {
      const o = l.segments[0].waypoints[0];
      const key = o.join(",");
      if (!seen.has(key)) {
        seen.add(key);
        out.push(xy(o));
      }
    });
    return out;
  }, [mode]);

  // Draw timing: legs draw one after another, in proportion to their length.
  const legs = useMemo(() => {
    if (!lane) return [];
    const lens = lane.segments.map((s) => (s.waypoints.length > 1 ? segLength(s.waypoints) : 0));
    const total = lens.reduce((a, b) => a + b, 0) || 1;
    const drawTotal = 1.8;
    let t = 0.75;
    return lane.segments.map((s, i) => {
      const dur = (lens[i] / total) * drawTotal;
      const leg = { seg: s, d: linePath(s.waypoints, lane.mode), start: t, dur: Math.max(dur, 0.12) };
      t += dur;
      return leg;
    });
  }, [lane]);

  const finish = legs.length ? legs[legs.length - 1].start + legs[legs.length - 1].dur : 0;
  const ends = lane ? endpoints(lane) : null;
  const originPt = lane ? xy(lane.segments[0].waypoints[0]) : null;
  const lastSeg = lane ? lane.segments[lane.segments.length - 1] : null;
  const destPt = lastSeg ? xy(lastSeg.waypoints[lastSeg.waypoints.length - 1]) : null;
  const destWeak = lane?.destStrength === "weak";
  const t = (delay: number, duration: number) =>
    reduced ? { duration: 0 } : { delay, duration, ease: EASE };

  return (
    <div ref={wrapRef} className="relative h-full w-full overflow-hidden bg-ink">
      {/* Soft light from above, as on a lit screen. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 90% at 50% -10%, rgb(69 237 125 / 0.07), transparent 55%), radial-gradient(80% 70% at 50% 120%, rgb(255 255 255 / 0.05), transparent 60%)",
        }}
      />
      <motion.svg
        className="absolute inset-0 h-full w-full"
        preserveAspectRatio="xMidYMid meet"
        initial={false}
        animate={{ viewBox: boxString(box) }}
        transition={reduced ? { duration: 0 } : { duration: 1.4, ease: EASE_EXPO }}
        role="img"
        aria-label={lane ? lane.label : note}
      >
        <path
          d={dots}
          stroke="rgb(255 255 255 / 0.26)"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          fill="none"
          style={{ strokeWidth: dotPx, transition: reduced ? undefined : "stroke-width 1.2s cubic-bezier(0.16, 1, 0.3, 1)" }}
        />

        {/* Resting state: the example lanes for this mode, faintly. */}
        <AnimatePresence>
          {!lane && (
            <motion.g
              key={`idle-${mode}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={t(0, 0.6)}
            >
              {idle.map((d, i) => (
                <path
                  key={i}
                  d={d}
                  fill="none"
                  stroke="rgb(255 255 255 / 0.22)"
                  strokeWidth={1}
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
              {idleOrigins.map(([x, y], i) => (
                <path
                  key={i}
                  d={`M${x} ${y}h0`}
                  stroke={STATUS.high.hex}
                  strokeWidth={5}
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </motion.g>
          )}
        </AnimatePresence>

        {/* The selected lane. */}
        {lane && (
          <g key={lane.id}>
            {legs.map(({ seg, d, start, dur }, i) =>
              d ? (
                seg.connectivity === "none" ? (
                  <motion.path
                    key={i}
                    d={d}
                    fill="none"
                    stroke="rgb(255 255 255 / 0.62)"
                    strokeWidth={LINE_PX.none * upp}
                    strokeDasharray={`${5 * upp} ${5 * upp}`}
                    strokeLinecap="round"
                    initial={reduced ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={t(start, Math.max(dur, 0.4))}
                  />
                ) : (
                  <g key={i}>
                    <motion.path
                      d={d}
                      fill="none"
                      stroke={STATUS[seg.connectivity].hex}
                      strokeOpacity={0.25}
                      strokeWidth={LINE_PX[seg.connectivity] * 3.2 * upp}
                      strokeLinecap="round"
                      initial={reduced ? false : { pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={t(start, dur)}
                    />
                    <motion.path
                      d={d}
                      fill="none"
                      stroke={STATUS[seg.connectivity].hex}
                      strokeWidth={LINE_PX[seg.connectivity] * upp}
                      strokeLinecap="round"
                      initial={reduced ? false : { pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={t(start, dur)}
                    />
                  </g>
                )
              ) : null,
            )}

            {/* Opportunistic check-ins. */}
            {legs
              .filter(({ seg }) => seg.connectivity === "low")
              .flatMap(({ seg, start, dur }) =>
                seg.markerPoints.map((p, k) => {
                  const [x, y] = xy(p);
                  return (
                    <motion.g
                      key={`${seg.label}-${k}`}
                      initial={reduced ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={t(start + dur * 0.5, 0.4)}
                    >
                      <path
                        d={`M${x} ${y}h0`}
                        stroke="#070707"
                        strokeWidth={13}
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                      />
                      <path
                        d={`M${x} ${y}h0`}
                        stroke={STATUS.low.hex}
                        strokeWidth={8}
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                      />
                    </motion.g>
                  );
                }),
              )}

            {/* Origin: solid. */}
            {originPt && (
              <motion.g
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={t(0.6, 0.4)}
              >
                <path d={`M${originPt[0]} ${originPt[1]}h0`} stroke="#070707" strokeWidth={18} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                <path d={`M${originPt[0]} ${originPt[1]}h0`} stroke="#ffffff" strokeWidth={14} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                <path d={`M${originPt[0]} ${originPt[1]}h0`} stroke={STATUS.high.hex} strokeWidth={9} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              </motion.g>
            )}

            {/* Destination: a ring with a live ping. */}
            {destPt && (
              <motion.g
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={t(finish, 0.4)}
              >
                {!reduced && (
                  <motion.path
                    d={`M${destPt[0]} ${destPt[1]}h0`}
                    stroke={destWeak ? STATUS.low.hex : STATUS.high.hex}
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                    initial={{ strokeWidth: 12, opacity: 0.55 }}
                    animate={{ strokeWidth: 40, opacity: 0 }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: "easeOut", delay: finish + 0.2 }}
                  />
                )}
                <path d={`M${destPt[0]} ${destPt[1]}h0`} stroke={destWeak ? STATUS.low.hex : STATUS.high.hex} strokeWidth={16} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                <path d={`M${destPt[0]} ${destPt[1]}h0`} stroke="#070707" strokeWidth={10} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                <path d={`M${destPt[0]} ${destPt[1]}h0`} stroke={destWeak ? STATUS.low.hex : STATUS.high.hex} strokeWidth={4.5} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              </motion.g>
            )}

            {/* Place labels. */}
            {ends && originPt && destPt && (
              <motion.g
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={t(finish + 0.1, 0.6)}
                fontFamily="Inter, Arial, sans-serif"
                fontSize={12.5 * upp}
                fill="#ffffff"
              >
                {[
                  { pt: originPt, text: ends.from },
                  { pt: destPt, text: ends.to },
                ].map(({ pt, text }) => {
                  // Labels near the right edge sit to the left of their marker.
                  const flip = (pt[0] - box.x) / box.w > 0.72;
                  return (
                    <text
                      key={text}
                      x={pt[0] + (flip ? -14 : 14) * upp}
                      y={pt[1] + 4.5 * upp}
                      textAnchor={flip ? "end" : "start"}
                      paintOrder="stroke"
                      stroke="#070707"
                      strokeWidth={4 * upp}
                      strokeLinejoin="round"
                    >
                      {text}
                    </text>
                  );
                })}
              </motion.g>
            )}
          </g>
        )}
      </motion.svg>

      <p className={noteVisible ? "absolute bottom-3 left-3 right-3 text-[0.8125rem] text-white/60 md:bottom-4 md:left-4" : "sr-only"}>
        {note}
      </p>
    </div>
  );
}
