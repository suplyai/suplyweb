import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { animate, motion, useMotionValue, useMotionValueEvent, useTransform, type MotionValue } from "framer-motion";
import { SmartLink } from "@/components/site/primitives";
import { EASE_EXPO } from "@/components/site/motion";
import { cn } from "@/lib/utils";
import { inputsFor, type Assumptions } from "@/savings/model";
import { capitalise, commodityLabel, commodityNoun } from "@/personalisation/labels";
import type { PersonalView } from "@/personalisation/resolve";
import { PaperShadow } from "@/components/site/PaperShadow";
import { holdHeader } from "@/components/site/SiteHeader";

type Lang = "en" | "es";
type Mode = "ocean" | "air";

/** The carrier at the top of the receipt, as on the freight bill: an icon that is its own coloured tile, or one on white. */
export interface ReceiptCarrier {
  name: string;
  icon: string;
  fill?: boolean;
}

export type ReceiptKind = "warning" | "fees" | "quality" | "claim" | "learn" | "rates";

/** Something that happened on the journey, worded as the map pins it. */
export interface ReceiptLine {
  kind: ReceiptKind;
  tag: string;
}

/** An overcharge in red, something Suply caught or acted on in ink, settled in sage, anything filed away in quiet grey. */
type Tone = "over" | "flag" | "settled" | "ok";

interface Finding {
  /** How Suply saw it. */
  how: string;
  status: string;
  tone: Tone;
}

const COPY = {
  en: {
    title: "Journey report",
    cargo: "Cargo value",
    found: (mode: Mode, days: { billed: number; left: number }): Record<ReceiptKind, Finding> => ({
      warning:
        mode === "ocean"
          ? { how: "Your team alerted with days still to act", status: "Caught in port", tone: "flag" }
          : { how: "Your team alerted before take-off", status: "Caught on the ground", tone: "flag" },
      rates: { how: "Timed and put down to the carrier", status: "In the meeting pack", tone: "ok" },
      fees: {
        how: `Collected on day ${days.left}, so ${days.billed - days.left} ${days.billed - days.left === 1 ? "day" : "days"} too many`,
        status: "Dispute ready",
        tone: "over",
      },
      quality: { how: "Your buyer saw the same record, so the loss goes to the claim", status: "Settled on the record", tone: "settled" },
      claim: { how: "Damage traced to the carrier's care", status: "Sent in time", tone: "flag" },
      learn: { how: "Where, when and in whose hands it went wrong", status: "In the lane report", tone: "ok" },
    }),
    total: "To recover on this shipment",
    totalSub: (mode: Mode) => (mode === "ocean" ? "Cargo claim and demurrage" : "Cargo claim and storage"),
    foot: (noun: string, mode: Mode) => `Worked out with typical values for ${noun} by ${mode === "ocean" ? "sea" : "air"}.`,
    own: "Use your own numbers",
  },
  es: {
    title: "Informe del trayecto",
    cargo: "Valor de la carga",
    found: (mode: Mode, days: { billed: number; left: number }): Record<ReceiptKind, Finding> => ({
      warning:
        mode === "ocean"
          ? { how: "Su equipo recibió la alerta con días para actuar", status: "Detectado en puerto", tone: "flag" }
          : { how: "Su equipo recibió la alerta antes del despegue", status: "Detectado en tierra", tone: "flag" },
      rates: { how: "Medido y atribuido al transportista", status: "En el paquete para la reunión", tone: "ok" },
      fees: {
        how: `Retirado el día ${days.left}: ${days.billed - days.left} ${days.billed - days.left === 1 ? "día" : "días"} de más`,
        status: "Disputa lista",
        tone: "over",
      },
      quality: { how: "Su comprador vio el mismo registro, así que la pérdida va al reclamo", status: "Resuelto con el registro", tone: "settled" },
      claim: { how: "Daño atribuido a la custodia del transportista", status: "Enviado a tiempo", tone: "flag" },
      learn: { how: "Dónde, cuándo y en manos de quién falló", status: "En el informe de la ruta", tone: "ok" },
    }),
    total: "Por recuperar en este envío",
    totalSub: (mode: Mode) => (mode === "ocean" ? "Reclamo de carga y demoras" : "Reclamo de carga y almacenaje"),
    foot: (noun: string, mode: Mode) => `Calculado con valores típicos de ${noun} por ${mode === "ocean" ? "mar" : "aire"}.`,
    own: "Use sus propias cifras",
  },
} as const;

/** The days the journey's own tag bills, and the day the cargo actually left. */
const DAYS: Record<Mode, { billed: number; left: number }> = {
  ocean: { billed: 6, left: 4 },
  air: { billed: 3, left: 2 },
};

const money = (v: number, lang: Lang) => {
  const s = Math.round(v).toLocaleString("en-US");
  return `US$${lang === "es" ? s.replace(/,/g, ".") : s}`;
};

