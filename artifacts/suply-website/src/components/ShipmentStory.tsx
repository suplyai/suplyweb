import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { Check } from "lucide-react";
import { useLang } from "../i18n/LangContext";
import { cn } from "@/lib/utils";
import { EASE, EASE_EXPO } from "@/components/site/motion";
import { Arrow } from "@/components/site/primitives";
import { StageBody } from "./home/ShipmentStoryScene";
import "./home/shipment-story.css";

/** A step in a stage's chain: plain text, or text with a logo. */
export type StoryChainItem = string | { text: string; icon?: string; mark?: boolean };

export interface StoryStage {
  num: string;
  tab: string;
  title: string;
  short: string;
  chainLabel: string;
  chain: StoryChainItem[];
  takeaway: string;
}

export interface StoryContent {
  headline: string;
  stages: StoryStage[];
  outcomesLabel: string;
  outcomes: string[];
}

export const chainText = (item: StoryChainItem) => (typeof item === "string" ? item : item.text);

/** The site's own story, with carrier logos on the comparison steps. */
function defaultStory(story: StoryContent): StoryContent {
  const icons: Record<number, string> = { 2: "/maersk-favicon.png", 3: "/msc-favicon.png" };
  return {
    ...story,
    stages: story.stages.map((st, i) =>
      i === 2 ? { ...st, chain: st.chain.map((item, j) => (icons[j] ? { text: chainText(item), icon: icons[j] } : item)) } : st,
    ),
  };
}

/** Scroll, in viewport heights, that each stage holds the screen for on desktop. */
const STAGE_SCROLL_VH = 45;
const OUTCOME_MS = 2200;

/** The fill on a desktop tab: how far the visitor has scrolled through that stage. */
function TabFill({ progress, i, n, done }: { progress: MotionValue<number>; i: number; n: number; done: boolean }) {
  const scaleX = useTransform(progress, (p) => Math.min(1, Math.max(0, p * n - i)));
  return (
    <motion.span
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 origin-left", done ? "bg-sage-10" : "bg-sage-20")}
      style={{ scaleX }}
    />
  );
}

/** A desktop stage in the shared panel cell, its card drifting through the stage's stretch of scroll. */
function StagePane({
  stage,
  i,
  n,
  active,
  progress,
  chainIcon,
  reduceMotion,
}: {
  stage: StoryStage;
  i: number;
  n: number;
  active: number;
  progress: MotionValue<number>;
  chainIcon: (item: StoryChainItem) => ReactNode;
  reduceMotion: boolean;
}) {
  const drift = useTransform(progress, (p) => (reduceMotion ? 0 : (0.5 - Math.min(1, Math.max(0, p * n - i))) * 28));
  const isActive = active === i;
  return (
    <motion.div
      className={cn("[grid-area:1/1]", !isActive && "pointer-events-none")}
      aria-hidden={!isActive}
      initial={false}
      animate={{ opacity: isActive ? 1 : 0, y: isActive || reduceMotion ? 0 : 12 }}
      transition={{ duration: reduceMotion ? 0 : 0.35, ease: EASE }}
    >
      <StageBody stage={stage} index={i} chainIcon={chainIcon} reveal={isActive ? "active" : "inactive"} drift={drift} />
    </motion.div>
  );
}

/**
 * Analyze, audit, compare, claim. Pass `story` for tailored content and
 * `mark` for the company's logo on the steps that carry `mark: true`.
 * `cta` replaces the assessment link under the outcomes; `backdrop` fades
 * the visitor's own product in behind them.
 *
 * The stages follow the visitor's scroll, never a timer. On desktop the tabs
 * and panel stay pinned while the page scrolls through the four stages; on
 * smaller screens the four stages are stacked.
 */
