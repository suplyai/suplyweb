import { useEffect, useRef, useState } from "react";
import { ArrowDownRight, ArrowRight, Clock3, MapPin, Thermometer } from "lucide-react";
import './_group.css';
import './_updated.css';
const useLang = () => ({t: {locationJourney: {
    label: "LOCATION INTELLIGENCE",
    headlineTop: "Your cargo has a story.",
    headlineBottom: "We know where it unfolds.",
    routeIntro: "From Bogotá, Colombia, to Walmart in Doral, Florida. An illustrative journey through five real locations.",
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
    custodyNote: "Real locations; illustrative route, times and readings—not a verified shipment or endorsement. Facility identification and proximity do not establish cargo custody or contractual responsibility.",
    stops: [
      {
        type: "AIRLINE TERMINAL",
        location: "United Cargo · Bogotá (BOG)",
        address: "El Dorado Airport · Av. Calle 26 No. 106-39, CSU B · Bogotá, Colombia",
        summary: "The journey begins in Colombia, with cargo awaiting onward movement.",
        time: "2h 18m",
        conditions: "4.2°C · within example range",
        operator: "Menzies Aviation · United Cargo station",
      },
      {
        type: "GROUND HANDLING",
        location: "Swissport Cargo · Miami International Airport",
        address: "2000 NW 62nd Avenue, Building 711 · Miami, Florida",
        summary: "An arrival-side handling stop, with time and conditions in context.",
        time: "1h 42m",
        conditions: "4.1–4.8°C · within example range",
        operator: "Swissport",
      },
      {
        type: "COURIER FACILITY",
        location: "FedEx Ship Center · Miami",
        address: "6100 NW 36th Street · Miami, Florida",
        summary: "A brief temperature rise stands out in the timeline.",
        time: "3h 06m",
        conditions: "8.6°C for 24m · above example range",
        operator: "FedEx",
        exception: true,
      },
      {
        type: "COLD STORAGE",
        location: "Lineage · Medley cold storage",
        address: "13700 NW 115th Avenue · Medley, Florida",
        summary: "Temperature-controlled storage, with continuous condition monitoring.",
        time: "12h 30m · example",
        conditions: "3.8–4.3°C · within example range",
        operator: "Lineage Logistics",
      },
      {
        type: "RETAIL DESTINATION",
        location: "Near Walmart Supercenter · Doral",
        address: "Store #2091 · 8651 NW 13th Terrace · Doral, Florida",
        summary: "Observations continue after the delivery scan.",
        time: "16m after scan",
        conditions: "4.7°C · recording continued",
        operator: "Not identified in this example",
      },
    ],
  }}});

export function Updated() {
  const { t } = useLang();
  const copy = t.locationJourney;
  const [active, setActive] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const stopsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const pointerWithinJourney = useRef(false);

  useEffect(() => {
    const elements = stopsRef.current.filter((element): element is HTMLButtonElement => !!element);
    if (!("IntersectionObserver" in window) || elements.length === 0) return;
    const observer = new IntersectionObserver((entries) => {
      if (pointerWithinJourney.current) return;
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
  const favicons = [
    "/__mockup/images/location-journey/company-icons/united.jpg",
    "/__mockup/images/location-journey/company-icons/swissport.png",
    "/__mockup/images/location-journey/company-icons/fedex.png",
    "/__mockup/images/location-journey/company-icons/lineage.png",
    "/__mockup/images/location-journey/company-icons/walmart.png",
  ];
  const logos = [
    <img key="united" src="/__mockup/images/location-journey/United_Airlines_Logo.svg" alt="United Airlines" className="lj-logo lj-logo--united" />,
    <img key="swissport" src="/__mockup/images/location-journey/330px-Swissport_logo.svg.webp" alt="Swissport" className="lj-logo" />,
    <img key="fedex" src="/__mockup/images/location-journey/fedex-seeklogo.svg" alt="FedEx" className="lj-logo lj-logo--fedex" />,
    <img key="lineage" src="/__mockup/images/location-journey/330px-Lineage_Logistics_logo.svg.webp" alt="Lineage Logistics" className="lj-logo" />,
    <img key="walmart" src="/__mockup/images/location-journey/330px-Walmart_logo_(2008).svg.webp" alt="Walmart" className="lj-logo" />,
  ];

  return (
    <section id="location-intelligence" ref={sectionRef} className="location-journey" aria-labelledby="location-journey-title">
      <div className="location-journey__inner">
        <header className="location-journey__header">
          <div>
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
          <div
            className="lj-stops"
            aria-label={copy.journeyLabel}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") pointerWithinJourney.current = true;
            }}
            onPointerLeave={() => { pointerWithinJourney.current = false; }}
          >
            {stops.map((stop, index) => (
              <button
                type="button"
                key={stop.location}
                ref={(element) => { stopsRef.current[index] = element; }}
                data-stop-index={index}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") setActive(index);
                }}
                onFocus={() => setActive(index)}
                onClick={() => scrollToStop(index)}
                aria-pressed={active === index}
                aria-expanded={active === index}
                aria-label={`${copy.stopLabel} ${index + 1}: ${stop.location}`}
                className={`lj-stop ${active === index ? "is-active" : ""}`}
                data-testid={`button-journey-stop-${index + 1}`}
              >
                <span className="lj-stop__index" aria-hidden="true">
                  <img src={favicons[index]} alt="" className="lj-stop__favicon" />
                </span>
                <span className="lj-stop__content">
                  <span className="lj-stop__topline">
                    <span className="lj-stop__type">{stop.type}</span>
                    <span className="lj-stop__brand">{logos[index]}</span>
                  </span>
                  <span className="lj-stop__location">{stop.location}</span>
                  <span className="lj-stop__address">{stop.address}</span>
                  <span className="lj-stop__summary">{stop.summary}</span>
                  {active === index && (
                    <span id={`journey-stop-details-${index}`} className="lj-stop__details">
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