export interface JourneyReceiptProps {
  view: PersonalView;
  mode: Mode;
  /** The lane's two ends, as the journey names them. */
  from: string;
  to: string;
  carrier: ReceiptCarrier;
  /** What happened on the way, in the order it happened. */
  lines: ReceiptLine[];
  /** Any figures the visitor changed: the same numbers as the calculator. */
  savings: { shipments: number; assumptions?: Assumptions };
  /** The company's logo, on a tailored page. */
  mark?: ReactNode;
  lang: Lang;
  reduced: boolean;
  /** How far to tuck up under the journey panel, so the paper feeds out from right beneath the map (px). */
  tuck: number;
  /** How far the journey panel has moved on since it unpinned (px), negative while it's pinned. */
  released: MotionValue<number>;
}

/**
 * The end of the journey: a report of this one shipment, printing out from
 * under the map as the page scrolls on. Each line is something that happened
 * on the way, worded as the map pins it, with how Suply saw it and what came
 * of it. Two of them carry money, the cargo claim and the overbilled port
 * days, worked out from the calculator's own typical values for the
 * visitor's cargo and mode (or their own figures, where they gave them); the
 * rest are settled or filed for later. Once the slot reaches the top of the
 * screen the receipt hangs there a while, so its top stays in view as the
 * page scrolls on. The total to recover counts up once the receipt has
 * printed and the total is on screen.
 */
