/*
 * Outcomes: what Suply sells. Six outcomes are the calculator's own lines
 * and keep its titles, so the page, the calculator and the header menu name
 * them alike. "Learn from every shipment" is the seventh: it has no line in
 * the calculator, so it carries its own title and links to the report. The text and the cards beside each one describe what the
 * product does for that outcome (Claims, Audit and carrier Review), with no
 * invented figures; staff time keeps the calculator's own explanation.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
  type TargetAndTransition,
  type Transition,
} from "framer-motion";
import {
  ArrowRight,
  ArrowRightLeft,
  BellRing,
  FileSpreadsheet,
  FileText,
  Flag,
  Leaf,
  Plane,
  Ship,
  TriangleAlert,
  TrendingDown,
  Wind,
  type LucideIcon,
} from "lucide-react";
import type { Lang } from "../i18n/translations";
import { SAVINGS_COPY } from "../savings/copy";
import type { LeverId } from "../savings/model";
import { Layout, PageHero } from "@/components/site/Layout";
import { Arrow, ButtonLink, SmartLink } from "@/components/site/primitives";
import { EASE, Reveal, ScrollFill, SplitReveal, Stagger, StaggerItem } from "@/components/site/motion";
import { PaperShadow } from "@/components/site/PaperShadow";
import { Mark } from "@/components/explainers/Marks";
import { cn } from "@/lib/utils";
import aviancaIcon from "@/assets/compat/avianca.png";

/**
 * Text with each "→" drawn as an arrow centred on the line, where the font's own sits low and
 * small. The words either side stay on one line with it, so "Norway → Asia" never splits.
 */
function Arrowed({ text, className }: { text: string; className?: string }) {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(/(\S+)\s*→\s*(\S+)/g)) {
    out.push(text.slice(last, m.index));
    out.push(
      <span key={m.index} className="whitespace-nowrap">
        {m[1]}{" "}
        <ArrowRight aria-hidden className={cn("inline-block align-[-0.06em]", className)} strokeWidth={1.5} />
        <span className="sr-only">→</span> {m[2]}
      </span>,
    );
    last = (m.index ?? 0) + m[0].length;
  }
  out.push(text.slice(last));
  return <>{out}</>;
}

/** The icon for each source of data in "It's the combination that counts". */
const SOURCE_ICONS: Record<string, LucideIcon> = {
  vessel: Ship,
  aircraft: Plane,
  milestones: Flag,
  transshipment: ArrowRightLeft,
  risk: TriangleAlert,
  physics: Wind,
  biology: Leaf,
  impact: TrendingDown,
};

const CAL_URL = "https://cal.com/suply/30min";

/** The calculator's lines, plus what every shipment teaches, which comes before the rate talks it informs. */
type SectionId = LeverId | "learn";

/** The order of the calculator's lines, which is also the order of the header menu, with learning before carriers. */
const ORDER: SectionId[] = ["claims", "deductions", "time", "demurrage", "audit", "learn", "carriers"];