export function ShipmentStory({
  story,
  mark,
  cta,
  backdrop,
}: { story?: StoryContent; mark?: ReactNode; cta?: ReactNode; backdrop?: string | null } = {}) {
  const { t, lang } = useLang();
  const s = useMemo(() => story ?? defaultStory(t.story), [story, t.story]);
  const n = s.stages.length;
  const listLabel = s.headline.replace(/\n/g, " ");
  const [active, setActive] = useState(0);
  const reduceMotion = Boolean(useReducedMotion());
  const trackRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const progress = useMotionValue(0);
  const { scrollY } = useScroll();

  const chainIcon = (item: StoryChainItem) => {
    if (typeof item === "string") return null;
    if (item.mark && mark) return <span className="inline-flex shrink-0">{mark}</span>;
    if (item.icon) return <img src={item.icon} alt="" className="h-7 w-7 shrink-0 object-contain" />;
    return null;
  };

  /** Where the visitor is in the pinned stretch: 0 as it pins, 1 as it lets go. */
  const measure = useCallback(() => {
    const track = trackRef.current;
    const pin = pinRef.current;
    if (!track || !pin || track.offsetParent === null) return null;
    const rect = track.getBoundingClientRect();
    const top = parseFloat(getComputedStyle(pin).top) || 0;
    const pinned = Math.max(1, rect.height - pin.offsetHeight);
    return { rect, top, pinned };
  }, []);

  const update = useCallback(() => {
    const m = measure();
    if (!m) return;
    const q = Math.min(1, Math.max(0, (m.top - m.rect.top) / m.pinned));
    progress.set(q);
    setActive(Math.min(n - 1, Math.floor(q * n)));
  }, [measure, progress, n]);

  useMotionValueEvent(scrollY, "change", update);
  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [update]);

  /** A tab click scrolls to that stage rather than switching it, so the scroll and the stage never disagree. */
  const goToStage = (i: number) => {
    const m = measure();
    if (!m) return;
    const target = window.scrollY + m.rect.top - m.top + ((i + 0.08) / n) * m.pinned;
    window.scrollTo({ top: Math.ceil(target), behavior: reduceMotion ? "auto" : "smooth" });
  };

  return (
    <div className="story-breakout w-full lg:w-auto">
      {/* Desktop: pinned while the page scrolls through the stages */}
      <div ref={trackRef} className="relative mb-20 hidden lg:block">
        <div ref={pinRef} className="sticky z-10" style={{ top: "max(6.5rem, calc(50vh - 21rem))" }}>
          <div className="relative mb-4 grid grid-cols-4 gap-4" role="tablist" aria-label={listLabel}>
            {s.stages.map((st, i) => {
              const isActive = active === i;
              const done = i < active;
              return (
                <button
                  key={st.num}
                  type="button"
                  role="tab"
                  id={`shipment-story-tab-${i}`}
                  aria-selected={isActive}
                  aria-controls="shipment-story-panel"
                  onClick={() => goToStage(i)}
                  className={cn(
                    "relative flex min-h-[4.5rem] items-center gap-4 overflow-hidden rounded-2xl border bg-white px-5 py-4 text-left transition-[border-color,box-shadow] duration-300 ease-brand",
                    isActive ? "border-ink shadow-[0_18px_40px_-24px_rgba(7,7,7,0.35)]" : "border-gray-20 hover:border-gray-40",
                  )}
                >
                  <TabFill progress={progress} i={i} n={n} done={done} />
                  <span
                    aria-hidden
                    className={cn(
                      "relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-sm tabular-nums transition-colors duration-300",
                      isActive ? "border-ink bg-ink text-white" : done ? "border-transparent bg-sage-50 text-white" : "border-gray-30 text-gray-50",
                    )}
                  >
                    {done ? <Check className="h-4 w-4" strokeWidth={2.5} /> : i + 1}
                  </span>
                  <span
                    className={cn(
                      "relative min-w-0 text-[1.25rem] leading-tight tracking-[-0.02em] transition-colors duration-300",
                      isActive || done ? "text-ink" : "text-gray-50",
                    )}
                  >
                    {st.tab}
                  </span>
                </button>
              );
            })}
          </div>

          <div
            id="shipment-story-panel"
            role="tabpanel"
            aria-labelledby={`shipment-story-tab-${active}`}
            className="story-panel surface-panel relative grid overflow-hidden bg-sage-20 px-10 py-10 xl:px-14 xl:py-12"
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(90%_70%_at_100%_0%,rgba(255,255,255,0.55),transparent_62%)]"
            />
            {/* Every stage sits in the same cell, so the panel keeps the height of the tallest and never jumps. */}
            {s.stages.map((st, i) => (
              <StagePane
                key={st.num}
                stage={st}
                i={i}
                n={n}
                active={active}
                progress={progress}
                chainIcon={chainIcon}
                reduceMotion={reduceMotion}
              />
            ))}
          </div>
        </div>
        {/* The scroll the stages play out over */}
        <div aria-hidden style={{ height: `${n * STAGE_SCROLL_VH}vh` }} />
      </div>

      {/* Phones and tablets: the four stages, one after another */}
      <ol className="mb-14 space-y-4 lg:hidden" aria-label={listLabel}>
        {s.stages.map((st, i) => (
          <li key={st.num} className="surface-panel bg-sage-20 p-5 sm:p-8">
            <p className="mb-6 flex items-center gap-3 text-[1.25rem] leading-none tracking-[-0.02em]">
              <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-sm tabular-nums text-white">
                {i + 1}
              </span>
              {st.tab}
            </p>
            <StageBody stage={st} index={i} chainIcon={chainIcon} reveal="inView" />
          </li>
        ))}
      </ol>

      <StoryOutcomes
        label={s.outcomesLabel}
        outcomes={s.outcomes}
        backdrop={backdrop ?? null}
        cta={cta}
        href={lang === "es" ? "/assessment?lang=es" : "/assessment"}
        assessLabel={t.s3.assessLabel}
        assessSub={t.s3.assessSub}
      />
    </div>
  );
}

