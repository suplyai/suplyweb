/**
 * The few product names that change across Latin America, used when the
 * shipment's origin is known. Everything else is one neutral Spanish.
 */
import type { CommodityPreset } from "./commodities";

/** Where an avocado is a "palta". Mexico, Colombia, Ecuador and Central America say "aguacate". */
const PALTA = new Set(["Peru", "Chile", "Argentina", "Uruguay", "Bolivia"]);

export function localPreset(preset: CommodityPreset, originCountry: string | null): CommodityPreset {
  if (preset.id === "avocados" && originCountry && PALTA.has(originCountry)) {
    return {
      ...preset,
      label: { ...preset.label, es: "Palta" },
      noun: { ...preset.noun, es: "paltas" },
      shipments: { ...preset.shipments, es: "envíos de palta" },
    };
  }
  return preset;
}