const COPY = {
  en: {
    title: "Outcomes: recover claims, deductions, fees and overcharges | Suply",
    meta: "Others sell you a thermograph and a graph. Suply finds where your margin leaks in real time, on cargo claims, buyer deductions, demurrage and detention, freight bills, carrier rates and staff time, and helps you get it back.",
    headline: "Others give you a graph.\nWe get your margin back.",
    intro:
      "A thermograph gives you a graph. A tracker, a map if you're lucky. For Suply, that's the start. We understand the vessel, the carrier milestones, the physics of the cold chain and the biology of what you ship, so we can tell you what happened to your cargo, where, how and who's responsible. Then we find where you're leaking cash, and help you get it back.",
    calc: "See what you could recover",
    talk: "Talk to us",
    contrastTitle: "A graph is the basics.",
    usual: {
      title: "What you're usually sold",
      items: ["A thermograph device", "A graph, once the cargo has arrived", "A map, if you're lucky"],
      foot: "It tells you something went wrong. Not what it cost you, or who pays.",
    },
    suply: {
      title: "What Suply gives you",
      items: [
        "The condition of your cargo, in real time",
        "What happened, where, how and who's responsible",
        "Where you're leaking cash",
        "The evidence to get it back",
      ],
      foot: "On every shipment, wherever it goes.",
    },
    compoundTitle: "It's the combination that counts.",
    compoundIntro:
      "On its own, each of these is a dot on a map or a line on a graph. Combined, they answer the questions that quietly erode your margin across a global supply chain.",
    groups: [
      {
        title: "Where it is",
        items: [
          { icon: "vessel", lead: "The vessel", detail: "Tracked by satellite, wherever it is at sea." },
          { icon: "aircraft", lead: "The aircraft", detail: "Followed on every leg of the flight." },
          { icon: "milestones", lead: "Milestones", detail: "Straight from the carrier's own systems." },
          { icon: "transshipment", lead: "Transshipments", detail: "Spotted when your cargo changes vessel or aircraft." },
        ],
      },
      {
        title: "What it goes through",
        items: [
          { icon: "risk", lead: "The risky stretches", detail: "The ports, hubs and handovers where conditions slip, flagged automatically." },
          { icon: "physics", lead: "The physics", detail: "How air moves through a reefer container, and how a ULD heats up on the tarmac in Miami." },
        ],
      },
      {
        title: "What it does to your cargo",
        items: [
          { icon: "biology", lead: "The biology", detail: "How frozen shrimp, fresh salmon or cherries respond to what they've been through." },
          { icon: "impact", lead: "The impact", detail: "What the conditions actually cost your cargo, not just whether a line crossed a limit." },
        ],
      },
    ],
    resultTitle: "Together, they answer the questions that erode your margin.",
    questions: [
      "Who had the cargo when conditions slipped?",
      "Did that transshipment cost you shelf life?",
      "Is this deduction justified?",
      "Which lanes and carriers keep costing you money?",
    ],
    calcLink: "Calculate it for your shipments",
    statement:
      "Yes, we give you the condition of your cargo. Yes, what happened, where, how and who's responsible. But most importantly, we find where you're leaking cash, and help you get it back.",
    ctaTitle: "Put Suply to work in your shipments.",
    ctaSub: "See what they could be giving back. Start from conservative assumptions, then put in your own numbers.",
    ctaCalc: "Open the calculator",
    sections: {
      learn: {
        what: "Every journey shows where and why your cargo lost quality and money, so the next one doesn't.",
        how: "After each shipment, Suply sets out what happened stage by stage: packing and loading, the voyage or flight, each transshipment and stay in port, and delivery. It shows where conditions left the range your cargo needs, for how long and in whose hands, and what that did to it, alongside the delays and charges the shipment ran into. Over a season, the patterns show: the lanes, ports, carriers and handovers that keep costing you, and the ones that don't. So you know what to change, whether that's pre-cooling, packing, routing, transit time or who you book with, and the next season shows whether it worked.",
      },
      claims: {
        what: "When perishable cargo arrives damaged, get the loss back from the carrier or insurer, on time and with evidence that holds up.",
        how: "Readings from inside the container, tied to where it was in its journey, show when your cargo went out of range, for how long, and whether the carrier had it. Suply works out the notice periods and time limits that apply by country and convention, researched across 99 countries and reviewed by lawyers, and reminds you before they pass. It gathers the documents and drafts the letters from lawyer-reviewed templates, in one evidence pack for the carrier, insurer or surveyor. If the evidence points elsewhere, you'll know before you claim, and nothing is sent without you.",
        proof: { stat: "40% → 75%", text: "Share of claim value recovered by a salmon exporter, Norway → Asia." },
      },
      deductions: {
        how: "When a buyer pays short for arrival condition, the same record that wins a claim answers them. Readings from inside the shipment, tied to each stage of the journey, show whether conditions left the agreed range, for how long, and whether the timing fits what the receiver found. Your buyers can see it too, automatically, set against the shipping terms of the sale: under FOB, for example, it's clear whether any damage happened before or after the risk passed to the buyer. Nobody argues over opaque data, and the trading relationship stays strong. If the cargo arrived fine, you can show it. If it didn't, you know who had it at the time, and whether the loss belongs in a claim instead.",
        proof: { stat: "60%", text: "Of buyer deductions withdrawn or reduced over a season, for an avocado importer in London." },
      },
      time: {
        how: "Compiling a claim pack by hand takes days: logger PDFs, carrier portals, vessel tracking, emails and survey reports. With Suply it takes minutes, and nobody has to track vessels, chase updates or build reports any more. Our intelligence works all the time, surfacing only what your team needs to see: the things that make a real financial difference to your business. That leaves your team free for what matters most, strong relationships with your buyers and goods that arrive in the best possible condition. And when they don't, we find the opportunity to get your money back.",
        proof: { stat: "3 days → 20 min", text: "Claim-pack prep for a blueberry exporter, Peru → USA." },
      },
      demurrage: {
        what: "Charges for containers kept past their free time, avoided with a warning before they start, or disputed with the real dates.",
        how: [
          {
            lead: "Free-time warnings.",
            text: "Demurrage and detention charges start the day a container's free time runs out, and they're usually only noticed when the invoice arrives. Suply counts down every container's free time from its actual milestones: discharge, gate-out and empty return. It uses your own agreement with the carrier, or the carrier's published terms for that port, and never guesses. Before charges begin, Suply warns the people who can act, by email or WhatsApp. Your buyer can be warned directly when it collects the container. So you avoid the cost instead of disputing it afterwards.",
          },
          {
            lead: "Every day billed, checked.",
            text: "Suply knows where each container is, and the conditions inside it, at all times and in real time. The carrier's own milestones often don't match where the container really was, and the granular record shows it. When the invoice arrives, every day of demurrage, detention, storage and reefer power is checked automatically against the real time at port, and anything billed beyond it is flagged with the evidence.",
          },
        ],
        proof: { stat: "$67k", text: "In demurrage, detention and freight overpayments found in nine months, for a grape exporter, Chile → Europe." },
      },
      audit: {
        how: "Share your invoices and carrier agreements once, and the rest is automatic. Every charge is checked against what you agreed, the carrier's and terminal's published tariffs and the granular record of what actually happened: where the container or ULD really was at every point, not just where the carrier's milestones put it. Day-based charges, from demurrage to reefer power, are checked against the real time at port. Beyond those, it catches rates above what was agreed, duplicate charges, fees charged per container that belong once per bill of lading, and charges like inspection seals that need proof they were ever requested. Each finding shows its working and the evidence behind it, so you can raise it with the carrier with confidence. It also notes who normally pays each charge under your sale terms, so costs that belong to your buyer or supplier don't stay with you. We cover the ports our customers operate from.",
      },
      carriers: {
        how: "Suply turns your own shipment history into a meeting pack for sitting down with a carrier, or with your forwarder about several carriers. For each carrier it shows how often they arrived on time against the date promised at loading, their transit times, and how often your cargo had a sustained temperature problem, measured only while they had it. It breaks this down lane by lane and sets carriers side by side on the routes they share. A carrier is only called better where there's enough data to say so fairly. It picks out the shipments worth raising, the worst temperature problems and the latest arrivals, grouped so one bad port call doesn't count forty times. The pack comes as a PDF, with a spreadsheet of every shipment so the carrier can check the numbers. After the meeting, record what was agreed, such as a better rate, extra free days or a service commitment, and over time you see the value each conversation has won.",
      },
    },
    learn: {
      title: "Learn from every shipment",
      link: "See what's in every report",
      card: {
        title: "Shipment review",
        sub: "Callao → Rotterdam",
        stages: [
          { label: "Packing and loading", status: "In range", flag: false },
          { label: "At sea", status: "In range", flag: false },
          { label: "Transshipment", status: "Out of range", flag: true },
          { label: "Stay in port", status: "Longer than planned", flag: true },
          { label: "Delivery", status: "In range", flag: false },
        ],
        foot: "Each stage: what happened, where, and in whose hands.",
        changeTitle: "To change next season",
        changes: ["Longer pre-cooling", "A different transshipment port", "A faster service"],
        changeFoot: "Recorded, so next season shows whether it worked.",
      },
    },
    claims: {
      title: "Damage claim",
      sub: "Evidence pack, ready to share",
      rows: [
        "Out of range while the carrier had it",
        "Notice deadline, with a reminder",
        "Time limit to sue, tracked",
        "Documents collected",
        "Letters from lawyer-reviewed templates",
      ],
      foot: "You decide what's sent, and when.",
    },
    deductions: {
      title: "Buyer deduction",
      sub: "Arrival condition",
      rows: [
        "Did conditions leave the agreed range?",
        "For how long?",
        "Who had the cargo at the time?",
        "Whose risk was it under the sale terms?",
        "Does the timing fit the receiver's findings?",
      ],
      foot: "Shared with your buyer. Accept it, dispute it, or claim it from the carrier.",
    },
    time: {
      byHand: "By hand",
      byHandItems: ["Logger PDFs", "Vessel tracking", "Carrier portals", "Emails", "Survey reports"],
      byHandValue: "Days",
      withSuply: "With Suply",
      withSuplyItems: ["One claim pack, compiled for you", "Vessels tracked automatically", "No chasing for updates"],
      withSuplyValue: "Minutes",
    },
    demurrage: {
      title: "Container at port",
      rows: ["Discharged", "Free-time warning sent", "Gate out, within free time", "Empty returned"],
      tag: "Confirmed live",
      warnAt: 1,
      warnTag: "Email · WhatsApp",
      flag: { label: "Storage billed after gate-out", status: "Flagged" },
      foot: "Free time counted down from the real milestones, and every day billed checked against where the box really was.",
    },
    audit: {
      switchLabel: "Invoice",
      bills: {
        sea: {
          way: "Sea",
          title: "Sea freight invoice",
          carrier: "Maersk",
          route: "Callao → Rotterdam",
          refLabel: "Container",
          ref: "MNBU 304871 6",
          lines: [
            { label: "Ocean freight rate", status: "Above agreed", tone: "over" },
            { label: "Terminal storage", status: "Matches", tone: "ok" },
            { label: "Documentation fee", status: "Duplicate", tone: "over" },
            { label: "Bill of lading fee", status: "Charged per container", tone: "flag" },
            { label: "Reefer power", status: "Matches", tone: "ok" },
            { label: "Seal inspection", status: "No request on record", tone: "flag" },
          ],
          terms: { label: "Destination handling", status: "Your buyer's, under FOB" },
        },
        air: {
          way: "Air",
          title: "Air freight invoice",
          carrier: "Avianca Cargo",
          route: "Bogotá → Miami",
          refLabel: "Air waybill",
          ref: "729-4815 2635",
          lines: [
            { label: "Air freight rate", status: "Above agreed", tone: "over" },
            { label: "Airport cold storage", status: "Matches", tone: "ok" },
            { label: "Documentation fee", status: "Duplicate", tone: "over" },
            { label: "Air waybill fee", status: "Charged per ULD", tone: "flag" },
            { label: "Security screening", status: "Matches", tone: "ok" },
            { label: "Special handling", status: "No request on record", tone: "flag" },
          ],
          terms: { label: "Destination handling", status: "Your buyer's, under FCA" },
        },
      },
      foot: "Each finding shows its working and the evidence behind it.",
    },
    carriers: {
      title: "Meeting pack",
      carrier: { name: "Maersk", icon: "/maersk-favicon.png" },
      sub: "Maersk · Callao → Rotterdam",
      rows: [
        { label: "On time vs promised", status: "Lane by lane", flag: false },
        { label: "Transit time", status: "Against other carriers", flag: false },
        { label: "Temperature problems on their watch", status: "Only while Maersk had it", flag: false },
        { label: "Humidity outside range", status: "Not enough data", flag: false },
      ],
      raiseTitle: "Shipments to raise",
      raise: ["The worst temperature problems", "The latest arrivals against the date promised"],
      files: ["PDF report", "Every shipment, in a spreadsheet"],
      foot: "A carrier is only called better where there's enough data to say so fairly.",
      agreedTitle: "Agreed at the meeting",
      agreed: ["Better rate", "Extra free days", "Service commitment"],
      agreedFoot: "Recorded, so you can see the value won over time.",
    },
  },
  es: {
    title: "Resultados: recupere reclamos, descuentos, cargos y sobrecargos | Suply",
    meta: "Otros le venden un termógrafo y un gráfico. Suply encuentra en tiempo real dónde se escapa su margen, en reclamos de carga, descuentos del comprador, demoras y detenciones, facturas de flete, tarifas de transporte y tiempo de su equipo, y le ayuda a recuperarlo.",
    headline: "Otros le dan un gráfico.\nNosotros recuperamos su margen.",
    intro:
      "Un termógrafo le da un gráfico. Un rastreador, un mapa si tiene suerte. Para Suply, ese es el punto de partida. Entendemos el buque, los hitos del transportista, la física de la cadena de frío y la biología de lo que envía, así que podemos decirle qué le pasó a su carga, dónde, cómo y quién es responsable. Después encontramos dónde está perdiendo dinero, y le ayudamos a recuperarlo.",
    calc: "Vea cuánto podría recuperar",
    talk: "Hable con nosotros",
    contrastTitle: "Un gráfico es lo básico.",
    usual: {
      title: "Lo que normalmente le venden",
      items: ["Un dispositivo termógrafo", "Un gráfico, cuando la carga ya llegó", "Un mapa, si tiene suerte"],
      foot: "Le dice que algo salió mal. No cuánto le costó ni quién paga.",
    },
    suply: {
      title: "Lo que le da Suply",
      items: [
        "La condición de su carga, en tiempo real",
        "Qué pasó, dónde, cómo y quién es responsable",
        "Dónde está perdiendo dinero",
        "La evidencia para recuperarlo",
      ],
      foot: "En cada envío, vaya donde vaya.",
    },
    compoundTitle: "Lo que cuenta es la combinación.",
    compoundIntro:
      "Por separado, cada uno es un punto en un mapa o una línea en un gráfico. Combinados, responden las preguntas que van erosionando su margen en una cadena de suministro global.",
    groups: [
      {
        title: "Dónde está",
        items: [
          { icon: "vessel", lead: "El buque", detail: "Seguido por satélite, esté donde esté en el mar." },
          { icon: "aircraft", lead: "El avión", detail: "Seguido en cada tramo del vuelo." },
          { icon: "milestones", lead: "Los hitos", detail: "Directamente de los sistemas del transportista." },
          { icon: "transshipment", lead: "Los transbordos", detail: "Detectados cuando su carga cambia de buque o de avión." },
        ],
      },
      {
        title: "Por lo que pasa",
        items: [
          { icon: "risk", lead: "Los tramos de riesgo", detail: "Los puertos, hubs y traspasos donde las condiciones fallan, señalados automáticamente." },
          { icon: "physics", lead: "La física", detail: "Cómo circula el aire dentro de un contenedor refrigerado y cómo se calienta un ULD en la pista de Miami." },
        ],
      },
      {
        title: "Lo que le hace a su carga",
        items: [
          { icon: "biology", lead: "La biología", detail: "Cómo responden el camarón congelado, el salmón fresco o las cerezas a lo que han vivido." },
          { icon: "impact", lead: "El impacto", detail: "Lo que las condiciones le costaron de verdad a su carga, no solo si una línea cruzó un límite." },
        ],
      },
    ],
    resultTitle: "Juntos, responden las preguntas que erosionan su margen.",
    questions: [
      "¿Quién tenía la carga cuando fallaron las condiciones?",
      "¿Le costó vida útil ese transbordo?",
      "¿Está justificado este descuento?",
      "¿Qué rutas y transportistas le siguen costando dinero?",
    ],
    calcLink: "Calcúlelo para sus envíos",
    statement:
      "Sí, le damos la condición de su carga. Sí, qué pasó, dónde, cómo y quién es responsable. Pero, sobre todo, encontramos dónde está perdiendo dinero, y le ayudamos a recuperarlo.",
    ctaTitle: "Ponga a Suply a trabajar en sus envíos.",
    ctaSub: "Vea lo que podrían devolverle. Parta de supuestos conservadores y luego ponga sus propias cifras.",
    ctaCalc: "Abrir la calculadora",
    sections: {
      learn: {
        what: "Cada trayecto muestra dónde y por qué su carga perdió calidad y dinero, para que el próximo no lo repita.",
        how: "Después de cada envío, Suply expone lo que pasó etapa por etapa: el embalaje y la carga, la travesía o el vuelo, cada transbordo y estadía en puerto, y la entrega. Muestra dónde las condiciones salieron del rango que necesita su carga, por cuánto tiempo y en manos de quién, y qué le hizo eso, junto con las demoras y los cargos que encontró el envío. A lo largo de una temporada aparecen los patrones: las rutas, los puertos, los transportistas y los traspasos que siguen costándole dinero, y los que no. Así sabe qué cambiar, ya sea el preenfriamiento, el embalaje, la ruta, el tiempo de tránsito o con quién reserva, y la próxima temporada muestra si funcionó.",
      },
      claims: {
        what: "Cuando la carga perecedera llega dañada, recupere la pérdida del transportista o la aseguradora, a tiempo y con evidencia que se sostiene.",
        how: "Las lecturas desde dentro del contenedor, ligadas a dónde estaba en su viaje, muestran cuándo la carga salió de rango, por cuánto tiempo y si la tenía el transportista. Suply calcula los plazos de aviso y de prescripción que aplican según el país y el convenio, investigados en 99 países y revisados por abogados, y le avisa antes de que venzan. Reúne los documentos y prepara las cartas con plantillas revisadas por abogados, en un solo paquete de evidencia para el transportista, la aseguradora o el inspector. Si la evidencia apunta a otro lado, lo sabrá antes de reclamar, y nada se envía sin usted.",
        proof: { stat: "40% → 75%", text: "Del valor reclamado, recuperado por un exportador de salmón, Noruega → Asia." },
      },
      deductions: {
        how: "Cuando un comprador paga de menos por la condición de llegada, el mismo registro que gana un reclamo le responde. Las lecturas desde dentro del envío, ligadas a cada etapa del viaje, muestran si las condiciones salieron del rango acordado, por cuánto tiempo y si los tiempos coinciden con lo que encontró el receptor. Sus compradores también pueden verlo, automáticamente, frente a los términos de envío de la venta: en FOB, por ejemplo, queda claro si el daño ocurrió antes o después de que el riesgo pasara al comprador. Nadie discute sobre datos opacos, y la relación comercial se mantiene sólida. Si la carga llegó bien, puede demostrarlo. Si no, sabe quién la tenía en ese momento y si la pérdida corresponde a un reclamo.",
        proof: { stat: "60%", text: "De los descuentos de sus compradores, retirados o reducidos en una temporada, para un importador de aguacates en Londres." },
      },
      time: {
        how: "Armar un paquete de reclamo a mano lleva días: PDF de registradores, portales de transportistas, rastreo de buques, correos e informes de inspección. Con Suply lleva minutos, y nadie tiene que seguir buques, perseguir actualizaciones ni armar informes. Nuestra inteligencia trabaja todo el tiempo y le muestra a su equipo solo lo que necesita ver: lo que tiene un impacto financiero real en su negocio. Así su equipo queda libre para lo que más importa, relaciones sólidas con sus compradores y mercancía que llega en las mejores condiciones posibles. Y cuando no es así, encontramos la oportunidad de recuperar su dinero.",
        proof: { stat: "3 días → 20 min", text: "Para preparar cada paquete de reclamo, en un exportador de arándanos, Perú → EE. UU." },
      },
      demurrage: {
        what: "Cargos por contenedores retenidos más allá de sus días libres, evitados con un aviso antes de que empiecen, o disputados con las fechas reales.",
        how: [
          {
            lead: "Avisos de días libres.",
            text: "Los cargos por demora y detención empiezan el día en que se acaban los días libres de un contenedor, y normalmente solo se notan cuando llega la factura. Suply lleva la cuenta regresiva de los días libres de cada contenedor a partir de sus hitos reales: la descarga, la salida del puerto y la devolución del vacío. Usa su propio acuerdo con el transportista, o las condiciones publicadas por el transportista para ese puerto, y nunca supone. Antes de que empiecen los cargos, Suply avisa por correo electrónico o WhatsApp a las personas que pueden actuar. También puede avisarse directamente a su comprador cuando retira el contenedor. Así usted evita el costo en lugar de disputarlo después.",
          },
          {
            lead: "Cada día cobrado, verificado.",
            text: "Suply sabe dónde está cada contenedor, y en qué condiciones viaja, en todo momento y en tiempo real. Los propios hitos del transportista a menudo no coinciden con dónde estuvo realmente el contenedor, y el registro detallado lo demuestra. Cuando llega la factura, cada día de demora, detención, almacenaje y energía para el reefer se compara automáticamente con el tiempo real en el puerto, y lo cobrado de más queda marcado con la evidencia.",
          },
        ],
        proof: { stat: "US$67k", text: "En sobrepagos de demoras, detenciones y fletes detectados en nueve meses, para un exportador de uvas, Chile → Europa." },
      },
      audit: {
        how: "Comparta sus facturas y sus acuerdos con transportistas una vez, y el resto es automático. Cada cargo se compara con lo acordado, las tarifas publicadas del transportista y de la terminal, y el registro detallado de lo que realmente pasó: dónde estuvo de verdad el contenedor o el ULD en cada momento, no solo donde lo sitúan los hitos del transportista. Los cargos por días, desde la demora hasta la energía para el reefer, se comparan con el tiempo real en el puerto. Además, detecta tarifas por encima de lo acordado, cargos duplicados, cargos por contenedor que corresponden una sola vez por conocimiento de embarque, y cargos como los sellos de inspección, que requieren prueba de que alguien los solicitó. Cada hallazgo muestra su cálculo y la evidencia que lo respalda, para que pueda plantearlo al transportista con confianza. También indica quién paga normalmente cada cargo según sus términos de venta, para que los costos que le corresponden a su comprador o proveedor no se queden con usted. Cubrimos los puertos desde los que operan nuestros clientes.",
      },
      carriers: {
        how: "Suply convierte su propio historial de envíos en un paquete para sentarse con un transportista, o con su agente de carga para hablar de varios transportistas. Para cada transportista muestra con qué frecuencia llegó a tiempo frente a la fecha prometida al cargar, sus tiempos de tránsito y con qué frecuencia su carga tuvo un problema de temperatura sostenido, medido solo mientras él la tenía. Lo desglosa ruta por ruta y compara a los transportistas lado a lado en las rutas que comparten. Solo se declara mejor a un transportista cuando hay datos suficientes para decirlo con justicia. Señala los envíos que vale la pena plantear, los peores problemas de temperatura y las llegadas más tardías, agrupados para que una mala escala no cuente cuarenta veces. El paquete llega en PDF, con una hoja de cálculo de cada envío para que el transportista pueda revisar las cifras. Después de la reunión, registre lo acordado, como una mejor tarifa, días libres adicionales o un compromiso de servicio, y con el tiempo verá el valor que ha ganado en cada conversación.",
      },
    },
    learn: {
      title: "Aprenda de cada envío",
      link: "Vea qué incluye cada informe",
      card: {
        title: "Revisión del envío",
        sub: "Callao → Róterdam",
        stages: [
          { label: "Embalaje y carga", status: "En rango", flag: false },
          { label: "En el mar", status: "En rango", flag: false },
          { label: "Transbordo", status: "Fuera de rango", flag: true },
          { label: "Estadía en puerto", status: "Más larga de lo previsto", flag: true },
          { label: "Entrega", status: "En rango", flag: false },
        ],
        foot: "Cada etapa: qué pasó, dónde y en manos de quién.",
        changeTitle: "Para cambiar la próxima temporada",
        changes: ["Más preenfriamiento", "Otro puerto de transbordo", "Un servicio más rápido"],
        changeFoot: "Queda registrado, para ver la próxima temporada si funcionó.",
      },
    },
    claims: {
      title: "Reclamo por daños",
      sub: "Paquete de evidencia, listo para compartir",
      rows: [
        "Fuera de rango mientras la tenía el transportista",
        "Plazo de aviso, con recordatorio",
        "Plazo para demandar, bajo control",
        "Documentos reunidos",
        "Cartas con plantillas revisadas por abogados",
      ],
      foot: "Usted decide qué se envía y cuándo.",
    },
    deductions: {
      title: "Descuento del comprador",
      sub: "Condición de llegada",
      rows: [
        "¿Las condiciones salieron del rango acordado?",
        "¿Por cuánto tiempo?",
        "¿Quién tenía la carga en ese momento?",
        "¿De quién era el riesgo según los términos de venta?",
        "¿Los tiempos coinciden con lo que encontró el receptor?",
      ],
      foot: "Acéptelo, dispútelo o reclámelo al transportista.",
    },
    time: {
      byHand: "A mano",
      byHandItems: ["PDF de registradores", "Rastreo de buques", "Portales de transportistas", "Correos", "Informes de inspección"],
      byHandValue: "Días",
      withSuply: "Con Suply",
      withSuplyItems: ["Un paquete de reclamo, armado para usted", "Buques rastreados automáticamente", "Sin perseguir actualizaciones"],
      withSuplyValue: "Minutos",
    },
    demurrage: {
      title: "Contenedor en puerto",
      rows: ["Descargado", "Aviso de días libres enviado", "Salida, dentro de los días libres", "Devolución del vacío"],
      tag: "Confirmado en vivo",
      warnAt: 1,
      warnTag: "Correo · WhatsApp",
      flag: { label: "Almacenaje cobrado después de la salida", status: "Marcado" },
      foot: "Días libres contados desde los hitos reales, y cada día cobrado comparado con dónde estuvo de verdad el contenedor.",
    },
    audit: {
      switchLabel: "Factura",
      bills: {
        sea: {
          way: "Marítima",
          title: "Factura de flete marítimo",
          carrier: "Maersk",
          route: "Callao → Róterdam",
          refLabel: "Contenedor",
          ref: "MNBU 304871 6",
          lines: [
            { label: "Flete marítimo", status: "Sobre lo acordado", tone: "over" },
            { label: "Almacenaje en terminal", status: "Cuadra", tone: "ok" },
            { label: "Cargo de documentación", status: "Duplicado", tone: "over" },
            { label: "Cargo por conocimiento de embarque", status: "Cobrado por contenedor", tone: "flag" },
            { label: "Energía para reefer", status: "Cuadra", tone: "ok" },
            { label: "Inspección de sellos", status: "Sin solicitud registrada", tone: "flag" },
          ],
          terms: { label: "Manejo en destino", status: "Del comprador, según FOB" },
        },
        air: {
          way: "Aérea",
          title: "Factura de flete aéreo",
          carrier: "Avianca Cargo",
          route: "Bogotá → Miami",
          refLabel: "Guía aérea",
          ref: "729-4815 2635",
          lines: [
            { label: "Flete aéreo", status: "Sobre lo acordado", tone: "over" },
            { label: "Almacenaje en frío en el aeropuerto", status: "Cuadra", tone: "ok" },
            { label: "Cargo de documentación", status: "Duplicado", tone: "over" },
            { label: "Cargo por guía aérea", status: "Cobrado por ULD", tone: "flag" },
            { label: "Inspección de seguridad", status: "Cuadra", tone: "ok" },
            { label: "Manipulación especial", status: "Sin solicitud registrada", tone: "flag" },
          ],
          terms: { label: "Manejo en destino", status: "Del comprador, según FCA" },
        },
      },
      foot: "Cada hallazgo muestra su cálculo y la evidencia que lo respalda.",
    },
    carriers: {
      title: "Paquete para la reunión",
      carrier: { name: "Maersk", icon: "/maersk-favicon.png" },
      sub: "Maersk · Callao → Róterdam",
      rows: [
        { label: "Puntualidad frente a lo prometido", status: "Ruta por ruta", flag: false },
        { label: "Tiempo de tránsito", status: "Frente a otros transportistas", flag: false },
        { label: "Problemas de temperatura bajo su custodia", status: "Solo mientras Maersk la tenía", flag: false },
        { label: "Humedad fuera de rango", status: "Datos insuficientes", flag: false },
      ],
      raiseTitle: "Envíos para plantear",
      raise: ["Los peores problemas de temperatura", "Las llegadas más tardías frente a la fecha prometida"],
      files: ["Informe en PDF", "Cada envío, en una hoja de cálculo"],
      foot: "Solo se declara mejor a un transportista cuando hay datos suficientes para decirlo con justicia.",
      agreedTitle: "Acordado en la reunión",
      agreed: ["Mejor tarifa", "Días libres adicionales", "Compromiso de servicio"],
      agreedFoot: "Queda registrado, para ver el valor ganado con el tiempo.",
    },
  },
} as const;

