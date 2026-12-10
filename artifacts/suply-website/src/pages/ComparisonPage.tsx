import React from "react";
import { motion } from "framer-motion";
import type { Lang } from "../i18n/translations";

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
      "USB data loggers, real-time trackers, and cold chain intelligence compared: timing, journey context, claims evidence and coverage. Which cold chain monitoring is right for exporters?",
    label: "COMPARISON",
    headline: "Data loggers vs cold chain intelligence.",
    directAnswer:
      "A data logger records temperature but only reveals it after arrival: too late to act, and easy to dispute. A real-time tracker shows you readings as they happen, which is a big step up. Cold chain intelligence adds what the readings mean: what happened, where, in whose custody, and signed evidence a claim can rest on.",
    tableCaption: "Cold chain monitoring options compared",
    colCriterion: "Criterion",
    colLogger: "USB data logger",
    colTracker: "Real-time tracker",
    colSuply: "Suply cold chain intelligence",
    rows: [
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
        suply: "Signed, timestamped record plus a ready-to-file claim pack",
      },
      {
        criterion: "Which shipments",
        logger: "Selected loads, read on arrival",
        tracker: "Usually the loads you choose to track",
        suply: "Every shipment: we choose the lowest-cost real-time device for each use case",
      },
      {
        criterion: "A record everyone accepts",
        logger: "One party's file",
        tracker: "One party's view",
        suply: "One neutral account every party can read, in their own language",
      },
    ] as Row[],
    verdictLabel: "The bottom line",
    verdict:
      "Loggers give you data too late. Real-time trackers give you data in time, but every reading still has to be explained. Neither tells you who is responsible. If the goal is fewer losses and closed claims, not more dashboards, the monitoring layer has to explain outcomes, and that is what cold chain intelligence is.",
    faqLabel: "Common questions",
    faqs: [
      {
        q: "Is a data logger enough for insurance claims?",
        a: "Usually not on its own. Logger files only show temperature, not location or custody, so insurers frequently challenge them. A signed record that ties each excursion to a leg and a custodian is far harder to dispute.",
      },
      {
        q: "I already use real-time trackers. What would Suply add?",
        a: "The layer above the readings. Live data tells you something moved; Suply tells you what it means for the cargo, where in the journey it happened and whose custody it was in, and gives you signed evidence to act on with a carrier, buyer or insurer. And because we choose the lowest-cost real-time device for each use case, monitoring can go on every shipment, not just the ones you chose to track.",
      },
      {
        q: "What does cold chain intelligence cost compared to a tracker?",
        a: "Suply is designed to go on every shipment: we choose the lowest-cost device that does the job for each use case, and the intelligence comes with it. Pricing is agreed with you, based on your shipments.",
      },
    ],
    ctaHeadline: "See it on your own lanes.",
    ctaSub: "Run Suply alongside whatever you use today and compare the reports.",
    bookLabel: "Book a 30-min call →",
    backLabel: "Back to site",
    bookCta: "Book a call →",
  },
  es: {
    title: "Registradores de datos vs rastreadores vs inteligencia de cadena de frío | Suply",
    metaDescription:
      "Registradores USB, rastreadores en tiempo real e inteligencia de cadena de frío comparados: oportunidad, contexto del trayecto, evidencia para reclamos y cobertura. ¿Qué monitoreo conviene a los exportadores?",
    label: "COMPARACIÓN",
    headline: "Registradores de datos vs inteligencia de cadena de frío.",
    directAnswer:
      "Un registrador de datos mide la temperatura pero solo la revela tras la llegada: demasiado tarde para actuar y fácil de disputar. Un rastreador en tiempo real le muestra las lecturas a medida que ocurren, lo que ya es un gran avance. La inteligencia de cadena de frío añade lo que significan las lecturas: qué ocurrió, dónde, bajo la custodia de quién, y evidencia firmada sobre la que puede sostenerse un reclamo.",
    tableCaption: "Opciones de monitoreo de cadena de frío comparadas",
    colCriterion: "Criterio",
    colLogger: "Registrador USB",
    colTracker: "Rastreador en tiempo real",
    colSuply: "Inteligencia de cadena de frío Suply",
    rows: [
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
        suply: "Registro firmado y con marcas de tiempo, más un expediente de reclamo listo para presentar",
      },
      {
        criterion: "Qué envíos",
        logger: "Cargas seleccionadas, leídas a la llegada",
        tracker: "Normalmente las cargas que elige rastrear",
        suply: "Todos los envíos: elegimos el dispositivo en tiempo real de menor costo para cada caso de uso",
      },
      {
        criterion: "Un registro que todos aceptan",
        logger: "El archivo de una parte",
        tracker: "La vista de una parte",
        suply: "Un relato neutral que todas las partes pueden leer, en su propio idioma",
      },
    ] as Row[],
    verdictLabel: "En resumen",
    verdict:
      "Los registradores le dan datos demasiado tarde. Los rastreadores en tiempo real le dan datos a tiempo, pero cada lectura aún hay que explicarla. Ninguno le dice quién es responsable. Si el objetivo es menos pérdidas y reclamos cerrados, no más paneles, la capa de monitoreo tiene que explicar resultados, y eso es la inteligencia de cadena de frío.",
    faqLabel: "Preguntas frecuentes",
    faqs: [
      {
        q: "¿Es suficiente un registrador de datos para un reclamo de seguro?",
        a: "Normalmente no por sí solo. Los archivos de los registradores solo muestran temperatura, no ubicación ni custodia, por lo que las aseguradoras los cuestionan con frecuencia. Un registro firmado que vincula cada excursión a un tramo y un custodio es mucho más difícil de disputar.",
      },
      {
        q: "Ya uso rastreadores en tiempo real. ¿Qué añadiría Suply?",
        a: "La capa por encima de las lecturas. Los datos en vivo le dicen que algo cambió; Suply le dice qué significa para la carga, dónde ocurrió en el trayecto y bajo la custodia de quién, y le da evidencia firmada para actuar ante un transportista, un comprador o una aseguradora. Y como elegimos el dispositivo en tiempo real de menor costo para cada caso de uso, el monitoreo puede ir en todos los envíos, no solo en los que eligió rastrear.",
      },
      {
        q: "¿Cuánto cuesta la inteligencia de cadena de frío frente a un rastreador?",
        a: "Suply está diseñado para ir en todos los envíos: elegimos el dispositivo de menor costo que hace el trabajo para cada caso de uso, y la inteligencia viene incluida. El precio se acuerda con usted, según sus envíos.",
      },
    ],
    ctaHeadline: "Compruébelo en sus propias rutas.",
    ctaSub: "Use Suply junto a lo que use hoy y compare los informes.",
    bookLabel: "Reservar una llamada de 30 min →",
    backLabel: "Volver al sitio",
    bookCta: "Reservar llamada →",
  },
} as const;

