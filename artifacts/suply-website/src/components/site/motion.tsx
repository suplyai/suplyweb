/*
 * Motion toolkit for the Suply site.
 *
 * Every effect here respects prefers-reduced-motion: with it set, content
 * renders in its final state and nothing moves.
 */
import {
  Children,
  Fragment,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
  type ReactNode,
} from "react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
  type Variants,
} from "framer-motion";
import { cn } from "@/lib/utils";

export const EASE = [0.2, 0.8, 0.2, 1] as const;
export const EASE_EXPO = [0.16, 1, 0.3, 1] as const;

type RevealTag = "div" | "li" | "section" | "article" | "span" | "p" | "figure" | "aside" | "header";

/** Fades and lifts content in as it scrolls into view. */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 28,
  duration = 0.9,
  as = "div",
  amount,
  style,
  id,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  duration?: number;
  as?: RevealTag;
  amount?: number;
  style?: CSSProperties;
  id?: string;
}) {
  const reduced = useReducedMotion();
  if (reduced) {
    const Plain = as as ElementType;
    return (
      <Plain className={className} style={style} id={id}>
        {children}
      </Plain>
    );
  }
  const Comp = motion[as] as typeof motion.div;
  return (
    <Comp
      id={id}
      className={className}
      style={style}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: amount ?? 0, margin: "0px 0px -10% 0px" }}
      transition={{ duration, ease: EASE, delay }}
    >
      {children}
    </Comp>
  );
}

const staggerParent = (stagger: number, delay: number): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren: delay } },
});
const staggerChild = (y: number): Variants => ({
  hidden: { opacity: 0, y },
  show: { opacity: 1, y: 0, transition: { duration: 0.85, ease: EASE } },
});

/** Reveals its StaggerItem children one after another as the group enters view. */
export function Stagger({
  children,
  className,
  stagger = 0.08,
  delay = 0,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
  delay?: number;
  as?: "div" | "ul" | "ol" | "section";
}) {
  const reduced = useReducedMotion();
  if (reduced) {
    const Plain = as as ElementType;
    return <Plain className={className}>{children}</Plain>;
  }
  const Comp = motion[as] as typeof motion.div;
  return (
    <Comp
      className={className}
      variants={staggerParent(stagger, delay)}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
    >
      {children}
    </Comp>
  );
}

export function StaggerItem({
  children,
  className,
  y = 24,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  y?: number;
  as?: "div" | "li" | "article";
}) {
  const reduced = useReducedMotion();
  if (reduced) {
    const Plain = as as ElementType;
    return <Plain className={className}>{children}</Plain>;
  }
  const Comp = motion[as] as typeof motion.div;
  return (
    <Comp className={className} variants={staggerChild(y)}>
      {children}
    </Comp>
  );
}

export type SplitPart = string | { text: string; className?: string };
type SplitTag = "h1" | "h2" | "h3" | "h4" | "p" | "span" | "div";

/**
 * Headline whose words slide up out of a mask, one after another, as on
 * trustly.com. Lines break at "\n". Screen readers get the plain text once.
 */
export function SplitReveal({
  text,
  as = "h2",
  className,
  delay = 0,
  stagger = 0.045,
  duration = 1,
  trigger = "view",
  id,
}: {
  text: string | SplitPart[];
  as?: SplitTag;
  className?: string;
  delay?: number;
  stagger?: number;
  duration?: number;
  /** "mount" animates straight away (for above-the-fold heroes). */
  trigger?: "view" | "mount";
  id?: string;
}) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -12% 0px" });
  const Tag = as as ElementType;
  const parts: { text: string; className?: string }[] = (Array.isArray(text) ? text : [text]).map((p) =>
    typeof p === "string" ? { text: p } : p,
  );
  const plain = parts.map((p) => p.text).join("");

  if (reduced) {
    return (
      <Tag id={id} className={className}>
        {parts.map((p, i) => (
          <span key={i} className={cn("whitespace-pre-line", p.className)}>
            {p.text}
          </span>
        ))}
      </Tag>
    );
  }

  const show = trigger === "mount" ? true : inView;
  let wordIndex = 0;

  // Split into lines, then words, keeping each part's class.
  const lines: { word: string; className?: string }[][] = [[]];
  for (const part of parts) {
    const segs = part.text.split("\n");
    segs.forEach((seg, si) => {
      if (si > 0) lines.push([]);
      for (const w of seg.split(/\s+/).filter(Boolean)) lines[lines.length - 1].push({ word: w, className: part.className });
    });
  }

  return (
    <Tag ref={ref} id={id} className={className}>
      <span className="sr-only">{plain}</span>
      <span aria-hidden>
        {lines.map((line, li) => (
          <Fragment key={li}>
            {li > 0 && <br />}
            {line.map(({ word, className: wc }, wi) => {
              const idx = wordIndex++;
              return (
                <Fragment key={`${li}-${wi}`}>
                  {/* No will-change here: a layer for every word on the page is more than phone browsers
                      draw reliably, and whole lines of a heading can go blank. */}
                  <span className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-top">
                    <motion.span
                      className={cn("inline-block", wc)}
                      initial={{ y: "110%" }}
                      animate={show ? { y: "0%" } : { y: "110%" }}
                      transition={{ duration, ease: EASE_EXPO, delay: delay + idx * stagger }}
                    >
                      {word}
                    </motion.span>
                  </span>
                  {wi < line.length - 1 && " "}
                </Fragment>
              );
            })}
          </Fragment>
        ))}
      </span>
    </Tag>
  );
}

function FillWord({
  children,
  progress,
  range,
  from,
  to,
}: {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
  from: string;
  to: string;
}) {
  const color = useTransform(progress, range, [from, to]);
  return (
    <>
      <motion.span style={{ color }}>{children}</motion.span>{" "}
    </>
  );
}

