import React from "react";
import { READINGS, stamp } from "@/components/site/loggerReadings";
import { cn } from "@/lib/utils";

/*
 * Drawings for the investor deck. All of them are plain SVG or HTML with no
 * animation or measuring, so the PDF copy (printed without running scripts)
 * shows exactly what the screen does.
 */

/* ── A logger's spreadsheet ──────────────────────────────────────────────── */

/** What a logger leaves behind: rows of readings, the excursion buried in them. */
export function LoggerSheet() {
  const rows = READINGS.slice(15, 24).map(([t, rh], k) => {
    const [date, time] = stamp(15 + k);
    return [date, time, t.toFixed(1), rh.toFixed(1)];
  });
  return (
    <div className="overflow-hidden rounded-2xl border border-white/12 bg-white/[0.04]">
      <p className="border-b border-white/10 px-5 py-3 font-mono text-sm text-white/70">logger_export_20418.csv</p>
      <div
        className="px-5 pb-2 pt-3"
        style={{ maskImage: "linear-gradient(to bottom, #000 55%, transparent)", WebkitMaskImage: "linear-gradient(to bottom, #000 55%, transparent)" }}
      >
        <table className="w-full font-mono text-sm tabular-nums">
          <thead>
            <tr className="text-left text-white/45">
              {["Date", "Time", "Temp (°C)", "RH (%)"].map((h) => (
                <th key={h} className="pb-2 font-normal">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="text-white/70">
            {rows.map((r) => (
              <tr key={r[1]} className="border-t border-white/[0.06]">
                {r.map((cell, i) => (
                  <td key={i} className="py-[0.3rem]">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ── Temperature at Balboa ───────────────────────────────────────────────── */

const TRACE = { w: 480, h: 188, left: 34, right: 14, top: 22, bottom: 28, max: 9 };

/** The readings around the transshipment port: steady at 1°C, then up to 7.8°C. */
export function TemperatureTrace({ surface = "#f6f9f6", className }: { surface?: string; className?: string }) {
  const { w, h, left, right, top, bottom, max } = TRACE;
  const pw = w - left - right;
  const ph = h - top - bottom;
  const x = (i: number) => left + (i / (READINGS.length - 1)) * pw;
  const y = (t: number) => top + (1 - t / max) * ph;
  const line = READINGS.map(([t], i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(t).toFixed(1)}`).join("");
  const peak = READINGS.reduce((best, [t], i) => (t > READINGS[best][0] ? i : best), 0);
  const [, peakTime] = stamp(peak);
  const ticks = [0, 4, 8];
  const hours = [0, 12, 24, 36].map((i) => ({ i, label: stamp(i)[1] }));
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className={cn("w-full", className)}
      role="img"
      aria-label={`Temperature inside the container at Balboa: about 1°C, rising to ${READINGS[peak][0]}°C at ${peakTime}, then back to 1°C.`}
    >
      {ticks.map((t) => (
        <g key={t}>
          <line x1={left} x2={w - right} y1={y(t)} y2={y(t)} stroke="#e8e5e3" strokeWidth={1} />
          <text x={left - 8} y={y(t) + 4} textAnchor="end" fontSize={12} fill="#777574">
            {t}°
          </text>
        </g>
      ))}
      {hours.map(({ i, label }) => (
        <text key={i} x={x(i)} y={h - 8} textAnchor={i ? "middle" : "start"} fontSize={12} fill="#777574">
          {label}
        </text>
      ))}
      {/* The set point the cargo should stay at. */}
      <line x1={left} x2={w - right} y1={y(1)} y2={y(1)} stroke="#474747" strokeWidth={1.5} strokeDasharray="6 4" />
      <text x={w - right} y={y(1) - 7} textAnchor="end" fontSize={12} fill="#474747">
        Set point 1°C
      </text>
      <path d={line} fill="none" stroke="#070707" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={x(peak)} cy={y(READINGS[peak][0])} r={5.5} fill="#b83232" stroke={surface} strokeWidth={2}>
        <title>{`${READINGS[peak][0]}°C at ${peakTime}`}</title>
      </circle>
      <text x={x(peak) + 10} y={y(READINGS[peak][0]) + 4} fontSize={13} fill="#070707">
        {`${READINGS[peak][0]}°C at ${peakTime}`}
      </text>
    </svg>
  );
}

/* ── Split bars ──────────────────────────────────────────────────────────── */

export interface Part {
  value: number;
  /** Printed inside the block. */
  figure: string;
  /** Named in the legend under the bar. */
  name: string;
  /** Suply's part is ink; the rest a light grey. */
  ours?: boolean;
}

/** One whole split into parts: blocks 2px apart, figures inside, names below. */
export function SplitBar({ parts, label, className }: { parts: Part[]; label: string; className?: string }) {
  return (
    <div className={className}>
      <div className="flex h-7 gap-[2px]" role="img" aria-label={label}>
        {parts.map((p) => (
          <div
            key={p.name}
            style={{ flexGrow: p.value, flexBasis: 0 }}
            className={cn(
              "flex min-w-0 items-center rounded-[4px] pl-2.5 text-sm",
              p.ours ? "bg-ink text-white" : "bg-gray-30 text-ink",
            )}
          >
            {p.figure}
          </div>
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
        {parts.map((p) => (
          <li key={p.name} className="flex items-center gap-2 text-sm text-gray-60">
            <span className={cn("h-2.5 w-2.5 rounded-[2px]", p.ours ? "bg-ink" : "bg-gray-30")} aria-hidden />
            {p.name}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ── What a typical customer has at stake ────────────────────────────────── */

export interface Stake {
  value: number;
  figure: string;
  label: string;
}

const STAKE_TONES = ["bg-ink", "bg-sage-50", "bg-sage-30"];

/**
 * The year's money at stake as one bar, each part as wide as its share, with
 * its figure and what it is directly beneath it (stacked on narrow slides).
 */
export function StakeBar({ parts }: { parts: Stake[] }) {
  const cols = parts.map((p) => `${p.value}fr`).join(" ");
  return (
    <div>
      <div
        className="grid h-7 gap-[2px]"
        style={{ gridTemplateColumns: cols }}
        role="img"
        aria-label={parts.map((p) => `${p.figure} ${p.label}`).join("; ")}
      >
        {parts.map((p, i) => (
          <div key={p.label} className={cn("rounded-[4px]", STAKE_TONES[i])} />
        ))}
      </div>
      <div className="mt-5 grid gap-5 @min-[768px]:hidden">
        {parts.map((p, i) => (
          <div key={p.label} className="flex gap-3">
            <span className={cn("mt-[0.6rem] h-2.5 w-2.5 shrink-0 rounded-[2px]", STAKE_TONES[i])} aria-hidden />
            <div>
              <p className="type-h3">{p.figure}</p>
              <p className="text-body mt-1 text-gray-60">{p.label}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-5 hidden gap-[2px] @min-[768px]:grid" style={{ gridTemplateColumns: cols }}>
        {parts.map((p) => (
          <div key={p.label} className="pr-8">
            <p className="type-h2">{p.figure}</p>
            <p className="text-body mt-2 text-gray-60">{p.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── The market, as nested circles ───────────────────────────────────────── */

export interface Tier {
  /** TAM, SAM or SOM, printed inside its circle. */
  name: string;
  /** Sets the circle's area, so the circles compare in proportion. */
  value: number;
}

/** Largest first: white on the slide's sage, then sage, then ink for the part we aim to win. */
const TIER_TONES = [
  { circle: "fill-white", text: "fill-gray-60" },
  { circle: "fill-sage-30", text: "fill-ink" },
  { circle: "fill-ink", text: "fill-white" },
];

/**
 * TAM, SAM and SOM as circles inside one another, each resting a little above
 * the bottom of the one around it, with areas to scale.
 */
export function MarketCircles({ tiers, label, className }: { tiers: Tier[]; label: string; className?: string }) {
  const size = 400;
  const inset = 10;
  const max = Math.max(...tiers.map((t) => t.value));
  let bottom = size + inset;
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className={cn("w-full", className)} role="img" aria-label={label}>
      {tiers.map((t, i) => {
        const r = (size / 2) * Math.sqrt(t.value / max);
        bottom -= inset;
        const cy = bottom - r;
        // The name sits near the top of each circle, or in the middle of one too small for that.
        const y = r < 60 ? cy + 7 : cy - r + 38;
        const tone = TIER_TONES[Math.min(i, TIER_TONES.length - 1)];
        return (
          <g key={t.name}>
            <circle cx={size / 2} cy={cy} r={r} className={tone.circle} />
            <text x={size / 2} y={y} textAnchor="middle" fontSize={21} className={tone.text}>
              {t.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ── How far each kind of product goes ───────────────────────────────────── */

const STAGES = ["Device in the cargo", "Live tracking", "What happened, and who’s to blame", "Money back"];

const PLAYERS = [
  { name: "USB data loggers", reach: 1, paid: "The device" },
  { name: "Real-time trackers", reach: 2, paid: "The device and its data" },
  { name: "Suply", reach: 4, paid: "A share of the money it recovers", ours: true },
];

/** Where each kind of product stops on the way from the cargo to the money. */
export function Coverage() {
  return (
    <div>
      <div className="flex items-end">
        <div className="hidden w-48 shrink-0 @min-[768px]:block" />
        <div className="grid flex-1 grid-cols-4">
          {STAGES.map((s) => (
            <p key={s} className="border-l border-gray-20 pb-3 pl-2 pr-2 text-sm text-gray-60 @min-[768px]:text-body @min-[768px]:pl-3 @min-[768px]:pr-4">
              {s}
            </p>
          ))}
        </div>
        <p className="text-body hidden w-60 shrink-0 pb-3 pl-6 text-gray-60 @min-[768px]:block">Paid for</p>
      </div>
      {PLAYERS.map((p) => (
        <div key={p.name} className="border-t border-gray-20 py-4 @min-[768px]:flex @min-[768px]:items-center @min-[768px]:py-0">
          <p className={cn("text-l-body w-48 shrink-0", p.ours && "type-h5")}>{p.name}</p>
          <div className="mt-2 grid flex-1 grid-cols-4 @min-[768px]:mt-0 @min-[768px]:self-stretch">
            {STAGES.map((s, i) => (
              <div key={s} className="flex items-center border-l border-gray-20 @min-[768px]:py-5">
                {i < p.reach && (
                  <div
                    className={cn(
                      "h-6 w-full",
                      p.ours ? "bg-ink" : "bg-gray-30",
                      i === p.reach - 1 && "rounded-r-[4px]",
                      i > 0 ? "-ml-px" : "",
                    )}
                  />
                )}
              </div>
            ))}
          </div>
          <p className={cn("text-body mt-2 w-60 shrink-0 @min-[768px]:mt-0 @min-[768px]:pl-6", p.ours ? "text-ink" : "text-gray-60")}>
            {p.paid}
          </p>
        </div>
      ))}
    </div>
  );
}
