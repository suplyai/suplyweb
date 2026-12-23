import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { CheckIcon } from "@/components/site/primitives";
import { PaperShadow } from "@/components/site/PaperShadow";
import { CountUp, EASE_EXPO, Reveal } from "@/components/site/motion";
import { cn } from "@/lib/utils";

/**
 * The report's three figures, each drawn from its own text: the two lots on
 * the cover, the days between cut and sailing, and Lot B's settlement. The
 * banana example is illustrative, so the money figures carry that label.
 */

/* ---------------------------------------------------------------------------
 * The cover: two lots, the same ship, both temperature charts in range, one
 * payment short. Its animation runs from the prerendered HTML (CSS, not
 * script), so it plays on first paint and stays still for reduced motion.
 * ------------------------------------------------------------------------- */

/** The agreed range's floor and ceiling, as a share of the chart's height from the top. */
const RANGE_TOP = 20;
const RANGE_BOTTOM = 80;

/** Readings across the voyage, as a share of the agreed range: 0 its floor, 1 its ceiling. */
const LOTS = [
  {
    name: "Lot A",
    readings: [0.5, 0.54, 0.51, 0.46, 0.49, 0.6, 0.52, 0.48, 0.45, 0.5, 0.55, 0.51, 0.47, 0.5, 0.58, 0.5],
    paid: true,
  },
  {
    name: "Lot B",
    readings: [0.47, 0.5, 0.55, 0.5, 0.44, 0.48, 0.53, 0.61, 0.5, 0.46, 0.5, 0.54, 0.49, 0.45, 0.51, 0.52],
    paid: false,
  },
] as const;

const yOf = (v: number) => RANGE_BOTTOM - v * (RANGE_BOTTOM - RANGE_TOP);

