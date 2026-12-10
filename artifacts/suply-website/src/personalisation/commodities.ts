/**
 * Commodity presets used when tailoring the site. Temperature ranges and unit
 * values are typical industry figures for an illustrative example, never
 * claims about a visitor's own cargo. Every savings input is editable on the page.
 */
import type { CommodityId, Mode } from "./types";

type L = { en: string; es: string };

export interface CommodityPreset {
  id: CommodityId;
  /** Chip label. */
  label: L;
  /** Plural noun in a sentence: "your bananas", "sus bananos". */
  noun: L;
  /** Singular adjective-ish form: "banana shipments", "envíos de banano". */
  shipments: L;
  defaultMode: Mode;
  /**
   * Most of it flies. Public shipment records (bills of lading, customs data)
   * only cover sea freight, so for these goods they show that some goes by
   * sea, not how most of it moves.
   */
  mostlyFlown?: boolean;
  /** Agreed carrying range for the illustrative timeline, in °C. */
  range: [number, number];
  setpoint: number;
  /** What a receiver typically reports on arrival. */
  receiverIssue: L;
  /** ROI framing: the unit a receiver deducts in. */
  unit: { one: L; many: L };
  /** Typical units per 40ft reefer (ocean) or per air shipment. */
  unitsPerLoad: { ocean: number; air: number; road: number };
  /** Default value per unit in USD (editable). */
  valuePerUnit: number;
}

const p = (x: CommodityPreset) => x;

