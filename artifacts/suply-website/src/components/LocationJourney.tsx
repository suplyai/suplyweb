import { useEffect, useMemo, useState } from "react";
import { Plane, Ship } from "lucide-react";
import { useLang } from "../i18n/LangContext";
import type { PersonalJourney } from "../personalisation/journey";
import { curatedTrace } from "../personalisation/trace";
import { JourneyTrace } from "./JourneyTrace";
import { LaneChooser } from "../brief/LaneChooser";
import { BuyerView } from "./BuyerView";

export function LocationJourney({ personal }: { personal?: PersonalJourney | null } = {}) {
  const { t, lang } = useLang();
  const copy = t.locationJourney;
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

  return (
    <section id="location-intelligence" className="location-journey" aria-labelledby="location-journey-title">
      <div className="location-journey__inner">
        <header className="location-journey__header">
          <div>
            <h2 id="location-journey-title" className="location-journey__title">
              {personal?.headlineTop ?? copy.headlineTop}<br />
              <span>{copy.headlineBottom}</span>
            </h2>
          </div>
          <div className="location-journey__intro">
            <p className="location-journey__route-intro">
              {ownLane && personal?.routeIntro ? personal.routeIntro : isOcean ? copy.oceanJourney.routeIntro : copy.routeIntro}
            </p>
            {ownLane && personal?.company && <LaneChooser tone="light" />}
          </div>
        </header>

        {!personal?.locked && (
          <div className="lj-mode-switch" role="group" aria-label={copy.modesLabel}>
            {(["air", "ocean"] as const).map((value) => (
              <button type="button" key={value} aria-pressed={mode === value} onClick={() => setMode(value)}>
                {value === "air" ? <Plane size={15} aria-hidden="true" /> : <Ship size={15} aria-hidden="true" />}
                {copy[value]}
              </button>
            ))}
          </div>
        )}
        {trace && <JourneyTrace trace={trace} />}
        {/* Then the same shipment as the buyer sees it, from the point they take responsibility. */}
        {trace && (
          <BuyerView
            key={`${mode}-${personal?.buyer.receiving ? "in" : "out"}`}
            trace={trace}
            buyer={personal ? { ...personal.buyer, country: onMode ? personal.buyer.country : null } : null}
            companyShort={onMode ? personal?.originShort ?? null : null}
          />
        )}
      </div>
    </section>
  );
}