/**
 * The visitor's own product, soft and muted, fading in over the standard
 * background once the picture arrives. If it never does, the standard
 * background simply stays.
 */
function ProductBackdrop({ src }: { src: string }) {
  const [shown, setShown] = useState<string | null>(null);
  const visible = shown === src;
  return (
    <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden>
      <img
        key={src}
        src={src}
        alt=""
        decoding="async"
        onLoad={() => setShown(src)}
        className="absolute inset-0 h-full w-full object-cover transition-opacity duration-[1600ms] ease-out"
        style={{ opacity: visible ? 1 : 0 }}
      />
      <div
        className="absolute inset-0 bg-gradient-to-b from-ink/60 via-ink/25 to-ink/50 transition-opacity duration-[1600ms] ease-out"
        style={{ opacity: visible ? 1 : 0 }}
      />
    </div>
  );
}

/** The outcomes, one at a time, over the closing image; also used under the journey on the home page. */
export function StoryOutcomes({
  label,
  outcomes,
  backdrop,
  cta,
  href,
  assessLabel,
  assessSub,
}: {
  label: string;
  outcomes: string[];
  backdrop: string | null;
  cta?: ReactNode;
  href: string;
  assessLabel: string;
  assessSub: string;
}) {
  const [i, setI] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!inView) return;
    const id = setInterval(() => setI((n) => (n + 1) % outcomes.length), OUTCOME_MS);
    return () => clearInterval(id);
  }, [inView, outcomes.length]);

  const current = outcomes[i % outcomes.length] ?? "";

  return (
    <div ref={ref} className="surface-panel grain relative isolate overflow-hidden bg-ink text-white">
      <motion.img
        src="/outcome_bg.webp"
        alt=""
        aria-hidden
        className="absolute inset-0 -z-20 h-full w-full object-cover"
        initial={reduceMotion ? false : { scale: 1.12 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 2.2, ease: EASE_EXPO }}
      />
      <div aria-hidden className="absolute inset-0 -z-20 bg-gradient-to-b from-ink/35 via-ink/10 to-ink/55" />
      {backdrop && <ProductBackdrop src={backdrop} />}

      <div className="flex flex-col items-center px-3 py-14 text-center sm:px-5 md:px-10 md:py-20 lg:py-24">
        <ul className="sr-only" aria-label={label}>
          {outcomes.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>
        <div
          aria-hidden
          className="relative h-[2.3em] w-full overflow-hidden text-[clamp(2.125rem,7vw,4.5rem)] leading-[1.05] tracking-[-0.035em] lg:h-[1.2em]"
        >
          <AnimatePresence initial={false}>
            <motion.span
              key={current}
              className="absolute inset-0 flex items-center justify-center text-balance [text-shadow:0_2px_28px_rgba(0,0,0,0.45)] lg:whitespace-nowrap"
              // The longer outcomes ("Stronger customer relationships.") step down a size so they stay on one line.
              style={{ fontSize: `${Math.min(1, 26 / Math.max(1, current.length))}em` }}
              initial={reduceMotion ? { opacity: 0 } : { y: "105%", opacity: 0 }}
              animate={{ y: "0%", opacity: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { y: "-105%", opacity: 0 }}
              transition={{ duration: reduceMotion ? 0.3 : 0.75, ease: EASE_EXPO }}
            >
              {current}
            </motion.span>
          </AnimatePresence>
        </div>

        <div className="mt-10 flex w-full justify-center md:mt-12">
          {cta ?? (
            <a
              href={href}
              className="glass group flex w-full max-w-[22rem] items-center gap-4 rounded-2xl p-2.5 pr-3 text-left transition-colors duration-300 hover:bg-white/[0.16] md:w-auto md:max-w-none md:pr-4"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-ink">
                <svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden>
                  <path d="M2 13L6 9M6 9L8 11L13 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="12.5" cy="3.8" r="1.5" fill="currentColor" />
                </svg>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[0.9375rem] font-medium leading-snug">{assessLabel}</span>
                <span className="block text-sm leading-snug text-white/70">{assessSub}</span>
              </span>
              <span className="icon-btn icon-btn-light ml-1 h-11 w-11 group-hover:translate-x-0.5">
                <Arrow className="h-3.5 w-3.5" />
              </span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
