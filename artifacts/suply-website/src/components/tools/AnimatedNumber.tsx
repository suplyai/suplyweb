import { useEffect, useRef, useState } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";
import { EASE_EXPO } from "@/components/site/motion";
import { cn } from "@/lib/utils";

/**
 * A figure that counts up when it first scrolls into view, then glides from
 * its old value to the new one whenever the value changes, like a CountUp
 * that keeps listening. The prerendered HTML holds the final value; screen
 * readers get the final value once, not every frame.
 */
export function AnimatedNumber({
  value,
  format,
  className,
  duration = 0.8,
}: {
  value: number;
  format: (n: number) => string;
  className?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { once: true, margin: "0px 0px -8% 0px" });
  const [display, setDisplay] = useState(value);
  const shown = useRef(value);
  const started = useRef(false);

  useEffect(() => {
    if (reduced || !inView) {
      shown.current = value;
      setDisplay(value);
      return;
    }
    const first = !started.current;
    started.current = true;
    const from = first ? 0 : shown.current;
    if (from === value) {
      setDisplay(value);
      return;
    }
    const controls = animate(from, value, {
      duration: first ? 1.6 : duration,
      ease: EASE_EXPO,
      onUpdate: (n) => {
        shown.current = n;
        setDisplay(n);
      },
    });
    return () => controls.stop();
  }, [value, inView, reduced, duration]);

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      <span aria-hidden>{format(display)}</span>
      <span className="sr-only">{format(value)}</span>
    </span>
  );
}
