/** Words and money formatting shared by the savings report and the brief emails. */
import type { LeverId } from "./savings-model";

export type Mode = "ocean" | "air" | "road";
export type Locale = "en" | "es";

export const LOAD: Record<Mode, Record<Locale, { one: string; many: string }>> = {
  ocean: { en: { one: "container", many: "containers" }, es: { one: "contenedor", many: "contenedores" } },
  air: { en: { one: "air shipment", many: "air shipments" }, es: { one: "envío aéreo", many: "envíos aéreos" } },
  road: { en: { one: "truckload", many: "truckloads" }, es: { one: "camión", many: "camiones" } },
};

export const MODE_LABEL: Record<Mode, Record<Locale, string>> = {
  ocean: { en: "Ocean", es: "Marítimo" },
  air: { en: "Air", es: "Aéreo" },
  road: { en: "Road", es: "Terrestre" },
};

export const LEVER_LABEL: Record<Locale, Record<LeverId, (m: Mode) => string>> = {
  en: {
    claims: () => "Recover more on cargo claims",
    deductions: () => "Reduce buyer deductions",
    demurrage: (m) => (m === "ocean" ? "Cut demurrage & detention fees" : m === "air" ? "Cut storage & handling fees" : "Cut waiting-time fees"),
    audit: () => "Recover overcharges, negotiate better rates",
    time: () => "Save staff time",
  },
  es: {
    claims: () => "Recupere más en reclamos de carga",
    deductions: () => "Reduzca los descuentos del comprador",
    demurrage: (m) =>
      m === "ocean" ? "Reduzca demoras y detenciones" : m === "air" ? "Reduzca cargos de almacenaje y manipulación" : "Reduzca cargos por tiempo de espera",
    audit: () => "Recupere sobrecargos y negocie mejores tarifas",
    time: () => "Ahorre tiempo de su equipo",
  },
};

export function cap(s: string) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

export function money(n: number, locale: Locale) {
  return new Intl.NumberFormat(locale === "es" ? "es-419" : "en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

