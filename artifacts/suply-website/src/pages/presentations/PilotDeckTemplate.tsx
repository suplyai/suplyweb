/**
 * PilotDeckTemplate — reusable 8-slide pilot presentation.
 *
 * Usage: create a thin wrapper file in ./decks/<Customer>Deck.tsx and pass
 * a PilotDeckConfig. The wrapper is ~10 lines; the copy, layout, and
 * bilingual toggle all come from here.
 *
 *   export default function AcmeDeck() {
 *     return (
 *       <PilotDeckTemplate
 *         customerName="Acme Produce"
 *         customerLogo={{ src: "/acme-logo.png", alt: "Acme Produce" }}
 *         deviceCount={10}
 *         focusMode="sea"
 *         defaultLanguage="en"
 *       />
 *     );
 *   }
 *
 * Then register "acme" → AcmeDeck in registry.ts and add a seed row in
 * seedPresentations.ts. That's it — new deck ready in minutes.
 */

import React from "react";
import { motion } from "framer-motion";
import PresentationShell, { type DeckScene } from "./PresentationShell";

// ── Public config ───────────────────────────────────────────────────────────

export interface PilotDeckConfig {
  /** Display name shown in cover badges and progress bar. */
  customerName: string;
  /** Person coordinating the pilot onboarding. */
  accountManagerName?: string;
  /** Optional logo shown in the top bar and cover slide. */
  customerLogo?: { src: string; alt: string };
  /** Number of Suply devices provided for the pilot. */
  deviceCount: number;
  /** Freight type — drives terminology throughout the deck. */
  focusMode: "air" | "sea" | "road";
  /** Initial language rendered (default: "es"). Toggle appears in top bar. */
  defaultLanguage?: "en" | "es";
  /**
   * Optional full-bleed background image for the cover slide.
   * If omitted the cover uses a solid dark gradient.
   */
  coverImage?: string;
}

// ── Shared primitives ───────────────────────────────────────────────────────

type Theme = "light" | "dark" | "mint" | "transparent";

function Scene({
  children,
  theme = "light",
  className = "",
}: {
  children: React.ReactNode;
  theme?: Theme;
  className?: string;
}) {
  const bg: Record<Theme, string> = {
    light: "bg-white text-suply-black",
    dark: "bg-suply-black text-suply-white",
    mint: "bg-suply-mint text-suply-black",
    transparent: "",
  };
  return (
    <div
      className={`flex-1 flex flex-col px-5 sm:px-10 lg:px-20 py-10 lg:py-16 ${bg[theme]} ${className}`}
    >
      <div className="relative z-10 max-w-[1100px] mx-auto w-full flex-1 flex flex-col justify-center">
        {children}
      </div>
    </div>
  );
}

function Kicker({
  children,
  light,
  mint,
}: {
  children: React.ReactNode;
  light?: boolean;
  mint?: boolean;
}) {
  return (
    <span
      className={`block font-display text-[12px] tracking-[0.18em] uppercase mb-5 ${
        mint
          ? "text-suply-mint"
          : light
          ? "text-suply-white/50"
          : "text-suply-black/50"
      }`}
    >
      {children}
    </span>
  );
}

function H({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <h2
      className={`font-display font-extrabold uppercase leading-[0.95] text-[clamp(36px,6.5vw,82px)] mb-8 ${className}`}
    >
      {children}
    </h2>
  );
}