export function JourneyReceipt({ view, mode, from, to, carrier, lines, savings, mark, lang, reduced, tuck, released }: JourneyReceiptProps) {
  const c = COPY[lang];
  const inputs = useMemo(
    () => inputsFor(view.commodity, view.mode, savings.shipments, savings.assumptions),
    [view.commodity, view.mode, savings.shipments, savings.assumptions],
  );
  // The claim: the share of the cargo a claim is typically for. The port days: the typical charge when one is billed.
  const amounts: Partial<Record<ReceiptKind, number>> = {
    claim: Math.round(inputs.cargoValue * inputs.claimLossShare),
    fees: Math.round(inputs.chargeAmount),
  };
  const total = (amounts.claim ?? 0) + (amounts.fees ?? 0);
  const found = c.found(mode, DAYS[mode]);
  const who = view.company?.name ?? capitalise(commodityLabel(view, lang));

  // The paper feeds out as the panel moves on, and is all back in the slot by the time the panel pins
  // again on the way up. The slot shows only while it's against the panel.
  const fed = useTransform(released, (v) => Math.max(0, Math.min(1, v / (0.62 * (typeof window === "undefined" ? 900 : window.innerHeight)))));
  const y = useTransform(fed, [0, 1], ["-100%", "0%"]);
  const attached = useTransform(released, [-8, 0], [0, 1]);

  // Once it has printed and the total is on screen, the total counts up; scrolling back up resets it for next time.
  const shown = useMotionValue(reduced ? total : 0);
  const totalText = useTransform(shown, (v) => money(v, lang));
  const totalOpacity = useMotionValue(reduced ? 1 : 0);
  const counted = useRef(reduced);
  const run = useRef<ReturnType<typeof animate> | null>(null);
  const holdRef = useRef<HTMLDivElement>(null);
  const hangRef = useRef<HTMLDivElement>(null);
  const totalRef = useRef<HTMLSpanElement>(null);
  useMotionValueEvent(released, "change", () => {
    if (reduced) return;
    // While it hangs from the top of the screen, the site header stays away, so it never covers the receipt's top.
    const hold = holdRef.current?.getBoundingClientRect();
    const hang = hangRef.current?.getBoundingClientRect();
    if (hold && hang) holdHeader(hold.top <= 0.5 && hold.bottom - hang.bottom > 0.5, "receipt");
    const v = fed.get();
    const t = totalRef.current?.getBoundingClientRect();
    if (v >= 0.9 && !counted.current && t && t.top >= 0 && t.bottom <= window.innerHeight) {
      counted.current = true;
      totalOpacity.set(1);
      run.current?.stop();
      run.current = animate(shown, total, { duration: 1.4, ease: EASE_EXPO });
    } else if (v < 0.2 && counted.current) {
      counted.current = false;
      run.current?.stop();
      shown.set(0);
      totalOpacity.set(0);
    }
  });
  useEffect(() => () => holdHeader(false, "receipt"), []);
  // A different cargo or different figures reprint the total.
  useEffect(() => {
    if (reduced || counted.current) {
      run.current?.stop();
      shown.set(total);
    }
  }, [total, reduced, shown]);

  const paper = (
    <div className="edge-zigzag bg-white px-5 pb-10 pt-6 sm:px-8 sm:pt-8">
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
        <span className="shrink-0">
          {c.cargo} <span className="tabular-nums text-ink">{money(inputs.cargoValue, lang)}</span>
        </span>
      </div>
      <ul className="mt-4 border-y border-dashed border-gray-30 py-2">
        {lines.map((l) => {
          const f = found[l.kind];
          const amount = amounts[l.kind];
          const over = f.tone === "over";
          return (
            <li key={l.kind} className={cn("-mx-2.5 rounded-[0.75rem] px-2.5 py-3 sm:-mx-3 sm:px-3", over && "bg-error-light")}>
              <div className="flex items-start justify-between gap-3 sm:gap-5">
                <span className="min-w-0">
                  <span className={cn("block text-[0.9375rem] leading-snug", over ? "font-medium text-error-deep" : "text-ink")}>{l.tag}</span>
                  {/* How Suply saw it: on a phone the status says enough. */}
                  <span className={cn("mt-1 hidden text-[0.8125rem] leading-snug sm:block", over ? "text-error-deep/80" : "text-gray-60")}>
                    {f.how}
                  </span>
                </span>
                <span className="flex shrink-0 flex-col items-end gap-1.5">
                  {amount !== undefined && (
                    <span className={cn("text-[0.9375rem] leading-snug tabular-nums", over ? "font-medium text-error-deep" : "text-ink")}>
                      {money(amount, lang)}
                    </span>
                  )}
                  <Chip tone={f.tone} className="hidden sm:inline-flex">
                    {f.status}
                  </Chip>
                </span>
              </div>
              {/* On a phone the status sits under the line, so the words keep the width. */}
              <Chip tone={f.tone} className="mt-2 sm:hidden">
                {f.status}
              </Chip>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-col gap-3 border-b-2 border-ink pb-5 pt-6 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
        <span className="sm:pb-1">
          <span className="block text-[0.9375rem] text-ink">{c.total}</span>
          <span className="mt-0.5 block text-[0.8125rem] text-gray-60">{c.totalSub(mode)}</span>
        </span>
        <motion.span
          ref={totalRef}
          style={{ opacity: totalOpacity }}
          className="shrink-0 self-end text-[2.25rem] leading-none tracking-[-0.03em] tabular-nums transition-opacity duration-500 sm:self-auto sm:text-[2.75rem]"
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
        <div className="w-full max-w-[28rem] sm:max-w-[32rem] lg:max-w-[38rem] 2xl:max-w-[40rem]">
          <PaperShadow>{paper}</PaperShadow>
        </div>
      </div>
    );
  }

  return (
    // Lined up with the journey panel once it's pinned: under its map, with the outcomes column beside it on wide screens.
    // Once its slot reaches the top of the screen, it hangs there for the height of the space below it, so the report's
    // top stays in view a while. The panel has gone on up out of sight by then, so nobody sees it leave the slot behind.
    <div ref={holdRef} style={{ marginTop: -tuck }}>
      <div ref={hangRef} className="sticky top-0 mx-auto w-[calc(100%-16px)] lg:flex lg:w-[min(100%-48px,2240px)] lg:gap-3 lg:px-3">
        <div aria-hidden className="hidden shrink-0 lg:block lg:w-[27rem] xl:w-[31rem] 2xl:w-[33rem]" />
        <div className="flex min-w-0 flex-1 justify-center">
          {/* On a phone the paper sits a little inside the slot, which spans the panel's width. */}
          <motion.div style={{ opacity: attached }} className="w-full max-w-[28rem] px-3 sm:max-w-[32rem] sm:px-0 lg:max-w-[38rem] 2xl:max-w-[40rem]">
            {/* The printer's mouth, right under the map */}
            <div aria-hidden className="relative z-10 -mx-3 h-4 rounded-b-[1rem] bg-ink shadow-[0_10px_20px_-12px_rgb(7_7_7/0.6)]">
              <span className="absolute inset-x-4 bottom-1 h-1 rounded-full bg-black" />
            </div>
            {/* Hides the paper above the slot, and only there: its shadow is free to fade out at the sides and below. */}
            <div className="relative pb-14 [clip-path:polygon(-400px_0,calc(100%+400px)_0,calc(100%+400px)_calc(100%+400px),-400px_calc(100%+400px))]">
              <motion.div style={{ y }}>
                <PaperShadow>{paper}</PaperShadow>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
      <div aria-hidden className="h-[60svh]" />
    </div>
  );
}

/** As on the freight bill: a status with a dot where it needs action, quiet where it doesn't. */
function Chip({ tone, className, children }: { tone: Tone; className?: string; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-2.5 py-1 text-[0.8125rem]",
        className,
        tone === "over" && "bg-error-deep text-white",
        tone === "flag" && "bg-ink text-white",
        tone === "settled" && "bg-sage-20 text-ink",
        tone === "ok" && "bg-gray-5 text-gray-60",
      )}
    >
      {(tone === "over" || tone === "flag") && (
        <span aria-hidden className={cn("h-1.5 w-1.5 rounded-full", tone === "over" ? "bg-white" : "bg-signal")} />
      )}
      {children}
    </span>
  );
}
