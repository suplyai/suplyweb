/**
 * When a product usually ships from a country, for the pilot's timing line.
 * Only well-known export seasons are listed; anything else gets no season
 * claim at all. Months are 1–12; "year" means it ships all year.
 */
import type { CommodityId } from "../personalisation/types";

type Season = number[] | "year";

const SEASONS: Record<string, Season> = {
  "berries|Peru": [8, 9, 10, 11, 12],
  "berries|Chile": [11, 12, 1, 2, 3],
  "avocados|Peru": [4, 5, 6, 7, 8],
  "avocados|Mexico": "year",
  "avocados|Colombia": "year",
  "grapes|Peru": [11, 12, 1, 2],
  "grapes|Chile": [12, 1, 2, 3, 4],
  "grapes|South Africa": [11, 12, 1, 2, 3, 4],
  "cherries|Chile": [11, 12, 1],
  "mangoes|Peru": [11, 12, 1, 2, 3],
  "citrus|South Africa": [4, 5, 6, 7, 8, 9, 10],
  "citrus|Spain": [10, 11, 12, 1, 2, 3, 4, 5],
  "bananas|*": "year",
  "pineapples|*": "year",
  "flowers|*": "year",
  "shrimp|*": "year",
  "fish|*": "year",
  "meat|*": "year",
  "dairy|*": "year",
  "pharma|*": "year",
};

export function seasonFor(commodity: CommodityId, country: string | null): Season | null {
  return (country ? SEASONS[`${commodity}|${country}`] : undefined) ?? SEASONS[`${commodity}|*`] ?? null;
}

const MONTHS = {
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  es: ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"],
};

/** One plain line about when a pilot can run, or null when we don't know the season. */
export function timingLine(commodity: CommodityId, country: string | null, lang: "en" | "es", now = new Date()): string | null {
  const season = seasonFor(commodity, country);
  if (!season) return null;
  if (season === "year") {
    return lang === "es" ? "Usted envía todo el año, así que el piloto puede empezar cualquier semana." : "You ship all year, so a pilot can start in any week.";
  }
  const m = now.getMonth() + 1;
  const first = season[0];
  const last = season[season.length - 1];
  const range = `${MONTHS[lang][first - 1]}${lang === "es" ? " a " : " to "}${MONTHS[lang][last - 1]}`;
  if (season.includes(m)) {
    return lang === "es"
      ? `Su temporada suele ir de ${range} y usted está en ella: el piloto puede ir en los envíos de esta temporada.`
      : `Your season usually runs ${range}, and you're in it now: the pilot can ride on this season's shipments.`;
  }
  const monthsAway = (first - m + 12) % 12;
  return lang === "es"
    ? `Su temporada suele empezar en ${MONTHS.es[first - 1]}${monthsAway <= 3 ? `, en unas ${Math.max(1, monthsAway * 4)} semanas` : ""}. Si lo preparamos ahora, los dispositivos van en sus primeros contenedores.`
    : `Your season usually starts in ${MONTHS.en[first - 1]}${monthsAway <= 3 ? `, about ${Math.max(1, monthsAway * 4)} weeks away` : ""}. Set it up now and the devices are in your first containers.`;
}
