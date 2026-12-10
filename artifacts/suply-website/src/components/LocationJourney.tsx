import { useEffect, useRef, useState } from "react";
import { Anchor, ArrowRight, Clock3, Container, MapPin, Plane, Ship, Thermometer } from "lucide-react";
import { useLang } from "../i18n/LangContext";

type JourneyStop = {
  type: string;
  location: string;
  address: string;
  summary: string;
  operator: string;
  time: string;
  conditions: string;
  exception?: boolean;
  observation?: string;
};

export function LocationJourney() {
  const { t } = useLang();
  const copy = t.locationJourney;
  const [mode, setMode] = useState<"air" | "ocean">("air");
  const [active, setActive] = useState(0);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoverTarget = useRef<number | null>(null);
  const pointerPosition = useRef({ x: -1, y: -1 });

  const cancelHover = () => {
    if (hoverTimer.current !== null) clearTimeout(hoverTimer.current);
    hoverTimer.current = null;
    hoverTarget.current = null;
  };

  useEffect(() => () => {
    if (hoverTimer.current !== null) clearTimeout(hoverTimer.current);
  }, []);

  const isOcean = mode === "ocean";
  const stops: JourneyStop[] = isOcean ? copy.oceanJourney.stops : copy.stops;
  const oceanIcons = [Container, Anchor, null, Anchor, null];
  const oceanIconBrands = ["contecon", "mit", "", "rwg", ""];
  const favicons = [
    "/company-icons/united.jpg",
    "/company-icons/swissport.png",
    "/company-icons/fedex.png",
    "/company-icons/lineage.png",
    "/company-icons/walmart.png",
  ];
  const logos = [
    <img key="united" src="/United_Airlines_Logo.svg" alt="United Airlines" className="lj-logo lj-logo--united" />,
    <img key="swissport" src="/330px-Swissport_logo.svg.webp" alt="Swissport" className="lj-logo" />,
    <img key="fedex" src="/fedex-seeklogo.svg" alt="FedEx" className="lj-logo lj-logo--fedex" />,
    <img key="lineage" src="/330px-Lineage_Logistics_logo.svg.webp" alt="Lineage Logistics" className="lj-logo" />,
    <img key="walmart" src="/330px-Walmart_logo_(2008).svg.webp" alt="Walmart" className="lj-logo" />,
  ];
  const oceanLogos = [
    <img key="export" src="/logo-solid-contecon-1.svg" alt="Contecon Guayaquil" className="lj-logo" />,
    <img key="transshipment" src="/6aaab97cc439d42d0533387f_6aaab3d1c6861eeaade599a6_manzanillo-international-terminal-logo.png" alt="Manzanillo International Terminal" className="lj-logo" />,
    <img key="maersk" src="/960px-Maersk_Group_Logo.svg%20(1).webp" alt="Maersk" className="lj-logo" />,
    <img key="destination" src="/logo-rwg-color.webp" alt="Rotterdam World Gateway" className="lj-logo" />,
    logos[3],
  ];

  return (
    <section id="location-intelligence" className="location-journey" aria-labelledby="location-journey-title">
      <div className="location-journey__inner">
        <header className="location-journey__header">
          <div>
            <h2 id="location-journey-title" className="location-journey__title">
              {copy.headlineTop}<br />
              <span>{copy.headlineBottom}</span>
            </h2>
          </div>
          <div className="location-journey__intro">
            <p className="location-journey__route-intro">{isOcean ? copy.oceanJourney.routeIntro : copy.routeIntro}</p>
          </div>
        </header>

        <div className="lj-mode-switch" role="group" aria-label={copy.modesLabel}>
          {(["air", "ocean"] as const).map((value) => (
            <button
              type="button"
              key={value}
              aria-pressed={mode === value}
              aria-controls="location-journey-stops"
              onClick={() => {
                cancelHover();
                setMode(value);
                setActive(0);
              }}
            >
              {value === "air" ? <Plane size={15} aria-hidden="true" /> : <Ship size={15} aria-hidden="true" />}
              {copy[value]}
            </button>
          ))}
        </div>
        <div className="lj-journey">
          <div
            id="location-journey-stops"
            className="lj-stops"
            aria-label={copy.journeyLabel}
            onPointerLeave={cancelHover}
          >
            {stops.map((stop, index) => {
              const StopIcon = isOcean ? oceanIcons[index] : null;
              return (
              <button
                type="button"
                key={stop.location}
                data-stop-index={index}
                onPointerMove={(event) => {
                  if (event.pointerType !== "mouse" || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
                  const { clientX: x, clientY: y } = event;
                  // Layout moving beneath a stationary cursor must not select another row.
                  if (x === pointerPosition.current.x && y === pointerPosition.current.y) return;
                  pointerPosition.current = { x, y };
                  if (hoverTarget.current === index) return;
                  cancelHover();
                  if (active === index) return;
                  hoverTarget.current = index;
                  hoverTimer.current = setTimeout(() => {
                    setActive(index);
                    hoverTimer.current = null;
                  }, 140);
                }}
                onPointerLeave={cancelHover}
                onFocus={(event) => {
                  if (event.currentTarget.matches(":focus-visible")) {
                    cancelHover();
                    setActive(index);
                  }
                }}
                onClick={() => {
                  cancelHover();
                  setActive(index);
                }}
                aria-pressed={active === index}
                aria-expanded={active === index}
                aria-controls={`journey-stop-details-${index}`}
                aria-label={`${copy.stopLabel} ${index + 1}: ${stop.location}`}
                className={`lj-stop ${active === index ? "is-active" : ""}`}
                data-testid={`button-journey-stop-${index + 1}`}
              >
                <span className={`lj-stop__index${isOcean && oceanIconBrands[index] ? ` lj-stop__index--${oceanIconBrands[index]}` : ""}`} aria-hidden="true">
                  {StopIcon ? <StopIcon size={21} strokeWidth={1.4} /> : (
                    <img src={isOcean ? (index === 2 ? "/maersk-com-logo.png" : "/company-icons/lineage.png") : favicons[index]} alt="" className={`lj-stop__favicon${isOcean && index === 2 ? " lj-stop__favicon--maersk" : ""}`} />
                  )}
                </span>
                <span className="lj-stop__content">
                  <span className="lj-stop__topline">
                    <span className="lj-stop__type">{stop.type}</span>
                    <span className="lj-stop__brand">{isOcean ? oceanLogos[index] : logos[index]}</span>
                  </span>
                  <span className="lj-stop__location">{stop.location}</span>
                  <span className="lj-stop__address">{stop.address}</span>
                  <span className="lj-stop__summary">{stop.summary}</span>
                  <span className="lj-stop__expansion" aria-hidden={active !== index}>
                    <span className="lj-stop__clip">
                    <span id={`journey-stop-details-${index}`} className="lj-stop__details">
                      {stop.time && <span className="lj-fact">
                        <span className="lj-fact__label"><Clock3 size={13} aria-hidden="true" />{copy.timeHere}</span>
                        <span className="lj-fact__value">{stop.time}</span>
                      </span>}
                      {stop.conditions && <span className={`lj-fact ${stop.exception ? "lj-fact--exception" : ""}`}>
                        <span className="lj-fact__label"><Thermometer size={13} aria-hidden="true" />{copy.conditionsHere}</span>
                        <span className="lj-fact__value">{stop.conditions}</span>
                      </span>}
                      <span className="lj-fact">
                        <span className="lj-fact__label"><MapPin size={13} aria-hidden="true" />{copy.operator}</span>
                        <span className="lj-fact__value">{stop.operator}</span>
                      </span>
                      {stop.exception && <span className="lj-exception-tag">{copy.exceptionTag}</span>}
                      {stop.observation && (
                        <span className="lj-stop__observation">
                          <span className="lj-fact__label">{copy.oceanJourney.observationLabel}</span>
                          <span className="lj-fact__value">{stop.observation}</span>
                        </span>
                      )}
                    </span>
                    </span>
                  </span>
                </span>
                <span className="lj-stop__arrow" aria-hidden="true"><ArrowRight size={18} /></span>
              </button>
            ); })}
          </div>
        </div>
        <p className="lj-custody-note">{isOcean ? copy.oceanJourney.custodyNote : copy.custodyNote}</p>
      </div>
    </section>
  );
}
