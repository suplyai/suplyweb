import { useMemo, useState, type CSSProperties } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { Lang } from "@/i18n/translations";
import { Arrow, SmartLink } from "@/components/site/primitives";
import { EASE_EXPO, Reveal, SplitReveal } from "@/components/site/motion";
import { TweenFigure } from "@/brief/ui";
import { COMMODITIES } from "@/personalisation/commodities";
import type { CommodityId } from "@/personalisation/types";
import { computeSavings, defaultInputs } from "@/savings/model";
import { cn } from "@/lib/utils";
import "@/components/tools/tools.css";

/** Typical hardware prices per shipment. Suply's own device costs about the same as a real-time tracker. */
const PRICE = { usb: 10, tracker: 40, suply: 40 } as const;
const STOPS = [50, 100, 250, 500, 1000, 2500, 5000, 10000, 20000, 30000];
const DEFAULT_STOP = 2;
/** The share of Suply's estimate a real-time tracker is given: something, but negligible. */
const TRACKER_SHARE = 0.05;
/** A USB logger shows the same problems only after arrival, if it's downloaded: half the tracker's share. */
const LOGGER_SHARE = TRACKER_SHARE / 2;
const CARGO: CommodityId[] = ["berries", "avocados", "cherries", "shrimp", "fish", "meat"];

const COPY = {
  en: {
    title: "The same spend on hardware.\nA very different return.",
    intro:
      "For years, loggers have gone into shipments as a cost: an expensive consumable, bought, packed and thrown away, with little thought for what it gives back. Suply costs about the same in hardware, but it goes to work in your shipments, looking for margin to recover. That's what comes back to you.",
    cargo: "Cargo",
    volume: "Shipments a year",
    spend: "Spent on hardware",
    back: "Back to you",
    perYear: "a year",
    rows: {
      usb: { name: "USB data logger", price: "About US$10 a shipment", note: "A graph after arrival, if anyone downloads it. It can show what went wrong, once it's too late to act." },
      tracker: { name: "Real-time tracker", price: "About US$40 a shipment", note: "Spots problems sooner, but gives little back." },
      suply: {
        name: "Suply",
        price: "About the same as a real-time tracker",
        note: "Found in claims, buyer deductions, team time, port charges, freight bills and carrier rates.",
      },
    },
    times: (x: string) => `${x}× what you spend`,
    basis: "Back to you uses the same conservative estimates as our savings calculator, for sea freight. A real-time tracker gets a small share, for spotting problems sooner, and a USB logger half of that, as it shows them only after arrival.",
    calc: "Use your own numbers",
  },
  es: {
    title: "El mismo gasto en hardware.\nUn retorno muy distinto.",
    intro:
      "Durante años, los registradores han viajado en los envíos como un costo: un consumible caro que se compra, se empaca y se tira, sin pensar mucho en lo que devuelve. Suply cuesta más o menos lo mismo en hardware, pero se pone a trabajar en sus envíos, buscando margen que recuperar. Eso es lo que vuelve a usted.",
    cargo: "Carga",
    volume: "Envíos al año",
    spend: "Gasto en hardware",
    back: "Lo que vuelve a usted",
    perYear: "al año",
    rows: {
      usb: { name: "Registrador USB", price: "Unos US$10 por envío", note: "Un gráfico después de la llegada, si alguien lo descarga. Puede mostrar qué salió mal, cuando ya es tarde para actuar." },
      tracker: { name: "Rastreador en tiempo real", price: "Unos US$40 por envío", note: "Detecta los problemas antes, pero le devuelve muy poco." },
      suply: {
        name: "Suply",
        price: "Más o menos lo mismo que un rastreador en tiempo real",
        note: "En reclamos, descuentos de compradores, tiempo del equipo, cargos portuarios, facturas de flete y tarifas de transporte.",
      },
    },
    times: (x: string) => `${x}× lo que gasta`,
    basis: "Lo que vuelve a usted usa las mismas estimaciones conservadoras que nuestra calculadora de ahorro, para carga marítima. Un rastreador en tiempo real recibe una pequeña parte, por detectar los problemas antes, y un registrador USB la mitad de eso, porque solo los muestra después de la llegada.",
    calc: "Use sus propias cifras",
  },
} as const;

