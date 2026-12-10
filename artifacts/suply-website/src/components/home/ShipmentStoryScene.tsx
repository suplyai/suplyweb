import type { ReactNode } from "react";
import { motion, useReducedMotion, type MotionValue, type Variants } from "framer-motion";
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
import { cn } from "@/lib/utils";
import { EASE } from "@/components/site/motion";
import type { StoryChainItem, StoryStage } from "../ShipmentStory";

const chainText = (item: StoryChainItem) => (typeof item === "string" ? item : item.text);

/** An icon for each step of the timeline stages, in chain order (Compare has its own layout). */
const STEP_ICONS: Record<number, LucideIcon[]> = {
  0: [Package, Route, Clock, Thermometer, Target],
  1: [Receipt, GitCompareArrows, ScanSearch, Flag, BadgeDollarSign],
  3: [PackageX, Scale, ShieldCheck, Send],
};
/** The step that went wrong in each timeline: the excursion, the flagged charge. */
const ALERT_STEP: Record<number, number> = { 0: 3, 1: 3 };

type ChainIcon = (item: StoryChainItem) => ReactNode;

/** The last step of every stage: what Suply hands back. */
function ResultBanner({ text, Icon, reveal }: { text: string; Icon: LucideIcon; reveal: Variants }) {
  return (
    <motion.div variants={reveal} className="mt-4 flex items-center gap-4 rounded-2xl bg-ink px-4 py-4 text-white sm:px-5">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-signal text-ink">
        <Icon className="h-5 w-5" strokeWidth={2} aria-hidden />
      </span>
      <span className="text-[0.9375rem] font-medium leading-[1.4] lg:text-base">{text}</span>
    </motion.div>
  );
}

