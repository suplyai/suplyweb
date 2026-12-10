import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";
import { useProgressFromLoad } from "@/components/site/motion";

/**
 * Wide media that grows to full width as it scrolls up the page, as under
 * trustly.com's hero. Content is always visible; only the scale changes.
 */
export function GrowMedia({
  children,
  className,
  from = 0.9,
}: {
  children: ReactNode;
  className?: string;
  /** Starting scale, before the media has scrolled up. */
  from?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.2"] });
  const scale = useTransform(useProgressFromLoad(scrollYProgress), [0, 1], [from, 1]);
  if (reduced) {
    return (
      <div ref={ref} className={className}>
        {children}
      </div>
    );
  }
  return (
    <motion.div ref={ref} style={{ scale }} className={cn("origin-top will-change-transform", className)}>
      {children}
    </motion.div>
  );
}