function groupDigits(n: number, lang: Lang) {
  const s = Math.round(n).toLocaleString("en-US");
  return lang === "es" ? s.replace(/,/g, ".") : s;
}
const usd = (n: number, lang: Lang) => `US$${groupDigits(n, lang)}`;
/** A multiple to one decimal, or whole from ten up: 4.1, 12. */
function times(x: number, lang: Lang) {
  const s = x >= 10 ? String(Math.round(x)) : x.toFixed(1);
  return lang === "es" ? s.replace(".", ",") : s;
}

function Bar({ share, tone, label }: { share: number; tone: "spend" | "back" | "none"; label: string }) {
  const reduced = useReducedMotion();
  return (
    <div className="flex items-center gap-3">
      <div className="relative h-2.5 flex-1 overflow-hidden rounded-full bg-gray-10">
        <motion.div
          className={cn("absolute inset-y-0 left-0 rounded-full", tone === "back" ? "bg-ink" : "bg-gray-40")}
          initial={false}
          animate={{ width: `${Math.max(tone === "none" ? 0 : 1.2, share * 100)}%` }}
          transition={{ duration: reduced ? 0 : 0.6, ease: EASE_EXPO }}
        />
      </div>
      <span className="sr-only">{label}</span>
    </div>
  );
}

/**
 * Hardware spend against what comes back, for a logger, a tracker and Suply,
 * at the visitor's volume. Suply's return is the savings calculator's own
 * conservative estimate, never a customer figure.
 */
