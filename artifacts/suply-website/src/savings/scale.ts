/**
 * One dollar scale for every savings bar, so the bars show amounts, not just
 * how each line compares with the biggest. Every line grows with the volume,
 * so bars drawn against the biggest line never moved.
 *
 * The scale's top is a round figure (1, 2.5 or 5 × a power of ten), shown at
 * the end of the bar track. On a page where the visitor changes the numbers it
 * holds still while they do, so the bars visibly grow and shrink; it only
 * re-scales when the biggest bar would run off the end or shrink to a sliver,
 * and then leaves room to grow again.
 */
import React from "react";

/** The smallest round figure at or above `n`. */
export function scaleTop(n: number): number {
  if (!(n > 0) || !Number.isFinite(n)) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(n)));
  for (const m of [1, 2.5, 5]) if (m * p >= n) return m * p;
  return 10 * p;
}

/** Keeps the previous top while the biggest figure fits between a tenth of it and all of it. */
export function steadyScaleTop(prev: number | null, largest: number): number {
  if (!(largest > 0) || !Number.isFinite(largest)) return prev ?? 1;
  if (prev && largest <= prev && largest >= prev / 10) return prev;
  return scaleTop(largest * 2);
}

/** The scale for bars the visitor can change: steady while they adjust, re-scaled only when needed. */
export function useSteadyScaleTop(largest: number): number {
  const prev = React.useRef<number | null>(null);
  const top = steadyScaleTop(prev.current, largest);
  React.useEffect(() => {
    prev.current = top;
  });
  return top;
}

/** A bar's width on the shared scale, in percent: anything above zero stays visible. */
export function barWidth(value: number, top: number): number {
  if (!(value > 0) || !(top > 0)) return 0;
  return Math.min(100, Math.max(1.5, (value / top) * 100));
}
