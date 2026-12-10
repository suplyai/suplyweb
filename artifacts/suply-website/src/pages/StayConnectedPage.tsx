import React from "react";
import { Helmet } from "react-helmet-async";

const Check = () => (
  <svg width="16" height="16" viewBox="0 0 18 18" fill="none" className="shrink-0 mt-[3px]" aria-hidden="true">
    <path d="M3.5 9.5L7 13L14.5 5" stroke="#0a0a0a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const StepNum = ({ n }: { n: number }) => (
  <span className="shrink-0 w-6 h-6 rounded-full bg-suply-black flex items-center justify-center font-display font-extrabold text-suply-white text-[11px]">
    {n}
  </span>
);

const en = {
  metaTitle: "Stay Connected to Every Shipment — Suply",
  metaDescription:
    "How shipment data reaches Suply: automatic gateway coverage and mobile app collection. Every device records continuously — no shipment data is lost.",
  canonical: "https://suply.co/stay-connected",
  label: "CONNECTIVITY GUIDE",
  titleLine1: "Stay connected to",
  titleLine2: "every shipment",
  reassurance:
    "Every Suply device records continuously — even when it can't transmit. No shipment data is ever lost.",
  intro:
    "Ocean shipments work differently. Suply devices travel through ports, vessels, warehouses, and inland networks across multiple countries — unlike a mobile phone, a tracker isn't always in reliable coverage. Short gaps in live data are completely normal, and everything stays safely stored on the device.",
  howLabel: "HOW DATA REACHES SUPLY",
  opt1Title: "Option 1 · Suply Gateway",
  recommended: "Recommended",
  opt1Points: [
    "Free for customers shipping regularly",
    "Plugs into a power socket — operational in under 20 seconds",
    "Automatically detects and uploads data from any Suply device within 500 m — covering an entire warehouse",
    "Fills connectivity gaps and collects inbound shipments as they arrive — an insurance policy for your shipments",
  ],
  opt1Note:
    "Want one for your facility or a customer location? Contact your account executive — delivery is free of charge.",
  opt2Title: "Option 2 · Mobile app",
  opt2Intro: "Any customer can collect shipment data in just a few seconds:",
  opt2Steps: [
    "Download the Suply app",
    "Open the app near the shipment",
    "Enter the container number or scan the device QR code",
    "Data is automatically retrieved and uploaded",
  ],
  opt2Note: "The device never needs to be touched or removed from the cargo.",
  timelineTitle: "One complete timeline",
  timelineIntro: "Once uploaded, your data is automatically merged with:",
  timelineItems: [
    "Container milestones",
    "Vessel movements",
    "Shipment events",
    "Environmental sensor readings",
  ],
  timelineNote: "What happened, where it happened, and when it happened.",
  bestPracticeLabel: "BEST PRACTICE — FOR THE MOST COMPLETE VISIBILITY",
  bestPractice: [
    "Install a Suply Gateway at destination facilities",
    "Encourage receivers to download the Suply app",
    "Scan shipments whenever cargo is received",
  ],
  bestPracticeNote:
    "The more collection points available, the faster data arrives and the more complete your shipment history becomes.",
  downloadTitle: "Download the app",
  downloadBody: "Open on your mobile device — it detects your operating system automatically.",
};

const es: typeof en = {
  metaTitle: "Mantente conectado a cada envío — Suply",
  metaDescription:
    "Cómo llegan los datos de envío a Suply: cobertura automática con gateway y recogida con la app móvil. Cada dispositivo registra continuamente — no se pierde ningún dato.",
  canonical: "https://suply.co/es/stay-connected",
  label: "GUÍA DE CONECTIVIDAD",
  titleLine1: "Mantente conectado",
  titleLine2: "a cada envío",
  reassurance:
    "Cada dispositivo Suply registra continuamente — incluso cuando no puede transmitir. Nunca se pierde ningún dato de envío.",
  intro:
    "Los envíos marítimos funcionan de forma diferente. Los dispositivos Suply viajan por puertos, buques, almacenes y redes terrestres de varios países — a diferencia de un teléfono móvil, un rastreador no siempre tiene cobertura fiable. Las pausas breves en los datos en vivo son completamente normales, y todo queda guardado de forma segura en el dispositivo.",
  howLabel: "CÓMO LLEGAN LOS DATOS A SUPLY",
  opt1Title: "Opción 1 · Suply Gateway",
  recommended: "Recomendado",
  opt1Points: [
    "Gratis para clientes que envían con regularidad",
    "Se enchufa a una toma de corriente — operativo en menos de 20 segundos",
    "Detecta y sube automáticamente los datos de cualquier dispositivo Suply en un radio de 500 m — cubriendo todo un almacén",
    "Cubre los vacíos de conectividad y recoge los envíos entrantes a su llegada — una póliza de seguro para tus envíos",
  ],
  opt1Note:
    "¿Quieres uno para tu instalación o la de un cliente? Contacta con tu ejecutivo de cuenta — la entrega es gratuita.",
  opt2Title: "Opción 2 · App móvil",
  opt2Intro: "Cualquier cliente puede recoger los datos del envío en solo unos segundos:",
  opt2Steps: [
    "Descarga la app de Suply",
    "Abre la app cerca del envío",
    "Introduce el número de contenedor o escanea el código QR del dispositivo",
    "Los datos se recuperan y suben automáticamente",
  ],
  opt2Note: "El dispositivo nunca necesita tocarse ni retirarse de la carga.",
  timelineTitle: "Una cronología completa",
  timelineIntro: "Una vez subidos, tus datos se combinan automáticamente con:",
  timelineItems: [
    "Hitos del contenedor",
    "Movimientos del buque",
    "Eventos del envío",
    "Lecturas de sensores ambientales",
  ],
  timelineNote: "Qué ocurrió, dónde ocurrió y cuándo ocurrió.",
  bestPracticeLabel: "BUENAS PRÁCTICAS — PARA LA VISIBILIDAD MÁS COMPLETA",
  bestPractice: [
    "Instala un Suply Gateway en las instalaciones de destino",
    "Anima a los receptores a descargar la app de Suply",
    "Escanea los envíos cada vez que se reciba carga",
  ],
  bestPracticeNote:
    "Cuantos más puntos de recogida haya, más rápido llegan los datos y más completo será tu historial de envíos.",
  downloadTitle: "Descarga la app",
  downloadBody: "Ábrelo en tu dispositivo móvil — detecta tu sistema operativo automáticamente.",
};