export function SpendVsReturn({ lang }: { lang: Lang }) {
  const c = COPY[lang];
  const [stop, setStop] = useState(DEFAULT_STOP);
  const [cargo, setCargo] = useState<CommodityId>("berries");
  const shipments = STOPS[stop];
  const back = useMemo(() => Math.round(computeSavings(defaultInputs(cargo, "ocean", shipments)).total / 10) * 10, [cargo, shipments]);
  // A tracker raises the alarm sooner, so it gets a small share of what Suply finds: well below what it costs.
  const trackerBack = Math.round((back * TRACKER_SHARE) / 10) * 10;
  const loggerBack = Math.round((back * LOGGER_SHARE) / 10) * 10;
  const spend = { usb: PRICE.usb * shipments, tracker: PRICE.tracker * shipments, suply: PRICE.suply * shipments };
  const scale = Math.max(back, spend.tracker) * 1.04;
  const fill = (stop / (STOPS.length - 1)) * 100;

  const rows = [
    { id: "usb", spend: spend.usb, back: loggerBack },
    { id: "tracker", spend: spend.tracker, back: trackerBack },
    { id: "suply", spend: spend.suply, back },
  ] as const;

  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
      <div className="lg:col-span-5">
        <SplitReveal as="h2" text={c.title} className="type-h2 max-w-[34rem]" />
        <Reveal delay={0.1}>
          <p className="text-l-body mt-6 max-w-[32rem] text-gray-60">{c.intro}</p>
        </Reveal>
        <Reveal delay={0.16} className="mt-10 max-w-[30rem]">
          <p className="text-sm text-gray-60">{c.cargo}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {CARGO.map((id) => (
              <button key={id} type="button" className="chip" aria-pressed={cargo === id} onClick={() => setCargo(id)}>
                {COMMODITIES[id].label[lang]}
              </button>
            ))}
          </div>
          <div className="mt-8 flex items-baseline justify-between gap-4">
            <label htmlFor="spend-volume" className="text-sm text-gray-60">
              {c.volume}
            </label>
            <span className="text-[1.0625rem] tabular-nums text-ink">{groupDigits(shipments, lang)}</span>
          </div>
          <input
            id="spend-volume"
            type="range"
            min={0}
            max={STOPS.length - 1}
            step={1}
            value={stop}
            onChange={(e) => setStop(Number(e.target.value))}
            aria-valuetext={`${groupDigits(shipments, lang)} ${c.volume.toLowerCase()}`}
            className="volume-range volume-range-light mt-2 w-full"
            style={{ "--fill": `${fill}%` } as CSSProperties}
          />
          <div className="flex justify-between text-[0.8125rem] tabular-nums text-gray-50" aria-hidden>
            <span>{groupDigits(STOPS[0], lang)}</span>
            <span>{groupDigits(STOPS[STOPS.length - 1], lang)}</span>
          </div>
        </Reveal>
      </div>

      <Reveal delay={0.1} className="lg:col-span-7">
        <div className="rounded-[1.5rem] bg-gray-5 p-5 sm:p-8 md:rounded-[2rem] lg:p-10">
          <ul className="grid gap-3">
            {rows.map((r) => {
              const row = c.rows[r.id];
              const isSuply = r.id === "suply";
              return (
                <li
                  key={r.id}
                  className={cn("rounded-[1.25rem] p-5 sm:p-6", isSuply ? "bg-white shadow-[0_20px_50px_-30px_rgba(7,7,7,0.35)] ring-1 ring-gray-10" : "bg-transparent ring-1 ring-gray-20")}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <p className="type-h5">{row.name}</p>
                    <p className="text-sm text-gray-60">{row.price}</p>
                  </div>
                  <div className="mt-5 grid gap-x-6 gap-y-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
                    <div className="flex flex-col">
                      <p className="text-sm text-gray-60">{c.spend}</p>
                      <p className="mt-1 text-[1.25rem] leading-tight tracking-[-0.01em] tabular-nums text-ink">
                        <TweenFigure value={r.spend} format={(n) => usd(n, lang)} />
                        <span className="ml-1.5 text-sm text-gray-50">{c.perYear}</span>
                      </p>
                      <div className="mt-auto pt-3">
                        <Bar share={r.spend / scale} tone="spend" label={usd(r.spend, lang)} />
                      </div>
                    </div>
                    <div className="flex flex-col">
                      <p className="flex flex-wrap items-center justify-between gap-2 text-sm text-gray-60">
                        {c.back}
                        {isSuply && r.spend > 0 && (
                          <span className="rounded-full bg-sage-20 px-2.5 py-0.5 text-[0.8125rem] tabular-nums text-ink">
                            {c.times(times(r.back / r.spend, lang))}
                          </span>
                        )}
                      </p>
                      {isSuply ? (
                        <p className="mt-1 text-[1.75rem] leading-tight tracking-[-0.025em] tabular-nums text-ink sm:text-[2rem]">
                          <TweenFigure value={r.back} format={(n) => usd(n, lang)} />
                          <span className="ml-1.5 text-sm text-gray-50">{c.perYear}</span>
                        </p>
                      ) : (
                        <p className="mt-1 text-[1.25rem] leading-tight tracking-[-0.01em] tabular-nums text-gray-50">
                          <TweenFigure value={r.back} format={(n) => usd(n, lang)} />
                          {r.back > 0 && <span className="ml-1.5 text-sm">{c.perYear}</span>}
                        </p>
                      )}
                      <div className="mt-auto pt-3">
                        <Bar share={r.back / scale} tone={isSuply ? "back" : "none"} label={usd(r.back, lang)} />
                      </div>
                    </div>
                  </div>
                  <p className={cn("mt-4 text-[0.9375rem] leading-snug", isSuply ? "text-ink" : "text-gray-60")}>{row.note}</p>
                </li>
              );
            })}
          </ul>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
            <p className="max-w-[28rem] text-sm text-gray-60">{c.basis}</p>
            <SmartLink href="/calculator" className="group inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-medium text-ink">
              <span className="link-draw">{c.calc}</span>
              <Arrow className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-[3px]" />
            </SmartLink>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
