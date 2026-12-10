import { useEffect, useRef, useState } from "react";
import { ArrowDownRight, ArrowRight, Clock3, MapPin, Thermometer } from "lucide-react";
import './_group.css';
const useLang = () => ({t: {locationJourney: {
    label: "LOCATION INTELLIGENCE",
    headlineTop: "Your cargo has a story.",
    headlineBottom: "We know where it unfolds.",
    routeIntro: "A United Cargo terminal. A Swissport handling facility. A FedEx hub in Miami. A Lineage cold-storage facility. Near Walmart’s retail destination.",
    body: "Suply connects device observations with facility, carrier and shipment data to understand where your cargo is, what’s happening around it and who’s handling it.",
    principle: "The place. The conditions. The handover.",
    takeaway: "From origin to the shop floor, see how each stage affects your cargo—and get evidence to understand where problems began.",
    cta: "Explore a shipment journey",
    illustrative: "Illustrative journey, readings and times — not live shipment data.",
    notEndorsement: "Operators shown for demonstration; no customer endorsement implied.",
    deviceAlt: "Suply shipment monitoring device",
    deviceCaption: "A tiny device. A much bigger picture.",
    deviceNote: "One connected journey",
    journeyLabel: "Illustrative shipment journey stops",
    stopLabel: "Journey stop",
    timeHere: "Time here",
    conditionsHere: "Conditions here",
    operator: "Facility / operator",
    exceptionTag: "Illustrative exception",
    custodyNote: "Facility identification does not establish cargo custody or contractual responsibility. Proximity alone is not proof of responsibility.",
    stops: [
      {
        type: "AIRLINE TERMINAL",
        location: "United Cargo terminal",
        summary: "Cargo awaiting onward movement.",
        time: "2h 18m",
        conditions: "4.2°C · within example range",
        operator: "United Cargo",
      },
      {
        type: "GROUND HANDLING",
        location: "Swissport handling facility",
        summary: "A handling interval, with conditions in context.",
        time: "1h 42m",
        conditions: "4.1–4.8°C · within example range",
        operator: "Swissport",
      },
      {
        type: "COURIER HUB",
        location: "FedEx Miami hub",
        summary: "A brief temperature rise stands out in the timeline.",
        time: "3h 06m",
        conditions: "8.6°C for 24m · above example range",
        operator: "FedEx",
        exception: true,
      },
      {
        type: "COLD STORAGE",
        location: "Lineage cold-storage facility",
        summary: "Temperature-controlled storage, with continuous condition monitoring.",
        time: "12h 30m · example",
        conditions: "3.8–4.3°C · within example range",
        operator: "Lineage Logistics",
      },
      {
        type: "RETAIL DESTINATION",
        location: "Near Walmart’s retail destination",
        summary: "Observations continue after the delivery scan.",
        time: "16m after scan",
        conditions: "4.7°C · recording continued",
        operator: "Not identified in this example",
      },
    ],
  }}});

