import React from "react";
import { animate, motion, useInView, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from "framer-motion";
import { AlertTriangle, Anchor, Container, Package, Plane, PlaneLanding, PlaneTakeoff, Ship, Truck, Warehouse, Waves } from "lucide-react";
import { formatTemp, formatWhen, type JourneyTrace as Trace, type MilestoneIcon } from "../personalisation/trace";
import "./home/journey-trace.css";

const ICONS: Record<MilestoneIcon, typeof Anchor> = {
  container: Container,
  package: Package,
  port: Anchor,
  vessel: Ship,
  sea: Waves,
  takeoff: PlaneTakeoff,
  plane: Plane,
  landing: PlaneLanding,
  truck: Truck,
  store: Warehouse,
};

/* How the record plays out once it's on screen: the range fades in, then the line is
   drawn across the journey, and each milestone, the excursion and finally the finding
   appear as the line reaches them. */
const DRAW_DELAY = 0.5;
const DRAW_SECONDS = 3.2;
const DRAW_EASE = [0.45, 0.05, 0.3, 1] as const;

/** Readings across every milestone, the expected range shaded, and the one excursion pinned to where it happened. */
export function JourneyTrace({ trace }: { trace: Trace }) {
  const reduce = Boolean(useReducedMotion());
  const { band, peak, points, legs, incident, finding, copy, lang } = trace;
  const values = points.map((p) => p[1]);
  const span = Math.max(peak, band[1]) - Math.min(...values, band[0]);
  const yMax = Math.max(peak, band[1]) + span * 0.18;
  const yMin = Math.min(...values, band[0]) - span * 0.22;
  const y = (v: number) => ((yMax - v) / (yMax - yMin)) * 100;
  const X = 1000;
  const path = points.map(([x, v], i) => `${i ? "L" : "M"}${(x * X).toFixed(1)} ${y(v).toFixed(2)}`).join(" ");
  const over = points.filter(([x]) => x >= incident.x0 - 0.002 && x <= incident.x1 + 0.002);
  const overArea = over.length
    ? `M${(over[0][0] * X).toFixed(1)} ${y(band[1]).toFixed(2)} ` +
      over.map(([x, v]) => `L${(x * X).toFixed(1)} ${y(Math.max(v, band[1])).toFixed(2)}`).join(" ") +
      ` L${(over[over.length - 1][0] * X).toFixed(1)} ${y(band[1]).toFixed(2)} Z`
    : "";
  const overLine = over.map(([x, v], i) => `${i ? "L" : "M"}${(x * X).toFixed(1)} ${y(v).toFixed(2)}`).join(" ");
  const clipId = React.useId().replace(/:/g, "");

  const [hover, setHover] = React.useState<{ x: number; v: number; h: number } | null>(null);
  const plot = React.useRef<HTMLDivElement>(null);
  const onMove = (e: React.PointerEvent) => {
    const box = plot.current?.getBoundingClientRect();
    if (!box) return;
    const fx = Math.min(1, Math.max(0, (e.clientX - box.left) / box.width));
    let best = points[0];
    for (const p of points) if (Math.abs(p[0] - fx) < Math.abs(best[0] - fx)) best = p;
    setHover({ x: best[0], v: best[1], h: best[2] });
  };
  const mid = (l: { x0: number; x1: number }) => (l.x0 + l.x1) / 2;
  const legAt = (x: number) => legs.find((l) => x >= l.x0 && x <= l.x1) ?? legs[legs.length - 1];
  const above = hover ? hover.v > band[1] : false;
  const incidentLeg = legs.find((l) => l.stop === incident.stop) ?? legs[0];
  const IncidentIcon = ICONS[incidentLeg.icon];

  // The record waits until most of the chart is on screen, then plays once.
  const chartRef = React.useRef<HTMLDivElement>(null);
  const seen = useInView(chartRef, { once: true, amount: 0.75 });
  const live = seen || reduce;
  const progress = useMotionValue(0);
  const clipWidth = useTransform(progress, (p) => p * X);
  const firstX = mid(legs[0]);
  const lastX = mid(legs[legs.length - 1]);
  const route = useTransform(progress, (p) => Math.min(1, Math.max(0, (p - firstX) / (lastX - firstX))));
  const [reached, setReached] = React.useState(0);
  const [peaked, setPeaked] = React.useState(false);
  const [done, setDone] = React.useState(false);
  useMotionValueEvent(progress, "change", (p) => {
    const n = legs.filter((l) => p >= mid(l) - 0.02).length;
    setReached((r) => Math.max(r, n));
    if (p >= incident.peakX - 0.01) setPeaked(true);
  });
  React.useEffect(() => {
    if (reduce) {
      progress.set(1);
      setReached(legs.length);
      setPeaked(true);
      setDone(true);
      return;
    }
    if (!seen) return;
    const run = animate(progress, 1, {
      duration: DRAW_SECONDS,
      delay: DRAW_DELAY,
      ease: DRAW_EASE,
      onComplete: () => setDone(true),
    });
    return () => run.stop();
  }, [seen, reduce, progress, legs.length]);

  return (
    <div className={`journey-trace${live ? " is-live" : ""}`}>
      <div className="journey-trace__head">
        <h3 className="journey-trace__title">{copy.title}</h3>
        <span className={`journey-trace__found${peaked ? "" : " is-pending"}`}>
          <AlertTriangle size={15} aria-hidden="true" />
          {copy.found}
        </span>
      </div>

      <div ref={chartRef} className="journey-trace__chart">
        <div className="journey-trace__axis" aria-hidden="true">
          <span style={{ top: `${y(band[1])}%` }}>{formatTemp(band[1], lang)}</span>
          <span style={{ top: `${y(band[0])}%` }}>{formatTemp(band[0], lang)}</span>
        </div>
        <div
          ref={plot}
          className="journey-trace__plot"
          onPointerMove={done ? onMove : undefined}
          onPointerLeave={() => setHover(null)}
          role="img"
          aria-label={`${copy.label}. ${finding.title} ${finding.body}`}
        >
          <svg viewBox={`0 0 ${X} 100`} preserveAspectRatio="none" className="journey-trace__svg" aria-hidden="true">
            <defs>
              <clipPath id={clipId}>
                <motion.rect x="0" y="-10" height="120" width={clipWidth} />
              </clipPath>
            </defs>
            <rect x="0" width={X} y={y(band[1])} height={y(band[0]) - y(band[1])} className="journey-trace__band" />
            <rect x={incident.x0 * X - 6} width={(incident.x1 - incident.x0) * X + 12} y="0" height="100" className={`journey-trace__window${peaked ? " is-on" : ""}`} />
            <g clipPath={`url(#${clipId})`}>
              <path d={overArea} className="journey-trace__over-area" />
              <path d={path} className="journey-trace__line" vectorEffect="non-scaling-stroke" />
              <path d={overLine} className="journey-trace__over-line" vectorEffect="non-scaling-stroke" />
            </g>
          </svg>
          {legs.slice(1).map((l, i) => (
            <span
              key={l.stop}
              className="journey-trace__tick"
              style={{ left: `${l.x0 * 100}%`, transitionDelay: `${i * 70}ms` }}
              aria-hidden="true"
            />
          ))}
          <span className="journey-trace__band-label" style={{ top: `${y(band[0])}%` }} aria-hidden="true">
            {copy.expected}
          </span>
          {/* The outer span centres on the peak; the animation lives on the inner one so it can't override that. */}
          <span className="journey-trace__peak" style={{ left: `${incident.peakX * 100}%`, top: `${y(peak)}%` }} aria-hidden="true">
            <motion.span
              className="journey-trace__peak-inner"
              initial={reduce ? false : { opacity: 0, scale: 0.6 }}
              animate={peaked ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.6 }}
              transition={{ delay: reduce ? 0 : 0.15, duration: reduce ? 0 : 0.45, ease: [0.34, 1.4, 0.64, 1] }}
            >
              <span className="journey-trace__peak-dot" />
              <span className="journey-trace__peak-label">
                {formatTemp(peak, lang)} · {incident.duration}
              </span>
            </motion.span>
          </span>
          {hover && (
            <>
              <span className="journey-trace__cursor" style={{ left: `${hover.x * 100}%` }} aria-hidden="true" />
              <span className="journey-trace__cursor-dot" style={{ left: `${hover.x * 100}%`, top: `${y(hover.v)}%` }} aria-hidden="true" />
              <span
                className={`journey-trace__tip ${hover.x > 0.7 ? "journey-trace__tip--left" : ""}`}
                style={{ left: `${hover.x * 100}%` }}
                aria-hidden="true"
              >
                <strong className={above ? "is-over" : ""}>{formatTemp(hover.v, lang)}</strong>
                <span>{formatWhen(hover.h, lang)}</span>
                <span>
                  {legAt(hover.x).event} · {legAt(hover.x).short}
                </span>
              </span>
            </>
          )}
        </div>
      </div>

      {/* Milestones as a carrier's tracking names them, each under its own stretch of the line. */}
      <motion.ol
        className="journey-trace__milestones"
        aria-label={copy.hint}
        // The route line runs from the first milestone to the last, and grows with the line above.
        style={{ "--first": `${firstX * 100}%`, "--last": `${(1 - lastX) * 100}%`, "--route": route } as React.CSSProperties & Record<"--route", typeof route>}
      >
        {legs.map((l, i) => {
          const isIncident = l.stop === incident.stop;
          const Icon = ICONS[l.icon];
          return (
            <li
              key={l.stop}
              className={`journey-trace__milestone${isIncident ? " is-incident" : ""}${i < reached ? "" : " is-pending"}`}
              style={{ "--x": `${mid(l) * 100}%`, "--w": `${(l.x1 - l.x0) * 100}%` } as React.CSSProperties}
            >
              <span className="journey-trace__num" aria-hidden="true">
                <Icon size={15} strokeWidth={1.7} />
              </span>
              <span className="journey-trace__text">
                <span className="journey-trace__event">{l.event}</span>
                <span className="journey-trace__short">{l.short}</span>
              </span>
              <span className="journey-trace__when">{l.when}</span>
              {/* On a wide screen a thread runs from the stop where it went wrong down to the finding below. */}
              {isIncident && (
                <motion.span
                  className="journey-trace__thread"
                  aria-hidden="true"
                  style={{ originY: 0 }}
                  initial={reduce ? false : { scaleY: 0 }}
                  animate={{ scaleY: done ? 1 : 0 }}
                  transition={{ duration: reduce ? 0 : 0.5, delay: reduce ? 0 : 0.1, ease: [0.4, 0, 0.2, 1] }}
                />
              )}
            </li>
          );
        })}
      </motion.ol>
      <motion.div
        className="journey-finding"
        style={{ "--ix": mid(incidentLeg) } as React.CSSProperties}
        initial={reduce ? false : { opacity: 0, y: 18 }}
        animate={done ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
        transition={{ duration: reduce ? 0 : 0.6, delay: reduce ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Points back up at the stop, where the thread lands. */}
        <span className="journey-finding__notch" aria-hidden="true" />
        <div>
          <p className="journey-finding__title">
            <span className="journey-finding__mark" aria-hidden="true">
              <IncidentIcon strokeWidth={2} />
            </span>
            {finding.title}
          </p>
          <p className="journey-finding__body">{finding.body}</p>
        </div>
        <dl className="journey-finding__stats">
          {finding.stats.map((s, i) => (
            <div key={s.label} className={i < 2 ? "is-over" : ""}>
              <dt>{s.label}</dt>
              <dd>{s.value}</dd>
            </div>
          ))}
        </dl>
      </motion.div>
      {/* "Condition record · illustrative": what this chart is, said once as its small print. */}
      <p className="journey-trace__note">{copy.label}</p>
    </div>
  );
}
