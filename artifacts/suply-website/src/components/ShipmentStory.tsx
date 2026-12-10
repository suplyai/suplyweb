import React from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
  type Variants,
} from "framer-motion";
import {
  ArrowUpRight,
  BadgeDollarSign,
  Check,
  Clock,
  Flag,
  GitCompareArrows,
  Package,
  PackageX,
  Receipt,
  Route,
  Scale,
  ScanSearch,
  Send,
  ShieldCheck,
  Target,
  Thermometer,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import { useLang } from "../i18n/LangContext";

/**
 * The visitor's own product, soft and muted, fading in over the standard
 * background once the picture arrives. If it never does, the standard
 * background simply stays.
 */
function ProductBackdrop({ src }: { src: string }) {
  const [shown, setShown] = React.useState<string | null>(null);
  const visible = shown === src;
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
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
        className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(10,10,10,0.62)_0%,rgba(10,10,10,0.3)_34%,rgba(10,10,10,0.18)_68%,rgba(10,10,10,0.45)_100%)] transition-opacity duration-[1600ms] ease-out"
        style={{ opacity: visible ? 1 : 0 }}
      />
    </div>
  );
}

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

const chainText = (item: StoryChainItem) => (typeof item === "string" ? item : item.text);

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

/** The mint fill on a desktop tab: how far the visitor has scrolled through that stage. */
function TabFill({ progress, i, n, done }: { progress: MotionValue<number>; i: number; n: number; done: boolean }) {
  const scaleX = useTransform(progress, (p) => Math.min(1, Math.max(0, p * n - i)));
  return (
    <motion.span
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 origin-left bg-suply-mint ${done ? "opacity-50" : ""}`}
      style={{ scaleX }}
    />
  );
}

/** An icon for each step of the timeline stages, in chain order (Compare has its own layout). */
const STEP_ICONS: Record<number, LucideIcon[]> = {
  0: [Package, Route, Clock, Thermometer, Target],
  1: [Receipt, GitCompareArrows, ScanSearch, Flag, BadgeDollarSign],
  3: [PackageX, Scale, ShieldCheck, Send],
};
/** The step that went wrong in each timeline: the excursion, the flagged charge. */
const ALERT_STEP: Record<number, number> = { 0: 3, 1: 3 };
const ALERT = "#e0611a";

type Reveal = Variants;

/** The last step of every stage: what Suply hands back. */
function ResultBanner({ text, Icon, reveal }: { text: string; Icon: LucideIcon; reveal: Reveal }) {
  return (
    <motion.div variants={reveal} className="mt-4 flex items-center gap-4 rounded-[14px] bg-suply-black px-5 py-4 text-suply-white">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-suply-mint text-suply-black">
        <Icon className="h-5 w-5" strokeWidth={2.2} />
      </span>
      <span className="text-[15px] font-semibold leading-[1.4] lg:text-[16px]">{text}</span>
    </motion.div>
  );
}

/** Analyze, audit and claim: the steps as a timeline, ending in the result. */
function Timeline({
  stage,
  index,
  chainIcon,
  reveal,
}: {
  stage: StoryStage;
  index: number;
  chainIcon: (item: StoryChainItem) => React.ReactNode;
  reveal: Reveal;
}) {
  const icons = STEP_ICONS[index] ?? [];
  const last = stage.chain.length - 1;
  const steps = stage.chain.slice(0, last);
  return (
    <>
      <ol className="relative">
        <span aria-hidden="true" className="absolute bottom-[30px] left-[19px] top-[30px] w-[2px] bg-suply-black/10" />
        {steps.map((item, j) => {
          const text = chainText(item);
          const Icon = icons[j];
          const logo = chainIcon(item);
          const alert = ALERT_STEP[index] === j;
          return (
            <motion.li key={text} variants={reveal} className="relative flex items-center gap-4 py-2.5">
              <span
                className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full ${
                  logo ? "bg-suply-white ring-1 ring-suply-black/10" : alert ? "text-suply-white" : "bg-suply-mint text-suply-black"
                }`}
                style={alert && !logo ? { background: ALERT, boxShadow: `0 0 0 4px ${ALERT}33` } : undefined}
                aria-hidden="true"
              >
                {logo ?? (Icon ? <Icon className="h-[18px] w-[18px]" strokeWidth={2} /> : null)}
              </span>
              <span className="text-[15px] font-medium leading-[1.4] text-suply-black/85 lg:text-[16px]" style={alert ? { color: "#c24e0f" } : undefined}>
                {text}
              </span>
            </motion.li>
          );
        })}
      </ol>
      <ResultBanner text={chainText(stage.chain[last])} Icon={icons[last] ?? Check} reveal={reveal} />
    </>
  );
}

