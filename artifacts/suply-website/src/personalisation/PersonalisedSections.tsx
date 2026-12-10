import React from "react";
import { Ship, Plane, Truck, Thermometer, FileCheck2, ExternalLink } from "lucide-react";
import { useLang } from "../i18n/LangContext";
import { PERSONALISE_COPY } from "./copy";
import { countryName, placeName } from "./geo";
import {
  commodityLabel,
  commodityNoun,
  enquiryLine,
  laneArrow,
  lanephrase,
  shipmentsNoun,
} from "./labels";
import type { PersonalView } from "./resolve";
import { openCalWithNotes, openEngageWithContext } from "../lib/booking";

export { openCalWithNotes, openEngageWithContext };

type Lang = "en" | "es";

const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

// ─── Operational challenges (section 2) ─────────────────────────────────────

export function challengesHeadline(view: PersonalView, lang: Lang): string {
  return PERSONALISE_COPY[lang].challenges.headline(shipmentsNoun(view, lang));
}

export function ChallengesBody({ view }: { view: PersonalView }) {
  const { lang } = useLang();
  const c = PERSONALISE_COPY[lang].challenges;
  const lane = view.lane;
  const mode = view.mode;
  // Name a place here only when research named it; typical hubs and ports
  // belong to the labelled example shipment, not to statements about the lane.
  const factual = lane && !lane.illustrative ? lane : null;
  const hub = factual?.hub && factual.hubNamed && mode !== "road" ? placeName(factual.hub, lang) : null;
  const origin = factual?.originNamed ? placeName(factual.origin, lang) : null;
  const dest = factual?.destinationNamed ? placeName(factual.destination, lang) : null;
  const transships = Boolean(lane?.hub);
  const lines: string[] = [];
  if (mode !== "road") {
    if (hub) lines.push(mode === "air" ? c.missedAir(hub) : c.missedHub(hub));
    else if (transships || mode === "air") lines.push(c.missedGeneric[mode]);
    else lines.push(origin ? c.missedOrigin(origin) : c.rolledGeneric);
    const dwellAt = hub ?? dest;
    lines.push(dwellAt ? c.dwell(dwellAt) : c.dwellGeneric[mode]);
  } else {
    lines.push(c.dwellGeneric.road);
  }
  lines.push(c.issue(view.preset.receiverIssue[lang]));
  lines.push(c.evidence);
  return (
    <div className="text-suply-black/80 mb-8">
      <p className="mb-4">{lane && !lane.illustrative ? c.lead(lanephrase(lane, lang)) : c.leadNoLane}</p>
      <ul className="mb-4 flex flex-col gap-1.5">
        {lines.map((l) => (
          <li key={l} className="flex gap-3">
            <span className="mt-[10px] w-1.5 h-1.5 rounded-full bg-suply-black shrink-0" aria-hidden="true" />
            <span>{l}</span>
          </li>
        ))}
      </ul>
      <p>{c.close}</p>
    </div>
  );
}

// ─── Product emphasis ───────────────────────────────────────────────────────