const copy = { en, es };

export default function StayConnectedPage({ lang = "en" }: { lang?: "en" | "es" }) {
  const t = copy[lang];
  return (
    <div className="bg-suply-off-white min-h-screen flex flex-col">
      <Helmet>
        <title>{t.metaTitle}</title>
        <meta name="description" content={t.metaDescription} />
        <link rel="canonical" href={t.canonical} />
        <link rel="alternate" hrefLang="en" href="https://suply.co/stay-connected" />
        <link rel="alternate" hrefLang="es" href="https://suply.co/es/stay-connected" />
        <link rel="alternate" hrefLang="x-default" href="https://suply.co/stay-connected" />
        <meta property="og:title" content={t.metaTitle} />
        <meta property="og:description" content={t.metaDescription} />
        <meta property="og:url" content={t.canonical} />
      </Helmet>

      {/* Nav */}
      <nav className="bg-suply-off-white border-b border-suply-black/8 px-6 md:px-12 py-4 flex items-center justify-between">
        <a href={lang === "es" ? "/es" : "/"} className="flex items-center">
          <img src="/logo_white (1).png" alt="Suply" className="h-[28px] w-auto" style={{ filter: "invert(1)" }} />
        </a>
        <div className="flex items-center gap-5">
          <a
            href={lang === "es" ? "/stay-connected" : "/es/stay-connected"}
            className="font-sans text-[14px] text-suply-black/60 hover:text-suply-black transition-colors"
          >
            {lang === "es" ? "English" : "Español"}
          </a>
          <a
            href="mailto:hello@suply.ai"
            className="font-sans text-[14px] text-suply-black/60 hover:text-suply-black transition-colors"
          >
            hello@suply.ai
          </a>
        </div>
      </nav>

      {/* Slide */}
      <div className="flex-1 flex px-4 md:px-6 lg:px-8 py-6 lg:py-8">
        <div className="w-full max-w-[1800px] mx-auto bg-suply-mint rounded-[24px] p-6 md:p-10 lg:p-12 xl:p-16 flex flex-col justify-between">
          {/* Header row */}
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 mb-8">
            <div>
              <p className="font-display font-medium text-[11px] tracking-[0.14em] uppercase text-suply-black/40 mb-3">
                {t.label}
              </p>
              <h1 className="font-display font-extrabold uppercase text-suply-black leading-[0.95] !text-[34px] sm:!text-[44px] lg:!text-[56px] xl:!text-[64px]">
                {t.titleLine1}
                <br />
                {t.titleLine2}
              </h1>
            </div>
            <div className="bg-suply-black/10 rounded-[14px] px-5 py-4 xl:px-7 xl:py-5 max-w-[420px] xl:max-w-[520px]">
              <p className="font-sans font-semibold text-[14px] xl:text-[16px] text-suply-black leading-[1.5]">{t.reassurance}</p>
            </div>
          </div>

          {/* Why gaps happen */}
          <div className="mb-8">
            <p className="font-sans text-[15px] xl:text-[17px] text-suply-black/70 leading-[1.6] max-w-[1100px]">{t.intro}</p>
          </div>

          {/* Two options */}
          <p className="font-display font-medium text-[11px] tracking-[0.14em] uppercase text-suply-black/40 mb-4">
            {t.howLabel}
          </p>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-8">
            {/* Option 1 — Gateway (white "pivot" card) */}
            <div className="bg-suply-white rounded-[16px] p-6 lg:p-7 xl:p-9 lg:col-span-1">
              <img
                src="/warehouse_gw.webp"
                alt={lang === "es" ? "Un Suply Gateway instalado en la pared de un almacén frigorífico" : "A Suply Gateway installed on the wall of a cold storage warehouse"}
                className="w-full h-[140px] xl:h-[180px] object-cover rounded-[10px] mb-5"
              />
              <div className="flex items-center justify-between gap-3 mb-3">
                <p className="font-display font-extrabold uppercase text-suply-black text-[20px] xl:text-[24px] leading-[1.05]">
                  {t.opt1Title}
                </p>
                <span className="shrink-0 bg-suply-black text-suply-white font-sans font-medium text-[11px] uppercase tracking-wide rounded-full px-3 py-1">
                  {t.recommended}
                </span>
              </div>
              <ul className="flex flex-col gap-2.5">
                {t.opt1Points.map((line) => (
                  <li key={line} className="flex gap-2.5">
                    <Check />
                    <span className="font-sans text-[14px] xl:text-[15px] text-suply-black/80 leading-[1.5]">{line}</span>
                  </li>
                ))}
              </ul>
              <p className="font-sans text-[13px] xl:text-[14px] text-suply-black/50 mt-4">{t.opt1Note}</p>
            </div>

            {/* Option 2 — Mobile app */}
            <div className="bg-suply-black/10 rounded-[16px] p-6 lg:p-7 xl:p-9 lg:col-span-1">
              <img
                src="/portwork_scan.webp"
                alt={lang === "es" ? "Un receptor escaneando un dispositivo Suply en la carga con la app móvil" : "A receiver scanning a Suply device on cargo with the mobile app"}
                className="w-full h-[140px] xl:h-[180px] object-cover rounded-[10px] mb-5"
              />
              <p className="font-display font-extrabold uppercase text-suply-black text-[20px] xl:text-[24px] leading-[1.05] mb-3">
                {t.opt2Title}
              </p>
              <p className="font-sans text-[13px] xl:text-[14px] text-suply-black/60 mb-4">{t.opt2Intro}</p>
              <ul className="flex flex-col gap-3">
                {t.opt2Steps.map((line, i) => (
                  <li key={line} className="flex items-start gap-3">
                    <StepNum n={i + 1} />
                    <span className="font-sans text-[14px] xl:text-[15px] text-suply-black/80 leading-[1.5]">{line}</span>
                  </li>
                ))}
              </ul>
              <p className="font-sans text-[13px] xl:text-[14px] text-suply-black/50 mt-4">{t.opt2Note}</p>
            </div>

            {/* What happens next */}
            <div className="bg-suply-black/10 rounded-[16px] p-6 lg:p-7 xl:p-9 lg:col-span-1">
              <p className="font-display font-extrabold uppercase text-suply-black text-[20px] xl:text-[24px] leading-[1.05] mb-3">
                {t.timelineTitle}
              </p>
              <p className="font-sans text-[13px] xl:text-[14px] text-suply-black/60 mb-4">{t.timelineIntro}</p>
              <ul className="flex flex-col">
                {t.timelineItems.map((line) => (
                  <li key={line} className="flex items-center gap-2.5 py-[9px] border-b border-suply-black/10 last:border-0">
                    <Check />
                    <span className="font-sans font-medium text-[14px] xl:text-[15px] text-suply-black">{line}</span>
                  </li>
                ))}
              </ul>
              <p className="font-sans text-[13px] xl:text-[14px] text-suply-black/50 mt-4">{t.timelineNote}</p>
            </div>
          </div>

          {/* Bottom row: best practice + black outcome card */}
          <div className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-5">
            <div className="rounded-[16px] border border-suply-black/15 p-6 lg:p-7 xl:p-9">
              <p className="font-display font-medium text-[11px] tracking-[0.14em] uppercase text-suply-black/40 mb-4">
                {t.bestPracticeLabel}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {t.bestPractice.map((line) => (
                  <div key={line} className="flex gap-2.5">
                    <Check />
                    <span className="font-sans text-[14px] xl:text-[15px] text-suply-black/80 leading-[1.5]">{line}</span>
                  </div>
                ))}
              </div>
              <p className="font-sans text-[13px] xl:text-[14px] text-suply-black/50 mt-4">{t.bestPracticeNote}</p>
            </div>

            <div className="bg-suply-black rounded-[16px] p-6 lg:p-7 xl:p-9 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div>
                <p className="font-display font-extrabold uppercase text-suply-white text-[22px] xl:text-[26px] leading-[1.05] mb-1">
                  {t.downloadTitle}
                </p>
                <p className="font-sans text-[13px] text-suply-white/50 leading-[1.5]">{t.downloadBody}</p>
              </div>
              <a
                href="https://suply.ai/scan"
                className="shrink-0 inline-flex items-center gap-2 bg-suply-white text-suply-black font-sans font-medium text-[14px] px-5 py-2.5 rounded-[8px] hover:bg-suply-white/85 transition-colors"
              >
                suply.ai/scan →
              </a>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
