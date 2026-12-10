/**
 * The "Others monitor your cargo" section for a visitor whose country we can
 * guess but whose company we don't know: the site's own words, with the
 * example timelines of a typical exporter from that country (its product, its
 * mode, and the inspection every export there goes through).
 *
 * Headline, titles and explanations stay the site's own, so nothing claims to
 * know what the visitor ships; the first timeline is labelled with the example
 * it follows, as the example brief above it is.
 */
import type { StoryContent } from "../components/ShipmentStory";
import type { CountryHint } from "./countryHint";
import { countryName } from "./geo";
import type { PersonalView } from "./resolve";
import { personalStory, type BaseStory } from "./story";

type Lang = "en" | "es";

export function countryExampleStory(base: BaseStory, view: PersonalView, hint: CountryHint, lang: Lang): StoryContent & { sub: string } {
  const example = personalStory(view, lang, base);
  const what = hint.product[lang];
  const where = countryName(hint.country, lang);
  const tag = lang === "es" ? `${what} desde ${where}` : `${what} from ${where}`;
  return {
    ...base,
    stages: base.stages.map((stage, i) => {
      const e = example.stages[i];
      if (!e) return stage;
      const chain = i === 0 ? [e.chain[0], hint.inspection[lang], ...e.chain.slice(1)] : e.chain;
      return { ...stage, chain, chainLabel: i === 0 ? `${e.chainLabel} · ${tag}` : e.chainLabel };
    }),
  };
}