type Copy = (typeof COPY)[Lang];

/** The product-style card that stands in a sage panel beside each outcome. */
function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("surface-panel relative overflow-hidden bg-sage-10 p-5 sm:p-8 lg:p-12", className)}>
      <div className="dot-grid-ink pointer-events-none absolute inset-0 opacity-50 mask-fade-b" aria-hidden />
      <div className="relative mx-auto w-full max-w-[30rem]">{children}</div>
    </div>
  );
}

/*
 * Small movements inside the cards, each timed from the moment its card is
 * seen: rows rise in turn, checks land and draw their tick, timelines fill
 * stop by stop. With reduced motion everything shows in its final state.
 */

/** Whether an element has come into view, once, to time a card's movements against. */
function useSeen<T extends Element>() {
  const ref = useRef<T>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  return [ref, seen] as const;
}

const SNAP: Transition = { type: "spring", stiffness: 460, damping: 20 };
const DRAW_EASE = [0.65, 0, 0.35, 1] as const;

/** A row that rises into place when its card is seen, after `delay` seconds. */
function Rise({
  seen,
  delay,
  y = 8,
  as = "li",
  className,
  children,
}: {
  seen: boolean;
  delay: number;
  y?: number;
  as?: "li" | "div";
  className?: string;
  children: ReactNode;
}) {
  const reduced = useReducedMotion();
  if (reduced) {
    const Plain = as;
    return <Plain className={className}>{children}</Plain>;
  }
  const Comp = (as === "li" ? motion.li : motion.div) as typeof motion.div;
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y }}
      animate={seen ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.85, ease: EASE, delay }}
    >
      {children}
    </Comp>
  );
}

