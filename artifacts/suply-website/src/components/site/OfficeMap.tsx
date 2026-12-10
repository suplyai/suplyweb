import { useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { OFFICE_AT, OFFICE_DOT_COLS, OFFICE_DOT_ROWS } from "@/lib/officeDots";

/** Dot spacing in the SVG's own units. */
const STEP = 10;
const WIDTH = (OFFICE_DOT_COLS - 1) * STEP + STEP / 2;
const HEIGHT = (OFFICE_DOT_ROWS.length - 1) * STEP;
const OFFICE = { x: OFFICE_AT.x * STEP, y: OFFICE_AT.y * STEP };

/** Every land dot as one path of zero-length strokes, drawn round by the line caps. */
function dotPath() {
  let d = "";
  OFFICE_DOT_ROWS.forEach((hex, row) => {
    const off = row % 2 ? STEP / 2 : 0;
    for (let c = 0; c < OFFICE_DOT_COLS; c++) {
      const nib = parseInt(hex[c >> 2], 16);
      if ((nib >> (3 - (c & 3))) & 1) d += `M${c * STEP + off} ${row * STEP}h0`;
    }
  });
  return d;
}

/**
 * A zoomed-out dotted map of Britain, Ireland and the near continent, with a
 * pulsing marker on the London office. Decorative: the address beside it
 * carries the information. It covers its box, keeping the centre in view.
 */
export function OfficeMap({ className }: { className?: string }) {
  const reduced = useReducedMotion();
  const d = useMemo(dotPath, []);
  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMidYMid slice"
      className={cn("pointer-events-none", className)}
      aria-hidden
    >
      <path d={d} stroke="rgba(7,7,7,0.2)" strokeWidth={4.6} strokeLinecap="round" fill="none" />
      {!reduced && (
        <motion.circle
          cx={OFFICE.x}
          cy={OFFICE.y}
          fill="none"
          stroke="#45ed7d"
          strokeWidth={2}
          initial={{ r: 6, opacity: 0.9 }}
          animate={{ r: 30, opacity: 0 }}
          transition={{ duration: 2.4, ease: "easeOut", repeat: Infinity, repeatDelay: 0.4 }}
        />
      )}
      <circle cx={OFFICE.x} cy={OFFICE.y} r={12} fill="rgba(69,237,125,0.25)" />
      <circle cx={OFFICE.x} cy={OFFICE.y} r={6.5} fill="#070707" stroke="#fff" strokeWidth={2.5} />
    </svg>
  );
}