/** Large statement whose words fill in one by one as it scrolls through view. */
export function ScrollFill({
  text,
  className,
  as = "p",
  dark = false,
  from,
  to,
}: {
  text: string;
  className?: string;
  as?: "p" | "h2" | "h3";
  dark?: boolean;
  from?: string;
  to?: string;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.88", "end 0.45"] });
  const words = text.split(/\s+/).filter(Boolean);
  const Tag = as;
  const start = from ?? (dark ? "rgba(255,255,255,0.22)" : "#cac6c3");
  const end = to ?? (dark ? "#ffffff" : "#070707");

  if (reduced) return <Tag className={className}>{text}</Tag>;

  return (
    <Tag ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map((w, i) => (
          <FillWord
            key={`${w}-${i}`}
            progress={scrollYProgress}
            range={[i / words.length, (i + 1) / words.length]}
            from={start}
            to={end}
          >
            {w}
          </FillWord>
        ))}
      </span>
    </Tag>
  );
}

/** Splits "€1,200+" into prefix, number and suffix. */
function parseNumber(value: string) {
  const m = value.match(/^(.*?)(\d[\d,]*(?:\.\d+)?)(.*)$/s);
  if (!m) return null;
  const raw = m[2];
  const decimals = raw.includes(".") ? raw.split(".")[1].length : 0;
  return { prefix: m[1], target: parseFloat(raw.replace(/,/g, "")), suffix: m[3], decimals, commas: raw.includes(",") };
}

/** Counts a figure up from zero when it scrolls into view. */
export function CountUp({
  value,
  className,
  duration = 1.8,
}: {
  value: string;
  className?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const parsed = parseNumber(value);
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!parsed || reduced || !inView) return;
    const fmt = (n: number) => {
      const fixed = n.toFixed(parsed.decimals);
      const s = parsed.commas ? Number(fixed).toLocaleString("en-US", { minimumFractionDigits: parsed.decimals }) : fixed;
      return `${parsed.prefix}${s}${parsed.suffix}`;
    };
    const controls = animate(0, parsed.target, {
      duration,
      ease: EASE_EXPO,
      onUpdate: (n) => setDisplay(fmt(n)),
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduced, value]);

  return (
    <span ref={ref} className={cn("tabular-nums", className)} aria-label={value}>
      <span aria-hidden>{display}</span>
    </span>
  );
}

/**
 * Scroll progress counted from where the page loaded. The server renders
 * scroll-linked media in its starting state; without this, media already in
 * view when the page opens would snap to a part-scrolled state the moment the
 * scripts start. Counting from the load position keeps the first frame
 * identical to the server's, and the effect still finishes where it always did.
 */
export function useProgressFromLoad(progress: MotionValue<number>) {
  const out = useMotionValue(0);
  useEffect(() => {
    const loadY = window.scrollY;
    let base: number | null = null;
    const update = (p: number) => {
      // The first reading, taken before the visitor scrolls, is where the page loaded.
      if (base === null) base = window.scrollY === loadY ? p : 0;
      out.set(base >= 0.999 ? 1 : Math.max(0, (p - base) / (1 - base)));
    };
    if (progress.get() !== 0) update(progress.get());
    return progress.on("change", update);
  }, [progress, out]);
  return out;
}

/** Moves its children vertically at a different speed to the page. */
export function Parallax({
  children,
  className,
  amount = 60,
  scale,
}: {
  children: ReactNode;
  className?: string;
  /** Pixels travelled either side of rest. Negative moves the other way. */
  amount?: number;
  /** Optional zoom out as it scrolls, e.g. [1.15, 1]. */
  scale?: [number, number];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const progress = useProgressFromLoad(scrollYProgress);
  const y = useTransform(progress, [0, 1], [-amount, amount]);
  const s = useTransform(progress, [0, 1], scale ?? [1, 1]);
  if (reduced) return <div className={className}>{children}</div>;
  return (
    <div ref={ref} className={cn("overflow-hidden", className)}>
      <motion.div style={{ y, scale: s }} className="h-full w-full will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}

/** Wipes media in from the bottom with a slow settle, like a curtain. */
export function ClipReveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduced = useReducedMotion();
  if (reduced) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={cn("overflow-hidden", className)}
      initial={{ clipPath: "inset(18% 0% 0% 0% round 2rem)", opacity: 0.4 }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0% round 0rem)", opacity: 1 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 1.3, ease: EASE_EXPO, delay }}
    >
      <motion.div
        className="h-full w-full"
        initial={{ scale: 1.14 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true, margin: "0px 0px -10% 0px" }}
        transition={{ duration: 1.6, ease: EASE_EXPO, delay }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

/** An endless horizontal strip. Children are rendered twice for the loop. */
export function Marquee({
  children,
  className,
  trackClassName,
  reverse = false,
  duration = 48,
  pauseOnHover = true,
}: {
  children: ReactNode;
  className?: string;
  trackClassName?: string;
  reverse?: boolean;
  duration?: number;
  pauseOnHover?: boolean;
}) {
  const items = Children.toArray(children);
  return (
    <div className={cn("group/marquee overflow-hidden mask-fade-x", className)}>
      <div
        className={cn(
          "flex w-max",
          reverse ? "animate-marquee-reverse" : "animate-marquee",
          pauseOnHover && "group-hover/marquee:[animation-play-state:paused]",
          trackClassName,
        )}
        style={{ animationDuration: `${duration}s` }}
      >
        <div className="flex shrink-0 items-center">{items}</div>
        <div className="flex shrink-0 items-center" aria-hidden>
          {items}
        </div>
      </div>
    </div>
  );
}