/** Analyze, audit and claim: the steps as a timeline, ending in the result. */
function Timeline({ stage, index, chainIcon, reveal }: { stage: StoryStage; index: number; chainIcon: ChainIcon; reveal: Variants }) {
  const icons = STEP_ICONS[index] ?? [];
  const last = stage.chain.length - 1;
  const steps = stage.chain.slice(0, last);
  return (
    <>
      <ol className="relative flex flex-1 flex-col justify-between">
        <span aria-hidden className="absolute bottom-[1.875rem] left-[1.1875rem] top-[1.875rem] w-px bg-gray-20" />
        {steps.map((item, j) => {
          const text = chainText(item);
          const Icon = icons[j];
          const logo = chainIcon(item);
          const alert = ALERT_STEP[index] === j;
          return (
            <motion.li key={text} variants={reveal} className="relative flex items-center gap-4 py-2.5">
              <span
                aria-hidden
                className={cn(
                  "relative z-10 flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full",
                  logo
                    ? "bg-white ring-1 ring-gray-20"
                    : alert
                      ? "bg-warning text-ink shadow-[0_0_0_4px_rgb(255_162_91/0.25)]"
                      : "bg-sage-10 text-sage-60 ring-1 ring-sage-20",
                )}
              >
                {logo ?? (Icon ? <Icon className="h-[1.125rem] w-[1.125rem]" strokeWidth={1.8} /> : null)}
              </span>
              <span className={cn("text-[0.9375rem] leading-[1.4] lg:text-base", alert ? "font-medium text-warning-deep" : "text-gray-70")}>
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
  chainIcon: ChainIcon;
  reveal: Variants;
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
    <div className="flex flex-1 flex-col">
      <div className="flex-1">
      {figures.length > 0 && (
        <div className="grid grid-cols-2 gap-3">
          {figures.map((f) => (
            <motion.div key={f.label} variants={reveal} className="rounded-2xl bg-gray-5 px-4 py-4 sm:px-5">
              <p className="text-[2rem] leading-none tracking-[-0.04em] tabular-nums lg:text-[2.5rem]">{f.value}</p>
              <p className="mt-2 text-sm leading-[1.35] text-gray-50">{f.label}</p>
            </motion.div>
          ))}
        </div>
      )}
      {bars.length > 0 && (
        <div className="mt-6 space-y-4">
          {bars.map((b) => (
            <motion.div key={b.name} variants={reveal}>
              <div className="mb-2 flex items-center justify-between gap-4 text-[0.9375rem]">
                <span className="flex min-w-0 items-center gap-2.5 font-medium">
                  {chainIcon(b.item)}
                  <span className="truncate">{b.name}</span>
                </span>
                <span className="shrink-0 tabular-nums text-gray-60">{b.label}</span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-gray-10">
                <motion.div
                  className={cn("h-full rounded-full", b.value === best ? "bg-ink" : "bg-gray-30")}
                  variants={{
                    hidden: { width: reduceMotion ? `${b.value}%` : "0%" },
                    visible: { width: `${b.value}%`, transition: { duration: reduceMotion ? 0 : 0.7, ease: EASE } },
                  }}
                />
              </div>
            </motion.div>
          ))}
        </div>
      )}
      {notes.map((note) => (
        <motion.p key={note} variants={reveal} className="mt-5 flex items-center gap-3 text-[0.9375rem] font-medium leading-[1.4] text-warning-deep">
          <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-warning text-ink">
            <TriangleAlert className="h-4 w-4" strokeWidth={2} />
          </span>
          {note}
        </motion.p>
      ))}
      </div>
      <ResultBanner text={chainText(stage.chain[last])} Icon={ArrowUpRight} reveal={reveal} />
    </div>
  );
}

/**
 * One stage of the shipment story: the framing on the left, a product-style
 * card on the right. `reveal` is "active"/"inactive" when the scroll decides
 * (desktop) and "inView" when it reveals as it scrolls in (mobile); `drift`
 * is the card's gentle movement as the visitor scrolls through the stage.
 */
export function StageBody({
  stage,
  index,
  chainIcon,
  reveal,
  drift,
}: {
  stage: StoryStage;
  index: number;
  chainIcon: ChainIcon;
  reveal: "active" | "inactive" | "inView";
  drift?: MotionValue<number>;
}) {
  const reduceMotion = Boolean(useReducedMotion());
  const stepReveal: Variants = {
    hidden: { opacity: 0, y: 8 },
    visible: { opacity: 1, y: 0, transition: { duration: reduceMotion ? 0 : 0.35, ease: EASE } },
  };
  const sequenceReveal: Variants = {
    hidden: {},
    visible: { transition: { delayChildren: reduceMotion ? 0 : 0.05, staggerChildren: reduceMotion ? 0 : 0.09 } },
  };
  const chainMotion =
    reveal === "inView"
      ? { initial: reduceMotion ? false : ("hidden" as const), whileInView: "visible", viewport: { once: true, amount: 0.2 } }
      : { initial: false as const, animate: reveal === "active" || reduceMotion ? "visible" : "hidden" };

  return (
    <div className="relative grid h-full grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12 xl:gap-16">
      <div className="lg:col-span-5 lg:pt-2">
        <h3 className="type-h2 text-balance">{stage.title}</h3>
        <p className="text-l-body mt-5 max-w-[32rem] text-gray-60 lg:mt-6">{stage.short}</p>
        <p className="mt-7 flex max-w-[32rem] items-start gap-3 border-t border-ink/15 pt-5 text-[1.0625rem] font-medium leading-[1.45] lg:text-lg">
          <ArrowUpRight className="mt-[0.15rem] h-5 w-5 shrink-0" strokeWidth={2} aria-hidden />
          {stage.takeaway}
        </p>
      </div>

      {/* On desktop the card fills the panel's height, so every stage's card is the same size. */}
      <motion.div className="flex flex-col lg:col-span-7" style={drift ? { y: drift } : undefined}>
        <motion.div
          className="flex flex-1 flex-col rounded-[1.25rem] bg-white p-5 shadow-[0_32px_64px_-32px_rgba(7,7,7,0.35)] ring-1 ring-ink/[0.05] sm:p-7 lg:p-8"
          variants={sequenceReveal}
          {...chainMotion}
        >
          <p className="mb-4 border-b border-gray-10 pb-4 text-sm text-gray-50">{stage.chainLabel}</p>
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
