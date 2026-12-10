/*
 * Small pieces shared by the brief and the pilot plan: the company's framed
 * mark, ticks, the accordion's plus/minus and a figure that eases between
 * values. Visual only: no copy and no behaviour of their own.
 */
import React from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";
import { CompanyMark } from "../personalisation/CompanyMark";
import { EASE_EXPO } from "@/components/site/motion";
import { cn } from "@/lib/utils";

/** The company's own mark inside the site's hairline rings, so it reads as the brief's seal. */
export function FramedMark({
  favicon,
  initial,
  size = 56,
  className,
}: {
  favicon: string | null;
  initial: string;
  size?: number;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex shrink-0 rounded-[1.15rem] border border-gray-20 bg-white p-[3px]", className)}>
      <span className="inline-flex rounded-[0.95rem] border border-gray-10 p-[3px] [&>span]:rounded-[0.75rem] [&>span]:border-0">
        <CompanyMark favicon={favicon} initial={initial} size={size} />
      </span>
    </span>
  );
}

/** A tick in a small circle. `success` (ink with a signal tick) marks a done state; `neutral` marks list items. */
export function Tick({ tone = "neutral", className }: { tone?: "neutral" | "success" | "light"; className?: string }) {
  const styles =
    tone === "success"
      ? "bg-ink text-signal"
      : tone === "light"
        ? "bg-white/12 text-white"
        : "bg-sage-20 text-ink";
  return (
    <span className={cn("grid h-6 w-6 shrink-0 place-items-center rounded-full", styles, className)} aria-hidden="true">
      <svg viewBox="0 0 12 12" fill="none" className="h-3 w-3">
        <path d="M2.4 6.3 4.9 8.7 9.6 3.6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="square" />
      </svg>
    </span>
  );
}

/** Plus that becomes a minus when its row is open. */
export { PlusMinus } from "@/components/tools/icons";

/**
 * A figure that counts up the first time it scrolls into view and then eases
 * between values as the visitor changes the numbers behind it. Screen readers
 * get the final value only. With reduced motion it simply shows the value.
 */
export function TweenFigure({ value, format, className }: { value: number; format: (n: number) => string; className?: string }) {
  const reduced = useReducedMotion();
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -8% 0px" });
  const [shown, setShown] = React.useState(value);
  const current = React.useRef(value);
  const lastChange = React.useRef(0);

  // Below the fold on arrival: start from zero so it counts up when it comes into view.
  React.useEffect(() => {
    if (reduced || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    if (r.top > window.innerHeight * 0.92) {
      current.current = 0;
      setShown(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    if (reduced) {
      current.current = value;
      setShown(value);
      return;
    }
    if (!inView) return;
    const from = current.current;
    if (from === value) return;
    // A run of quick changes (a slider being dragged) is followed closely, not chased.
    const now = performance.now();
    const quick = now - lastChange.current < 400;
    lastChange.current = now;
    const controls = animate(from, value, {
      duration: from === 0 ? 1.6 : quick ? 0.16 : 0.7,
      ease: EASE_EXPO,
      onUpdate: (n) => {
        current.current = n;
        setShown(n);
      },
    });
    return () => controls.stop();
  }, [value, inView, reduced]);

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      <span className="sr-only">{format(value)}</span>
      <span aria-hidden="true">{format(Math.round(shown))}</span>
    </span>
  );
}
