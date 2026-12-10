/** Copy for the savings calculator. Spanish uses "tú", as across the site. */
import type { Mode } from "../personalisation/types";
import type { LeverId, SavingsInputs } from "./model";

type InputKey = keyof SavingsInputs;

export interface SavingsCopy {
  label: string;
  headline: (shipments: string | null) => string;
  intro: string;
  basics: string;
  whatYouShip: string;
  howItMoves: string;
  shipmentsPerYear: (loads: string) => string;
  cargoValue: (load: string) => string;
  cargoValueNote: (noun: string, units: string, unitMany: string, unitValue: string, unitOne: string) => string;
  cargoValueNoteFallback: string;
  freightCost: (load: string) => string;
  freightCostNote: string;
  prefilled: (year: string | null) => string;
  enterOwn: string;
  source: string;
  levers: Record<LeverId, { title: (mode: Mode) => string; how: (mode: Mode) => string }>;
  fields: Record<Exclude<InputKey, "shipments" | "cargoValue" | "freightCost">, string>;
  adjust: string;
  hide: string;
  reset: string;
  totalLabel: string;
  perShipment: (value: string, load: string) => string;
  shareOfTotal: (pct: string) => string;
  pricing: string;
  talk: string;
  emailMe: string;
  emailLabel: string;
  companyLabel: string;
  send: string;
  sending: string;
  sent: (email: string) => string;
  sendError: string;
  emailNote: string;
  illustrative: string;
  notes: (summary: string) => string;
  summary: (total: string, shipments: string, loads: string) => string;
  close: string;
}

const en: SavingsCopy = {
  label: "Savings calculator",
  headline: (s) => (s ? `Where the savings are in your ${s}.` : "Where the savings are in your shipments."),
  intro:
    "Suply audits every shipment for delays, demurrage and charges, compares carriers on your lanes and builds the evidence for each claim. Start from conservative assumptions, then put in your own numbers.",
  basics: "Your shipments",
  whatYouShip: "What you ship",
  howItMoves: "How it moves",
  shipmentsPerYear: (loads) => `${cap(loads)} per year`,
  cargoValue: (load) => `Cargo value per ${load}`,
  cargoValueNote: (noun, units, unitMany, unitValue, unitOne) =>
    `Typical for ${noun}: ${units} ${unitMany} at ${unitValue} per ${unitOne}. Put in your own.`,
  cargoValueNoteFallback: "A typical figure. Put in your own.",
  freightCost: (load) => `Freight cost per ${load}`,
  freightCostNote: "A conservative typical figure. Put in your own.",
  prefilled: (year) => (year ? `Prefilled from public trade records for ${year}.` : "Prefilled from public trade records."),
  enterOwn: "Enter your own number. We don't estimate your volume.",
  source: "Source",
  levers: {
    delays: {
      title: () => "Delays and dwell",
      how: (m) =>
        m === "road"
          ? "We audit every trip for delays and time lost at docks and borders, so your team acts before the cargo loses value."
          : "We audit every shipment for delays and time lost at ports and hubs, so your team acts before the cargo loses value.",
    },
    demurrage: {
      title: (m) => (m === "ocean" ? "Demurrage and detention" : m === "air" ? "Storage and handling charges" : "Waiting-time charges"),
      how: (m) =>
        m === "ocean"
          ? "Timestamped port and terminal events show when the clock really started, so charges are avoided or disputed with evidence."
          : m === "air"
            ? "Timestamped handling events show where cargo waited and why, so charges are avoided or disputed with evidence."
            : "Timestamped arrival and departure events show who kept the truck waiting, so charges are avoided or disputed with evidence.",
    },
    audit: {
      title: () => "Freight cost audit",
      how: () =>
        "We check what you're billed against what actually happened on each shipment: waiting time, storage, surcharges and re-handling.",
    },
    carriers: {
      title: () => "Carrier comparison",
      how: () =>
        "On-time, dwell and condition performance by carrier and lane, ready for your next rate or service negotiation.",
    },
    claims: {
      title: () => "Claims evidence",
      how: () =>
        "Readings, port events and custody for every leg, compiled into a claim pack for each shipment, so more claims succeed and close faster.",
    },
  },
  fields: {
    delayedShare: "Shipments delayed enough to cost value",
    delayLossShare: "Value lost on a delayed shipment",
    delayAvoidShare: "Share of that loss avoided by acting early",
    chargeShare: "Shipments that incur these charges",
    chargeAmount: "Average charge when it happens",
    chargeAvoidShare: "Share avoided or disputed successfully",
    auditShare: "Share of freight spend recovered",
    carrierShare: "Improvement on freight spend at negotiation",
    claimShare: "Shipments with a claim",
    claimLossShare: "Average loss per claim, as a share of cargo value",
    recoveryUplift: "Extra share of each claim recovered with evidence",
    claimHours: "Hours saved per claim",
    hourlyCost: "Cost of an hour of your team's time",
  },
  adjust: "Adjust assumptions",
  hide: "Hide assumptions",
  reset: "Reset to conservative defaults",
  totalLabel: "Illustrative annual value",
  perShipment: (v, load) => `About ${v} per ${load}.`,
  shareOfTotal: (pct) => `${pct} of the total`,
  pricing: "Pricing is agreed with you, based on your shipments.",
  talk: "Talk to us →",
  emailMe: "Email me this breakdown",
  emailLabel: "Work email",
  companyLabel: "Company",
  send: "Send",
  sending: "Sending…",
  sent: (email) => `Sent to ${email}.`,
  sendError: "We couldn't send it. Try again, or email hello@suply.ai.",
  emailNote: "We'll send this breakdown and follow up once.",
  illustrative:
    "Illustrative. Calculated from the figures shown, which start from conservative industry assumptions. Not a projection of your results.",
  notes: (summary) => `From the savings calculator: ${summary}`,
  summary: (total, shipments, loads) => `${total} a year in illustrative value across ${shipments} ${loads}`,
  close: "Close",
};