/** A check that lands, then draws its tick. */
function Tick({ seen, delay, onDark = false, className }: { seen: boolean; delay: number; onDark?: boolean; className?: string }) {
  const reduced = useReducedMotion();
  if (reduced) return <Mark kind="yes" onDark={onDark} className={className} />;
  return (
    <motion.span
      aria-hidden
      className={cn(
        "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
        onDark ? "bg-signal text-ink" : "bg-ink text-signal",
        className,
      )}
      initial={{ scale: 0.5, opacity: 0 }}
      animate={seen ? { scale: 1, opacity: 1 } : undefined}
      transition={{ scale: { ...SNAP, delay }, opacity: { duration: 0.2, delay } }}
    >
      <svg viewBox="0 0 16 16" fill="none" className="h-3 w-3">
        <motion.path
          d="m3 8.5 3.2 3.2L13 4.8"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="square"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={seen ? { pathLength: 1, opacity: 1 } : undefined}
          transition={{
            pathLength: { duration: 0.4, ease: DRAW_EASE, delay: delay + 0.15 },
            opacity: { duration: 0.01, delay: delay + 0.15 },
          }}
        />
      </svg>
    </motion.span>
  );
}

/** A signal dot that sends out a soft ring: `repeat` times, or for as long as it shows ("infinite"). */
function SignalDot({
  seen = true,
  delay = 0,
  repeat = "infinite",
  className,
}: {
  seen?: boolean;
  delay?: number;
  repeat?: number | "infinite";
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <span aria-hidden className={cn("relative h-1.5 w-1.5 shrink-0", className)}>
      <span className="absolute inset-0 rounded-full bg-signal" />
      {!reduced && seen && (
        <span
          className="absolute inset-0 animate-ping-slow rounded-full bg-signal opacity-0"
          style={{ animationDelay: `${delay}s`, animationIterationCount: repeat }}
        />
      )}
    </span>
  );
}

