import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Plane, Ship } from "lucide-react";
import { useLang } from "../i18n/LangContext";
import type { PersonalJourney } from "../personalisation/journey";
import { curatedTrace } from "../personalisation/trace";
import { JourneyTrace } from "./JourneyTrace";
import { LaneChooser } from "../brief/LaneChooser";
import { BuyerView } from "./BuyerView";
import { cn } from "@/lib/utils";
import { EASE, Reveal, SplitReveal } from "@/components/site/motion";

/**
 * "Your cargo has a story": the condition record across a route (the company's
 * own lane on a tailored page, or a curated one), then the same shipment as the
 * buyer sees it. Renders its own section.
 */
export function LocationJourney({ personal }: { personal?: PersonalJourney | null } = {}) {
  const { t, lang } = useLang();
  const copy = t.locationJourney;
  const reduceMotion = useReducedMotion();
  const [mode, setMode] = useState<"air" | "ocean">(personal?.mode ?? "air");
  const isOcean = mode === "ocean";
  // A tailored page opens on the company's own mode.
  useEffect(() => {
    if (personal?.mode) setMode(personal.mode);
  }, [personal?.mode]);
  // The condition record: the company's own lane, or the curated route led by the company.
  const onMode = personal?.mode === mode;
  const ownLane = Boolean(onMode && personal?.trace);
  const curatedOrigin = !ownLane && onMode && personal?.company ? personal.originShort : null;
  const carrier = onMode ? personal?.carrier ?? null : null;
  const trace = useMemo(
    () => (ownLane ? personal?.trace ?? null : curatedTrace(isOcean, curatedOrigin, lang === "es" ? "es" : "en", carrier)),
    [ownLane, personal?.trace, isOcean, curatedOrigin, lang, carrier],
  );
  const routeIntro = ownLane && personal?.routeIntro ? personal.routeIntro : isOcean ? copy.oceanJourney.routeIntro : copy.routeIntro;

  return (
    <section
      id="location-intelligence"
      className="section relative isolate overflow-clip bg-white"
      aria-labelledby="location-journey-title"
    >
      <div className="container-x">
        {/* Top-aligned: on a tailored page the intro runs to several lines and must not push the heading down. */}
        {/* Heading and intro share the content's left edge, as the cards below do. */}
        <header className="max-w-[52rem]">
          <SplitReveal
            as="h2"
            id="location-journey-title"
            className="type-h1 text-balance"
            text={[`${personal?.headlineTop ?? copy.headlineTop}\n`, { text: copy.headlineBottom, className: "text-sage-50" }]}
          />
          <Reveal className="mt-6 lg:mt-8">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={routeIntro}
                className="text-l-body max-w-[44rem] text-gray-60"
                initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.3, ease: EASE }}
              >
                {routeIntro}
              </motion.p>
            </AnimatePresence>
            {ownLane && personal?.company && (
              <div className="mt-5">
                <LaneChooser tone="light" />
              </div>
            )}
          </Reveal>
        </header>

        {!personal?.locked && (
          <div
            className="mx-auto mt-10 flex w-fit gap-1 rounded-full bg-gray-5 p-1 ring-1 ring-gray-10 md:mt-14"
            role="group"
            aria-label={copy.modesLabel}
          >
            {(["air", "ocean"] as const).map((value) => {
              const on = mode === value;
              return (
                <button
                  type="button"
                  key={value}
                  aria-pressed={on}
                  onClick={() => setMode(value)}
                  className={cn(
                    "inline-flex min-h-11 min-w-[6.5rem] items-center justify-center gap-2 rounded-full px-5 text-[0.9375rem] font-medium transition-colors duration-300 ease-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
                    on ? "bg-ink text-white" : "text-gray-60 hover:text-ink",
                  )}
                >
                  {value === "air" ? <Plane size={16} aria-hidden="true" /> : <Ship size={16} aria-hidden="true" />}
                  {copy[value]}
                </button>
              );
            })}
          </div>
        )}
        {/* A new journey (the visitor's own company, or the other mode) plays from the start:
            otherwise stops it adds after the first play would never be revealed. */}
        {trace && <JourneyTrace key={`${trace.lang}:${trace.legs.map((l) => `${l.event}·${l.short}`).join("|")}`} trace={trace} />}
        {/* Then the same shipment as the buyer sees it, from the point they take responsibility. */}
        {trace && (
          <BuyerView
            key={`${mode}-${personal?.buyer.role ?? "example"}`}
            trace={trace}
            buyer={personal ? { ...personal.buyer, country: onMode ? personal.buyer.country : null } : null}
            companyShort={onMode ? personal?.originShort ?? null : null}
          />
        )}
      </div>
    </section>
  );
}