export const COMMODITIES: Record<CommodityId, CommodityPreset> = {
  bananas: p({
    id: "bananas",
    label: { en: "Bananas", es: "Banano" },
    noun: { en: "bananas", es: "bananos" },
    shipments: { en: "banana shipments", es: "envíos de banano" },
    defaultMode: "ocean",
    range: [13, 14.5],
    setpoint: 13.3,
    receiverIssue: { en: "premature ripening", es: "maduración prematura" },
    unit: { one: { en: "box", es: "caja" }, many: { en: "boxes", es: "cajas" } },
    unitsPerLoad: { ocean: 1080, air: 0, road: 1080 },
    valuePerUnit: 7,
  }),
  pineapples: p({
    id: "pineapples",
    label: { en: "Pineapples", es: "Piña" },
    noun: { en: "pineapples", es: "piñas" },
    shipments: { en: "pineapple shipments", es: "envíos de piña" },
    defaultMode: "ocean",
    range: [7, 10],
    setpoint: 7.5,
    receiverIssue: { en: "internal browning", es: "pardeamiento interno" },
    unit: { one: { en: "box", es: "caja" }, many: { en: "boxes", es: "cajas" } },
    unitsPerLoad: { ocean: 1540, air: 0, road: 1540 },
    valuePerUnit: 9,
  }),
  avocados: p({
    id: "avocados",
    label: { en: "Avocados", es: "Aguacate" },
    noun: { en: "avocados", es: "aguacates" },
    shipments: { en: "avocado shipments", es: "envíos de aguacate" },
    defaultMode: "ocean",
    range: [5, 7],
    setpoint: 5.5,
    receiverIssue: { en: "early softening", es: "ablandamiento prematuro" },
    unit: { one: { en: "box", es: "caja" }, many: { en: "boxes", es: "cajas" } },
    unitsPerLoad: { ocean: 5280, air: 0, road: 5280 },
    valuePerUnit: 10,
  }),
  mangoes: p({
    id: "mangoes",
    label: { en: "Mangoes", es: "Mango" },
    noun: { en: "mangoes", es: "mangos" },
    shipments: { en: "mango shipments", es: "envíos de mango" },
    defaultMode: "ocean",
    range: [10, 13],
    setpoint: 10,
    receiverIssue: { en: "chilling injury", es: "daño por frío" },
    unit: { one: { en: "box", es: "caja" }, many: { en: "boxes", es: "cajas" } },
    unitsPerLoad: { ocean: 5000, air: 400, road: 5000 },
    valuePerUnit: 6,
  }),
  citrus: p({
    id: "citrus",
    label: { en: "Citrus", es: "Cítricos" },
    noun: { en: "citrus", es: "cítricos" },
    shipments: { en: "citrus shipments", es: "envíos de cítricos" },
    defaultMode: "ocean",
    range: [4, 8],
    setpoint: 6,
    receiverIssue: { en: "decay on arrival", es: "pudrición a la llegada" },
    unit: { one: { en: "carton", es: "caja" }, many: { en: "cartons", es: "cajas" } },
    unitsPerLoad: { ocean: 1600, air: 0, road: 1600 },
    valuePerUnit: 12,
  }),
  grapes: p({
    id: "grapes",
    label: { en: "Grapes", es: "Uva" },
    noun: { en: "grapes", es: "uvas" },
    shipments: { en: "grape shipments", es: "envíos de uva" },
    defaultMode: "ocean",
    range: [-0.5, 1],
    setpoint: 0,
    receiverIssue: { en: "botrytis and stem browning", es: "botrytis y raquis pardo" },
    unit: { one: { en: "box", es: "caja" }, many: { en: "boxes", es: "cajas" } },
    unitsPerLoad: { ocean: 2400, air: 300, road: 2400 },
    valuePerUnit: 15,
  }),
  berries: p({
    id: "berries",
    label: { en: "Berries", es: "Berries" },
    noun: { en: "berries", es: "berries" },
    shipments: { en: "berry shipments", es: "envíos de berries" },
    defaultMode: "air",
    range: [0, 2],
    setpoint: 0.5,
    receiverIssue: { en: "mould and soft fruit", es: "moho y fruta blanda" },
    unit: { one: { en: "flat", es: "caja" }, many: { en: "flats", es: "cajas" } },
    unitsPerLoad: { ocean: 4000, air: 600, road: 4000 },
    valuePerUnit: 20,
  }),
  cherries: p({
    id: "cherries",
    label: { en: "Cherries", es: "Cerezas" },
    noun: { en: "cherries", es: "cerezas" },
    shipments: { en: "cherry shipments", es: "envíos de cerezas" },
    defaultMode: "ocean",
    range: [-0.5, 1],
    setpoint: 0,
    receiverIssue: { en: "pitting and decay", es: "pitting y pudrición" },
    unit: { one: { en: "box", es: "caja" }, many: { en: "boxes", es: "cajas" } },
    unitsPerLoad: { ocean: 4000, air: 500, road: 4000 },
    valuePerUnit: 40,
  }),
  apples_pears: p({
    id: "apples_pears",
    label: { en: "Apples & pears", es: "Manzanas y peras" },
    noun: { en: "apples and pears", es: "manzanas y peras" },
    shipments: { en: "apple and pear shipments", es: "envíos de manzanas y peras" },
    defaultMode: "ocean",
    range: [-0.5, 2],
    setpoint: 0.5,
    receiverIssue: { en: "softening and bruising", es: "ablandamiento y golpes" },
    unit: { one: { en: "carton", es: "caja" }, many: { en: "cartons", es: "cajas" } },
    unitsPerLoad: { ocean: 1100, air: 0, road: 1100 },
    valuePerUnit: 18,
  }),
  vegetables: p({
    id: "vegetables",
    label: { en: "Vegetables", es: "Hortalizas" },
    noun: { en: "vegetables", es: "hortalizas" },
    shipments: { en: "vegetable shipments", es: "envíos de hortalizas" },
    defaultMode: "ocean",
    range: [2, 6],
    setpoint: 4,
    receiverIssue: { en: "wilting and decay", es: "marchitez y pudrición" },
    unit: { one: { en: "box", es: "caja" }, many: { en: "boxes", es: "cajas" } },
    unitsPerLoad: { ocean: 2000, air: 300, road: 2000 },
    valuePerUnit: 8,
  }),
  flowers: p({
    id: "flowers",
    label: { en: "Flowers", es: "Flores" },
    noun: { en: "flowers", es: "flores" },
    shipments: { en: "flower shipments", es: "envíos de flores" },
    defaultMode: "air",
    mostlyFlown: true,
    range: [1, 4],
    setpoint: 2,
    receiverIssue: { en: "short vase life", es: "menor vida en florero" },
    unit: { one: { en: "box", es: "caja" }, many: { en: "boxes", es: "cajas" } },
    unitsPerLoad: { ocean: 2000, air: 250, road: 1200 },
    valuePerUnit: 45,
  }),
  shrimp: p({
    id: "shrimp",
    label: { en: "Shrimp", es: "Camarón" },
    noun: { en: "shrimp", es: "camarón" },
    shipments: { en: "shrimp shipments", es: "envíos de camarón" },
    defaultMode: "ocean",
    range: [-25, -18],
    setpoint: -20,
    receiverIssue: { en: "signs of thawing", es: "señales de descongelación" },
    unit: { one: { en: "master carton", es: "caja máster" }, many: { en: "master cartons", es: "cajas máster" } },
    unitsPerLoad: { ocean: 1300, air: 0, road: 1300 },
    valuePerUnit: 60,
  }),
  fish: p({
    id: "fish",
    label: { en: "Fish & seafood", es: "Pescado y mariscos" },
    noun: { en: "fish", es: "pescado" },
    shipments: { en: "seafood shipments", es: "envíos de pescado" },
    defaultMode: "air",
    range: [0, 4],
    setpoint: 1,
    receiverIssue: { en: "shortened shelf life", es: "menor vida útil" },
    unit: { one: { en: "box", es: "caja" }, many: { en: "boxes", es: "cajas" } },
    unitsPerLoad: { ocean: 1200, air: 150, road: 800 },
    valuePerUnit: 120,
  }),
  meat: p({
    id: "meat",
    label: { en: "Meat", es: "Carne" },
    noun: { en: "meat", es: "carne" },
    shipments: { en: "meat shipments", es: "envíos de carne" },
    defaultMode: "ocean",
    range: [-1.5, 1],
    setpoint: -0.5,
    receiverIssue: { en: "shortened shelf life", es: "menor vida útil" },
    unit: { one: { en: "carton", es: "caja" }, many: { en: "cartons", es: "cajas" } },
    unitsPerLoad: { ocean: 1100, air: 0, road: 1100 },
    valuePerUnit: 110,
  }),
  dairy: p({
    id: "dairy",
    label: { en: "Dairy", es: "Lácteos" },
    noun: { en: "dairy products", es: "lácteos" },
    shipments: { en: "dairy shipments", es: "envíos de lácteos" },
    defaultMode: "ocean",
    range: [2, 6],
    setpoint: 4,
    receiverIssue: { en: "shortened shelf life", es: "menor vida útil" },
    unit: { one: { en: "carton", es: "caja" }, many: { en: "cartons", es: "cajas" } },
    unitsPerLoad: { ocean: 1400, air: 0, road: 1400 },
    valuePerUnit: 40,
  }),
  pharma: p({
    id: "pharma",
    label: { en: "Pharma", es: "Farma" },
    noun: { en: "pharmaceuticals", es: "productos farmacéuticos" },
    shipments: { en: "pharma shipments", es: "envíos farmacéuticos" },
    defaultMode: "air",
    mostlyFlown: true,
    range: [2, 8],
    setpoint: 5,
    receiverIssue: { en: "a temperature excursion on arrival", es: "una excursión de temperatura a la llegada" },
    unit: { one: { en: "shipper", es: "embalaje" }, many: { en: "shippers", es: "embalajes" } },
    unitsPerLoad: { ocean: 40, air: 10, road: 30 },
    valuePerUnit: 5000,
  }),
  other: p({
    id: "other",
    label: { en: "Other perishables", es: "Otros perecederos" },
    noun: { en: "cargo", es: "carga" },
    shipments: { en: "shipments", es: "envíos" },
    defaultMode: "ocean",
    range: [2, 8],
    setpoint: 5,
    receiverIssue: { en: "damage on arrival", es: "daños a la llegada" },
    unit: { one: { en: "box", es: "caja" }, many: { en: "boxes", es: "cajas" } },
    unitsPerLoad: { ocean: 1200, air: 200, road: 1200 },
    valuePerUnit: 10,
  }),
};