/** A timeline's line, filling from the first stop to the last as each is reached. */
function TimelineLine({ seen, delay, duration }: { seen: boolean; delay: number; duration: number }) {
  const reduced = useReducedMotion();
  const line = "absolute bottom-6 left-[0.6875rem] top-6 w-px";
  return (
    <>
      <span aria-hidden className={cn(line, "bg-gray-20")} />
      {!reduced && (
        <motion.span
          aria-hidden
          className={cn(line, "origin-top bg-gray-40")}
          initial={{ scaleY: 0 }}
          animate={seen ? { scaleY: 1 } : undefined}
          transition={{ duration, ease: "linear", delay }}
        />
      )}
    </>
  );
}

/** A stop's dot, landing as the line reaches it; `live` keeps a slow pulse on the latest stop. */
function StopDot({ seen, delay, className, live = false }: { seen: boolean; delay: number; className: string; live?: boolean }) {
  const reduced = useReducedMotion();
  if (reduced) return <span className={cn("h-2 w-2 rounded-full", className)} />;
  return (
    <span className="relative grid h-2 w-2 place-items-center">
      <motion.span
        className={cn("h-2 w-2 rounded-full", className)}
        initial={{ scale: 0 }}
        animate={seen ? { scale: 1 } : undefined}
        transition={{ ...SNAP, delay }}
      />
      {live && seen && (
        <span
          className={cn("absolute inset-0 animate-ping-slow rounded-full opacity-0", className)}
          style={{ animationDelay: `${delay + 0.5}s` }}
        />
      )}
    </span>
  );
}

/** The free-time warning: as its stop is reached the bell rings, and a soft ring goes out twice. */
function RingingBell({ seen, delay }: { seen: boolean; delay: number }) {
  const reduced = useReducedMotion();
  if (reduced) return <BellRing className="h-3.5 w-3.5" strokeWidth={2} />;
  return (
    <>
      <motion.span
        className="grid place-items-center"
        style={{ transformOrigin: "50% 10%" }}
        initial={{ rotate: 0 }}
        animate={seen ? { rotate: [0, -16, 14, -10, 6, -3, 0] } : undefined}
        transition={{ duration: 0.9, ease: "easeInOut", delay: delay + 0.1 }}
      >
        <BellRing className="h-3.5 w-3.5" strokeWidth={2} />
      </motion.span>
      <motion.span
        aria-hidden
        className="pointer-events-none absolute -inset-[2px] rounded-full border-2 border-signal"
        initial={{ scale: 1, opacity: 0 }}
        animate={seen ? { scale: [1, 1.8], opacity: [0.55, 0] } : undefined}
        transition={{ duration: 1.1, ease: "easeOut", delay: delay + 0.1, repeat: 1, repeatDelay: 0.15 }}
      />
    </>
  );
}

/** "Days", struck through as it is seen. */
function Struck({ seen, delay, className, children }: { seen: boolean; delay: number; className?: string; children: ReactNode }) {
  const reduced = useReducedMotion();
  if (reduced) return <s className={cn("text-gray-40 decoration-2", className)}>{children}</s>;
  return (
    <s
      className={cn("relative self-start no-underline transition-colors duration-700", seen ? "text-gray-40" : "text-gray-70", className)}
      style={{ transitionDelay: `${delay}s` }}
    >
      {children}
      <motion.span
        aria-hidden
        className="absolute -inset-x-[0.04em] top-[0.56em] h-[2px] origin-left bg-gray-40"
        initial={{ scaleX: 0 }}
        animate={seen ? { scaleX: 1 } : undefined}
        transition={{ duration: 0.6, ease: DRAW_EASE, delay }}
      />
    </s>
  );
}

function ClaimsCard({ c }: { c: Copy }) {
  const [list, seen] = useSeen<HTMLUListElement>();
  const at = (i: number) => 0.2 + 0.16 * i;
  return (
    <div className="rounded-[1.5rem] bg-ink p-6 text-white shadow-[0_30px_60px_-30px_rgb(7_7_7/0.45)] sm:p-7">
      <div className="flex items-center justify-between gap-4">
        <span className="type-h5">{c.claims.title}</span>
        <span className="rounded-full shadow-[0_0_0_4px_rgb(69_237_125/0.2)]">
          <SignalDot className="block h-2 w-2" />
        </span>
      </div>
      <p className="mt-1 text-[0.9375rem] text-white/60">{c.claims.sub}</p>
      <ul ref={list} className="mt-6 divide-y divide-white/10 border-y border-white/10">
        {c.claims.rows.map((r, i) => (
          <Rise key={r} seen={seen} delay={at(i)} className="flex items-center gap-3 py-3.5">
            <Tick seen={seen} delay={at(i) + 0.3} onDark />
            <span className="text-[0.9375rem]">{r}</span>
          </Rise>
        ))}
      </ul>
      <p className="mt-5 text-[0.9375rem] text-white/60">{c.claims.foot}</p>
    </div>
  );
}

function DeductionsCard({ c }: { c: Copy }) {
  const [list, seen] = useSeen<HTMLUListElement>();
  const at = (i: number) => 0.2 + 0.16 * i;
  return (
    <div className="rounded-[1.5rem] bg-white p-6 shadow-[0_30px_60px_-30px_rgb(7_7_7/0.25)] sm:p-7">
      <div className="flex items-baseline justify-between gap-4">
        <span className="type-h5">{c.deductions.title}</span>
        <span className="text-[0.9375rem] text-gray-50">{c.deductions.sub}</span>
      </div>
      <ul ref={list} className="mt-6 grid gap-2.5">
        {c.deductions.rows.map((r, i) => (
          <Rise key={r} seen={seen} delay={at(i)} className="flex items-start gap-3 rounded-[1rem] bg-gray-5 px-4 py-3.5">
            <Tick seen={seen} delay={at(i) + 0.3} className="mt-px" />
            <span className="text-[0.9375rem] text-ink">{r}</span>
          </Rise>
        ))}
      </ul>
      <p className="mt-5 text-[0.9375rem] text-gray-60">{c.deductions.foot}</p>
    </div>
  );
}

function TimeCard({ c }: { c: Copy }) {
  const t = c.time;
  const [cards, seen] = useSeen<HTMLDivElement>();
  return (
    <div ref={cards} className="grid gap-3 sm:grid-cols-2">
      <Rise as="div" y={12} seen={seen} delay={0} className="flex flex-col rounded-[1.5rem] bg-white p-6 shadow-[0_30px_60px_-30px_rgb(7_7_7/0.2)]">
        <span className="text-[0.9375rem] text-gray-50">{t.byHand}</span>
        <Struck seen={seen} delay={0.75} className="type-h2 mt-2">
          {t.byHandValue}
        </Struck>
        <ul className="mt-5 grid gap-2 text-[0.9375rem] text-gray-60">
          {t.byHandItems.map((i) => (
            <li key={i} className="flex items-center gap-2.5">
              <span aria-hidden className="h-1 w-1 rounded-full bg-gray-40" />
              {i}
            </li>
          ))}
        </ul>
      </Rise>
      <Rise as="div" y={12} seen={seen} delay={0.15} className="flex flex-col rounded-[1.5rem] bg-ink p-6 text-white shadow-[0_30px_60px_-30px_rgb(7_7_7/0.45)]">
        <span className="text-[0.9375rem] text-white/60">{t.withSuply}</span>
        <span className="type-h2 mt-2">{t.withSuplyValue}</span>
        <ul className="mt-5 grid gap-2.5 text-[0.9375rem]">
          {t.withSuplyItems.map((i, k) => (
            <li key={i} className="flex items-start gap-2.5">
              <Tick seen={seen} delay={1.2 + 0.2 * k} onDark className="h-5 w-5" />
              {i}
            </li>
          ))}
        </ul>
      </Rise>
    </div>
  );
}