/** A smooth line through the points (Catmull-Rom as cubic Béziers). */
function smoothPath(points: [number, number][]) {
  const f = (n: number) => n.toFixed(2);
  let d = `M${f(points[0][0])},${f(points[0][1])}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    d += ` C${f(p1[0] + (p2[0] - p0[0]) / 6)},${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)},${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])},${f(p2[1])}`;
  }
  return d;
}

function LotCard({ lot, index }: { lot: (typeof LOTS)[number]; index: number }) {
  const points = lot.readings.map((v, i, all): [number, number] => [(i / (all.length - 1)) * 100, yOf(v)]);
  const last = points[points.length - 1];
  const draw = 0.6 + index * 0.3;
  return (
    <div className="rounded-[1.5rem] bg-white p-5 ring-1 ring-inset ring-gray-20 md:p-6">
      <p className="type-h5">{lot.name}</p>
      <div className="relative mt-3 h-28 sm:h-32 md:h-36">
        <div
          className="absolute inset-x-0 rounded-[0.375rem] border-y border-dashed border-sage-30 bg-sage-10"
          style={{ top: `${RANGE_TOP}%`, bottom: `${100 - RANGE_BOTTOM}%` }}
          aria-hidden
        />
        <span className="absolute left-2.5 mt-1.5 text-[0.75rem] leading-none text-sage-50" style={{ top: `${RANGE_TOP}%` }}>
          Agreed range
        </span>
        <div className="report-draw absolute inset-0" style={{ animationDelay: `${draw}s` }} aria-hidden>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full overflow-visible">
            <path
              d={smoothPath(points)}
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              className="text-ink"
            />
          </svg>
          <span
            className="absolute right-0 h-2.5 w-2.5 -translate-y-1/2 translate-x-1/2 rounded-full bg-ink ring-[3px] ring-white"
            style={{ top: `${last[1]}%` }}
          />
        </div>
      </div>
      <div className="mt-2 flex justify-between text-[0.75rem] leading-none text-gray-50">
        <span>Ecuador</span>
        <span>Rotterdam</span>
      </div>
      <p className="mt-5 flex items-center gap-2 border-t border-gray-20 pt-4 text-[0.875rem] leading-snug text-gray-60">
        <CheckIcon className="text-signal-deep" />
        Every reading within the agreed range
      </p>
      <div
        className={cn(
          "report-land mt-3 flex items-center justify-between gap-3 rounded-[0.875rem] px-3.5 py-3 text-[0.9375rem] leading-snug",
          lot.paid ? "bg-gray-5 text-ink" : "bg-error-light text-error-deep",
        )}
        style={{ animationDelay: `${draw + 1.55}s` }}
      >
        <span className={lot.paid ? "text-gray-60" : undefined}>Payment</span>
        {lot.paid ? (
          <span className="inline-flex items-center gap-1.5 font-medium">
            <CheckIcon className="text-signal-deep" />
            Paid in full
          </span>
        ) : (
          <span className="font-medium tabular-nums">US$4,000 deducted</span>
        )}
      </div>
    </div>
  );
}

export function TwoLots() {
  return (
    <figure className="report-land rounded-[2rem] bg-gray-5 p-3 sm:p-4 md:p-5" style={{ animationDelay: "0.15s" }}>
      <figcaption className="flex flex-col gap-1 px-2 pb-3 pt-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6 sm:px-3 md:pb-4">
        <p className="text-[0.9375rem] leading-snug text-ink">Two containers of bananas from Ecuador, on the same ship to Rotterdam</p>
        <p className="shrink-0 text-[0.8125rem] leading-snug text-gray-50">Illustrative figures, not customer results</p>
      </figcaption>
      <p className="sr-only">
        Every temperature reading in both containers was within the agreed range. The buyer paid in full for Lot A and deducted US$4,000 from Lot B.
      </p>
      <div className="grid gap-3 md:grid-cols-2 md:gap-4" aria-hidden="true">
        {LOTS.map((lot, i) => (
          <LotCard key={lot.name} lot={lot} index={i} />
        ))}
      </div>
    </figure>
  );
}

/* ---------------------------------------------------------------------------
 * From the cut to the sailing: Lot B cut on Monday, Lot A on Wednesday, both
 * on Friday's ship, so Lot B left with 48 more hours off the plant.
 * ------------------------------------------------------------------------- */

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
/** Where each day falls along the track, Monday to Friday. */
const at = (day: number) => `${(day / (DAYS.length - 1)) * 100}%`;

function Track({ children }: { children: ReactNode }) {
  return (
    <span className="relative block h-8">
      {DAYS.map((d, i) => (
        <span key={d} className="absolute inset-y-0 w-px bg-gray-20" style={{ left: at(i) }} />
      ))}
      {children}
    </span>
  );
}

export function CutToSail() {
  const reduced = useReducedMotion();
  const grow = (delay: number) => (reduced ? { duration: 0 } : { duration: 0.9, delay, ease: EASE_EXPO });
  const bar = "absolute inset-y-1 origin-left rounded-[0.375rem]";
  const view = { once: true, margin: "0px 0px -15% 0px" } as const;
  return (
    <Reveal as="figure" className="my-10 overflow-hidden rounded-[1.5rem] ring-1 ring-inset ring-gray-20 md:my-12">
      <figcaption className="border-b border-gray-20 bg-gray-5 px-5 py-4 text-[0.9375rem] font-medium leading-snug text-ink md:px-6">
        From the cut to the sailing
      </figcaption>
      <div className="px-5 pb-6 pt-5 md:px-6 md:pb-7">
        <p className="sr-only">
          Lot B was cut on Monday and Lot A on Wednesday. Both sailed on Friday, so Lot B left Ecuador with an extra 48 hours off the plant.
        </p>
        <div aria-hidden className="grid gap-x-5 gap-y-2 md:grid-cols-[10.5rem_1fr] md:items-center md:gap-y-3">
          <span className="hidden md:block" />
          <span className="relative block h-3 text-[0.75rem] leading-none text-gray-50">
            {DAYS.map((d, i) => (
              <span
                key={d}
                className="absolute top-0"
                style={{ left: at(i), transform: i === 0 ? undefined : i === DAYS.length - 1 ? "translateX(-100%)" : "translateX(-50%)" }}
              >
                {d}
              </span>
            ))}
          </span>

          <span className="mt-3 text-[0.875rem] leading-snug text-ink md:mt-0">
            Lot B <span className="text-gray-50">cut Monday</span>
          </span>
          <Track>
            <motion.span
              className={cn(bar, "flex items-center overflow-hidden whitespace-nowrap bg-ink px-2.5 text-[0.75rem] font-medium text-white")}
              style={{ left: at(0), width: "50%" }}
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={view}
              transition={grow(0.15)}
            >
              48 extra hours
            </motion.span>
            <motion.span
              className={cn(bar, "bg-gray-30")}
              style={{ left: at(2), width: "50%" }}
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={view}
              transition={grow(0.7)}
            />
          </Track>

          <span className="mt-3 text-[0.875rem] leading-snug text-ink md:mt-0">
            Lot A <span className="text-gray-50">cut Wednesday</span>
          </span>
          <Track>
            <motion.span
              className={cn(bar, "bg-gray-30")}
              style={{ left: at(2), width: "50%" }}
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={view}
              transition={grow(0.7)}
            />
          </Track>

          <span className="hidden md:block" />
          <span className="mt-1 block text-right text-[0.8125rem] leading-snug text-gray-60">Both sailed Friday</span>
        </div>
      </div>
    </Reveal>
  );
}

/* ---------------------------------------------------------------------------
 * Lot B's settlement, as a receipt: what the buyer deducted, the loss both
 * sides agreed, and what reached the bank. An estimate stays out of the total.
 * ------------------------------------------------------------------------- */

const SETTLEMENT: { label: string; sub?: string; value: string; over?: boolean }[] = [
  { label: "Deducted by the buyer", value: "US$4,000", over: true },
  { label: "Affected cartons at inspection", value: "400" },
  { label: "Sold for less, per carton", value: "US$3" },
  { label: "Credit agreed", sub: "Agreed by both sides as the full loss", value: "US$1,200" },
];

export function Settlement() {
  return (
    <Reveal as="figure" className="my-12 rounded-[1.75rem] bg-gray-5 px-3 pb-6 pt-8 sm:px-8 sm:pb-8 sm:pt-10 md:my-14">
      <p className="sr-only">
        Lot B’s settlement in Rotterdam, after the inspection. The buyer deducted US$4,000. The inspection found 400 affected cartons, which sold for US$3 less
        each, and both sides agreed a US$1,200 credit as the full loss. The buyer paid the exporter the remaining US$2,800: the recovery figure. Any saving from an
        earlier inspection is an estimate, and is kept out of it. Illustrative figures, not customer results.
      </p>
      <div className="mx-auto w-full max-w-[30rem]" aria-hidden="true">
        <PaperShadow>
          <div className="edge-zigzag bg-white px-5 pb-10 pt-6 sm:px-8 sm:pt-8">
            <div className="text-center">
              <p className="type-h5">Lot B settlement</p>
              <p className="mt-1 text-[0.875rem] text-gray-50">Rotterdam, after the inspection</p>
            </div>
            <ul className="mt-5 border-y border-dashed border-gray-30 py-2">
              {SETTLEMENT.map((r) => (
                <li
                  key={r.label}
                  className={cn("-mx-2.5 flex items-start justify-between gap-4 rounded-[0.75rem] px-2.5 py-3 sm:-mx-3 sm:px-3", r.over && "bg-error-light")}
                >
                  <span className="min-w-0">
                    <span className={cn("block text-[0.9375rem] leading-snug", r.over ? "font-medium text-error-deep" : "text-ink")}>{r.label}</span>
                    {r.sub && <span className="mt-1 block text-[0.8125rem] leading-snug text-gray-60">{r.sub}</span>}
                  </span>
                  <span className={cn("shrink-0 text-[0.9375rem] leading-snug tabular-nums", r.over ? "font-medium text-error-deep" : "text-ink")}>
                    {r.value}
                  </span>
                </li>
              ))}
            </ul>
            <div className="flex flex-col gap-3 border-b-2 border-ink pb-5 pt-6 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
              <span className="sm:pb-1">
                <span className="block text-[0.9375rem] text-ink">Paid to the exporter</span>
                <span className="mt-0.5 block text-[0.8125rem] text-gray-60">In the bank: the recovery figure</span>
              </span>
              <CountUp
                value="US$2,800"
                className="shrink-0 self-end text-[2.25rem] leading-none tracking-[-0.03em] tabular-nums sm:self-auto sm:text-[2.75rem]"
              />
            </div>
            <div className="mt-4 flex items-start justify-between gap-4 text-[0.875rem] leading-snug text-gray-60">
              <span>Saving from an earlier inspection</span>
              <span className="shrink-0 text-right">An estimate, kept out</span>
            </div>
            <p className="mt-6 text-center text-[0.8125rem] leading-relaxed text-gray-50">Illustrative figures, not customer results</p>
          </div>
        </PaperShadow>
      </div>
    </Reveal>
  );
}