/** Compare: the volume and dwell as figures, carriers as bars on a 0–100% scale, then the opportunity. */
function Comparison({
  stage,
  chainIcon,
  reveal,
  reduceMotion,
}: {
  stage: StoryStage;
  chainIcon: (item: StoryChainItem) => React.ReactNode;
  reveal: Reveal;
  reduceMotion: boolean;
}) {
  const last = stage.chain.length - 1;
  const figures: Array<{ value: string; label: string }> = [];
  const bars: Array<{ item: StoryChainItem; name: string; value: number; label: string }> = [];
  const notes: string[] = [];
  stage.chain.slice(0, last).forEach((item) => {
    const text = chainText(item);
    const pct = text.match(/^(.+?):\s*(\d+(?:[.,]\d+)?)\s*%\s*(.*)$/);
    if (pct) return void bars.push({ item, name: pct[1], value: Number(pct[2].replace(",", ".")), label: `${pct[2]}% ${pct[3]}`.trim() });
    const count = text.match(/^(\d[\d.,]*)\s+(.+)$/);
    if (count) return void figures.push({ value: count[1], label: count[2] });
    const hours = text.match(/^(.+?):\s*([+−-]?\d[\d.,]*\s*h)$/);
    if (hours) return void figures.push({ value: hours[2].replace(/\s+/g, " "), label: hours[1] });
    notes.push(text);
  });
  const best = Math.max(0, ...bars.map((b) => b.value));
  return (
    <>
      {figures.length > 0 && (
        <div className="grid grid-cols-2 gap-3">
          {figures.map((f) => (
            <motion.div key={f.label} variants={reveal} className="rounded-[14px] bg-suply-off-white px-5 py-4">
              <p className="font-display text-[34px] font-extrabold leading-none tabular-nums lg:text-[40px]">{f.value}</p>
              <p className="mt-2 text-[13px] leading-[1.35] text-suply-black/60">{f.label}</p>
            </motion.div>
          ))}
        </div>
      )}
      {bars.length > 0 && (
        <div className="mt-6 space-y-4">
          {bars.map((b) => (
            <motion.div key={b.name} variants={reveal}>
              <div className="mb-2 flex items-center justify-between gap-4 text-[15px] font-medium">
                <span className="flex min-w-0 items-center gap-2.5">
                  {chainIcon(b.item)}
                  <span className="truncate">{b.name}</span>
                </span>
                <span className="shrink-0 tabular-nums text-suply-black/70">{b.label}</span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-suply-black/[0.07]">
                <motion.div
                  className={`h-full rounded-full ${b.value === best ? "bg-suply-black" : "bg-suply-black/35"}`}
                  variants={{
                    hidden: { width: reduceMotion ? `${b.value}%` : "0%" },
                    visible: { width: `${b.value}%`, transition: { duration: reduceMotion ? 0 : 0.7, ease: [0.4, 0, 0.2, 1] } },
                  }}
                />
              </div>
            </motion.div>
          ))}
        </div>
      )}
      {notes.map((note) => (
        <motion.p key={note} variants={reveal} className="mt-5 flex items-center gap-3 text-[15px] font-medium leading-[1.4]" style={{ color: "#c24e0f" }}>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-suply-white" style={{ background: ALERT }} aria-hidden="true">
            <TriangleAlert className="h-4 w-4" strokeWidth={2.2} />
          </span>
          {note}
        </motion.p>
      ))}
      <ResultBanner text={chainText(stage.chain[last])} Icon={ArrowUpRight} reveal={reveal} />
    </>
  );
}