function DemurrageCard({ c }: { c: Copy }) {
  const d = c.demurrage;
  const [list, seen] = useSeen<HTMLOListElement>();
  const last = d.rows.length - 1;
  // The line travels down the stops at an even pace; each stop lights as it arrives.
  const STEP = 0.45;
  const at = (i: number) => 0.45 + STEP * i;
  return (
    <div className="rounded-[1.5rem] bg-white p-6 shadow-[0_30px_60px_-30px_rgb(7_7_7/0.25)] sm:p-7">
      <span className="type-h5">{d.title}</span>
      <ol ref={list} className="relative mt-6">
        <TimelineLine seen={seen} delay={at(0)} duration={STEP * last} />
        {d.rows.map((r, i) => {
          // The free-time warning is a stop of its own: a bell, and how it went out, where the others are confirmed.
          const warn = i === d.warnAt;
          const end = i === last;
          return (
            <Rise key={r} seen={seen} delay={at(i) - 0.3} className="relative flex items-center justify-between gap-4 py-3">
              <span className="flex items-center gap-4">
                <span
                  aria-hidden
                  className={cn(
                    "relative z-10 grid h-6 w-6 shrink-0 place-items-center rounded-full border-2",
                    warn ? "border-ink bg-ink text-signal" : "bg-white",
                    !warn && (end ? "border-ink" : "border-gray-30"),
                  )}
                >
                  {warn ? (
                    <RingingBell seen={seen} delay={at(i)} />
                  ) : (
                    <StopDot seen={seen} delay={at(i)} className={end ? "bg-signal" : "bg-ink"} live={end} />
                  )}
                </span>
                <span className="text-[0.9375rem] text-ink">{r}</span>
              </span>
              {/* On a phone the tag would squeeze each stop onto two lines; the card's note says the same. */}
              <span
                className={cn(
                  "hidden shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[0.8125rem] sm:inline",
                  warn ? "bg-sage-20 text-ink" : "bg-gray-5 text-gray-60",
                )}
              >
                {warn ? d.warnTag : d.tag}
              </span>
            </Rise>
          );
        })}
      </ol>
      <Rise as="div" seen={seen} delay={at(last) + 0.25} className="mt-4 flex items-center justify-between gap-4 rounded-[1rem] bg-gray-5 px-4 py-3">
        <span className="text-[0.9375rem] text-ink">{d.flag.label}</span>
        <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-ink px-2.5 py-1 text-[0.8125rem] text-white">
          <SignalDot seen={seen} delay={at(last) + 0.8} repeat={2} />
          {d.flag.status}
        </span>
      </Rise>
      <p className="mt-5 text-[0.9375rem] text-gray-60">{d.foot}</p>
    </div>
  );
}

type Way = "sea" | "air";
type Tone = "over" | "flag" | "ok";

/** Each carrier's mark on its invoice: Maersk's is its own coloured tile, Avianca's sits on white. */
const BILL_MARK: Record<Way, { icon: string; tile: boolean }> = {
  sea: { icon: "/maersk-favicon.png", tile: true },
  air: { icon: aviancaIcon, tile: false },
};

/**
 * Switching invoices: the receipt is torn off with a small tug, then falls
 * away, tipping as it goes, right out through the bottom of the panel.
 */
const TEAR_OFF: TargetAndTransition = {
  y: [null, "-1.2%", "150%"],
  x: [null, "0%", "5%"],
  rotate: [null, -0.8, 9],
  opacity: [1, 1, 0],
  transition: {
    duration: 1.1,
    times: [0, 0.14, 1],
    ease: ["easeOut", [0.5, 0, 0.9, 0.55]],
    opacity: { duration: 1.1, times: [0, 0.85, 1], ease: "linear" },
  },
};

/** Then the new receipt feeds out of the printer, once the old one has mostly fallen. */
const PRINT_DELAY = 0.75;
const PRINT_DURATION = 1.9;
const PRINT: Transition = { duration: PRINT_DURATION, ease: [0.35, 0.05, 0.25, 1], delay: PRINT_DELAY };

const BILL_SHADOW = "shadow-[0_1px_2px_rgb(7_7_7/0.05),0_10px_20px_-10px_rgb(7_7_7/0.12),0_28px_56px_-20px_rgb(7_7_7/0.2)]";

/**
 * The freight bill as a receipt from the carrier, printing out of the
 * printer as it scrolls into view. The switch on the printer reprints it as a
 * sea or an air invoice. Overcharges are called out in red; charges that need
 * proof, in ink; anything in order stays quiet grey.
 */
function AuditCard({ c }: { c: Copy }) {
  const a = c.audit;
  const reduced = Boolean(useReducedMotion());
  const [way, setWay] = useState<Way>("sea");
  // Only a switch reprints: on the way in, the scroll does the printing.
  const [switched, setSwitched] = useState(false);
  const slot = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: slot, offset: ["start 0.95", "start 0.3"] });
  const feed = useTransform(scrollYProgress, [0, 1], ["-76%", "0%"]);
  // The printer's light blinks while the new receipt prints.
  const [printing, setPrinting] = useState(false);
  const printTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(printTimer.current), []);
  const pick = (w: Way) => {
    if (w === way) return;
    setWay(w);
    setSwitched(true);
    if (reduced) return;
    setPrinting(true);
    window.clearTimeout(printTimer.current);
    printTimer.current = window.setTimeout(() => setPrinting(false), (PRINT_DELAY + PRINT_DURATION) * 1000);
  };
  return (
    <div>
      {/* The printer, with the switch between a sea and an air invoice */}
      <div className="relative z-10 flex items-center justify-between gap-3 rounded-[1.25rem] bg-ink py-2 pl-4 pr-2 shadow-[0_24px_40px_-28px_rgb(7_7_7/0.7)]">
        <span
          aria-hidden
          className={cn("h-2 w-2 rounded-full bg-signal shadow-[0_0_0_4px_rgb(69_237_125/0.18)]", printing && "animate-pulse")}
        />
        <div role="group" aria-label={a.switchLabel} className="flex gap-0.5 rounded-full bg-white/10 p-1">
          {(["sea", "air"] as const).map((w) => (
            <button
              key={w}
              type="button"
              aria-pressed={way === w}
              onClick={() => pick(w)}
              className={cn(
                "min-h-9 rounded-full px-4 text-[0.875rem] transition-colors duration-300",
                way === w ? "bg-white text-ink" : "text-white/70 hover:text-white",
              )}
            >
              {a.bills[w].way}
            </button>
          ))}
        </div>
        {/* The slot the paper comes out of */}
        <span aria-hidden className="absolute inset-x-4 -bottom-px h-1.5 rounded-full bg-black" />
      </div>

      {/* Under the printer: the receipt feeds out as the page scrolls. */}
      {/* Clipped above the slot only: below it, a torn-off receipt falls out through the panel. */}
      <div ref={slot} className="relative -mx-5 -mb-8 px-8 pb-8 [clip-path:polygon(-400px_0,calc(100%+400px)_0,calc(100%+400px)_calc(100%+2000px),-400px_calc(100%+2000px))]">
        {/* Its torn top edge sits just inside the slot, out of sight until it's ripped off. */}
        <motion.div style={reduced ? undefined : { y: feed }} className="-mt-[7px] grid">
          <AnimatePresence initial={false}>
            <motion.div
              key={way}
              initial={switched && !reduced ? { y: "-100%" } : false}
              animate={{ y: "0%", x: "0%", rotate: 0, opacity: 1 }}
              exit={reduced ? { opacity: 0, transition: { duration: 0.2 } } : TEAR_OFF}
              transition={PRINT}
              style={{ transformOrigin: "50% 0%" }}
              className="[grid-area:1/1]"
            >
              <PaperShadow shadow={BILL_SHADOW}>
                <PrintedBill way={way} c={c} />
              </PaperShadow>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}

/** The receipt itself: the carrier's mark, what was billed and what Suply found, and a torn edge. */
function PrintedBill({ way, c }: { way: Way; c: Copy }) {
  const a = c.audit;
  const bill = a.bills[way];
  const mark = BILL_MARK[way];
  return (
    <div className="edge-torn bg-white px-5 pb-9 pt-[1.875rem] sm:px-6">
      <div className="flex flex-col items-center text-center">
        <span
          className={cn(
            "flex h-11 w-11 items-center justify-center overflow-hidden rounded-[0.75rem]",
            !mark.tile && "bg-white ring-1 ring-inset ring-gray-20",
          )}
        >
          <img src={mark.icon} alt="" width={44} height={44} className={mark.tile ? "h-full w-full object-cover" : "h-7 w-7 object-contain"} />
        </span>
        <span className="type-h5 mt-3">{bill.title}</span>
        <span className="mt-1 text-[0.875rem] text-gray-50">
          {bill.carrier} · <Arrowed text={bill.route} className="h-[0.85em] w-[0.85em]" />
        </span>
        <span className="mt-0.5 text-[0.875rem] text-gray-50">
          {bill.refLabel} <span className="tabular-nums text-gray-70">{bill.ref}</span>
        </span>
      </div>
      <ul className="mt-5 border-y border-dashed border-gray-30 py-2">
        {bill.lines.map((l) => (
          <li
            key={l.label}
            className={cn(
              "-mx-2.5 flex items-center justify-between gap-4 rounded-[0.75rem] px-2.5 py-2.5",
              l.tone === "over" && "bg-error-light",
            )}
          >
            <span className={cn("text-[0.9375rem]", l.tone === "over" ? "font-medium text-error-deep" : "text-ink")}>{l.label}</span>
            <ReceiptChip tone={l.tone as Tone}>{l.status}</ReceiptChip>
          </li>
        ))}
      </ul>
      {/* Who normally pays, under the sale terms: a cost that belongs to the other side of the sale. */}
      <div className="flex items-center justify-between gap-4 border-b border-dashed border-gray-30 py-4">
        <span className="text-[0.9375rem] text-ink">{bill.terms.label}</span>
        <span className="shrink-0 rounded-full bg-sage-20 px-2.5 py-1 text-[0.8125rem] text-ink">{bill.terms.status}</span>
      </div>
      <p className="mt-4 text-center text-[0.875rem] text-gray-60">{a.foot}</p>
    </div>
  );
}

