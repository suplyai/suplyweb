import React from "react";
import { track } from "./activity";
import { useLang } from "../i18n/LangContext";
import { PERSONALISE_COPY } from "./copy";
import { CompanyMark } from "./CompanyMark";
import { placeName } from "./geo";
import {
  commodityLabel,
  enquiryLine,
  laneArrow,
  lanephrase,
  shipmentsNoun,
} from "./labels";
import type { PersonalView } from "./resolve";
import { usePersonalisation } from "./PersonalisationContext";
import { openCalWithNotes, openEngageWithContext } from "../lib/booking";

export { openCalWithNotes, openEngageWithContext };

type Lang = "en" | "es";

// ─── Call to action ─────────────────────────────────────────────────────────

export function PersonalisedCta({ view }: { view: PersonalView }) {
  const { lang } = useLang();
  const c = PERSONALISE_COPY[lang].cta;
  const laneText = usePersonalisation().state.overrides.laneText;
  const line = enquiryLine(view, lang, laneText);
  const context: Record<string, string> = {
    ...(view.company ? { company: view.company.name, website: view.company.domain } : {}),
    commodity: commodityLabel(view, lang),
    mode: view.mode,
    ...(laneText ? { lane: laneText } : view.lane ? { lane: `${laneArrow(view.lane, "en")}${view.lane.illustrative ? " (example)" : ""}` } : {}),
    ...(view.originCountry ? { origin: view.originCountry } : {}),
  };
  return (
    <>
      <h2 className="text-suply-white mb-8">{c.headline(shipmentsNoun(view, lang))}</h2>
      <p className="text-suply-white/80 max-w-[580px] mx-auto mb-6 text-[18px]">{c.body}</p>
      <p
        className={`inline-flex items-center gap-2.5 rounded-full bg-suply-white/10 text-suply-white/85 text-[14px] py-1.5 pr-4 mb-10 max-w-full ${
          view.company ? "pl-1.5" : "pl-4"
        }`}
      >
        {view.company && <CompanyMark favicon={view.company.favicon} initial={view.company.initial} size={26} />}
        <span className="min-w-0">{line}</span>
      </p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-6">
        <button
          type="button"
          onClick={() => {
            track("call");
            openCalWithNotes(c.notes(line));
          }}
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