function FadeUp({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay }}
    >
      {children}
    </motion.div>
  );
}

export default function ComparisonPage({ lang = "en" }: { lang?: Lang }) {
  const c = COPY[lang];
  const homeHref = lang === "es" ? "/es" : "/";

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
    <>
      <title>{c.title}</title>
      <meta name="description" content={c.metaDescription} />
      <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>

      <div className="min-h-screen bg-suply-off-white">
        {/* Nav */}
        <nav className="w-full bg-suply-black px-[32px] md:px-[48px] lg:px-[80px] py-5 flex items-center justify-between">
          <a href={homeHref}>
            <img src="/logo_white (1).png" alt="Suply" className="h-[24px] w-auto" style={{ filter: "invert(1)" }} />
          </a>
          <a
            href="https://cal.com/suply/30min"
            target="_blank"
            rel="noopener noreferrer"
            className="font-sans font-semibold text-[13px] text-suply-white bg-suply-white/10 hover:bg-suply-white/20 transition-colors rounded-[8px] px-4 py-2"
          >
            {c.bookCta}
          </a>
        </nav>

        {/* Hero + direct answer */}
        <div className="bg-suply-black px-[32px] md:px-[48px] lg:px-[80px] pt-16 pb-20">
          <div className="max-w-[960px] mx-auto">
            <FadeUp>
              <h1 className="font-display font-extrabold text-[36px] sm:text-[52px] lg:text-[64px] uppercase text-suply-white leading-[1.0] mb-6">
                {c.headline}
              </h1>
              <p className="text-suply-white/70 text-[16px] lg:text-[18px] leading-[1.7] max-w-[720px]">
                {c.directAnswer}
              </p>
            </FadeUp>
          </div>
        </div>

        {/* Comparison table */}
        <div className="px-[32px] md:px-[48px] lg:px-[80px] py-14">
          <div className="max-w-[960px] mx-auto">
            <FadeUp delay={0.1}>
              <div className="overflow-x-auto rounded-[16px] border border-suply-black/8 bg-suply-white">
                <table className="w-full min-w-[720px] text-left border-collapse">
                  <caption className="sr-only">{c.tableCaption}</caption>
                  <thead>
                    <tr className="border-b border-suply-black/8">
                      <th className="px-5 py-4 font-sans text-[14px] font-semibold text-suply-black/60">{c.colCriterion}</th>
                      <th className="px-5 py-4 font-sans text-[14px] font-semibold text-suply-black/60">{c.colLogger}</th>
                      <th className="px-5 py-4 font-sans text-[14px] font-semibold text-suply-black/60">{c.colTracker}</th>
                      <th className="px-5 py-4 font-sans text-[14px] font-semibold text-suply-black bg-suply-mint/40">{c.colSuply}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {c.rows.map(row => (
                      <tr key={row.criterion} className="border-b border-suply-black/8 last:border-0 align-top">
                        <th scope="row" className="px-5 py-4 font-sans font-semibold text-[14px] text-suply-black">{row.criterion}</th>
                        <td className="px-5 py-4 text-[14px] text-suply-black/60 leading-[1.6]">{row.logger}</td>
                        <td className="px-5 py-4 text-[14px] text-suply-black/60 leading-[1.6]">{row.tracker}</td>
                        <td className="px-5 py-4 text-[14px] text-suply-black leading-[1.6] bg-suply-mint/20 font-medium">{row.suply}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </FadeUp>

            {/* Verdict */}
            <FadeUp delay={0.15}>
              <div className="mt-10 bg-suply-black rounded-[20px] p-8 md:p-10">
                <span className="section-label block mb-4 text-suply-white/40">{c.verdictLabel}</span>
                <p className="text-suply-white/85 text-[16px] lg:text-[18px] leading-[1.7] max-w-[720px]">{c.verdict}</p>
              </div>
            </FadeUp>

            {/* FAQ */}
            <FadeUp delay={0.2}>
              <h2 className="font-sans font-semibold normal-case tracking-normal text-[18px] text-suply-black mt-14 mb-4">{c.faqLabel}</h2>
              <div className="flex flex-col divide-y divide-suply-black/8 border border-suply-black/8 rounded-[16px] bg-suply-white overflow-hidden">
                {c.faqs.map(f => (
                  <div key={f.q} className="px-6 py-5">
                    <h3 className="font-sans font-semibold normal-case tracking-normal text-[15px] text-suply-black leading-[1.5] mb-2">{f.q}</h3>
                    <p className="text-[14px] text-suply-black/60 leading-[1.75]">{f.a}</p>
                  </div>
                ))}
              </div>
            </FadeUp>

            {/* CTA */}
            <FadeUp delay={0.25}>
              <div className="mt-14 bg-suply-mint rounded-[20px] px-8 py-10 md:px-12 md:py-14 flex flex-col md:flex-row md:items-center gap-6 md:justify-between">
                <div>
                  <h2 className="font-display font-extrabold text-[28px] md:text-[36px] uppercase text-suply-black leading-[1.1] mb-2">
                    {c.ctaHeadline}
                  </h2>
                  <p className="text-suply-black/60 text-[15px] leading-[1.6]">{c.ctaSub}</p>
                </div>
                <div className="flex shrink-0">
                  <a
                    href="https://cal.com/suply/30min"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 bg-suply-black text-suply-white font-sans font-semibold text-[14px] rounded-[10px] px-6 py-3 hover:bg-suply-black/85 transition-colors whitespace-nowrap"
                  >
                    {c.bookLabel}
                  </a>
                </div>
              </div>
            </FadeUp>

            <div className="mt-10 text-[13px] text-suply-black/35">
              <a href={homeHref} className="hover:text-suply-black/70 transition-colors">{c.backLabel}</a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