/** An overcharge in red, a charge to prove in ink, anything in order in quiet grey. */
function ReceiptChip({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-2 rounded-full px-2.5 py-1 text-[0.8125rem]",
        tone === "over" ? "bg-error-deep text-white" : tone === "flag" ? "bg-ink text-white" : "bg-gray-5 text-gray-60",
      )}
    >
      {tone !== "ok" && <span aria-hidden className={cn("h-1.5 w-1.5 rounded-full", tone === "over" ? "bg-white" : "bg-signal")} />}
      {children}
    </span>
  );
}

/** A finding to raise in ink, with the signal dot; anything in order stays quiet grey. */
function StatusChip({ flag, seen, delay = 0, children }: { flag: boolean; seen?: boolean; delay?: number; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-2 rounded-full px-2.5 py-1 text-[0.8125rem]",
        flag ? "bg-ink text-white" : "bg-gray-5 text-gray-60",
      )}
    >
      {flag && <SignalDot seen={seen ?? false} delay={delay} repeat={1} />}
      {children}
    </span>
  );
}

function CarriersCard({ c }: { c: Copy }) {
  const r = c.carriers;
  const [list, seen] = useSeen<HTMLUListElement>();
  const [raise, raiseSeen] = useSeen<HTMLUListElement>();
  const [agreed, agreedSeen] = useSeen<HTMLDivElement>();
  const reduced = useReducedMotion();
  const at = (i: number) => 0.2 + 0.12 * i;
  return (
    <div className="grid gap-3">
      <div className="rounded-[1.5rem] bg-white p-6 shadow-[0_30px_60px_-30px_rgb(7_7_7/0.25)] sm:p-7">
        <div className="flex items-center gap-3.5">
          <img
            src={r.carrier.icon}
            alt={r.carrier.name}
            width={40}
            height={40}
            className="h-10 w-10 shrink-0 rounded-[0.625rem] object-contain"
          />
          <div className="min-w-0">
            <span className="type-h5 block">{r.title}</span>
            <span className="mt-0.5 block text-[0.9375rem] text-gray-50">
              <Arrowed text={r.sub} className="h-[0.85em] w-[0.85em]" />
            </span>
          </div>
        </div>
        <ul ref={list} className="mt-5 divide-y divide-gray-20 border-y border-gray-20">
          {r.rows.map((row, i) => (
            <Rise key={row.label} seen={seen} delay={at(i)} className="flex items-center justify-between gap-4 py-3.5">
              <span className="text-[0.9375rem] text-ink">{row.label}</span>
              <StatusChip flag={row.flag} seen={seen} delay={at(i) + 0.4}>
                {row.status}
              </StatusChip>
            </Rise>
          ))}
        </ul>
        <Reveal y={8} delay={0.3} className="mt-4 rounded-[1rem] bg-gray-5 px-4 py-3.5">
          <span className="text-[0.8125rem] text-gray-60">{r.raiseTitle}</span>
          <ul ref={raise} className="mt-2 grid gap-1.5">
            {r.raise.map((x, i) => (
              <li key={x} className="flex items-center gap-2.5 text-[0.9375rem] text-ink">
                {/* Each flag is planted in turn. */}
                <motion.span
                  aria-hidden
                  className="grid shrink-0 place-items-center"
                  style={{ transformOrigin: "15% 100%" }}
                  initial={reduced ? false : { rotate: -24, opacity: 0 }}
                  animate={raiseSeen ? { rotate: 0, opacity: 1 } : undefined}
                  transition={{ rotate: { ...SNAP, delay: 0.7 + 0.2 * i }, opacity: { duration: 0.2, delay: 0.7 + 0.2 * i } }}
                >
                  <Flag className="h-3.5 w-3.5 text-gray-60" strokeWidth={1.75} />
                </motion.span>
                {x}
              </li>
            ))}
          </ul>
        </Reveal>
        <div className="mt-4 flex flex-wrap gap-2">
          {r.files.map((f, i) => {
            const Icon = i === 0 ? FileText : FileSpreadsheet;
            return (
              <span key={f} className="inline-flex items-center gap-2 rounded-full border border-gray-20 px-3 py-1.5 text-[0.8125rem] text-gray-60">
                <Icon aria-hidden className="h-3.5 w-3.5" strokeWidth={1.75} />
                {f}
              </span>
            );
          })}
        </div>
        <p className="mt-4 text-[0.9375rem] text-gray-60">{r.foot}</p>
      </div>
      {/* What the conversation won, recorded after the meeting. */}
      <Reveal y={12} delay={0.3} className="rounded-[1.5rem] bg-ink p-6 text-white sm:px-7">
        <span className="text-[0.9375rem] text-white/60">{r.agreedTitle}</span>
        <div ref={agreed} className="mt-3 flex flex-wrap gap-2">
          {r.agreed.map((a, i) => (
            <span key={a} className="inline-flex items-center gap-2 rounded-full border border-white/15 py-1.5 pl-2 pr-3 text-[0.9375rem]">
              <Tick seen={agreedSeen} delay={0.8 + 0.2 * i} onDark className="h-5 w-5" />
              {a}
            </span>
          ))}
        </div>
        <p className="mt-4 text-[0.9375rem] text-white/60">{r.agreedFoot}</p>
      </Reveal>
    </div>
  );
}

/** One shipment, stage by stage, and what it changes next season. */
function LearnCard({ c }: { c: Copy }) {
  const r = c.learn.card;
  const [list, seen] = useSeen<HTMLOListElement>();
  const [changes, changesSeen] = useSeen<HTMLDivElement>();
  const last = r.stages.length - 1;
  const STEP = 0.32;
  const at = (i: number) => 0.4 + STEP * i;
  return (
    <div className="grid gap-3">
      <div className="rounded-[1.5rem] bg-white p-6 shadow-[0_30px_60px_-30px_rgb(7_7_7/0.25)] sm:p-7">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
          <span className="type-h5">{r.title}</span>
          <span className="text-[0.9375rem] text-gray-50">
            <Arrowed text={r.sub} className="h-[0.85em] w-[0.85em]" />
          </span>
        </div>
        <ol ref={list} className="relative mt-5">
          <TimelineLine seen={seen} delay={at(0)} duration={STEP * last} />
          {r.stages.map((st, i) => (
            <Rise key={st.label} seen={seen} delay={at(i) - 0.3} className="relative flex items-center justify-between gap-4 py-2.5">
              <span className="flex items-center gap-4">
                <span
                  aria-hidden
                  className={cn(
                    "relative z-10 grid h-6 w-6 place-items-center rounded-full border-2 bg-white",
                    st.flag ? "border-ink" : "border-gray-30",
                  )}
                >
                  <StopDot seen={seen} delay={at(i)} className={st.flag ? "bg-ink" : "bg-gray-30"} />
                </span>
                <span className="text-[0.9375rem] text-ink">{st.label}</span>
              </span>
              <StatusChip flag={st.flag} seen={seen} delay={at(i) + 0.15}>
                {st.status}
              </StatusChip>
            </Rise>
          ))}
        </ol>
        <p className="mt-4 text-[0.9375rem] text-gray-60">{r.foot}</p>
      </div>
      {/* What the journey changes, kept so the next season can be held up against it. */}
      <Reveal y={12} delay={0.3} className="rounded-[1.5rem] bg-ink p-6 text-white sm:px-7">
        <span className="text-[0.9375rem] text-white/60">{r.changeTitle}</span>
        <div ref={changes} className="mt-3 flex flex-wrap gap-2">
          {r.changes.map((a, i) => (
            <span key={a} className="inline-flex items-center gap-2 rounded-full border border-white/15 py-1.5 pl-2 pr-3 text-[0.9375rem]">
              <Tick seen={changesSeen} delay={0.8 + 0.2 * i} onDark className="h-5 w-5" />
              {a}
            </span>
          ))}
        </div>
        <p className="mt-4 text-[0.9375rem] text-white/60">{r.changeFoot}</p>
      </Reveal>
    </div>
  );
}

const VISUALS: Record<SectionId, (props: { c: Copy }) => ReactNode> = {
  claims: ClaimsCard,
  deductions: DeductionsCard,
  time: TimeCard,
  demurrage: DemurrageCard,
  audit: AuditCard,
  learn: LearnCard,
  carriers: CarriersCard,
};

