/** Copy for the savings calculator. Spanish uses "usted", as across the site. */
import type { Mode } from "../personalisation/types";
import type { ClaimRecordKey, LeverId, SavingsInputs } from "./model";

type InputKey = Exclude<keyof SavingsInputs, ClaimRecordKey>;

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
  /** title: what the line wins back; what: in one line, exactly what its figure counts; how: the full explanation. */
  levers: Record<LeverId, { title: (mode: Mode) => string; what: (mode: Mode) => string; how: (mode: Mode) => string }>;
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
    "Put Suply to work in your shipments. It gives your team the visibility to answer questions about the condition of your cargo, from origin to arrival, then goes looking for margin to recover. Because we know what happened to every shipment, where and on whose watch, your claims go to carriers and insurers with the strongest evidence, ready in minutes instead of days. Then come dwell and demurrage charges, freight bills and carrier performance: smaller, but they add up. That financial return never came with buying a thermograph. Start from conservative assumptions, then put in your own numbers.",
  basics: "Your shipments",
  whatYouShip: "Your product",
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
    claims: {
      title: () => "Recover more on cargo claims",
      what: () => "The extra that carriers and insurers pay on your damage claims, because your evidence is complete and on time.",
      how: () =>
        "For years, the carrier and the insurer have had better records than you. Now you have the better record. When a load arrives damaged, Suply puts the claim pack together for you: temperature readings, alarms, power and set-point records, port events and who had the cargo at each moment, in one evidence pack carriers and insurers act on, with letters drafted from lawyer-reviewed templates. It's ready in minutes, well inside the carrier's notice window, so more claims settle and at a better rate. Carriers still settle for a fraction of the cargo's value, so we count only the extra.",
    },
    deductions: {
      title: () => "Reduce buyer deductions",
      what: () => "Short payments for arrival condition, withdrawn or reduced once you show the evidence.",
      how: (m) =>
        `When a buyer pays short for arrival condition, someone on your team has to decide whether to accept it. Knowing the ${
          m === "ocean" ? "container spent two extra days in transshipment" : m === "air" ? "shipment waited an extra day at a hub" : "truck waited an extra day at the border"
        } helps, but it isn't enough. Suply shows whether conditions went outside the agreed range, for how long, and whether the timing fits the receiver's findings, so your quality and commercial teams know what evidence to ask for before they accept the deduction. We count only what's withdrawn or reduced, and each carton once: a deduction you overturn isn't also counted as a claim.`,
    },
    demurrage: {
      title: (m) => (m === "ocean" ? "Cut demurrage & detention fees" : m === "air" ? "Cut storage & handling fees" : "Cut waiting-time fees"),
      what: (m) =>
        m === "ocean"
          ? "Charges for containers kept past their free days, avoided or disputed with port records."
          : m === "air"
            ? "Charges for cargo held at airports and hubs, avoided or disputed with handling records."
            : "Charges for trucks kept waiting, avoided or disputed with arrival and departure records.",
      how: (m) =>
        m === "ocean"
          ? "Suply counts down each container's free time from timestamped port and terminal events, and warns your team before charges start. Anything billed anyway is checked against how long the container really sat at each port, so you can dispute the charges you were never meant to notice with evidence."
          : m === "air"
            ? "Timestamped handling events show where cargo waited, for how long and why, so you can avoid the charges, and dispute the ones you were never meant to notice with evidence."
            : "Timestamped arrival and departure events show how long the truck waited and who kept it waiting, so you can avoid the charges, and dispute the ones you were never meant to notice with evidence.",
    },
    time: {
      title: () => "Save staff time",
      what: () => "Hours no longer spent building claim packs and chasing shipment updates, at your team's hourly cost.",
      how: () =>
        "Compiling a claim pack by hand takes days: logger PDFs, carrier portals, emails and survey reports. With Suply it takes minutes. Add the tracking, chasing and reporting nobody has to do any more, and your team handles the exceptions instead of hunting for them.",
    },
    audit: {
      title: () => "Recover freight overcharges",
      what: () => "Money back on freight invoices that charge more than you agreed, or for things that never happened.",
      how: (m) =>
        `Every charge on your freight invoices is checked against your carrier agreements, the published tariffs and what actually happened on each shipment: rates above what was agreed, duplicate charges, ${
          m === "ocean" ? "fees charged per container that belong once per bill of lading, " : ""
        }and charges with no request on record. Each finding shows its working and the evidence behind it, so you can raise it with confidence.`,
    },
    carriers: {
      title: () => "Negotiate better rates",
      what: () => "Better rates, extra free days and service commitments, negotiated from each carrier's real performance on your shipments.",
      how: () =>
        "Your own shipment history becomes a meeting pack for each carrier, or for your forwarder: arrival against the date promised, transit times and temperature problems on their watch, lane by lane, set against the other carriers on the same routes. Insight your carriers never expected you to have, ready for your next negotiation.",
    },
  },
  fields: {
    chargeShare: "Shipments that incur these charges",
    chargeAmount: "Average charge when it happens",
    chargeAvoidShare: "Share avoided or disputed successfully",
    auditShare: "Share of freight spend recovered",
    carrierShare: "Improvement on freight spend at negotiation",
    claimShare: "Shipments with a claim",
    claimLossShare: "Average amount claimed, as a share of cargo value",
    recoveryUplift: "Extra share of the claim settled, with a full evidence pack",
    deductionShare: "Shipments where the buyer deducts for arrival condition",
    deductionLossShare: "Average deduction, as a share of cargo value",
    deductionAvoidShare: "Share of deductions withdrawn or reduced with evidence",
    adminHours: "Hours of follow-up saved per shipment: tracking, chasing, reporting",
    incidentHours: "Hours saved compiling each claim pack",
    hourlyCost: "Cost of an hour of your team's time",
  },
  adjust: "Adjust assumptions",
  hide: "Hide assumptions",
  reset: "Reset to conservative defaults",
  totalLabel: "Illustrative annual value",
  perShipment: (v, load) => `About ${v} per ${load}.`,
  shareOfTotal: (pct) => `${pct} of the total`,
  pricing: "You pay for the device, and we take a share only of what we recover.",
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
    "Illustrative. Calculated from the figures shown, which start from conservative assumptions based on our customers' average financial outcomes as of 2026. Not a projection of your results.",
  notes: (summary) => `From the savings calculator: ${summary}`,
  summary: (total, shipments, loads) => `${total} a year in illustrative value across ${shipments} ${loads}`,
  close: "Close",
};

