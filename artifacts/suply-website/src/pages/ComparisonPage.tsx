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
      "USB data loggers, real-time trackers, and cold chain intelligence compared: cost, coverage, claims evidence, and scale. Which cold chain monitoring is right for exporters?",
    label: "COMPARISON",
    headline: "Data loggers vs cold chain intelligence.",
    directAnswer:
      "A data logger records temperature but only reveals it after arrival — too late to act, and easy to dispute. A real-time tracker streams readings but goes dark in steel containers and costs too much to put on every shipment. Cold chain intelligence records continuously, explains what happened, and produces signed evidence a claim can rest on.",
    tableCaption: "Cold chain monitoring options compared",
    colCriterion: "Criterion",
    colLogger: "USB data logger",
    colTracker: "Real-time (SIM) tracker",
    colSuply: "Suply cold chain intelligence",
    rows: [
      {
        criterion: "When you learn about a failure",
        logger: "After arrival, once someone plugs it in",
        tracker: "In transit — when there is cellular signal",
        suply: "In transit, at every gateway check-in, with the full log since the last one",
      },
      {
        criterion: "Coverage inside containers & at depots",
        logger: "N/A — no transmission at all",
        tracker: "Goes dark in steel containers and coverage blackspots",
        suply: "Detected by 100M+ surrounding gateways; records continuously regardless",
      },
      {
        criterion: "What you get back",
        logger: "A CSV to interpret yourself",
        tracker: "A dot on a map and a temperature line",
        suply: "A verdict: what happened, where, whose custody, was cargo affected",
      },
      {
        criterion: "Claims evidence",
        logger: "Editable file — often challenged by insurers",
        tracker: "Gap-filled feed — disputes over the missing legs",
        suply: "Signed, timestamped record plus a ready-to-file claim pack",
      },
      {
        criterion: "Cost model",
        logger: "Cheap device, expensive manual process at both ends",
        tracker: "Too expensive for every shipment — you guess which to monitor",
        suply: "Designed to go on every shipment, not just the valuable ones",
      },
      {
        criterion: "Logistics burden",
        logger: "Collect, plug in, download, return or discard",
        tracker: "Charge, pair, and usually return the hardware",
        suply: "Single-use, non-lithium, nothing to return or recharge",
      },
      {
        criterion: "Air freight paperwork",
        logger: "Depends on battery type",
        tracker: "Lithium battery — dangerous-goods handling on every flight",
        suply: "Non-lithium, non-hazardous — no DG paperwork",
      },
    ] as Row[],
    verdictLabel: "The bottom line",
    verdict:
      "Loggers give you data too late. Trackers give you data with gaps. Neither tells you who is responsible. If the goal is fewer losses and closed claims — not more dashboards — the monitoring layer has to explain outcomes, and that is what cold chain intelligence is.",
    faqLabel: "Common questions",
    faqs: [
      {
        q: "Is a data logger enough for insurance claims?",
        a: "Usually not on its own. Logger files are editable and only show temperature, not location or custody, so insurers frequently challenge them. A signed record that ties each excursion to a leg and a custodian is far harder to dispute.",
      },
      {
        q: "Why not just use a real-time tracker on every shipment?",
        a: "Cost and coverage. Reusable cellular trackers are too expensive to deploy on every shipment, and they go dark exactly where risk concentrates: inside steel containers, at remote depots, and on overland legs without signal.",
      },
      {
        q: "What does cold chain intelligence cost compared to a tracker?",
        a: "Suply is designed to go on every shipment, with no hardware to return, charge, or manage. Reusable real-time trackers add cost to every trip once hardware, SIM plans, and reverse logistics are counted. Pricing is agreed with you, based on your shipments.",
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
      "Registradores USB, rastreadores en tiempo real e inteligencia de cadena de frío comparados: coste, cobertura, evidencia para reclamos y escala. ¿Qué monitorización conviene a los exportadores?",
    label: "COMPARATIVA",
    headline: "Registradores de datos vs inteligencia de cadena de frío.",
    directAnswer:
      "Un registrador de datos mide la temperatura pero solo la revela tras la llegada — demasiado tarde para actuar y fácil de disputar. Un rastreador en tiempo real transmite lecturas pero se desconecta en contenedores de acero y cuesta demasiado para ponerlo en cada envío. La inteligencia de cadena de frío registra de forma continua, explica qué ocurrió y produce evidencia firmada sobre la que puede sostenerse un reclamo.",
    tableCaption: "Opciones de monitorización de cadena de frío comparadas",
    colCriterion: "Criterio",
    colLogger: "Registrador USB",
    colTracker: "Rastreador en tiempo real (SIM)",
    colSuply: "Inteligencia de cadena de frío Suply",
    rows: [
      {
        criterion: "Cuándo te enteras de un fallo",
        logger: "Tras la llegada, cuando alguien lo conecta",
        tracker: "En tránsito — cuando hay señal celular",
        suply: "En tránsito, en cada check-in con un gateway, con el registro completo desde el anterior",
      },
      {
        criterion: "Cobertura dentro de contenedores y en depósitos",
        logger: "N/A — no transmite nada",
        tracker: "Se desconecta en contenedores de acero y zonas sin cobertura",
        suply: "Detectado por más de 100M de gateways; registra de forma continua igualmente",
      },
      {
        criterion: "Qué recibes",
        logger: "Un CSV que interpretar tú mismo",
        tracker: "Un punto en un mapa y una línea de temperatura",
        suply: "Un veredicto: qué ocurrió, dónde, bajo qué custodia, si la carga se vio afectada",
      },
      {
        criterion: "Evidencia para reclamos",
        logger: "Archivo editable — a menudo cuestionado por aseguradoras",
        tracker: "Feed con lagunas — disputas sobre los tramos ausentes",
        suply: "Registro firmado y con marcas de tiempo, más un expediente de reclamo listo para presentar",
      },
      {
        criterion: "Modelo de coste",
        logger: "Dispositivo barato, proceso manual caro en ambos extremos",
        tracker: "Demasiado caro para cada envío — adivinas cuál monitorizar",
        suply: "Diseñado para ir en todos los envíos, no solo en los valiosos",
      },
      {
        criterion: "Carga logística",
        logger: "Recoger, conectar, descargar, devolver o desechar",
        tracker: "Cargar, sincronizar y normalmente devolver el hardware",
        suply: "Un solo uso, sin litio, nada que devolver ni recargar",
      },
      {
        criterion: "Trámites en flete aéreo",
        logger: "Depende del tipo de batería",
        tracker: "Batería de litio — trámites de mercancías peligrosas en cada vuelo",
        suply: "Sin litio, no peligroso — sin trámites de mercancías peligrosas",
      },
    ] as Row[],
    verdictLabel: "En resumen",
    verdict:
      "Los registradores te dan datos demasiado tarde. Los rastreadores te dan datos con lagunas. Ninguno te dice quién es responsable. Si el objetivo es menos pérdidas y reclamos cerrados — no más paneles — la capa de monitorización tiene que explicar resultados, y eso es la inteligencia de cadena de frío.",
    faqLabel: "Preguntas frecuentes",
    faqs: [
      {
        q: "¿Es suficiente un registrador de datos para un reclamo de seguro?",
        a: "Normalmente no por sí solo. Los archivos de los registradores son editables y solo muestran temperatura, no ubicación ni custodia, por lo que las aseguradoras los cuestionan con frecuencia. Un registro firmado que vincula cada excursión a un tramo y un custodio es mucho más difícil de disputar.",
      },
      {
        q: "¿Por qué no usar un rastreador en tiempo real en cada envío?",
        a: "Coste y cobertura. Los rastreadores celulares reutilizables son demasiado caros para desplegarlos en cada envío, y se desconectan exactamente donde se concentra el riesgo: dentro de contenedores de acero, en depósitos remotos y en tramos terrestres sin señal.",
      },
      {
        q: "¿Cuánto cuesta la inteligencia de cadena de frío frente a un rastreador?",
        a: "Suply está diseñado para ir en todos los envíos, sin hardware que devolver, cargar ni gestionar. Los rastreadores reutilizables suman costo a cada viaje una vez que se cuentan el hardware, los planes SIM y la logística inversa. El precio se acuerda contigo, según tus envíos.",
      },
    ],
    ctaHeadline: "Compruébalo en tus propias rutas.",
    ctaSub: "Usa Suply junto a lo que uses hoy y compara los informes.",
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
              <span className="section-label block mb-5 text-suply-white/40">{c.label}</span>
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
                      <th className="px-5 py-4 font-sans text-[12px] font-semibold uppercase tracking-[0.08em] text-suply-black/40">{c.colCriterion}</th>
                      <th className="px-5 py-4 font-sans text-[12px] font-semibold uppercase tracking-[0.08em] text-suply-black/40">{c.colLogger}</th>
                      <th className="px-5 py-4 font-sans text-[12px] font-semibold uppercase tracking-[0.08em] text-suply-black/40">{c.colTracker}</th>
                      <th className="px-5 py-4 font-sans text-[12px] font-semibold uppercase tracking-[0.08em] text-suply-black bg-suply-mint/40">{c.colSuply}</th>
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
              <h2 className="font-display font-extrabold text-[13px] uppercase tracking-[0.12em] text-suply-black/35 mt-14 mb-5">{c.faqLabel}</h2>
              <div className="flex flex-col divide-y divide-suply-black/8 border border-suply-black/8 rounded-[16px] bg-suply-white overflow-hidden">
                {c.faqs.map(f => (
                  <div key={f.q} className="px-6 py-5">
                    <h3 className="font-sans font-semibold text-[15px] text-suply-black leading-[1.5] mb-2">{f.q}</h3>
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