export function PersonalisedProduct({ view }: { view: PersonalView }) {
  const { lang } = useLang();
  const c = PERSONALISE_COPY[lang].product;
  const lane = view.lane;
  const laneText = lane
    ? lanephrase(lane, lang)
    : view.originCountry
      ? lang === "es"
        ? `cada ruta desde ${countryName(view.originCountry, lang)}`
        : `every lane from ${countryName(view.originCountry, lang, true)}`
      : lang === "es"
        ? "cada ruta"
        : "every lane";
  const VisIcon = view.mode === "air" ? Plane : view.mode === "road" ? Truck : Ship;
  const cards = [
    { icon: VisIcon, title: c.visibility[view.mode], body: c.visibilityBody[view.mode](laneText) },
    { icon: Thermometer, title: c.condition, body: c.conditionBody(commodityNoun(view, lang)) },
    { icon: FileCheck2, title: c.claims, body: c.claimsBody(view.preset.receiverIssue[lang]) },
  ];
  return (
    <section className="w-full bg-suply-off-white pb-[96px] lg:pb-[140px] px-[32px] md:px-[48px] lg:px-[80px]">
      <div className="max-w-[1280px] mx-auto">
        <span className="section-label block mb-6 text-suply-black/70">{c.label(view.company?.name ?? null)}</span>
        <h2 className="mb-10 lg:mb-14 max-w-[900px] !text-[36px] sm:!text-[48px] lg:!text-[64px]">{c.headline}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
          {cards.map((card) => (
            <div key={card.title} className="rounded-[20px] bg-suply-white p-6 lg:p-8 flex flex-col gap-4">
              <span className="w-10 h-10 rounded-[10px] bg-suply-mint flex items-center justify-center">
                <card.icon className="w-5 h-5" aria-hidden="true" />
              </span>
              <h3 className="!text-[22px] lg:!text-[26px] leading-[1.05]">{card.title}</h3>
              <p className="text-suply-black/70 text-[15px] leading-[1.65]">{card.body}</p>
            </div>
          ))}
        </div>
        {view.loggers && (
          <div className="mt-6 rounded-[24px] bg-suply-mint p-5 lg:p-8 grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-[16px] bg-suply-white p-6 flex flex-col justify-between gap-4">
              <p className="font-display uppercase text-[28px] lg:text-[34px] leading-[1.05]">{c.loggersTitle}</p>
              <p className="text-[12px] text-suply-black/55">
                {c.loggersSource}:{" "}
                {view.loggers.sources.slice(0, 2).map((s, i) => (
                  <React.Fragment key={s.url}>
                    {i > 0 && ", "}
                    <a href={s.url} target="_blank" rel="noopener noreferrer nofollow" className="underline inline-flex items-center gap-0.5">
                      {hostOf(s.url)}
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </React.Fragment>
                ))}
              </p>
            </div>
            <div className="rounded-[16px] bg-suply-black text-suply-white p-6">
              <p className="text-[16px] lg:text-[17px] leading-[1.65] text-suply-white/85">{c.loggersBody}</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export function PersonalisedCta({ view }: { view: PersonalView }) {
  const { lang } = useLang();
  const c = PERSONALISE_COPY[lang].cta;
  const line = enquiryLine(view, lang);
  const context: Record<string, string> = {
    ...(view.company ? { company: view.company.name, website: view.company.domain } : {}),
    commodity: commodityLabel(view, lang),
    mode: view.mode,
    ...(view.lane ? { lane: `${laneArrow(view.lane, "en")}${view.lane.illustrative ? " (example)" : ""}` } : {}),
    ...(view.originCountry ? { origin: view.originCountry } : {}),
  };
  return (
    <>
      <h2 className="text-suply-white mb-8">{c.headline(shipmentsNoun(view, lang))}</h2>
      <p className="text-suply-white/80 max-w-[580px] mx-auto mb-6 text-[18px]">{c.body}</p>
      <p className="inline-flex flex-wrap justify-center items-center gap-x-2 rounded-full bg-suply-white/10 text-suply-white/85 text-[14px] px-4 py-1.5 mb-10">
        {line}
      </p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-6">
        <button
          type="button"
          onClick={() => openCalWithNotes(c.notes(line))}
          className="inline-flex items-center justify-center bg-suply-white text-suply-black rounded-[8px] px-[28px] py-[14px] text-[15px] font-medium transition-transform duration-200 hover:scale-[0.98] cursor-pointer w-full sm:w-auto"
        >
          {c.talk}
        </button>
        <button
          type="button"
          onClick={() => openEngageWithContext(c.notes(line), context)}
          className="inline-flex items-center justify-center bg-transparent border border-suply-white text-suply-white rounded-[8px] px-[28px] py-[14px] text-[15px] font-medium transition-transform duration-200 hover:scale-[0.98] cursor-pointer w-full sm:w-auto"
        >
          {c.message}
        </button>
      </div>
    </>
  );
}