const es: SavingsCopy = {
  label: "Calculadora de ahorro",
  headline: (s) => (s ? `Dónde está el ahorro en tus ${s}.` : "Dónde está el ahorro en tus envíos."),
  intro:
    "Suply audita cada envío en busca de retrasos, demoras y cargos, compara transportistas en tus rutas y arma la evidencia de cada reclamo. Parte de supuestos conservadores y luego pon tus propias cifras.",
  basics: "Tus envíos",
  whatYouShip: "Qué envías",
  howItMoves: "Cómo se mueve",
  shipmentsPerYear: (loads) => `${cap(loads)} al año`,
  cargoValue: (load) => `Valor de la carga por ${load}`,
  cargoValueNote: (noun, units, unitMany, unitValue, unitOne) =>
    `Típico para ${noun}: ${units} ${unitMany} a ${unitValue} por ${unitOne}. Pon tu cifra.`,
  cargoValueNoteFallback: "Una cifra típica. Pon la tuya.",
  freightCost: (load) => `Costo del flete por ${load}`,
  freightCostNote: "Una cifra típica conservadora. Pon la tuya.",
  prefilled: (year) => (year ? `Precargado de registros públicos de comercio de ${year}.` : "Precargado de registros públicos de comercio."),
  enterOwn: "Escribe tu propia cifra. No estimamos tu volumen.",
  source: "Fuente",
  levers: {
    delays: {
      title: () => "Retrasos y tiempos de espera",
      how: (m) =>
        m === "road"
          ? "Auditamos cada viaje en busca de retrasos y tiempo perdido en andenes y fronteras, para que tu equipo actúe antes de que la carga pierda valor."
          : "Auditamos cada envío en busca de retrasos y tiempo perdido en puertos y escalas, para que tu equipo actúe antes de que la carga pierda valor.",
    },
    demurrage: {
      title: (m) =>
        m === "ocean" ? "Demoras y detenciones" : m === "air" ? "Cargos de almacenaje y manipulación" : "Cargos por tiempo de espera",
      how: (m) =>
        m === "ocean"
          ? "Los eventos de puerto y terminal con fecha y hora muestran cuándo empezó a correr el reloj, para evitar cargos o disputarlos con evidencia."
          : m === "air"
            ? "Los eventos de manipulación con fecha y hora muestran dónde esperó la carga y por qué, para evitar cargos o disputarlos con evidencia."
            : "Los eventos de llegada y salida con fecha y hora muestran quién hizo esperar al camión, para evitar cargos o disputarlos con evidencia.",
    },
    audit: {
      title: () => "Auditoría de costos de flete",
      how: () =>
        "Comparamos lo que te facturan con lo que realmente pasó en cada envío: tiempos de espera, almacenaje, recargos y remanipulación.",
    },
    carriers: {
      title: () => "Comparación de transportistas",
      how: () =>
        "Desempeño en puntualidad, tiempos de espera y condición por transportista y por ruta, listo para tu próxima negociación de tarifas o servicio.",
    },
    claims: {
      title: () => "Evidencia para reclamos",
      how: () =>
        "Lecturas, eventos portuarios y custodia de cada tramo, reunidos en un paquete de reclamo por envío, para que más reclamos prosperen y se cierren antes.",
    },
  },
  fields: {
    delayedShare: "Envíos con retrasos que cuestan valor",
    delayLossShare: "Valor perdido en un envío retrasado",
    delayAvoidShare: "Parte de esa pérdida evitada al actuar a tiempo",
    chargeShare: "Envíos con estos cargos",
    chargeAmount: "Cargo promedio cuando ocurre",
    chargeAvoidShare: "Parte evitada o disputada con éxito",
    auditShare: "Parte del gasto en flete recuperada",
    carrierShare: "Mejora en el gasto de flete al negociar",
    claimShare: "Envíos con reclamo",
    claimLossShare: "Pérdida promedio por reclamo, como parte del valor de la carga",
    recoveryUplift: "Parte adicional de cada reclamo recuperada con evidencia",
    claimHours: "Horas ahorradas por reclamo",
    hourlyCost: "Costo de una hora de tu equipo",
  },
  adjust: "Ajustar supuestos",
  hide: "Ocultar supuestos",
  reset: "Volver a los supuestos conservadores",
  totalLabel: "Valor anual ilustrativo",
  perShipment: (v, load) => `Aprox. ${v} por ${load}.`,
  shareOfTotal: (pct) => `${pct} del total`,
  pricing: "El precio se acuerda contigo, según tus envíos.",
  talk: "Habla con nosotros →",
  emailMe: "Envíame este desglose",
  emailLabel: "Correo de trabajo",
  companyLabel: "Empresa",
  send: "Enviar",
  sending: "Enviando…",
  sent: (email) => `Enviado a ${email}.`,
  sendError: "No pudimos enviarlo. Inténtalo de nuevo o escribe a hello@suply.ai.",
  emailNote: "Te enviaremos este desglose y haremos un solo seguimiento.",
  illustrative:
    "Ilustrativo. Calculado con las cifras mostradas, que parten de supuestos conservadores del sector. No es una proyección de tus resultados.",
  notes: (summary) => `Desde la calculadora de ahorro: ${summary}`,
  summary: (total, shipments, loads) => `${total} al año de valor ilustrativo en ${shipments} ${loads}`,
  close: "Cerrar",
};

function cap(s: string) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

export const SAVINGS_COPY = { en, es };
