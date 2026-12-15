import { useState } from "react";
import type { Lang } from "../i18n/translations";
import { Layout, PageHero, stripArrow } from "@/components/site/Layout";
import { ButtonLink } from "@/components/site/primitives";
import { Reveal, ScrollFill, SplitReveal, Stagger, StaggerItem } from "@/components/site/motion";
import { Accordion } from "@/components/explainers/Accordion";
import { Mark, type MarkKind } from "@/components/explainers/Marks";
import { SpendVsReturn } from "@/components/compare/SpendVsReturn";
import { stickyTop, useHeaderVisible } from "@/hooks/useHeaderVisible";
import { cn } from "@/lib/utils";

interface Row {
  criterion: string;
  logger: string;
  tracker: string;
  suply: string;
}

const COPY = {
  en: {
    title: "Data Loggers vs Real-Time Trackers vs Cold Chain Intelligence | Suply",
    metaDescription:
      "USB data loggers, real-time trackers, and cold chain intelligence compared: timing, journey context, claims evidence and coverage. Which cold chain monitoring is right for exporters and importers?",
    label: "COMPARISON",
    headline: "Data loggers vs cold chain intelligence.",
    directAnswer:
      "A data logger or thermograph gives you a graph after arrival: too late to act, and easy to dispute. A real-time tracker shows you readings as they happen, on a map if you're lucky. That's where Suply starts. We put the readings from inside your shipment together with the vessel, the carrier milestones, the physics of the cold chain and the biology of your cargo, and it all compounds: in real time, Suply finds where carriers, customers, suppliers and insurers are eroding your margin, and gives you the evidence to get it back.",
    tableCaption: "Cold chain monitoring options compared",
    colCriterion: "Criterion",
    colLogger: "USB data logger",
    colTracker: "Real-time tracker",
    colSuply: "Suply cold chain intelligence",
    rows: [
      {
        criterion: "Where your margin leaks",
        logger: "Not shown: you find out when the money's already gone",
        tracker: "Not shown: readings, but no link to what they cost you",
        suply: "Found in real time: claims, buyer deductions, demurrage and detention, and freight bills that don't match what happened, with the evidence to recover them",
      },
      {
        criterion: "When you learn about a problem",
        logger: "After arrival, once someone downloads it",
        tracker: "In transit, as readings come in",
        suply: "In transit, with an alert that says what it means for the cargo",
      },
      {
        criterion: "Journey context",
        logger: "None: a timestamp without a place",
        tracker: "Where the cargo was, on a map",
        suply: "The vessel or flight, the port milestone, the leg and the shipping document behind every reading",
      },
      {
        criterion: "What you get back",
        logger: "A file to interpret yourself",
        tracker: "Live readings for your team to watch and interpret",
        suply: "A verdict: what happened, where, in whose custody, and whether the cargo was affected",
      },
      {
        criterion: "Responsibility",
        logger: "Not shown",
        tracker: "Where the cargo was, not whose custody it was in",
        suply: "The leg and the custodian holding the cargo when it happened",
      },
      {
        criterion: "Claims evidence",
        logger: "A temperature trace, often challenged by insurers",
        tracker: "Readings, without the cause or custodian attached",
        suply: "Signed, timestamped record, with the documents gathered and the letters drafted from lawyer-reviewed templates",
      },
      {
        criterion: "Claim deadlines",
        logger: "Not tracked: you work out the notice window yourself",
        tracker: "Not tracked",
        suply: "Notice periods and time limits by country and convention, researched across 99 countries, with a reminder before each one passes",
      },
      {
        criterion: "Deductions and disputes",
        logger: "A trace the other side may not accept",
        tracker: "Readings, but not whether the timing fits what was found on arrival",
        suply: "Whether conditions left the agreed range, for how long and who had the cargo, so a deduction or a supplier dispute is settled on the facts",
      },
      {
        criterion: "Demurrage and detention",
        logger: "Not covered",
        tracker: "Not covered: where the box is, not the days you're billed",
        suply: "Each container's real days at port, checked against the invoice, with anything billed beyond them flagged",
      },
      {
        criterion: "Freight invoices",
        logger: "Not covered",
        tracker: "Not covered",
        suply: "Every charge checked against what you agreed, the published tariffs and what happened to the container",
      },
      {
        criterion: "Carrier performance",
        logger: "Not covered",
        tracker: "Transit times, if you compile them yourself",
        suply: "On time against promised, transit times and temperature on their watch, lane by lane, ready for your rate negotiation",
      },
      {
        criterion: "Staff time",
        logger: "Days pulling files, portals and emails together after each problem",
        tracker: "Hours watching dashboards and chasing updates",
        suply: "One claim pack in minutes, and no chasing for updates",
      },
      {
        criterion: "Which shipments",
        logger: "Selected loads, read on arrival",
        tracker: "Usually the loads you choose to track",
        suply: "Every shipment: we choose the lowest-cost real-time monitoring for each use case",
      },
      {
        criterion: "A record everyone accepts",
        logger: "One party's file",
        tracker: "One party's view",
        suply: "One neutral account every party can read, in their own language, shared with whoever you choose",
      },
      {
        criterion: "Getting answers",
        logger: "Read the file yourself",
        tracker: "Dashboards to read",
        suply: "Ask in plain language, in Ask Suply, on WhatsApp or on a call, and get answers from your own shipment data",
      },
    ] as Row[],
    verdictLabel: "The bottom line",
    verdict:
      "Loggers give you data too late. Trackers give you data in time, but every reading still has to be explained, and neither shows you who is responsible or where your money goes. Suply puts the data from inside the shipment together with the vessel, the milestones, the physics and the biology, and the result compounds: real-time answers on where your margin is eroding, the evidence to recover it, and every claim deadline, deduction, port charge and freight bill checked for you.",
    faqLabel: "Common questions",
    faqs: [
      {
        q: "I'm comparing loggers from Sensitech, Tive, DeltaTrak or Xsense. Why look at Suply?",
        a: "Those providers sell temperature loggers and trackers, which give you a thermograph or live readings for each shipment. Suply gives you the readings too, from inside every shipment, and then works out what they mean for your margin: it warns you while there's still time to act, ties each problem to the leg and to whoever had the cargo, builds the claim pack, checks port charges and freight bills against what really happened, and gives you and your buyer one record to settle disputes on. You can run Suply alongside what you use today, on the same shipments, and compare what each gives back.",
      },
      {
        q: "Is a data logger enough for insurance claims?",
        a: "Usually not on its own. A logger file shows temperature, but not where the cargo was or whose custody it was in, so insurers often challenge it. Suply automatically identifies where each claim or dispute lies, and is completely honest about who is responsible, even when that's you. When there's a claim to make, we guide you through it step by step, starting from the evidence we've already gathered. You'll still add photographs and the other documents a claims file needs, but we keep that work to a minimum and combine it all into one claim pack, far stronger than any part of it on its own.",
      },
      {
        q: "I already use real-time trackers. What would Suply add?",
        a: "The layer above the readings. Live data tells you something moved; Suply tells you what it means for the cargo, where in the journey it happened and whose custody it was in, and gives you signed evidence to act on with a carrier, buyer or insurer. And because our own device costs no more than a comparable tracker, it can go on every shipment, not just the ones you chose to track.",
      },
      {
        q: "Can we use our existing hardware?",
        a: "No. To answer these questions with confidence, we need a source of truth we can guarantee, both its calibration and its connectivity anywhere in the world. So we recommend our own device, running our own firmware, and it costs less than comparable connected devices on the market. We're not a device company. We make our money from the outcomes: the money that lands back in your bank once we've found the margin that keeps eroding in the darkest parts of your supply chain. Others make their money selling devices, so with us you pay less for the hardware.",
      },
      {
        q: "What does cold chain intelligence cost compared to a tracker?",
        a: "Suply is designed to go on every shipment. Our own device, running our own firmware, costs less than comparable connected devices on the market, and the intelligence comes with it. We make our money from the outcomes, not the hardware. You pay for the device, and we take a share only of what we recover.",
      },
    ],
    ctaHeadline: "See it on your own lanes.",
    ctaSub: "Put Suply to work alongside whatever you use today, and compare what each one gives back.",
    bookLabel: "Book a 30-min call →",
    backLabel: "Back to site",
    bookCta: "Book a call →",
  },
  es: {
    title: "Registradores de datos vs rastreadores vs inteligencia de cadena de frío | Suply",
    metaDescription:
      "Registradores USB, rastreadores en tiempo real e inteligencia de cadena de frío comparados: oportunidad, contexto del trayecto, evidencia para reclamos y cobertura. ¿Qué monitoreo conviene a exportadores e importadores?",
    label: "COMPARACIÓN",
    headline: "Registradores de datos vs inteligencia de cadena de frío.",
    directAnswer:
      "Un registrador de datos o termógrafo le da una gráfica tras la llegada: demasiado tarde para actuar y fácil de disputar. Un rastreador en tiempo real le muestra las lecturas a medida que ocurren, en un mapa si tiene suerte. Ahí es donde Suply empieza. Unimos las lecturas desde dentro de su envío con el buque, los hitos del transportista, la física de la cadena de frío y la biología de su carga, y todo suma: en tiempo real, Suply encuentra dónde transportistas, clientes, proveedores y aseguradoras están erosionando su margen, y le da la evidencia para recuperarlo.",
    tableCaption: "Opciones de monitoreo de cadena de frío comparadas",
    colCriterion: "Criterio",
    colLogger: "Registrador USB",
    colTracker: "Rastreador en tiempo real",
    colSuply: "Inteligencia de cadena de frío Suply",
    rows: [
      {
        criterion: "Dónde se escapa su margen",
        logger: "No se ve: se entera cuando el dinero ya se fue",
        tracker: "No se ve: lecturas, pero sin relación con lo que le cuestan",
        suply: "Detectado en tiempo real: reclamos, descuentos del comprador, demoras y detenciones, y facturas de flete que no cuadran con lo que pasó, con la evidencia para recuperarlo",
      },
      {
        criterion: "Cuándo se entera de un problema",
        logger: "Tras la llegada, cuando alguien lo descarga",
        tracker: "En tránsito, a medida que llegan las lecturas",
        suply: "En tránsito, con una alerta que dice qué significa para la carga",
      },
      {
        criterion: "Contexto del trayecto",
        logger: "Ninguno: una marca de tiempo sin lugar",
        tracker: "Dónde estaba la carga, en un mapa",
        suply: "El buque o vuelo, el hito portuario, el tramo y el documento de transporte detrás de cada lectura",
      },
      {
        criterion: "Qué recibe",
        logger: "Un archivo que interpretar usted mismo",
        tracker: "Lecturas en vivo que su equipo debe vigilar e interpretar",
        suply: "Un veredicto: qué ocurrió, dónde, bajo qué custodia y si la carga se vio afectada",
      },
      {
        criterion: "Responsabilidad",
        logger: "No se muestra",
        tracker: "Dónde estaba la carga, no bajo qué custodia",
        suply: "El tramo y el custodio que tenía la carga cuando ocurrió",
      },
      {
        criterion: "Evidencia para reclamos",
        logger: "Una traza de temperatura, a menudo cuestionada por las aseguradoras",
        tracker: "Lecturas, sin la causa ni el custodio vinculados",
        suply: "Registro firmado y con marcas de tiempo, con los documentos reunidos y las cartas preparadas con plantillas revisadas por abogados",
      },
      {
        criterion: "Plazos de reclamo",
        logger: "Sin seguimiento: usted calcula el plazo de aviso",
        tracker: "Sin seguimiento",
        suply: "Plazos de aviso y de prescripción según el país y el convenio, investigados en 99 países, con un aviso antes de que venza cada uno",
      },
      {
        criterion: "Descuentos y disputas",
        logger: "Una traza que la otra parte puede no aceptar",
        tracker: "Lecturas, pero no si los tiempos coinciden con lo encontrado a la llegada",
        suply: "Si las condiciones salieron del rango acordado, por cuánto tiempo y quién tenía la carga, para que un descuento o una disputa con un proveedor se resuelva con los hechos",
      },
      {
        criterion: "Demoras y detenciones",
        logger: "No lo cubre",
        tracker: "No lo cubre: dónde está el contenedor, no los días que le cobran",
        suply: "Los días reales de cada contenedor en el puerto, contrastados con la factura, y lo cobrado de más queda marcado",
      },
      {
        criterion: "Facturas de flete",
        logger: "No lo cubre",
        tracker: "No lo cubre",
        suply: "Cada cargo contrastado con lo acordado, las tarifas publicadas y lo que le pasó al contenedor",
      },
      {
        criterion: "Desempeño de transportistas",
        logger: "No lo cubre",
        tracker: "Tiempos de tránsito, si usted los reúne",
        suply: "Llegadas a tiempo frente a lo prometido, tiempos de tránsito y temperatura bajo su custodia, ruta por ruta, listos para negociar tarifas",
      },
      {
        criterion: "Tiempo del equipo",
        logger: "Días reuniendo archivos, portales y correos después de cada problema",
        tracker: "Horas vigilando paneles y persiguiendo novedades",
        suply: "Un paquete de reclamo en minutos, y sin perseguir novedades",
      },
      {
        criterion: "Qué envíos",
        logger: "Cargas seleccionadas, leídas a la llegada",
        tracker: "Normalmente las cargas que elige rastrear",
        suply: "Todos los envíos: elegimos el monitoreo en tiempo real de menor costo para cada caso de uso",
      },
      {
        criterion: "Un registro que todos aceptan",
        logger: "El archivo de una parte",
        tracker: "La vista de una parte",
        suply: "Un relato neutral que todas las partes pueden leer, en su propio idioma, compartido con quien usted elija",
      },
      {
        criterion: "Respuestas",
        logger: "Lea el archivo usted mismo",
        tracker: "Paneles que leer",
        suply: "Pregunte en lenguaje natural, en Ask Suply, por WhatsApp o en una llamada, con respuestas de sus propios datos de envío",
      },
    ] as Row[],
    verdictLabel: "En resumen",
    verdict:
      "Los registradores le dan datos demasiado tarde. Los rastreadores le dan datos a tiempo, pero cada lectura aún hay que explicarla, y ninguno le muestra quién es responsable ni adónde se va su dinero. Suply une los datos desde dentro del envío con el buque, los hitos, la física y la biología, y el resultado suma: respuestas en tiempo real sobre dónde se erosiona su margen, la evidencia para recuperarlo, y cada plazo de reclamo, descuento, cargo portuario y factura de flete revisados para usted.",
    faqLabel: "Preguntas frecuentes",
    faqs: [
      {
        q: "Estoy comparando registradores de Sensitech, Tive, DeltaTrak o Xsense. ¿Por qué considerar Suply?",
        a: "Esos proveedores venden registradores y rastreadores de temperatura, que le dan un termógrafo o lecturas en vivo de cada envío. Suply también le da las lecturas, desde dentro de cada envío, y además calcula lo que significan para su margen: le avisa mientras aún hay tiempo para actuar, vincula cada problema con el tramo y con quien tenía la carga, prepara el expediente de reclamo, coteja los cargos portuarios y las facturas de flete con lo que realmente ocurrió, y les da a usted y a su comprador un único registro para resolver disputas. Puede usar Suply junto a lo que usa hoy, en los mismos envíos, y comparar lo que cada uno le devuelve.",
      },
      {
        q: "¿Es suficiente un registrador de datos para un reclamo de seguro?",
        a: "Normalmente no por sí solo. Un archivo de registrador muestra la temperatura, pero no dónde estaba la carga ni bajo la custodia de quién, por lo que las aseguradoras lo cuestionan a menudo. Suply identifica automáticamente dónde está cada reclamo o disputa, y le dice con total honestidad quién es responsable, incluso cuando es usted. Cuando hay un reclamo que presentar, le guiamos paso a paso, partiendo de la evidencia que ya hemos reunido. Aún tendrá que aportar fotografías y los demás documentos que componen el expediente de reclamo, pero reducimos ese trabajo al mínimo y lo combinamos todo en un solo paquete de reclamo, mucho más sólido que cualquiera de sus partes por separado.",
      },
      {
        q: "Ya uso rastreadores en tiempo real. ¿Qué añadiría Suply?",
        a: "La capa por encima de las lecturas. Los datos en vivo le dicen que algo cambió; Suply le dice qué significa para la carga, dónde ocurrió en el trayecto y bajo la custodia de quién, y le da evidencia firmada para actuar ante un transportista, un comprador o una aseguradora. Y como nuestro propio dispositivo no cuesta más que un rastreador comparable, puede ir en todos los envíos, no solo en los que eligió rastrear.",
      },
      {
        q: "¿Podemos usar nuestro hardware actual?",
        a: "No. Para responder a estas preguntas con certeza necesitamos una fuente de verdad que podamos garantizar, tanto en su calibración como en su conectividad en cualquier parte del mundo. Por eso recomendamos nuestro propio dispositivo, con nuestro propio firmware, y cuesta menos que los dispositivos conectados comparables del mercado. No somos una empresa de dispositivos. Ganamos dinero con los resultados: el dinero que vuelve a su cuenta bancaria una vez que encontramos el margen que se sigue erosionando en los puntos más oscuros de su cadena de suministro. Otras empresas ganan dinero vendiendo dispositivos, así que con nosotros paga menos por el hardware.",
      },
      {
        q: "¿Cuánto cuesta la inteligencia de cadena de frío frente a un rastreador?",
        a: "Suply está diseñado para ir en todos los envíos. Nuestro propio dispositivo, con nuestro propio firmware, cuesta menos que los dispositivos conectados comparables del mercado, y la inteligencia viene incluida. Ganamos dinero con los resultados, no con el hardware. Usted paga el dispositivo, y nosotros solo cobramos una parte de lo que recuperamos.",
      },
    ],
    ctaHeadline: "Compruébelo en sus propias rutas.",
    ctaSub: "Ponga a Suply a trabajar junto a lo que use hoy y compare lo que cada uno le devuelve.",
    bookLabel: "Reservar una llamada de 30 min →",
    backLabel: "Volver al sitio",
    bookCta: "Reservar llamada →",
  },
} as const;