/** One stage's content: the framing on the left, a product-style card on the right. */
function StageBody({
  stage,
  index,
  chainIcon,
  reveal,
  drift,
}: {
  stage: StoryStage;
  index: number;
  chainIcon: (item: StoryChainItem) => React.ReactNode;
  /** "active"/"inactive" when the scroll decides (desktop); "inView" when it reveals as it scrolls in (mobile). */
  reveal: "active" | "inactive" | "inView";
  /** Desktop only: the card's gentle drift as the visitor scrolls through the stage. */
  drift?: MotionValue<number>;
}) {
  const reduceMotion = Boolean(useReducedMotion());
  const stepReveal = {
    hidden: { opacity: 0, y: 8 },
    visible: { opacity: 1, y: 0, transition: { duration: reduceMotion ? 0 : 0.3 } },
  };
  const sequenceReveal = {
    hidden: {},
    visible: { transition: { delayChildren: reduceMotion ? 0 : 0.05, staggerChildren: reduceMotion ? 0 : 0.1 } },
  };
  const chainMotion =
    reveal === "inView"
      ? { initial: reduceMotion ? false : ("hidden" as const), whileInView: "visible", viewport: { once: true, amount: 0.2 } }
      : { initial: false as const, animate: reveal === "active" || reduceMotion ? "visible" : "hidden" };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-14 xl:gap-20">
      {/* Left: framing */}
      <div className="relative lg:col-span-5 lg:pt-2">
        <h3 className="mb-5 font-display text-[28px] font-extrabold uppercase leading-[1.02] lg:text-[42px] xl:text-[50px]">{stage.title}</h3>
        <p className="mb-7 max-w-[500px] text-[15px] leading-[1.65] text-suply-black/70 lg:text-[18px]">{stage.short}</p>
        <p className="flex max-w-[500px] items-start gap-3 border-t border-suply-black/15 pt-5 font-sans text-[16px] font-semibold leading-[1.45] text-suply-black lg:text-[18px]">
          <ArrowUpRight className="mt-[2px] h-5 w-5 shrink-0" strokeWidth={2.4} aria-hidden="true" />
          {stage.takeaway}
        </p>
      </div>

      {/* Right: the stage as Suply would show it */}
      <motion.div className="lg:col-span-7" style={drift ? { y: drift } : undefined}>
        <motion.div
          className="rounded-[20px] bg-suply-white p-6 shadow-[0_32px_64px_-32px_rgba(10,10,10,0.35)] ring-1 ring-suply-black/[0.06] sm:p-7 lg:p-8"
          variants={sequenceReveal}
          {...chainMotion}
        >
          <div className="mb-4 flex items-center gap-2.5 border-b border-suply-black/[0.07] pb-4">
            <span className="h-2 w-2 shrink-0 rounded-full bg-suply-black/70" aria-hidden="true" />
            <span className="font-sans text-[14px] font-semibold text-suply-black/60">{stage.chainLabel}</span>
          </div>
          {index === 2 ? (
            <Comparison stage={stage} chainIcon={chainIcon} reveal={stepReveal} reduceMotion={reduceMotion} />
          ) : (
            <Timeline stage={stage} index={index} chainIcon={chainIcon} reveal={stepReveal} />
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}

/** A desktop stage in the shared panel cell, with its card drifting through the stage's stretch of scroll. */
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
  chainIcon: (item: StoryChainItem) => React.ReactNode;
  reduceMotion: boolean;
}) {
  const drift = useTransform(progress, (p) => (reduceMotion ? 0 : (0.5 - Math.min(1, Math.max(0, p * n - i))) * 28));
  return (
    <motion.div
      className={`[grid-area:1/1] ${active === i ? "" : "pointer-events-none"}`}
      aria-hidden={active !== i}
      initial={false}
      animate={{ opacity: active === i ? 1 : 0, y: active === i || reduceMotion ? 0 : 12 }}
      transition={{ duration: reduceMotion ? 0 : 0.3, ease: [0.4, 0, 0.2, 1] }}
    >
      <StageBody stage={stage} index={i} chainIcon={chainIcon} reveal={active === i ? "active" : "inactive"} drift={drift} />
    </motion.div>
  );
}