/** An outcome's explanation: one paragraph, or several that each open with a short lead-in. */
type How = string | readonly { lead: string; text: string }[];

function Outcome({ id, index, lang, c }: { id: SectionId; index: number; lang: Lang; c: Copy }) {
  // Learning has no line in the calculator: its title is its own, and it links to the report instead.
  const lever = id === "learn" ? null : SAVINGS_COPY[lang].levers[id];
  const own = (c.sections as Partial<Record<SectionId, { what?: string; how?: How; proof?: { stat: string; text: string } }>>)[id];
  const how = own?.how ?? lever?.how("ocean");
  const link = lever
    ? { href: "/calculator", label: c.calcLink }
    : { href: lang === "es" ? "/es/how-it-works#hiw-report" : "/how-it-works#hiw-report", label: c.learn.link };
  const Visual = VISUALS[id];
  const flip = index % 2 === 1;
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="border-t border-gray-20">
      <div className="container-x grid items-center gap-10 py-20 md:py-28 lg:grid-cols-12 lg:gap-8">
        <div className={cn("lg:col-span-5", flip && "lg:order-2 lg:col-start-8")}>
          <SplitReveal as="h2" id={`${id}-title`} text={lever ? lever.title("ocean") : c.learn.title} className="type-h2" />
          <Reveal delay={0.1}>
            <p className="text-xl-body mt-6 text-ink">{own?.what ?? lever?.what("ocean")}</p>
            {/* One paragraph, or a few that each open on what they do, in ink. */}
            {how === undefined || typeof how === "string" ? (
              <p className="text-l-body mt-5 text-gray-60">{how}</p>
            ) : (
              how.map((p) => (
                <p key={p.lead} className="text-l-body mt-5 text-gray-60">
                  <span className="font-medium text-ink">{p.lead}</span> {p.text}
                </p>
              ))
            )}
            {/* The proof: the figure on its own line, what it measures beneath, both on the text's left edge. */}
            {own?.proof && (
              <div className="mt-8 border-t border-gray-20 pt-6">
                <p className="text-[2rem] leading-none tracking-[-0.03em] tabular-nums text-ink">
                  <Arrowed text={own.proof.stat} className="h-[0.72em] w-[0.72em]" />
                </p>
                <p className="mt-3 max-w-[30rem] text-pretty text-[0.9375rem] leading-[1.5] text-gray-60">
                  <Arrowed text={own.proof.text} className="h-[0.85em] w-[0.85em]" />
                </p>
              </div>
            )}
            <SmartLink href={link.href} className="group mt-7 inline-flex min-h-11 items-center gap-2 text-[1rem] font-medium text-ink">
              <span className="link-draw">{link.label}</span>
              <Arrow className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-[3px]" />
            </SmartLink>
          </Reveal>
        </div>
        <Reveal y={24} className={cn("lg:col-span-6", flip ? "lg:order-1 lg:col-start-1" : "lg:col-start-7")}>
          <Panel>
            <Visual c={c} />
          </Panel>
        </Reveal>
      </div>
    </section>
  );
}

export default function OutcomesPage({ lang = "en" }: { lang?: Lang }) {
  const c = COPY[lang];
  return (
    <Layout lang={lang}>

      <PageHero title={c.headline} intro={c.intro}>
        <ButtonLink href="/calculator">{c.calc}</ButtonLink>
        <ButtonLink href={CAL_URL} variant="outline-lg" target="_blank" rel="noopener noreferrer">
          {c.talk}
        </ButtonLink>
      </PageHero>

      {/* The basics, against what Suply gives you */}
      <section className="pb-20 md:pb-28">
        <div className="container-x">
          <SplitReveal as="h2" text={c.contrastTitle} className="type-h1 max-w-[40rem]" />
          <Stagger className="mt-10 grid gap-4 md:mt-14 lg:grid-cols-12" stagger={0.12}>
            <StaggerItem as="article" className="card flex flex-col bg-gray-5 lg:col-span-5">
              <h3 className="type-h3 text-gray-60">{c.usual.title}</h3>
              <ul className="mt-8 grid gap-3.5">
                {c.usual.items.map((i) => (
                  <li key={i} className="flex items-start gap-3 text-l-body text-gray-60">
                    <span aria-hidden className="mt-[0.7rem] h-px w-4 shrink-0 bg-gray-40" />
                    {i}
                  </li>
                ))}
              </ul>
              <p className="text-l-body mt-auto pt-10 text-gray-50">{c.usual.foot}</p>
            </StaggerItem>
            <StaggerItem as="article" className="card relative flex flex-col overflow-hidden bg-ink text-white lg:col-span-7">
              <div className="dot-grid pointer-events-none absolute inset-0 opacity-20 mask-fade-b" aria-hidden />
              <h3 className="type-h3 relative">{c.suply.title}</h3>
              <ul className="relative mt-8 grid gap-3.5">
                {c.suply.items.map((i) => (
                  <li key={i} className="flex items-start gap-3 text-l-body">
                    <Mark kind="yes" onDark className="mt-0.5" />
                    {i}
                  </li>
                ))}
              </ul>
              <p className="text-l-body relative mt-auto pt-10 text-white/60">{c.suply.foot}</p>
            </StaggerItem>
          </Stagger>
        </div>
      </section>

      {/* Why Suply can answer it: the combination of data. Where the cargo is, what it goes
          through and what that does to it, then the questions only the combination answers. */}
      <section className="bg-sage-5 py-20 md:py-28">
        <div className="container-x">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-8">
            <SplitReveal as="h2" text={c.compoundTitle} className="type-h1 lg:col-span-7" />
            <Reveal delay={0.1} className="lg:col-span-5">
              <p className="text-l-body text-gray-60">{c.compoundIntro}</p>
            </Reveal>
          </div>
          <Stagger className="mt-12 grid gap-4 md:mt-16 md:grid-cols-2 lg:grid-cols-3" stagger={0.1}>
            {c.groups.map((g, gi) => (
              <StaggerItem key={g.title} className={cn("card flex flex-col bg-white lg:p-8", gi === 0 && "md:col-span-2")}>
                <h3 className="type-h3">{g.title}</h3>
                <ul className={cn("mt-5 grid flex-1 content-start", gi === 0 && "sm:grid-cols-2 sm:gap-x-8")}>
                  {g.items.map((it) => {
                    const Icon = SOURCE_ICONS[it.icon];
                    return (
                      <li key={it.lead} className={cn("flex gap-4 border-t border-gray-10 py-5 last:pb-0", gi === 0 && "sm:[&:nth-last-child(2)]:pb-0")}>
                        <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sage-5 text-ink">
                          <Icon className="h-[1.125rem] w-[1.125rem]" strokeWidth={1.6} />
                        </span>
                        <div>
                          <p className="text-[1.0625rem] font-medium leading-[1.35] text-ink">{it.lead}</p>
                          <p className="mt-1 text-[0.9375rem] leading-[1.55] text-gray-60">{it.detail}</p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </StaggerItem>
            ))}
            <StaggerItem className="card flex flex-col justify-between gap-8 bg-sage-20 md:col-span-2 lg:p-8">
              <h3 className="type-h3 max-w-[30rem]">{c.resultTitle}</h3>
              <ul className="grid gap-2.5 sm:grid-cols-2">
                {c.questions.map((q) => (
                  <li key={q} className="flex items-start gap-3 rounded-[1rem] bg-white px-5 py-4 text-[1.0625rem] leading-[1.45] text-ink">
                    <ArrowRight aria-hidden className="mt-[0.2rem] h-4 w-4 shrink-0 text-sage-60" strokeWidth={1.75} />
                    {q}
                  </li>
                ))}
              </ul>
            </StaggerItem>
          </Stagger>
        </div>
      </section>

      {ORDER.map((id, i) => (
        <Outcome key={id} id={id} index={i} lang={lang} c={c} />
      ))}

      <section className="border-t border-gray-20">
        <div className="container-x section">
          <ScrollFill text={c.statement} className="type-h2 max-w-[66rem]" />
        </div>
      </section>

      <section className="pb-24 md:pb-32">
        <div className="container-x">
          <div className="surface-panel relative overflow-hidden bg-ink px-6 py-20 text-center text-white md:py-28">
            <div className="dot-grid pointer-events-none absolute inset-0 opacity-20 mask-fade-b" aria-hidden />
            <div className="relative mx-auto max-w-[46rem]">
              <SplitReveal as="h2" text={c.ctaTitle} className="type-h1" />
              <Reveal delay={0.1}>
                <p className="text-xl-body mx-auto mt-6 max-w-[34rem] text-white/60">{c.ctaSub}</p>
              </Reveal>
              <Reveal delay={0.18}>
                <div className="mt-9 flex flex-wrap justify-center gap-3">
                  <ButtonLink href="/calculator" variant="light-lg">
                    {c.ctaCalc}
                  </ButtonLink>
                  <ButtonLink href={CAL_URL} variant="ghost" target="_blank" rel="noopener noreferrer">
                    {c.talk}
                  </ButtonLink>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