const CAL_URL = "https://cal.com/suply/30min";

/** How each option fares on each row, in table order: [logger, tracker]. Suply is a check throughout. */
const MARKS: [MarkKind, MarkKind][] = [
  ["no", "no"], // Where your margin leaks
  ["no", "yes"], // When you learn about a problem
  ["no", "partly"], // Journey context
  ["no", "partly"], // What you get back
  ["no", "no"], // Responsibility
  ["partly", "partly"], // Claims evidence
  ["no", "no"], // Claim deadlines
  ["partly", "partly"], // Deductions and disputes
  ["no", "no"], // Demurrage and detention
  ["no", "no"], // Freight invoices
  ["no", "partly"], // Carrier performance
  ["no", "no"], // Staff time
  ["partly", "partly"], // Which shipments
  ["no", "no"], // A record everyone accepts
  ["no", "partly"], // Getting answers
];

type Copy = (typeof COPY)[Lang];

/** Desktop: a table whose column headers stay pinned under the site header. */
function ComparisonTable({ c }: { c: Copy }) {
  const headerVisible = useHeaderVisible();
  const top = stickyTop(headerVisible);
  const last = c.rows.length - 1;
  const stickyTh = "sticky z-10 transition-[top] duration-500 ease-expo";
  return (
    <table className="hidden w-full table-fixed border-separate border-spacing-0 text-left lg:table">
      <caption className="sr-only">{c.tableCaption}</caption>
      <colgroup>
        <col className="w-[22%]" />
        <col className="w-[25%]" />
        <col className="w-[25%]" />
        <col className="w-[28%]" />
      </colgroup>
      <thead>
        <tr>
          <th scope="col" className={cn(stickyTh, "border-b border-gray-20 bg-white pb-5 pr-6 pt-6 align-bottom")} style={{ top }}>
            <span className="text-[0.875rem] font-normal text-gray-50">{c.colCriterion}</span>
          </th>
          {[c.colLogger, c.colTracker].map((label) => (
            <th
              key={label}
              scope="col"
              className={cn(stickyTh, "border-b border-gray-20 bg-white px-6 pb-5 pt-6 align-bottom font-normal")}
              style={{ top }}
            >
              <span className="type-h5 block font-normal text-gray-60">{label}</span>
            </th>
          ))}
          <th scope="col" className={cn(stickyTh, "bg-white p-0 align-bottom font-normal")} style={{ top }}>
            <span className="flex min-h-[5.5rem] flex-col justify-end rounded-t-[1.5rem] bg-ink px-7 pb-5 pt-6 text-white">
              <span className="type-h5 block font-normal">{c.colSuply}</span>
            </span>
          </th>
        </tr>
      </thead>
      <tbody>
        {c.rows.map((row, i) => {
          const [loggerMark, trackerMark] = MARKS[i] ?? ["no", "no"];
          return (
            <tr key={row.criterion} className="group align-top">
              <th
                scope="row"
                className="border-b border-gray-20 py-7 pr-6 text-[1.0625rem] font-normal leading-[1.4] tracking-[-0.01em] text-ink"
              >
                {row.criterion}
              </th>
              {[
                [row.logger, loggerMark],
                [row.tracker, trackerMark],
              ].map(([text, mark], j) => (
                <td
                  key={j}
                  className="border-b border-gray-20 px-6 py-7 transition-colors duration-300 group-hover:bg-gray-2"
                >
                  <span className="flex items-start gap-3">
                    <Mark kind={mark as MarkKind} className="mt-0.5" />
                    <span className="text-body text-gray-60">{text}</span>
                  </span>
                </td>
              ))}
              <td
                className={cn(
                  "border-b bg-sage-10 px-7 py-7 transition-colors duration-300 group-hover:bg-sage-20",
                  i === last ? "rounded-b-[1.5rem] border-transparent" : "border-sage-20",
                )}
              >
                <span className="flex items-start gap-3">
                  <Mark kind="yes" className="mt-0.5" />
                  <span className="text-body text-ink">{row.suply}</span>
                </span>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

/** Mobile and tablet: one card per criterion, Suply's answer last and highlighted. */
function ComparisonCards({ c }: { c: Copy }) {
  return (
    <Stagger className="grid gap-4 lg:hidden" stagger={0.06}>
      {c.rows.map((row, i) => {
        const [loggerMark, trackerMark] = MARKS[i] ?? ["no", "no"];
        return (
          <StaggerItem key={row.criterion} as="article" className="card border border-gray-20 bg-white">
            <h3 className="type-h4">{row.criterion}</h3>
            <dl className="mt-5 grid gap-3 md:grid-cols-3">
              {[
                [c.colLogger, row.logger, loggerMark],
                [c.colTracker, row.tracker, trackerMark],
              ].map(([label, text, mark]) => (
                <div key={label} className="rounded-[1rem] bg-gray-5 p-4">
                  <dt className="text-[0.875rem] text-gray-50">{label}</dt>
                  <dd className="mt-2.5 flex items-start gap-3">
                    <Mark kind={mark as MarkKind} className="mt-0.5" />
                    <span className="text-body text-gray-60">{text}</span>
                  </dd>
                </div>
              ))}
              <div className="rounded-[1rem] bg-ink p-4 text-white">
                <dt className="text-[0.875rem] text-white/60">{c.colSuply}</dt>
                <dd className="mt-2.5 flex items-start gap-3">
                  <Mark kind="yes" onDark className="mt-0.5" />
                  <span className="text-body text-white">{row.suply}</span>
                </dd>
              </div>
            </dl>
          </StaggerItem>
        );
      })}
    </Stagger>
  );
}

export default function ComparisonPage({ lang = "en" }: { lang?: Lang }) {
  const c = COPY[lang];
  const [openFaq, setOpenFaq] = useState<string | null>(null);

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: c.faqs.map(f => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <Layout lang={lang}>
      <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>

      <PageHero title={c.headline} intro={c.directAnswer}>
        <ButtonLink href={CAL_URL} target="_blank" rel="noopener noreferrer">
          {stripArrow(c.bookCta)}
        </ButtonLink>
      </PageHero>

      {/* What the hardware costs, and what comes back */}
      <section className="pb-24 md:pb-36">
        <div className="container-x">
          <SpendVsReturn lang={lang} />
        </div>
      </section>

      {/* Comparison */}
      <section className="pb-24 md:pb-36">
        <div className="container-x">
          <Reveal>
            <ComparisonTable c={c} />
          </Reveal>
          <ComparisonCards c={c} />
        </div>
      </section>

      {/* The bottom line */}
      <section aria-label={c.verdictLabel} className="border-t border-gray-20">
        <div className="container-x section">
          <ScrollFill text={c.verdict} className="type-h2 max-w-[66rem]" />
        </div>
      </section>

      {/* Common questions */}
      <section className="section-sm pt-0 md:pt-0">
        <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <SplitReveal as="h2" text={c.faqLabel} className="type-h1" />
          </div>
          <Reveal className="lg:col-span-8">
            <Accordion
              items={c.faqs.map((f, i) => ({ id: `comparison-faq-${i}`, question: f.q, answer: f.a }))}
              openId={openFaq}
              onToggle={(id) => setOpenFaq((prev) => (prev === id ? null : id))}
            />
          </Reveal>
        </div>
      </section>

      {/* Closing call to action */}
      <section className="pb-24 pt-12 md:pb-32 md:pt-20">
        <div className="container-x">
          <div className="surface-panel relative overflow-hidden bg-sage-10 px-6 py-20 text-center md:py-28">
            <div className="dot-grid-ink pointer-events-none absolute inset-0 opacity-60 mask-fade-b" aria-hidden />
            <div className="relative mx-auto max-w-[46rem]">
              <SplitReveal as="h2" text={c.ctaHeadline} className="type-h1" />
              <Reveal delay={0.1}>
                <p className="text-xl-body mx-auto mt-6 max-w-[34rem] text-gray-60">{c.ctaSub}</p>
              </Reveal>
              <Reveal delay={0.18}>
                <div className="mt-9 flex justify-center">
                  <ButtonLink href={CAL_URL} target="_blank" rel="noopener noreferrer">
                    {stripArrow(c.bookLabel)}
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
