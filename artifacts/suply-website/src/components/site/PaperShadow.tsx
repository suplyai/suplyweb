import type { ReactNode } from "react";

const RECEIPT_SHADOW =
  "shadow-[0_1px_2px_rgb(7_7_7/0.06),0_12px_24px_-10px_rgb(7_7_7/0.14),0_40px_80px_-24px_rgb(7_7_7/0.24)]";

/**
 * A receipt's shadow, drawn as box-shadows on a layer behind the paper: a
 * drop-shadow filter on moving paper gets cut off square in Safari. The
 * shadow sits mostly underneath and thins out towards the sides. The layer
 * stops at the valleys of the torn edge (.edge-zigzag), so the teeth lie over it.
 */
export function PaperShadow({ children, shadow = RECEIPT_SHADOW }: { children: ReactNode; shadow?: string }) {
  return (
    <div className="relative">
      <div aria-hidden className={`pointer-events-none absolute inset-x-0 top-0 bottom-[7px] ${shadow}`} />
      <div className="relative">{children}</div>
    </div>
  );
}
