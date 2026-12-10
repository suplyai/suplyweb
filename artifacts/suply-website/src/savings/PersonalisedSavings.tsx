import { useLang } from "../i18n/LangContext";
import { commodityLabel, commodityNoun, enquiryLine, laneArrow, shipmentsNoun } from "../personalisation/labels";
import type { PersonalView } from "../personalisation/resolve";
import { SavingsPanel } from "./SavingsPanel";

/** The savings calculator, prefilled from the visitor's tailored view. */
export function PersonalisedSavings({ view }: { view: PersonalView }) {
  const { lang } = useLang();
  const verified = view.verifiedContainersPerYear && view.mode === "ocean" ? view.verifiedContainersPerYear : null;
  const context: Record<string, string> = {
    ...(view.company ? { company: view.company.name, website: view.company.domain } : {}),
    commodity: commodityLabel(view, lang),
    mode: view.mode,
    ...(view.lane ? { lane: `${laneArrow(view.lane, "en")}${view.lane.illustrative ? " (example)" : ""}` } : {}),
    ...(view.originCountry ? { origin: view.originCountry } : {}),
  };
  return (
    <SavingsPanel
      surface="section"
      fixed={{
        commodity: view.commodity,
        mode: view.mode,
        noun: commodityNoun(view, lang),
        shipmentsNoun: shipmentsNoun(view, lang),
        commodityLabel: commodityLabel(view, lang),
      }}
      verified={verified}
      companyName={view.company?.name ?? null}
      enquiry={enquiryLine(view, lang)}
      context={context}
    />
  );
}