function FadeIn({
  children,
  delay = 0,
}: {
  children: React.ReactNode;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function Next({
  onClick,
  label,
  theme = "dark",
}: {
  onClick: () => void;
  label: string;
  theme?: "dark" | "mint";
}) {
  const cls =
    theme === "mint"
      ? "bg-suply-mint text-suply-black hover:bg-suply-mint/85"
      : "bg-suply-black text-suply-white hover:bg-suply-black/85";
  return (
    <button
      onClick={onClick}
      className={`self-start inline-flex items-center gap-2 font-sans font-semibold text-[14px] rounded-[12px] px-6 py-3.5 transition-colors ${cls}`}
    >
      {label}
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        <path
          d="M5 2L10 7L5 12"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}

// ── Copy ────────────────────────────────────────────────────────────────────

type Lang = "en" | "es";
type FocusMode = "air" | "sea" | "road";

const focusLabel: Record<FocusMode, Record<Lang, string>> = {
  air: { en: "Air Freight", es: "Carga Aérea" },
  sea: { en: "Sea Freight", es: "Carga Marítima" },
  road: { en: "Road Freight", es: "Carga Terrestre" },
};

/** Terms that differ by freight mode, used inside scene copy. */
const modeTerm = {
  shipmentDoc: {
    air: { en: "air waybill", es: "guía aérea" },
    sea: { en: "bill of lading", es: "conocimiento de embarque" },
    road: { en: "shipment tracking", es: "número de seguimiento" },
  } as Record<FocusMode, Record<Lang, string>>,
  carrier: {
    air: { en: "airline", es: "aerolínea" },
    sea: { en: "shipping line", es: "naviera" },
    road: { en: "carrier", es: "transportista" },
  } as Record<FocusMode, Record<Lang, string>>,
  carrierPerf: {
    air: { en: "Airline performance", es: "Rendimiento de aerolíneas" },
    sea: { en: "Shipping line performance", es: "Rendimiento de navieras" },
    road: { en: "Carrier performance", es: "Rendimiento de transportistas" },
  } as Record<FocusMode, Record<Lang, string>>,
  shipmentDocLabel: {
    air: { en: "Air waybill data", es: "Datos de guía aérea" },
    sea: { en: "Bill of lading data", es: "Datos de conocimiento de embarque" },
    road: { en: "Shipping documents", es: "Documentos de envío" },
  } as Record<FocusMode, Record<Lang, string>>,
  vehicleInfo: {
    air: { en: "Flight information", es: "Información de vuelos" },
    sea: { en: "Vessel information", es: "Información de buques" },
    road: { en: "Trip information", es: "Información de viajes" },
  } as Record<FocusMode, Record<Lang, string>>,
  step3: {
    air: {
      en: "Associate the device with the shipment's air waybill number.",
      es: "Asocie el dispositivo con el número de guía aérea del envío.",
    },
    sea: {
      en: "Associate the device with the shipment's bill of lading.",
      es: "Asocie el dispositivo con el conocimiento de embarque del envío.",
    },
    road: {
      en: "Associate the device with the shipment tracking number.",
      es: "Asocie el dispositivo con el número de seguimiento del envío.",
    },
  } as Record<FocusMode, Record<Lang, string>>,
  transitDelays: {
    air: { en: "Flight & transit delays", es: "Retrasos de vuelo y tránsito" },
    sea: { en: "Port & transit delays", es: "Retrasos portuarios y de tránsito" },
    road: { en: "Transit delays", es: "Retrasos en tránsito" },
  } as Record<FocusMode, Record<Lang, string>>,
};

// ── Scene factory ───────────────────────────────────────────────────────────

function buildScenes(config: PilotDeckConfig): DeckScene[] {
  const { customerName, accountManagerName, customerLogo, deviceCount, focusMode, coverImage } =
    config;
  const managerName = accountManagerName?.trim();

  return [
    // 1 ─ Cover
    {
      id: "cover",
      render: ({ next, lang }) => {
        const l = lang as Lang;
        const f = focusMode;
        const badges =
          l === "es"
            ? [
                ["Cliente piloto", customerName],
                ["Dispositivos piloto", String(deviceCount)],
                ["Enfoque", focusLabel[f].es],
              ]
            : [
                ["Pilot customer", customerName],
                ["Pilot devices", String(deviceCount)],
                ["Focus", focusLabel[f].en],
              ];
        const body =
          l === "es"
            ? `Gracias por asociarse con Suply. Durante los próximos 7 días, recibirá ${deviceCount} dispositivo${deviceCount !== 1 ? "s" : ""} Suply para implementar en envíos seleccionados. ${managerName ?? "Su responsable de cuenta de Suply"} coordinará una breve sesión de incorporación para mostrar a su equipo cómo implementar los dispositivos, hacer seguimiento de los envíos y aprovechar la plataforma al máximo.`
            : `Thank you for partnering with Suply. Over the next 7 days, you will receive ${deviceCount} Suply device${deviceCount !== 1 ? "s" : ""} to deploy across selected shipments. ${managerName ?? "Your Suply account manager"} will coordinate a brief onboarding session to show your team how to deploy devices, track shipments, and get the most out of the platform.`;

        return (
          <div className="flex-1 relative text-suply-white bg-suply-black flex flex-col">
            {coverImage && (
              <img
                src={coverImage}
                alt={`${customerName} cover`}
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
            )}
            <div className="absolute inset-0 bg-suply-black/60" />
            <div className="absolute inset-0 bg-gradient-to-t from-suply-black/75 via-suply-black/30 to-suply-black/40" />
            <Scene theme="transparent" className="relative z-10">
              <FadeIn>
                <div className="flex items-center gap-5 mb-12">
                  <img
                    src="/logo_white (1).png"
                    alt="Suply"
                    className="h-[28px] md:h-[32px] w-auto"
                  />
                  {customerLogo && (
                    <>
                      <span className="text-suply-white/30 text-[22px] font-sans font-light">
                        ×
                      </span>
                      <img
                        src={customerLogo.src}
                        alt={customerLogo.alt}
                        className="h-[28px] md:h-[32px] w-auto max-w-[160px] object-contain"
                        style={{ filter: "brightness(0) invert(1)" }}
                      />
                    </>
                  )}
                </div>
                <Kicker mint>
                  {l === "es"
                    ? "Bienvenido a su piloto Suply"
                    : "Welcome to your Suply pilot"}
                </Kicker>
                <h1 className="font-display font-extrabold uppercase leading-[0.94] text-[clamp(42px,8vw,96px)] mb-8 max-w-[980px]">
                  {l === "es" ? (
                    <>
                      Entendiendo qué ocurrió,{" "}
                      <span className="text-suply-mint">dónde ocurrió</span>{" "}
                      y por qué.
                    </>
                  ) : (
                    <>
                      Understanding what happened,{" "}
                      <span className="text-suply-mint">where it happened</span>{" "}
                      and why.
                    </>
                  )}
                </h1>
              </FadeIn>
              <FadeIn delay={0.15}>
                <p className="text-suply-white/75 max-w-[620px] text-[17px] md:text-[19px] leading-[1.65] mb-8 font-medium">
                  {body}
                </p>
                <div className="flex flex-wrap gap-3 mb-10">
                  {badges.map(([label, value]) => (
                    <div
                      key={label}
                      className="rounded-[10px] border border-suply-white/20 bg-suply-white/10 px-5 py-3"
                    >
                      <p className="font-display text-[10px] tracking-[0.18em] uppercase text-suply-white/50 mb-1">
                        {label}
                      </p>
                      <p className="font-sans font-semibold text-[14px] text-suply-white">
                        {value}
                      </p>
                    </div>
                  ))}
                </div>
                <Next
                  onClick={next}
                  label={l === "es" ? "Comenzar" : "Begin"}
                  theme="mint"
                />
              </FadeIn>
            </Scene>
          </div>
        );
      },
    },

    // 2 ─ More than a temperature device
    {
      id: "more-than-temp",
      render: ({ next, lang }) => {
        const l = lang as Lang;
        const f = focusMode;
        const items =
          l === "es"
            ? [
                ["Qué ocurrió", "La historia completa de condiciones de cada envío."],
                ["Dónde ocurrió", "Identificado en el tramo exacto, instalación o transferencia."],
                ["Por qué ocurrió", "Causas raíz, no solo lecturas."],
              ]
            : [
                ["What happened", "The complete condition history of every shipment."],
                ["Where it happened", "Identified at the exact leg, facility, or handover."],
                ["Why it happened", "Root causes, not just readings."],
              ];
        const footnote =
          l === "es"
            ? `Al combinar datos de sensores, seguimiento de ${modeTerm.shipmentDoc[f].es}, hitos logísticos, inteligencia de rutas y rendimiento de ${modeTerm.carrier[f].es}s, creamos un panorama completo de cada trayecto de envío.`
            : `By combining sensor data, ${modeTerm.shipmentDoc[f].en} tracking, logistics milestones, route intelligence, and ${modeTerm.carrier[f].en} performance, we build a complete picture of every shipment journey.`;

        return (
          <Scene theme="light">
            <Kicker>{l === "es" ? "Lo que hace Suply" : "What Suply does"}</Kicker>
            <H className="max-w-[880px]">
              {l === "es"
                ? "Más que un dispositivo de temperatura."
                : "More than a temperature device."}
            </H>
            <div className="grid lg:grid-cols-2 gap-10 mb-10 items-start">
              <FadeIn delay={0.1}>
                <p className="text-suply-black/70 text-[18px] md:text-[20px] leading-[1.65] font-medium mb-6">
                  {l === "es"
                    ? "La mayoría de las soluciones de monitoreo le dicen qué temperatura ocurrió. Suply le ayuda a entender:"
                    : "Most monitoring solutions tell you what temperature occurred. Suply helps you understand:"}
                </p>
                <div className="flex flex-col gap-3 mb-8">
                  {items.map(([h, p], i) => (
                    <FadeIn key={h} delay={0.15 + i * 0.08}>
                      <div className="rounded-[14px] bg-suply-black p-5 flex items-start gap-4">
                        <div className="w-8 h-8 rounded-full bg-suply-mint flex items-center justify-center shrink-0 mt-0.5">
                          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                            <path
                              d="M2 7L6 11L12 3"
                              stroke="#000"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </div>
                        <div>
                          <p className="font-display font-extrabold uppercase text-[16px] text-suply-white leading-none mb-1">
                            {h}
                          </p>
                          <p className="text-suply-white/60 text-[14px] leading-[1.5]">
                            {p}
                          </p>
                        </div>
                      </div>
                    </FadeIn>
                  ))}
                </div>
              </FadeIn>
              <FadeIn delay={0.35}>
                <div className="rounded-[16px] bg-suply-mint p-7">
                  <p className="font-display text-[12px] tracking-[0.18em] uppercase text-suply-black/50 mb-4">
                    {l === "es" ? "El resultado" : "The result"}
                  </p>
                  <p className="font-display font-extrabold uppercase text-[clamp(22px,3vw,32px)] leading-[1.05] text-suply-black mb-4">
                    {l === "es"
                      ? "No es un informe de temperatura."
                      : "Not a temperature report."}
                  </p>
                  <p className="font-display font-extrabold uppercase text-[clamp(22px,3vw,32px)] leading-[1.05] text-suply-black">
                    {l === "es"
                      ? "Es inteligencia operacional."
                      : "Operational intelligence."}
                  </p>
                </div>
                <p className="text-suply-black/60 text-[15px] leading-[1.6] mt-6">
                  {footnote}
                </p>
              </FadeIn>
            </div>
            <Next
              onClick={next}
              label={l === "es" ? "Continuar" : "Continue"}
            />
          </Scene>
        );
      },
    },

    // 3 ─ What we're learning
    {
      id: "learning",
      render: ({ next, lang }) => {
        const l = lang as Lang;
        const f = focusMode;
        const cards =
          l === "es"
            ? [
                ["Rendimiento de temperatura", "Datos de condiciones reales en cada tramo."],
                ["Rendimiento de rutas", "Qué rutas protegen mejor el producto."],
                [modeTerm.carrierPerf[f].es, `Cómo se comparan las ${modeTerm.carrier[f].es}s en resultados de calidad.`],
                [modeTerm.transitDelays[f].es, "Dónde se pierde tiempo en la cadena."],
                ["Riesgos de calidad", "Señales tempranas antes de que los daños sean visibles."],
                ["Eventos de reclamos", "Evidencia objetiva cuando ocurren incidentes."],
              ]
            : [
                ["Temperature performance", "Real condition data across every leg."],
                ["Route performance", "Which routes best protect product quality."],
                [modeTerm.carrierPerf[f].en, `How ${modeTerm.carrier[f].en}s compare on quality outcomes.`],
                [modeTerm.transitDelays[f].en, "Where time is lost across the chain."],
                ["Quality risks", "Early signals before damage becomes visible."],
                ["Claims events", "Objective evidence when incidents occur."],
              ];
        const closingPara =
          l === "es"
            ? "Al asociar cada envío con su tipo de producto, también podemos entender cómo se comportan los distintos artículos en diferentes rutas, operadores y condiciones de tránsito."
            : "By linking each shipment to its product type, we can also understand how different items behave across routes, operators, and transit conditions.";

        return (
          <Scene theme="mint">
            <Kicker>{l === "es" ? "Durante el piloto" : "During the pilot"}</Kicker>
            <H className="max-w-[900px]">
              {l === "es" ? "Lo que estamos aprendiendo." : "What we're learning."}
            </H>
            <p className="text-suply-black/70 text-[18px] md:text-[20px] leading-[1.6] font-medium max-w-[640px] mb-8">
              {l === "es"
                ? "Cada envío nos ayuda a entender mejor cómo se mueven sus productos a través de la red logística. Durante el piloto comenzaremos a generar conocimiento sobre:"
                : "Every shipment helps us better understand how your products move through the logistics network. During the pilot we will start building intelligence about:"}
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-10">
              {cards.map(([h, p], i) => (
                <FadeIn key={h} delay={0.07 * i}>
                  <div className="rounded-[14px] bg-suply-black/10 p-5 h-full">
                    <p className="font-display font-extrabold uppercase text-[16px] leading-[1.1] mb-2">
                      {h}
                    </p>
                    <p className="text-suply-black/65 text-[14px] leading-[1.55]">{p}</p>
                  </div>
                </FadeIn>
              ))}
            </div>
            <p className="text-suply-black/65 text-[15px] leading-[1.6] max-w-[680px] mb-10">
              {closingPara}
            </p>
            <Next
              onClick={next}
              label={l === "es" ? "Continuar" : "Continue"}
            />
          </Scene>
        );
      },
    },

    // 4 ─ Capturing the full journey
    {
      id: "full-journey",
      render: ({ next, lang }) => {
        const l = lang as Lang;
        const f = focusMode;
        const columns =
          l === "es"
            ? [
                {
                  label: "Inteligencia de envíos",
                  items: [
                    modeTerm.shipmentDocLabel[f].es,
                    modeTerm.vehicleInfo[f].es,
                    "Detalles de rutas",
                    "Hitos logísticos",
                  ],
                  accent: "bg-suply-white/10",
                  dark: true,
                },
                {
                  label: "Inteligencia de sensores",
                  items: ["Temperatura", "Humedad", "Ubicación"],
                  accent: "bg-suply-mint",
                  dark: false,
                },
                {
                  label: "Inteligencia operacional",
                  items: [
                    "Retrasos",
                    modeTerm.carrierPerf[f].es,
                    "Rendimiento de envíos",
                    "Evidencia de reclamos",
                  ],
                  accent: "bg-suply-white/10",
                  dark: true,
                },
              ]
            : [
                {
                  label: "Shipment intelligence",
                  items: [
                    modeTerm.shipmentDocLabel[f].en,
                    modeTerm.vehicleInfo[f].en,
                    "Route details",
                    "Logistics milestones",
                  ],
                  accent: "bg-suply-white/10",
                  dark: true,
                },
                {
                  label: "Sensor intelligence",
                  items: ["Temperature", "Humidity", "Location"],
                  accent: "bg-suply-mint",
                  dark: false,
                },
                {
                  label: "Operational intelligence",
                  items: [
                    "Delays",
                    modeTerm.carrierPerf[f].en,
                    "Shipment performance",
                    "Claims evidence",
                  ],
                  accent: "bg-suply-white/10",
                  dark: true,
                },
              ];
        const tagline =
          l === "es"
            ? "Juntos, estos datos ayudan a explicar qué ocurrió, dónde ocurrió y por qué."
            : "Together, these data sources help explain what happened, where it happened, and why.";

        return (
          <Scene theme="dark">
            <Kicker light>
              {l === "es" ? "Inteligencia de envíos" : "Shipment intelligence"}
            </Kicker>
            <H className="max-w-[900px] text-suply-white">
              {l === "es"
                ? "Capturando el trayecto completo."
                : "Capturing the full journey."}
            </H>
            <p className="text-suply-white/70 text-[17px] leading-[1.65] max-w-[600px] mb-8">
              {l === "es"
                ? "Suply combina múltiples fuentes de información para entender cada envío."
                : "Suply combines multiple data sources to understand every shipment."}
            </p>
            <div className="grid sm:grid-cols-3 gap-4 max-w-[1000px] mb-10">
              {columns.map(({ label, items, accent, dark: isDark }, i) => (
                <FadeIn key={label} delay={0.1 * i}>
                  <div
                    className={`rounded-[16px] p-6 h-full ${accent} ${
                      isDark ? "text-suply-white" : "text-suply-black"
                    }`}
                  >
                    <p
                      className={`font-display text-[11px] tracking-[0.18em] uppercase mb-4 ${
                        isDark ? "text-suply-white/50" : "text-suply-black/50"
                      }`}
                    >
                      {label}
                    </p>
                    <ul className="flex flex-col gap-2.5">
                      {items.map((item) => (
                        <li
                          key={item}
                          className="text-[15px] font-sans font-medium leading-[1.4]"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </FadeIn>
              ))}
            </div>
            <FadeIn delay={0.4}>
              <p className="font-display font-extrabold uppercase text-[clamp(18px,2.5vw,26px)] leading-[1.1] text-suply-mint max-w-[760px] mb-10">
                {tagline}
              </p>
            </FadeIn>
            <Next
              onClick={next}
              label={l === "es" ? "Continuar" : "Continue"}
              theme="mint"
            />
          </Scene>
        );
      },
    },

    // 5 ─ Deploying a device
    {
      id: "deploying",
      render: ({ next, lang }) => {
        const l = lang as Lang;
        const f = focusMode;
        const steps =
          l === "es"
            ? [
                ["01", "Coloque el dispositivo dentro del envío."],
                ["02", "Ingrese el ID del dispositivo en la plataforma Suply."],
                ["03", modeTerm.step3[f].es],
                ["04", "Seleccione el tipo de producto que se envía."],
                ["05", "Haga seguimiento del envío a través de la plataforma."],
              ]
            : [
                ["01", "Place the device inside the shipment."],
                ["02", "Enter the device ID in the Suply platform."],
                ["03", modeTerm.step3[f].en],
                ["04", "Select the product type being shipped."],
                ["05", "Track the shipment through the platform."],
              ];
        const noteText =
          l === "es"
            ? "Puede implementar tantos dispositivos por envío como sea necesario, ya sea un dispositivo por envío o varios dispositivos en distintos pallets."
            : "You can deploy as many devices per shipment as needed — one per shipment, or multiple devices across different pallets.";

        return (
          <div className="flex-1 relative bg-white text-suply-black flex flex-col overflow-hidden">
            <motion.img
              src="/handecho.webp"
              alt="Suply Echo device"
              initial={{ opacity: 0, y: "35%" }}
              animate={{ opacity: 1, y: "8%" }}
              transition={{ delay: 0.25, duration: 0.65, ease: "easeOut" }}
              className="hidden sm:block absolute bottom-0 right-[-4%] lg:right-[-2%] w-[58vw] max-w-[820px] min-w-[340px] pointer-events-none select-none"
            />
            <Scene theme="transparent" className="relative z-10">
              <Kicker>{l === "es" ? "Primeros pasos" : "Getting started"}</Kicker>
              <H className="max-w-[640px]">
                {l === "es"
                  ? "Implementar un dispositivo toma menos de un minuto."
                  : "Deploying a device takes less than a minute."}
              </H>
              <div className="flex flex-col gap-3 max-w-[600px] mb-10">
                {steps.map(([num, text], i) => (
                  <FadeIn key={num} delay={0.08 * i}>
                    <div
                      className={`rounded-[14px] px-6 py-5 flex items-center gap-5 ${
                        num === "05"
                          ? "bg-suply-black text-suply-white"
                          : num === "03"
                          ? "bg-suply-mint text-suply-black"
                          : "bg-suply-black/5 border border-suply-black/10 text-suply-black"
                      }`}
                    >
                      <span className="font-display text-[13px] tracking-[0.12em] opacity-40 shrink-0 w-8">
                        {num}
                      </span>
                      <span className="font-sans font-medium text-[16px] leading-[1.5]">
                        {text}
                      </span>
                    </div>
                  </FadeIn>
                ))}
              </div>
              <FadeIn delay={0.5}>
                <div className="rounded-[14px] bg-suply-mint/20 border border-suply-mint px-6 py-5 max-w-[560px] mb-10">
                  <p className="text-suply-black/80 text-[15px] leading-[1.6]">
                    {noteText}
                  </p>
                </div>
              </FadeIn>
              <Next
                onClick={next}
                label={l === "es" ? "Continuar" : "Continue"}
              />
            </Scene>
          </div>
        );
      },
    },

    // 6 ─ What success looks like
    {
      id: "success",
      render: ({ next, lang }) => {
        const l = lang as Lang;
        const cards =
          l === "es"
            ? [
                ["¿Qué ocurrió?", "¿Qué envíos experimentaron excursiones de temperatura, retrasos o eventos que afectaron la calidad?"],
                ["¿Dónde ocurrió?", "¿En origen, durante el tránsito, en un hub o en destino?"],
                ["¿Por qué ocurrió?", "¿Qué factores contribuyeron al evento?"],
                ["¿Cómo se puede mejorar?", "¿Qué acciones pueden reducir el riesgo en el futuro?"],
              ]
            : [
                ["What happened?", "Which shipments experienced temperature excursions, delays, or events that affected quality?"],
                ["Where did it happen?", "At origin, in transit, at a hub, or at destination?"],
                ["Why did it happen?", "What factors contributed to the event?"],
                ["How can it improve?", "What actions can reduce risk going forward?"],
              ];

        return (
          <Scene theme="mint">
            <Kicker>{l === "es" ? "Objetivos del piloto" : "Pilot goals"}</Kicker>
            <H className="max-w-[880px]">
              {l === "es" ? "Cómo se ve el éxito." : "What success looks like."}
            </H>
            <p className="text-suply-black/70 text-[17px] leading-[1.6] max-w-[600px] mb-8 font-medium">
              {l === "es"
                ? "Al finalizar el piloto, buscamos responder cuatro preguntas clave:"
                : "By the end of the pilot, we aim to answer four key questions:"}
            </p>
            <div className="grid sm:grid-cols-2 gap-4 max-w-[960px] mb-10">
              {cards.map(([q, a], i) => (
                <FadeIn key={q} delay={0.08 * i}>
                  <div className="rounded-[16px] bg-suply-black p-6 h-full text-suply-white">
                    <p className="font-display font-extrabold uppercase text-[18px] leading-[1.1] mb-3 text-suply-mint">
                      {q}
                    </p>
                    <p className="text-suply-white/70 text-[15px] leading-[1.55]">{a}</p>
                  </div>
                </FadeIn>
              ))}
            </div>
            <Next
              onClick={next}
              label={l === "es" ? "Continuar" : "Continue"}
            />
          </Scene>
        );
      },
    },

    // 7 ─ Turning data into decisions
    {
      id: "decisions",
      render: ({ next, lang }) => {
        const l = lang as Lang;
        const bullets =
          l === "es"
            ? [
                "Reducir pérdidas de calidad",
                "Mejorar la selección de operadores",
                "Fortalecer los procesos de reclamos",
                "Identificar riesgos recurrentes",
                "Mejorar el rendimiento operacional",
                "Comprender mejor los resultados de los envíos",
              ]
            : [
                "Reduce quality losses",
                "Improve operator selection",
                "Strengthen claims processes",
                "Identify recurring risks",
                "Improve operational performance",
                "Better understand shipment outcomes",
              ];

        return (
          <Scene theme="dark">
            <Kicker light>
              {l === "es" ? "El mayor valor" : "The greatest value"}
            </Kicker>
            <H className="max-w-[900px] text-suply-white">
              {l === "es" ? (
                <>
                  Convirtiendo datos en{" "}
                  <span className="text-suply-mint">decisiones.</span>
                </>
              ) : (
                <>
                  Turning data into{" "}
                  <span className="text-suply-mint">decisions.</span>
                </>
              )}
            </H>
            <div className="grid lg:grid-cols-2 gap-10 items-start mb-10">
              <FadeIn delay={0.1}>
                <div className="rounded-[16px] bg-suply-white/8 border border-suply-white/10 p-7 mb-4">
                  <p className="text-suply-white/80 text-[18px] md:text-[20px] leading-[1.6] font-medium">
                    {l === "es"
                      ? "El mayor valor no es identificar un problema."
                      : "The greatest value is not identifying a problem."}
                  </p>
                  <p className="text-suply-mint font-display font-extrabold uppercase text-[22px] md:text-[26px] leading-[1.05] mt-4">
                    {l === "es"
                      ? "El mayor valor es prevenir el siguiente."
                      : "The greatest value is preventing the next one."}
                  </p>
                </div>
              </FadeIn>
              <div className="flex flex-col gap-3">
                {bullets.map((item, i) => (
                  <FadeIn key={item} delay={0.1 + i * 0.07}>
                    <div className="flex items-center gap-4 rounded-[12px] bg-suply-white/8 px-5 py-4">
                      <div className="w-2 h-2 rounded-full bg-suply-mint shrink-0" />
                      <span className="text-suply-white/85 font-sans font-medium text-[15px]">
                        {item}
                      </span>
                    </div>
                  </FadeIn>
                ))}
              </div>
            </div>
            <p className="text-suply-white/50 text-[14px]">
              {l === "es"
                ? "Desde equipos de operaciones y calidad hasta la dirección ejecutiva."
                : "From operations and quality teams to executive leadership."}
            </p>
            <div className="mt-8">
              <Next
                onClick={next}
                label={l === "es" ? "Continuar" : "Continue"}
                theme="mint"
              />
            </div>
          </Scene>
        );
      },
    },

    // 8 ─ What comes next
    {
      id: "next-steps",
      render: ({ lang }) => {
        const l = lang as Lang;
        const steps =
          l === "es"
            ? [
                "Analizar el rendimiento de los envíos",
                "Revisar los hallazgos clave",
                "Identificar oportunidades de mejora",
                "Evaluar el valor operacional",
                "Analizar oportunidades de implementación más amplia",
              ]
            : [
                "Analyse shipment performance",
                "Review key findings",
                "Identify improvement opportunities",
                "Evaluate operational value",
                "Explore broader rollout opportunities",
              ];

        return (
          <Scene theme="light">
            <div className="min-h-[65vh] flex flex-col justify-center">
              <FadeIn>
                <Kicker>
                  {l === "es" ? "Después del piloto" : "After the pilot"}
                </Kicker>
                <H className="max-w-[860px]">
                  {l === "es"
                    ? "Lo que viene a continuación."
                    : "What comes next."}
                </H>
              </FadeIn>
              <FadeIn delay={0.1}>
                <p className="text-suply-black/70 text-[17px] md:text-[19px] leading-[1.65] max-w-[640px] mb-8 font-medium">
                  {l === "es"
                    ? "Una vez que todos los envíos del piloto hayan llegado, revisaremos los resultados juntos."
                    : "Once all pilot shipments have arrived, we will review the results together."}
                </p>
                <div className="flex flex-col gap-3 max-w-[680px] mb-10">
                  {steps.map((item, i) => (
                    <FadeIn key={item} delay={0.15 + i * 0.07}>
                      <div className="flex items-center gap-4 rounded-[12px] bg-suply-black/5 border border-suply-black/8 px-5 py-4">
                        <div className="w-6 h-6 rounded-full bg-suply-mint flex items-center justify-center shrink-0">
                          <svg
                            width="12"
                            height="12"
                            viewBox="0 0 12 12"
                            fill="none"
                          >
                            <path
                              d="M2 6L5 9L10 3"
                              stroke="#000"
                              strokeWidth="1.6"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </div>
                        <span className="font-sans font-medium text-suply-black text-[15px]">
                          {item}
                        </span>
                      </div>
                    </FadeIn>
                  ))}
                </div>
              </FadeIn>
              <FadeIn delay={0.6}>
                <div className="rounded-[16px] bg-suply-black text-suply-white p-8 max-w-[720px] mb-10">
                  <p className="text-suply-white/70 text-[16px] leading-[1.6] mb-4">
                    {l === "es"
                      ? "El piloto es el comienzo. El valor real viene de construir inteligencia en todos los envíos, permitiendo a su equipo aprender, mejorar y reducir el riesgo de forma continua."
                      : "The pilot is just the beginning. The real value comes from building intelligence across every shipment — enabling your team to learn, improve, and reduce risk continuously."}
                  </p>
                  <p className="font-display font-extrabold uppercase text-[clamp(18px,2.5vw,26px)] leading-[1.1] text-suply-mint">
                    {l === "es"
                      ? "Cada envío cuenta una historia. Suply le ayuda a entenderla."
                      : "Every shipment tells a story. Suply helps you understand it."}
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <a
                    href="mailto:simon@suply.ai"
                    className="inline-flex items-center gap-2 bg-suply-mint text-suply-black font-sans font-semibold text-[14px] rounded-[12px] px-6 py-3.5 hover:bg-suply-mint/85 transition-colors"
                  >
                    {l === "es" ? "Contáctenos" : "Get in touch"}
                  </a>
                  <a
                    href="/"
                    className="inline-flex items-center gap-2 border border-suply-black/20 text-suply-black font-sans font-semibold text-[14px] rounded-[12px] px-6 py-3.5 hover:bg-suply-black/5 transition-colors"
                  >
                    {l === "es" ? "Visitar suply.co" : "Visit suply.co"}
                  </a>
                </div>
              </FadeIn>
            </div>
          </Scene>
        );
      },
    },
  ];
}

// ── Main component ──────────────────────────────────────────────────────────

export default function PilotDeckTemplate({
  customerName,
  accountManagerName,
  customerLogo,
  deviceCount,
  focusMode,
  defaultLanguage = "es",
  coverImage,
}: PilotDeckConfig) {
  const [language, setLanguage] = React.useState<"en" | "es">(defaultLanguage);

  const scenes = React.useMemo(
    () =>
      buildScenes({ customerName, accountManagerName, customerLogo, deviceCount, focusMode, coverImage }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [customerName, accountManagerName, customerLogo?.src, deviceCount, focusMode, coverImage],
  );

  return (
    <PresentationShell
      scenes={scenes}
      clientName={customerName}
      clientLogo={customerLogo}
      language={language}
      onLanguageChange={setLanguage}
    />
  );
}
