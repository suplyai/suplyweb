/**
 * Picks the published customer story closest to the visitor: same product
 * first, then same origin. The stories are the ones already on the site.
 */
import type { PersonalView } from "../personalisation/resolve";

export function storyIndex(view: PersonalView): number | null {
  const c = view.commodity;
  const detail = (view.commodityDetail ?? "").toLowerCase();
  if (c === "berries" && /blue|arándano|arandano/.test(detail || "blue")) return 0;
  if (c === "fish" && /salm|salmón|salmon/.test(detail)) return 5;
  if (c === "shrimp" || c === "fish") return 1;
  if (c === "avocados") return 3;
  if (c === "grapes") return 4;
  if (c === "berries") return 0;
  switch (view.originCountry) {
    case "Peru":
      return 0;
    case "Ecuador":
      return c === "bananas" || c === "flowers" ? null : 1;
    case "Chile":
      return 2;
  }
  if (["grapes", "cherries", "apples_pears", "citrus", "mangoes", "vegetables"].includes(c)) return 2;
  return null;
}

/** The headline figure for each story, as the customer stories section shows it. */
export const STORY_STAT: Record<"en" | "es", Array<{ stat: string; suffix?: string }>> = {
  en: [{ stat: "21→6", suffix: "days" }, { stat: "−50%" }, { stat: "−35%" }, { stat: "60%" }, { stat: "$67k" }, { stat: "40→7", suffix: "days" }],
  es: [{ stat: "21→6", suffix: "días" }, { stat: "−50%" }, { stat: "−35%" }, { stat: "60%" }, { stat: "US$67k" }, { stat: "40→7", suffix: "días" }],
};

/**
 * Which outcome in each story repeats its headline figure ("Cut claim
 * resolution time from 21 days to 6" under "21→6 days"): left out where the
 * figure is shown, so the card doesn't say the same thing twice.
 */
export const STAT_LINE: Array<number | null> = [0, 2, 2, 0, 0, 0];