const es: SavingsCopy = {
  label: "Calculadora de ahorro",
  headline: (s) => (s ? `Dónde está el ahorro en sus ${s}.` : "Dónde está el ahorro en sus envíos."),
  intro:
    "Ponga a Suply a trabajar en sus envíos. Le da a su equipo la visibilidad para responder preguntas sobre la condición de su carga, desde el origen hasta la llegada, y después busca margen que recuperar. Como sabemos qué le pasó a cada envío, dónde y bajo la custodia de quién, sus reclamos llegan a transportistas y aseguradoras con la evidencia más sólida, lista en minutos en lugar de días. Después vienen los cargos por tiempos de espera y demoras, las facturas de flete y el desempeño de los transportistas: menores, pero suman. Ese retorno financiero nunca vino con la compra de un termógrafo. Parta de supuestos conservadores y luego ponga sus propias cifras.",
  basics: "Sus envíos",
  whatYouShip: "Su producto",
  howItMoves: "Cómo se mueve",
  shipmentsPerYear: (loads) => `${cap(loads)} al año`,
  cargoValue: (load) => `Valor de la carga por ${load}`,
  cargoValueNote: (noun, units, unitMany, unitValue, unitOne) =>
    `Típico para ${noun}: ${units} ${unitMany} a ${unitValue} por ${unitOne}. Ponga su cifra.`,
  cargoValueNoteFallback: "Una cifra típica. Ponga la suya.",
  freightCost: (load) => `Costo del flete por ${load}`,
  freightCostNote: "Una cifra típica conservadora. Ponga la suya.",
  prefilled: (year) => (year ? `Precargado de registros públicos de comercio de ${year}.` : "Precargado de registros públicos de comercio."),
  enterOwn: "Escriba su propia cifra. No estimamos su volumen.",
  source: "Fuente",
  levers: {
    claims: {
      title: () => "Recupere más en reclamos de carga",
      what: () => "Lo adicional que transportistas y aseguradoras pagan en sus reclamos por daños, porque su evidencia está completa y a tiempo.",
      how: () =>
        "Durante años, el transportista y la aseguradora han tenido mejores registros que usted. Ahora el mejor registro es el suyo. Cuando una carga llega dañada, Suply arma el paquete de reclamo por usted: lecturas de temperatura, alarmas, registros de energía y temperatura programada, eventos portuarios y quién tenía la carga en cada momento, en un solo paquete de evidencia que transportistas y aseguradoras toman en serio, con cartas preparadas a partir de plantillas revisadas por abogados. Está listo en minutos, muy dentro del plazo de aviso del transportista, así que más reclamos se pagan y a mejor tasa. Los transportistas pagan solo una fracción del valor de la carga, así que contamos solo ese extra.",
    },
    deductions: {
      title: () => "Reduzca los descuentos del comprador",
      what: () => "Pagos de menos por la condición de llegada que se retiran o se reducen cuando usted muestra la evidencia.",
      how: (m) =>
        `Cuando un comprador paga de menos por la condición de llegada, alguien en su equipo tiene que decidir si lo acepta. Saber que ${
          m === "ocean" ? "el contenedor pasó dos días más en transbordo" : m === "air" ? "el envío esperó un día más en una escala" : "el camión esperó un día más en la frontera"
        } ayuda, pero no basta. Suply muestra si las condiciones salieron del rango acordado, por cuánto tiempo y si los tiempos coinciden con lo que encontró el receptor, para que sus equipos de calidad y comercial sepan qué evidencia pedir antes de aceptar el descuento. Contamos solo lo que se retira o se reduce, y cada caja una sola vez: un descuento que se revierte no se cuenta también como reclamo.`,
    },
    demurrage: {
      title: (m) =>
        m === "ocean" ? "Reduzca demoras y detenciones" : m === "air" ? "Reduzca cargos de almacenaje y manipulación" : "Reduzca cargos por tiempo de espera",
      what: (m) =>
        m === "ocean"
          ? "Cargos por contenedores retenidos más allá de sus días libres, evitados o disputados con registros portuarios."
          : m === "air"
            ? "Cargos por carga retenida en aeropuertos y escalas, evitados o disputados con registros de manipulación."
            : "Cargos por camiones que esperan, evitados o disputados con registros de llegada y salida.",
      how: (m) =>
        m === "ocean"
          ? "Suply lleva la cuenta regresiva de los días libres de cada contenedor a partir de los eventos de puerto y terminal con fecha y hora, y avisa a su equipo antes de que empiecen los cargos. Lo que se cobre de todos modos se compara con el tiempo que su contenedor estuvo realmente en cada puerto, para disputar con evidencia los cargos que nunca debió notar."
          : m === "air"
            ? "Los eventos de manipulación con fecha y hora muestran dónde esperó la carga, cuánto tiempo y por qué, para evitar cargos o disputar con evidencia los que nunca debió notar."
            : "Los eventos de llegada y salida con fecha y hora muestran cuánto esperó el camión y quién lo hizo esperar, para evitar cargos o disputar con evidencia los que nunca debió notar.",
    },
    time: {
      title: () => "Ahorre tiempo de su equipo",
      what: () => "Horas que ya no se dedican a armar reclamos ni a perseguir actualizaciones de envíos, al costo por hora de su equipo.",
      how: () =>
        "Armar un paquete de reclamo a mano lleva días: PDF de registradores, portales de transportistas, correos e informes de inspección. Con Suply lleva minutos. Sume el rastreo, las llamadas y los informes que ya nadie tiene que hacer, y su equipo atiende las excepciones en lugar de buscarlas.",
    },
    audit: {
      title: () => "Recupere sobrecargos de flete",
      what: () => "Dinero de vuelta en facturas de flete que cobran más de lo acordado, o por cosas que nunca pasaron.",
      how: (m) =>
        `Cada cargo de sus facturas de flete se compara con sus acuerdos con transportistas, las tarifas publicadas y lo que realmente pasó en cada envío: tarifas por encima de lo acordado, cargos duplicados, ${
          m === "ocean" ? "cargos por contenedor que corresponden una sola vez por conocimiento de embarque, " : ""
        }y cargos sin solicitud registrada. Cada hallazgo muestra su cálculo y la evidencia que lo respalda, para que pueda plantearlo con confianza.`,
    },
    carriers: {
      title: () => "Negocie mejores tarifas",
      what: () => "Mejores tarifas, días libres adicionales y compromisos de servicio, negociados con el desempeño real de cada transportista en sus envíos.",
      how: () =>
        "Su propio historial de envíos se convierte en un paquete para reunirse con cada transportista, o con su agente de carga: llegadas frente a la fecha prometida, tiempos de tránsito y problemas de temperatura bajo su custodia, ruta por ruta, frente a los demás transportistas en las mismas rutas. Información que sus transportistas nunca esperaron que tuviera, lista para su próxima negociación.",
    },
  },
  fields: {
    chargeShare: "Envíos con estos cargos",
    chargeAmount: "Cargo promedio cuando ocurre",
    chargeAvoidShare: "Parte evitada o disputada con éxito",
    auditShare: "Parte del gasto en flete recuperada",
    carrierShare: "Mejora en el gasto de flete al negociar",
    claimShare: "Envíos con reclamo",
    claimLossShare: "Monto reclamado promedio, como parte del valor de la carga",
    recoveryUplift: "Parte adicional del reclamo pagada, con un paquete de evidencia completo",
    deductionShare: "Envíos en los que el comprador descuenta por la condición de llegada",
    deductionLossShare: "Descuento promedio, como parte del valor de la carga",
    deductionAvoidShare: "Parte de los descuentos retirada o reducida con evidencia",
    adminHours: "Horas de seguimiento ahorradas por envío: rastreo, llamadas, informes",
    incidentHours: "Horas ahorradas armando cada paquete de reclamo",
    hourlyCost: "Costo de una hora de su equipo",
  },
  adjust: "Ajustar supuestos",
  hide: "Ocultar supuestos",
  reset: "Volver a los supuestos conservadores",
  totalLabel: "Valor anual ilustrativo",
  perShipment: (v, load) => `Aprox. ${v} por ${load}.`,
  shareOfTotal: (pct) => `${pct} del total`,
  pricing: "Usted paga el dispositivo, y nosotros solo cobramos una parte de lo que recuperamos.",
  talk: "Hable con nosotros →",
  emailMe: "Envíenme este desglose",
  emailLabel: "Correo de trabajo",
  companyLabel: "Empresa",
  send: "Enviar",
  sending: "Enviando…",
  sent: (email) => `Enviado a ${email}.`,
  sendError: "No pudimos enviarlo. Inténtelo de nuevo o escriba a hello@suply.ai.",
  emailNote: "Le enviaremos este desglose y haremos un solo seguimiento.",
  illustrative:
    "Ilustrativo. Calculado con las cifras mostradas, que parten de supuestos conservadores basados en el promedio de los resultados financieros de nuestros clientes a 2026. No es una proyección de sus resultados.",
  notes: (summary) => `Desde la calculadora de ahorro: ${summary}`,
  summary: (total, shipments, loads) => `${total} al año de valor ilustrativo en ${shipments} ${loads}`,
  close: "Cerrar",
};

function cap(s: string) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

export const SAVINGS_COPY = { en, es };
