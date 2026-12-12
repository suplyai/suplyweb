import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { animate, motion, useMotionValue, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { SmartLink } from "@/components/site/primitives";
import { EASE_EXPO } from "@/components/site/motion";
import { cn } from "@/lib/utils";
import { computeSavings, inputsFor, type Assumptions, type LeverId } from "@/savings/model";
import { LOAD_NOUN } from "@/personalisation/commodities";
import { capitalise, commodityLabel, commodityNoun } from "@/personalisation/labels";
import type { PersonalView } from "@/personalisation/resolve";

type Lang = "en" | "es";

/** The carrier at the top of the receipt, as on the freight bill: an icon that is its own coloured tile, or one on white. */
export interface ReceiptCarrier {
  name: string;
  icon: string;
  fill?: boolean;
}

/** Where the savings were found, in the order the journey meets them. */
const ORDER: LeverId[] = ["demurrage", "deductions", "claims", "audit", "carriers", "time"];

const COPY = {
  en: {
    title: "Savings found",
    lines: (mode: "ocean" | "air"): Record<LeverId, string> => ({
      demurrage: mode === "ocean" ? "Demurrage & detention" : "Storage & handling",
      deductions: "Buyer deductions",
      claims: "Cargo claims",
      audit: "Freight overcharges",
      carriers: "Rate negotiations",
      time: "Team time",
    }),
    volume: (n: string, loads: string) => `${n} ${loads} a year`,
    total: "Total a year",
    foot: (noun: string, mode: "ocean" | "air") => `A conservative estimate from typical values for ${noun} by ${mode === "ocean" ? "sea" : "air"}.`,
    own: "Use your own numbers",
  },
  es: {
    title: "Ahorros encontrados",
    lines: (mode: "ocean" | "air"): Record<LeverId, string> => ({
      demurrage: mode === "ocean" ? "Demoras y detenciones" : "Almacenaje y manipulación",
      deductions: "Descuentos del comprador",
      claims: "Reclamos de carga",
      audit: "Sobrecargos de flete",
      carriers: "Negociación de tarifas",
      time: "Tiempo del equipo",
    }),
    volume: (n: string, loads: string) => `${n} ${loads} al año`,
    total: "Total al año",
    foot: (noun: string, mode: "ocean" | "air") => `Una estimación conservadora con valores típicos de ${noun} por ${mode === "ocean" ? "mar" : "aire"}.`,
    own: "Use sus propias cifras",
  },
} as const;

const money = (v: number, lang: Lang) => {
  const s = Math.round(v).toLocaleString("en-US");
  return `US$${lang === "es" ? s.replace(/,/g, ".") : s}`;
};
const count = (v: number, lang: Lang) => {
  const s = Math.round(v).toLocaleString("en-US");
  return lang === "es" ? s.replace(/,/g, ".") : s;
};

export interface JourneyReceiptProps {
  view: PersonalView;
  mode: "ocean" | "air";
  /** The lane's two ends, as the journey names them. */
  from: string;
  to: string;
  carrier: ReceiptCarrier;
  /** Loads a year and any figures the visitor changed: the same numbers as the calculator. */
  savings: { shipments: number; assumptions?: Assumptions };
  /** The company's logo, on a tailored page. */
  mark?: ReactNode;
  lang: Lang;
  reduced: boolean;
  /** How far to tuck up under the journey panel, so the paper feeds out from right beneath the map (px). */
  tuck: number;
}

/**
 * The end of the journey: a receipt of where Suply finds savings on this
 * kind of shipment, printing out from under the map as the page scrolls on.
 * It's worked out with the calculator's own conservative model, from the
 * visitor's cargo and mode (their own loads a year and figures, where they
 * gave them), with the carrier at the top as on the freight bill. The total
 * counts up once the receipt has printed.
 */
export function JourneyReceipt({ view, mode, from, to, carrier, savings, mark, lang, reduced, tuck }: JourneyReceiptProps) {
  const c = COPY[lang];
  const result = useMemo(
    () => computeSavings(inputsFor(view.commodity, view.mode, savings.shipments, savings.assumptions)),
    [view.commodity, view.mode, savings.shipments, savings.assumptions],
  );
  const labels = c.lines(mode);
  const who = view.company?.name ?? capitalise(commodityLabel(view, lang));
  const volume = c.volume(count(savings.shipments, lang), LOAD_NOUN[mode].many[lang]);

  // The paper feeds out of the slot as the slot rises up the screen.
  const clipRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: fed } = useScroll({ target: clipRef, offset: ["start end", "start 0.25"] });
  const y = useTransform(fed, [0, 1], ["-100%", "0%"]);

  // Once it has printed, the total counts up; scrolling back up resets it for next time.
  const shown = useMotionValue(reduced ? result.total : 0);
  const totalText = useTransform(shown, (v) => money(v, lang));
  const totalOpacity = useMotionValue(reduced ? 1 : 0);
  const counted = useRef(reduced);
  const run = useRef<ReturnType<typeof animate> | null>(null);
  useMotionValueEvent(fed, "change", (v) => {
    if (reduced) return;
    if (v >= 0.9 && !counted.current) {
      counted.current = true;
      totalOpacity.set(1);
      run.current?.stop();
      run.current = animate(shown, result.total, { duration: 1.4, ease: EASE_EXPO });
    } else if (v < 0.2 && counted.current) {
      counted.current = false;
      run.current?.stop();
      shown.set(0);
      totalOpacity.set(0);
    }
  });
  // A different cargo, mode or volume reprints the figure.
  useEffect(() => {
    if (reduced || counted.current) {
      run.current?.stop();
      shown.set(result.total);
    }
  }, [result.total, reduced, shown]);

  const paper = (
    <div className="edge-zigzag bg-white px-5 pb-10 pt-6 sm:px-7 sm:pt-7">
      <div className="flex flex-col items-center text-center">
        <span
          className={cn(
            "flex h-11 w-11 items-center justify-center overflow-hidden rounded-[0.75rem]",
            !carrier.fill && "bg-white ring-1 ring-inset ring-gray-20",
          )}
        >
          <img src={carrier.icon} alt="" width={44} height={44} className={carrier.fill ? "h-full w-full object-cover" : "h-7 w-7 object-contain"} />
        </span>
        <span className="type-h5 mt-3">{c.title}</span>
        <span className="mt-1 text-[0.875rem] text-gray-50">
          {carrier.name} · {from} → {to}
        </span>
      </div>
      <div className="mt-5 flex items-center justify-between gap-4 border-t border-dashed border-gray-30 pt-4 text-[0.8125rem] text-gray-60 sm:text-[0.875rem]">
        <span className="flex min-w-0 items-center gap-2">
          {mark}
          <span className="truncate text-ink">{who}</span>
        </span>
        <span className="shrink-0">{volume}</span>
      </div>
      <ul className="mt-4 border-y border-dashed border-gray-30 py-2">
        {ORDER.map((id) => (
          <li key={id} className="flex items-baseline justify-between gap-4 py-2.5">
            <span className="text-[0.9375rem] text-ink">{labels[id]}</span>
            <span className="shrink-0 text-[0.9375rem] tabular-nums text-ink">{money(result.levers[id], lang)}</span>
          </li>
        ))}
      </ul>
      <div className="flex items-end justify-between gap-4 border-b-2 border-ink pb-5 pt-6">
        <span className="pb-1 text-[0.9375rem] text-ink">{c.total}</span>
        <motion.span
          style={{ opacity: totalOpacity }}
          className="text-[2.25rem] leading-none tracking-[-0.03em] tabular-nums transition-opacity duration-500 sm:text-[2.75rem]"
        >
          {totalText}
        </motion.span>
      </div>
      <p className="mt-5 text-center text-[0.8125rem] leading-relaxed text-gray-60 sm:text-[0.875rem]">
        {c.foot(commodityNoun(view, lang), mode)}{" "}
        <SmartLink href="/calculator" className="font-medium text-ink underline decoration-gray-30 underline-offset-4 hover:decoration-ink">
          {c.own}
        </SmartLink>
      </p>
    </div>
  );

  if (reduced) {
    return (
      <div className="container-x mt-8 flex justify-center">
        <div className="w-full max-w-[27rem] drop-shadow-[0_16px_18px_rgb(7_7_7/0.12)]">{paper}</div>
      </div>
    );
  }

  return (
    // Lined up with the journey panel once it's pinned: under its map, with the outcomes column beside it on wide screens.
    <div style={{ marginTop: -tuck }} className="relative mx-auto w-[calc(100%-16px)] lg:flex lg:w-[min(100%-48px,2240px)] lg:gap-3 lg:px-3">
      <div aria-hidden className="hidden shrink-0 lg:block lg:w-[27rem] xl:w-[31rem] 2xl:w-[33rem]" />
      <div className="flex min-w-0 flex-1 justify-center">
        {/* On a phone the paper sits a little inside the slot, which spans the panel's width. */}
        <div className="w-full max-w-[27rem] px-3 sm:px-0">
          {/* The printer's mouth, right under the map */}
          <div aria-hidden className="relative z-10 -mx-3 h-4 rounded-b-[1rem] bg-ink shadow-[0_10px_20px_-12px_rgb(7_7_7/0.6)]">
            <span className="absolute inset-x-4 bottom-1 h-1 rounded-full bg-black" />
          </div>
          {/* Wider than the paper, so its shadow fades out before the edge */}
          <div ref={clipRef} className="relative -mx-3 overflow-hidden px-3 pb-10 sm:-mx-6 sm:px-6">
            <motion.div style={{ y }} className="drop-shadow-[0_16px_18px_rgb(7_7_7/0.14)]">
              {paper}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