/** Shown in the manual chooser and the "other commodity" menu. */
export const COMMON_COMMODITIES: CommodityId[] = [
  "bananas",
  "avocados",
  "berries",
  "flowers",
  "shrimp",
  "pharma",
  "pineapples",
  "mangoes",
  "citrus",
  "grapes",
  "cherries",
  "apples_pears",
  "vegetables",
  "fish",
  "meat",
  "dairy",
];

export const MODE_LABEL: Record<Mode, { en: string; es: string }> = {
  ocean: { en: "Ocean", es: "Marítimo" },
  air: { en: "Air", es: "Aéreo" },
  road: { en: "Road", es: "Terrestre" },
};

/** "container", "air shipment", "truckload": the load a shipment travels as. */
export const LOAD_NOUN: Record<Mode, { one: { en: string; es: string }; many: { en: string; es: string } }> = {
  ocean: { one: { en: "container", es: "contenedor" }, many: { en: "containers", es: "contenedores" } },
  air: { one: { en: "air shipment", es: "envío aéreo" }, many: { en: "air shipments", es: "envíos aéreos" } },
  road: { one: { en: "truckload", es: "camión" }, many: { en: "truckloads", es: "camiones" } },
};

// Pricing is confidential until Suply speaks to the customer: never put a
// price, or a figure it could be worked out from, on a public page.
