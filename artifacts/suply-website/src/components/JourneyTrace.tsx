import React from "react";
import { motion } from "framer-motion";
import { AlertTriangle, Anchor, Container, MapPin, Package, Plane, PlaneLanding, PlaneTakeoff, Ship, Truck, Warehouse, Waves } from "lucide-react";
import { formatTemp, formatWhen, type JourneyTrace as Trace, type MilestoneIcon } from "../personalisation/trace";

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

/** Readings across every milestone, the expected range shaded, and the one excursion pinned to where it happened. */
export function JourneyTrace({ trace }: { trace: Trace }) {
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

  return (
    <div className="lj-trace">
      <div className="lj-trace__head">
        <div>
          <p className="lj-trace__label">{copy.label}</p>
          <p className="lj-trace__title">{copy.title}</p>
        </div>
        <span className="lj-trace__found">
          <AlertTriangle size={14} aria-hidden="true" />
          {copy.found}
        </span>
      </div>

      <div className="lj-trace__chart">
        <div className="lj-trace__axis" aria-hidden="true">
          <span style={{ top: `${y(band[1])}%` }}>{formatTemp(band[1], lang)}</span>
          <span style={{ top: `${y(band[0])}%` }}>{formatTemp(band[0], lang)}</span>
        </div>
        <div
          ref={plot}
          className="lj-trace__plot"
          onPointerMove={onMove}
          onPointerLeave={() => setHover(null)}
          role="img"
          aria-label={`${copy.label}. ${finding.title} ${finding.body}`}
        >
          <svg viewBox={`0 0 ${X} 100`} preserveAspectRatio="none" className="lj-trace__svg" aria-hidden="true">
            <defs>
              <clipPath id={clipId}>
                <motion.rect
                  x="0"
                  y="-10"
                  height="120"
                  initial={{ width: 0 }}
                  whileInView={{ width: X }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 1.8, ease: [0.4, 0, 0.2, 1] }}
                />
              </clipPath>
            </defs>
            <rect x="0" width={X} y={y(band[1])} height={y(band[0]) - y(band[1])} className="lj-trace__band" />
            <rect x={incident.x0 * X - 6} width={(incident.x1 - incident.x0) * X + 12} y="0" height="100" className="lj-trace__window" />
            <g clipPath={`url(#${clipId})`}>
              <path d={overArea} className="lj-trace__over-area" />
              <path d={path} className="lj-trace__line" vectorEffect="non-scaling-stroke" />
              <path d={overLine} className="lj-trace__over-line" vectorEffect="non-scaling-stroke" />
            </g>
          </svg>
          {legs.slice(1).map((l) => (
            <span key={l.stop} className="lj-trace__tick" style={{ left: `${l.x0 * 100}%` }} aria-hidden="true" />
          ))}
          <span className="lj-trace__band-label" style={{ top: `${y(band[0])}%` }} aria-hidden="true">
            {copy.expected}
          </span>
          {/* The outer span centres on the peak; the animation lives on the inner one so it can't override that. */}
          <span className="lj-trace__peak" style={{ left: `${incident.peakX * 100}%`, top: `${y(peak)}%` }} aria-hidden="true">
            <motion.span
              className="lj-trace__peak-inner"
              initial={{ opacity: 0, scale: 0.6 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ delay: 1.5, duration: 0.35 }}
            >
              <span className="lj-trace__peak-dot" />
              <span className="lj-trace__peak-label">
                {formatTemp(peak, lang)} · {incident.duration}
              </span>
            </motion.span>
          </span>
          {hover && (
            <>
              <span className="lj-trace__cursor" style={{ left: `${hover.x * 100}%` }} aria-hidden="true" />
              <span className="lj-trace__cursor-dot" style={{ left: `${hover.x * 100}%`, top: `${y(hover.v)}%` }} aria-hidden="true" />
              <span
                className={`lj-trace__tip ${hover.x > 0.7 ? "lj-trace__tip--left" : ""}`}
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
      <ol
        className="lj-trace__milestones"
        aria-label={copy.hint}
        // The route line runs from the first milestone to the last.
        style={{ "--first": `${mid(legs[0]) * 100}%`, "--last": `${(1 - mid(legs[legs.length - 1])) * 100}%` } as React.CSSProperties}
      >
        {legs.map((l) => {
          const isIncident = l.stop === incident.stop;
          const Icon = ICONS[l.icon];
          return (
            <li
              key={l.stop}
              className={`lj-trace__milestone${isIncident ? " is-incident" : ""}`}
              style={{ "--x": `${mid(l) * 100}%`, "--w": `${(l.x1 - l.x0) * 100}%` } as React.CSSProperties}
            >
              <span className="lj-trace__num" aria-hidden="true">
                <Icon size={14} strokeWidth={1.8} />
              </span>
              <span className="lj-trace__text">
                <span className="lj-trace__event">{l.event}</span>
                <span className="lj-trace__short">{l.short}</span>
              </span>
              <span className="lj-trace__when">{l.when}</span>
              {/* On a wide screen a thread runs from the stop where it went wrong down to the finding below. */}
              {isIncident && (
                <motion.span
                  className="lj-trace__thread"
                  aria-hidden="true"
                  style={{ originY: 0 }}
                  initial={{ scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: 0.15, ease: [0.4, 0, 0.2, 1] }}
                />
              )}
            </li>
          );
        })}
      </ol>
      <motion.div
        className="lj-finding"
        style={{ "--ix": mid(incidentLeg) } as React.CSSProperties}
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.5, delay: 0.45 }}
      >
        {/* Points back up at the stop, where the thread lands. */}
        <span className="lj-finding__notch" aria-hidden="true" />
        <div>
          <p className="lj-finding__title">
            <span className="lj-finding__mark" aria-hidden="true">
              <IncidentIcon strokeWidth={2} />
            </span>
            {finding.title}
          </p>
          <p className="lj-finding__body">{finding.body}</p>
        </div>
        <dl className="lj-finding__stats">
          {finding.stats.map((s, i) => (
            <div key={s.label} className={i < 2 ? "is-over" : ""}>
              <dt>{s.label}</dt>
              <dd>{s.value}</dd>
            </div>
          ))}
        </dl>
      </motion.div>
    </div>
  );
}
