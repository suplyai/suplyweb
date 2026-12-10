import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";
import { EASE_EXPO } from "@/components/site/motion";

/**
 * The hero's framed photograph. It opens slightly inset and widens to the
 * frame's edge as the visitor scrolls, while the photos cross-fade with a slow
 * push-in. Children (the company lookup) sit on top in normal flow, so the
 * frame grows with them and they are never clipped.
 */
export function HeroMedia({
  images,
  alt,
  children,
  aside,
  className,
  contentClassName,
}: {
  images: string[];
  alt: string;
  children?: ReactNode;
  aside?: ReactNode;
  className?: string;
  /** Column classes for the content, replacing the default half width. */
  contentClassName?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const key = images.join("|");

  useEffect(() => setIndex(0), [key]);
  useEffect(() => {
    if (reduced || images.length < 2) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % images.length), 6500);
    return () => window.clearInterval(id);
  }, [reduced, images.length, key]);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.12"] });
  const clip = useTransform(scrollYProgress, [0.35, 1], ["inset(0% 3.5% 0% 3.5% round 2.25rem)", "inset(0% 0% 0% 0% round 1.75rem)"]);
  const shift = useTransform(scrollYProgress, [0, 1], ["-6%", "0%"]);
  const src = images[index % images.length];

  return (
    <div ref={ref} className={cn("relative flex flex-col", className)}>
      <motion.div
        className="absolute inset-0 overflow-hidden rounded-[1.25rem] md:rounded-[1.75rem] bg-ink"
        style={reduced ? undefined : { clipPath: clip }}
      >
        <motion.div className="absolute inset-[-6%_0] will-change-transform" style={reduced ? undefined : { y: shift }}>
          <AnimatePresence initial={false}>
            <motion.img
              key={src}
              src={src}
              alt={alt}
              className="absolute inset-0 h-full w-full object-cover"
              initial={{ opacity: 0, scale: 1.08 }}
              animate={{ opacity: 1, scale: reduced ? 1 : 1.0 }}
              exit={{ opacity: 0 }}
              transition={{ opacity: { duration: 1.4, ease: EASE_EXPO }, scale: { duration: 8, ease: "linear" } }}
              fetchPriority="high"
            />
          </AnimatePresence>
        </motion.div>
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,7,7,0.05)_0%,rgba(7,7,7,0.0)_35%,rgba(7,7,7,0.55)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(7,7,7,0.35)_0%,rgba(7,7,7,0)_55%)]" />
        {/* On phones the copy spans the full width over the busiest part of the photo: deepen the shade there. */}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,7,7,0)_15%,rgba(7,7,7,0.45)_45%,rgba(7,7,7,0.7)_100%)] md:hidden" />
        <div className="grain absolute inset-0" />
        {images.length > 1 && (
          <div className="absolute bottom-5 right-5 md:bottom-8 md:right-[calc(3.5%+1.75rem)] z-[1] hidden sm:flex gap-1.5">
            {images.map((img, i) => (
              <span key={img} className="relative h-[3px] w-8 overflow-hidden rounded-full bg-white/25">
                {i === index % images.length && !reduced && (
                  <motion.span
                    key={`${img}-${index}`}
                    className="absolute inset-y-0 left-0 bg-white"
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{ duration: 6.5, ease: "linear" }}
                  />
                )}
                {i === index % images.length && reduced && <span className="absolute inset-0 bg-white" />}
              </span>
            ))}
          </div>
        )}
      </motion.div>
      <div className="relative z-[2] grid flex-1 min-h-[34rem] md:min-h-[40rem] lg:min-h-[46rem] grid-cols-1 lg:grid-cols-12 items-end gap-6 px-4 pb-5 pt-[12rem] sm:px-6 sm:pb-8 md:px-[calc(3.5%+1.75rem)] md:pb-14 lg:pb-16 lg:pt-14">
        <div className={contentClassName ?? "lg:col-span-6 xl:col-span-5"}>{children}</div>
        {aside && <div className="pointer-events-none hidden lg:absolute lg:bottom-16 lg:right-[calc(3.5%+1.75rem)] lg:flex flex-col items-end gap-4 [&>*]:pointer-events-auto">{aside}</div>}
      </div>
    </div>
  );
}
