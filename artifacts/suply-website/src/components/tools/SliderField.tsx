import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import "./tools.css";

/**
 * How a slider maps its travel onto values. Wide ranges (shipments, cargo
 * value) use a log scale so small numbers stay easy to set; percentages use a
 * square curve for finer control at the low end where most assumptions sit.
 */
export type SliderScale =
  | { kind: "log"; min: number; max: number }
  | { kind: "pow"; max: number; exp?: number }
  | { kind: "linear"; min: number; max: number; step: number };

const STEPS = 1000;

function twoSig(n: number) {
  if (n <= 0) return 0;
  const m = 10 ** (Math.floor(Math.log10(n)) - 1);
  return Math.round(n / m) * m;
}

function toPos(value: number, s: SliderScale): number {
  if (!Number.isFinite(value)) return 0;
  let p = 0;
  if (s.kind === "log") {
    p = value <= s.min ? 0 : Math.log(value / s.min) / Math.log(s.max / s.min);
  } else if (s.kind === "pow") {
    p = value <= 0 ? 0 : (value / s.max) ** (1 / (s.exp ?? 2));
  } else {
    p = (value - s.min) / (s.max - s.min);
  }
  return Math.round(Math.min(1, Math.max(0, p)) * STEPS);
}

function fromPos(pos: number, s: SliderScale): number {
  const p = pos / STEPS;
  if (s.kind === "log") {
    if (p <= 0) return s.min;
    return twoSig(s.min * (s.max / s.min) ** p);
  }
  if (s.kind === "pow") {
    const v = s.max * p ** (s.exp ?? 2);
    const step = v < 2 ? 0.1 : v < 20 ? 0.5 : 1;
    return Math.round(Math.round(v / step) * step * 10) / 10;
  }
  const v = s.min + p * (s.max - s.min);
  return Math.round(Math.round(v / s.step) * s.step * 1e6) / 1e6;
}

/**
 * The value for a new slider position. Values are rounded to friendly
 * figures, so one keyboard step can round back to the current value and the
 * slider would never move: keep going in the same direction until it does.
 */
function stepFrom(from: number, to: number, current: number, s: SliderScale): number {
  let v = fromPos(to, s);
  if (v !== current || to === from) return v;
  const dir = to > from ? 1 : -1;
  for (let p = to + dir; p >= 0 && p <= STEPS; p += dir) {
    v = fromPos(p, s);
    if (v !== current) return v;
  }
  return v;
}

/**
 * A labelled figure with a slider beside an exact entry box. The slider covers
 * a sensible range; the box accepts anything between min and max.
 */
export function SliderField({
  id,
  label,
  value,
  onChange,
  scale,
  format,
  prefix,
  suffix,
  min = 0,
  max,
  step = 1,
  note,
  className,
}: {
  id: string;
  label: ReactNode;
  value: number;
  onChange: (n: number) => void;
  scale: SliderScale;
  /** Spoken value for the slider, e.g. "$12,000" or "15%". */
  format: (n: number) => string;
  prefix?: string;
  suffix?: string;
  min?: number;
  max?: number;
  step?: number;
  note?: ReactNode;
  className?: string;
}) {
  const [text, setText] = useState(String(value));
  useEffect(() => {
    if (Number(text) !== value) setText(String(value));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const clamp = (n: number) => Math.max(min, max !== undefined ? Math.min(max, n) : n);
  const pos = toPos(value, scale);
  const sliderId = `${id}-slider`;
  const labelId = `${id}-label`;

  return (
    <div className={cn("flex flex-col", className)}>
      <label id={labelId} htmlFor={id} className="text-[0.9375rem] leading-snug text-ink">
        {label}
      </label>
      <div className="mt-1.5 flex items-center gap-4">
        <input
          id={sliderId}
          type="range"
          min={0}
          max={STEPS}
          step={1}
          value={pos}
          aria-labelledby={labelId}
          aria-valuetext={format(value)}
          onChange={(e) => onChange(clamp(stepFrom(pos, Number(e.target.value), value, scale)))}
          className="tool-range min-w-0 flex-1"
          style={{ "--fill": `${(pos / STEPS) * 100}%` } as CSSProperties}
        />
        <div className="tool-number w-[8.25rem] shrink-0">
          {prefix && (
            <span className="text-gray-50" aria-hidden>
              {prefix}
            </span>
          )}
          <input
            id={id}
            type="number"
            inputMode="decimal"
            min={min}
            max={max}
            step={step}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              const n = Number(e.target.value);
              if (e.target.value !== "" && Number.isFinite(n)) onChange(clamp(n));
            }}
          />
          {suffix && (
            <span className="text-gray-50" aria-hidden>
              {suffix}
            </span>
          )}
        </div>
      </div>
      {note && <div className="mt-1 text-[0.8125rem] leading-relaxed text-gray-50">{note}</div>}
    </div>
  );
}
