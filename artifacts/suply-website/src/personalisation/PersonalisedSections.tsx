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
import { Button } from "../components/site/primitives";
import { stripArrow } from "../components/site/Layout";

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
      <h2 className="type-display mx-auto max-w-[56rem] text-balance">{c.headline(shipmentsNoun(view, lang))}</h2>
      <p className="text-xl-body mx-auto mt-7 max-w-[40rem] text-gray-60">{c.body}</p>
      <p
        className={`mt-9 inline-flex max-w-full items-center gap-3 rounded-full border border-gray-10 bg-white py-2 pr-5 text-[15px] text-gray-80 shadow-[0_10px_30px_-18px_rgba(7,7,7,0.35)] ${
          view.company ? "pl-2" : "pl-5"
        }`}
      >
        {view.company && <CompanyMark favicon={view.company.favicon} initial={view.company.initial} size={28} />}
        <span className="min-w-0 text-left">{line}</span>
      </p>
      <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Button
          onClick={() => {
            track("call");
            openCalWithNotes(c.notes(line));
          }}
          className="w-full sm:w-auto"
        >
          {stripArrow(c.talk)}
        </Button>
        <Button variant="outline-lg" arrow={false} onClick={() => openEngageWithContext(c.notes(line), context)} className="w-full sm:w-auto">
          {c.message}
        </Button>
      </div>
    </>
  );
}