/**
 * Analyze, audit, compare, claim. Pass `story` for tailored content and
 * `mark` for the company's logo on the steps that carry `mark: true`.
 *
 * The stages follow the visitor's scroll, never a timer. On desktop the
 * tabs and panel stay pinned while the page scrolls through the four stages;
 * on smaller screens the four stages are simply stacked.
 */
export function ShipmentStory({
  story,
  mark,
  cta,
  backdrop,
}: { story?: StoryContent; mark?: React.ReactNode; cta?: React.ReactNode; backdrop?: string | null } = {}) {
  const { t, lang } = useLang();
  const s = React.useMemo(() => story ?? defaultStory(t.story), [story, t.story]);
  const n = s.stages.length;
  const [active, setActive] = React.useState(0);
  const [outcome, setOutcome] = React.useState(0);
  const reduceMotion = Boolean(useReducedMotion());
  const trackRef = React.useRef<HTMLDivElement>(null);
  const pinRef = React.useRef<HTMLDivElement>(null);
  const progress = useMotionValue(0);
  const { scrollY } = useScroll();

  const chainIcon = (item: StoryChainItem) => {
    if (typeof item === "string") return null;
    if (item.mark && mark) return <span className="shrink-0 inline-flex">{mark}</span>;
    if (item.icon) return <img src={item.icon} alt="" className="w-7 h-7 shrink-0 object-contain" />;
    return null;
  };

  /** Where the visitor is in the pinned stretch: 0 as it pins, 1 as it lets go. */
  const measure = React.useCallback(() => {
    const track = trackRef.current;
    const pin = pinRef.current;
    if (!track || !pin || track.offsetParent === null) return null;
    const rect = track.getBoundingClientRect();
    const top = parseFloat(getComputedStyle(pin).top) || 0;
    const pinned = Math.max(1, rect.height - pin.offsetHeight);
    return { rect, top, pinned };
  }, []);

  const update = React.useCallback(() => {
    const m = measure();
    if (!m) return;
    const q = Math.min(1, Math.max(0, (m.top - m.rect.top) / m.pinned));
    progress.set(q);
    setActive(Math.min(n - 1, Math.floor(q * n)));
  }, [measure, progress, n]);

  useMotionValueEvent(scrollY, "change", update);
  React.useEffect(() => {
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

  React.useEffect(() => {
    const id = setInterval(() => setOutcome((i) => (i + 1) % s.outcomes.length), 2200);
    return () => clearInterval(id);
  }, [s.outcomes.length]);

  return (
    <div className="story-breakout w-full lg:w-auto">
      {/* Desktop: pinned while the page scrolls through the stages */}
      <div ref={trackRef} className="relative hidden lg:block mb-20">
        <div ref={pinRef} className="sticky z-10" style={{ top: "max(116px, calc(50vh - 330px))" }}>
          <div className="relative grid grid-cols-4 gap-6 mb-6" role="tablist" aria-label={s.headline}>
            {/* Connecting flow line */}
            <div className="absolute top-1/2 left-[8%] right-[8%] h-px bg-suply-black/15 -z-0 pointer-events-none" aria-hidden="true" />
            {s.stages.map((st, i) => {
              const isActive = active === i;
              return (
                <button
                  key={st.num}
                  type="button"
                  role="tab"
                  id={`shipment-story-tab-${i}`}
                  aria-selected={isActive}
                  aria-controls="shipment-story-panel"
                  onClick={() => goToStage(i)}
                  className={`relative z-10 overflow-hidden flex items-center gap-4 text-left rounded-[14px] border px-6 py-5 cursor-pointer transition-colors duration-300 bg-suply-white text-suply-black ${
                    isActive ? "border-suply-mint" : "border-suply-black/10 hover:border-suply-black/40"
                  }`}
                >
                  <TabFill progress={progress} i={i} n={n} done={i < active} />
                  <span
                    aria-hidden="true"
                    className={`relative z-10 flex items-center justify-center shrink-0 w-9 h-9 rounded-full font-display text-[14px] border transition-colors duration-300 ${
                      isActive
                        ? "bg-suply-black text-suply-white border-suply-black"
                        : i < active
                          ? "bg-suply-black/80 text-suply-white border-transparent"
                          : "border-suply-black/20 text-suply-black/50"
                    }`}
                  >
                    {i < active ? <Check className="h-4 w-4" strokeWidth={3} /> : st.num}
                  </span>
                  <span className="relative z-10 min-w-0 block font-display font-extrabold uppercase text-[21px] leading-[1.1]">{st.tab}</span>
                </button>
              );
            })}
          </div>

          <div
            id="shipment-story-panel"
            role="tabpanel"
            aria-labelledby={`shipment-story-tab-${active}`}
            className="relative grid overflow-hidden rounded-[20px] bg-suply-mint px-12 py-11 text-suply-black xl:px-16 xl:py-12"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(90%_70%_at_100%_0%,rgba(255,255,255,0.6),transparent_62%)]"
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
        <div aria-hidden="true" style={{ height: `${n * STAGE_SCROLL_VH}vh` }} />
      </div>

      {/* Phones and tablets: the four stages, one after another */}
      <ol className="lg:hidden mb-14 space-y-4" aria-label={s.headline}>
        {s.stages.map((st, i) => (
          <li key={st.num} className="rounded-[16px] bg-suply-mint text-suply-black p-6 sm:p-8">
            <p className="mb-5 flex items-center gap-3 font-display font-extrabold uppercase text-[16px] leading-none">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-suply-black font-sans text-[12px] font-semibold text-suply-white">
                {i + 1}
              </span>
              {st.tab}
            </p>
            <StageBody stage={st} index={i} chainIcon={chainIcon} reveal="inView" />
          </li>
        ))}
      </ol>

      {/* Rotating outcomes */}
      <div className="relative overflow-hidden rounded-[16px] bg-suply-white border border-suply-black/10 px-8 py-14 lg:px-12 lg:py-24 flex flex-col items-center text-center">
        <div className="absolute inset-0 bg-[url('/outcome_bg.webp')] bg-cover bg-center" aria-hidden="true" />
        {backdrop && <ProductBackdrop src={backdrop} />}
        <div
          className="relative overflow-hidden w-full mb-9 lg:mb-12 h-[2.3em] lg:h-[1.15em] flex items-center justify-center"
          style={{ fontSize: "clamp(34px, 9vw, 76px)" }}
          aria-live="polite"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={s.outcomes[outcome]}
              className="block w-full text-center font-display font-extrabold uppercase leading-[1.1] text-suply-white whitespace-normal lg:whitespace-nowrap [text-shadow:0_2px_28px_rgba(0,0,0,0.55)]"
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: "0%", opacity: 1 }}
              exit={{ y: "-100%", opacity: 0 }}
              transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
              // The longer outcomes ("Stronger customer relationships.") step down a size so they stay on one line.
              style={{ fontSize: `${Math.min(1, 26 / s.outcomes[outcome].length)}em` }}
            >
              {s.outcomes[outcome]}
            </motion.span>
          </AnimatePresence>
        </div>
        {cta ?? (
        <div className="relative flex flex-col items-center gap-3">
          <a
            href={lang === "es" ? "/assessment?lang=es" : "/assessment"}
            className="inline-flex items-center justify-center bg-suply-white text-suply-black rounded-[8px] px-[28px] py-[14px] font-sans text-[15px] font-medium transition-transform duration-200 hover:scale-[0.98]"
          >
            {t.s3.assessLabel} →
          </a>
          <p className="font-sans text-[13px] text-suply-white/70">{t.s3.assessSub}</p>
        </div>
        )}
      </div>
    </div>
  );
}
