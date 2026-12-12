import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useMotionValueEvent, useScroll } from "framer-motion";
import { cn } from "@/lib/utils";
import { scrollToTarget } from "@/components/site/SmoothScroll";
import { useMediaQuery } from "@/hooks/useHeaderVisible";
import "./explainers.css";

/** Keep in step with the media query in explainers.css. */
export const PIN_QUERY = "(min-width: 992px) and (min-height: 640px)";

/**
 * Sticky storytelling, as on trustly.com: a numbered list beside a scene that
 * changes as the page scrolls. On wide screens the stage pins while the track
 * scrolls past and each step gets its own slice; elsewhere it lays out
 * normally and shows `staticIndex`.
 *
 * The stage is as tall as its content (measured into --stage-h) and pins in
 * the middle of the screen, so when it lets go the next content follows
 * straight on, with no empty half-screen below it.
 */
export function PinnedSteps({
  count,
  staticIndex = 0,
  stepVh = 50,
  className,
  children,
}: {
  count: number;
  /** The step shown when the stage is not pinned (small screens, before hydration). */
  staticIndex?: number;
  /** Scroll length given to each step, in viewport heights. */
  stepVh?: number;
  className?: string;
  children: (state: { active: number; pinned: boolean; goTo: (i: number) => void }) => ReactNode;
}) {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const pinned = useMediaQuery(PIN_QUERY);

  useEffect(() => {
    const el = stage.current;
    const host = track.current;
    if (!el || !host) return;
    const measure = () => host.style.setProperty("--stage-h", `${el.offsetHeight}px`);
    measure();
    // Write on the next frame, not inside the observer: a resize that changes layout within the
    // callback makes the browser report "ResizeObserver loop completed with undelivered notifications".
    let frame = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    });
    ro.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
    };
  }, []);
  const [scrolled, setScrolled] = useState(0);
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const i = Math.max(0, Math.min(count - 1, Math.floor(v * count)));
    setScrolled((prev) => (prev === i ? prev : i));
  });

  const goTo = useCallback(
    (i: number) => {
      const el = track.current;
      if (!el || !pinned) return;
      const top = el.getBoundingClientRect().top + window.scrollY;
      const distance = el.offsetHeight - window.innerHeight;
      scrollToTarget(top + distance * ((i + 0.5) / count));
    },
    [count, pinned],
  );

  const active = pinned ? scrolled : staticIndex;
  return (
    <div
      ref={track}
      className={cn("pin-track relative", className)}
      style={{ ["--pin-h" as string]: `calc(var(--stage-h, 100vh) + ${count * stepVh}vh)` }}
    >
      <div ref={stage} className="pin-stage">
        {children({ active, pinned, goTo })}
      </div>
    </div>
  );
}