export function Current() {
  const { t } = useLang();
  const copy = t.locationJourney;
  const [active, setActive] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const stopsRef = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const elements = stopsRef.current.filter((element): element is HTMLButtonElement => !!element);
    if (!("IntersectionObserver" in window) || elements.length === 0) return;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) {
        const index = Number((visible.target as HTMLElement).dataset.stopIndex);
        if (Number.isInteger(index)) setActive(index);
      }
    }, { rootMargin: "-30% 0px -48% 0px", threshold: [0, 0.2, 0.55] });
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  const explore = () => {
    const element = stopsRef.current[0];
    if (!element) return;
    setActive(0);
    element.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "center",
    });
    element.focus({ preventScroll: true });
  };

  const scrollToStop = (index: number) => {
    setActive(index);
    const element = stopsRef.current[index];
    if (!element) return;
    element.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "center",
    });
    element.focus({ preventScroll: true });
  };

  const stops = copy.stops;
  const logos = [
    <img key="united" src="/__mockup/images/location-journey/United_Airlines_Logo.svg" alt="United Airlines" className="lj-logo lj-logo--united" />,
    <img key="swissport" src="/__mockup/images/location-journey/330px-Swissport_logo.svg.webp" alt="Swissport" className="lj-logo" />,
    <img key="fedex" src="/__mockup/images/location-journey/Fedex_logo-6.svg" alt="FedEx" className="lj-logo lj-logo--fedex" />,
    <img key="lineage" src="/__mockup/images/location-journey/330px-Lineage_Logistics_logo.svg.webp" alt="Lineage Logistics" className="lj-logo" />,
    <img key="walmart" src="/__mockup/images/location-journey/330px-Walmart_logo_(2008).svg.webp" alt="Walmart" className="lj-logo" />,
  ];

  return (
    <section id="location-intelligence" ref={sectionRef} className="location-journey" aria-labelledby="location-journey-title">
      <div className="location-journey__inner">
        <header className="location-journey__header">
          <div>
            <span className="section-label block mb-5">{copy.label}</span>
            <h2 id="location-journey-title" className="location-journey__title">
              {copy.headlineTop}<br />
              <span>{copy.headlineBottom}</span>
            </h2>
          </div>
          <div className="location-journey__intro">
            <p className="location-journey__route-intro">{copy.routeIntro}</p>
            <p>{copy.body}</p>
            <p className="location-journey__principle">{copy.principle}</p>
            <p className="location-journey__takeaway">{copy.takeaway}</p>
            <button type="button" className="location-journey__cta" onClick={explore} data-testid="button-explore-journey">
              {copy.cta}<ArrowDownRight size={17} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>
        </header>

        <div className="lj-journey">
          <div className="lj-stops" aria-label={copy.journeyLabel}>
            {stops.map((stop, index) => (
              <button
                type="button"
                key={stop.location}
                ref={(element) => { stopsRef.current[index] = element; }}
                data-stop-index={index}
                onClick={() => scrollToStop(index)}
                aria-pressed={active === index}
                aria-label={`${copy.stopLabel} ${index + 1}: ${stop.location}`}
                className={`lj-stop ${active === index ? "is-active" : ""}`}
                data-testid={`button-journey-stop-${index + 1}`}
              >
                <span className="lj-stop__index">{String(index + 1).padStart(2, "0")}</span>
                <span className="lj-stop__content">
                  <span className="lj-stop__topline">
                    <span className="lj-stop__type">{stop.type}</span>
                    <span className="lj-stop__brand">{logos[index]}</span>
                  </span>
                  <span className="lj-stop__location">{stop.location}</span>
                  <span className="lj-stop__summary">{stop.summary}</span>
                  {active === index && (
                    <span className="lj-stop__details">
                      <span className="lj-fact">
                        <span className="lj-fact__label"><Clock3 size={13} aria-hidden="true" />{copy.timeHere}</span>
                        <span className="lj-fact__value">{stop.time}</span>
                      </span>
                      <span className={`lj-fact ${stop.exception ? "lj-fact--exception" : ""}`}>
                        <span className="lj-fact__label"><Thermometer size={13} aria-hidden="true" />{copy.conditionsHere}</span>
                        <span className="lj-fact__value">{stop.conditions}</span>
                      </span>
                      <span className="lj-fact">
                        <span className="lj-fact__label"><MapPin size={13} aria-hidden="true" />{copy.operator}</span>
                        <span className="lj-fact__value">{stop.operator}</span>
                      </span>
                      {stop.exception && <span className="lj-exception-tag">{copy.exceptionTag}</span>}
                    </span>
                  )}
                </span>
                <span className="lj-stop__arrow" aria-hidden="true"><ArrowRight size={18} /></span>
              </button>
            ))}
          </div>
        </div>
        <p className="lj-custody-note">{copy.custodyNote}</p>
      </div>
    </section>
  );
}
