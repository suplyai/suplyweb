/**
 * PulseDeckTemplate — reusable 8-slide pilot presentation for the Pulse device.
 * Ocean (sea freight) only. No device image.
 *
 * Usage: create a thin wrapper in ./decks/<Customer>PulseDeck.tsx, or
 * use the admin panel to create a data-driven "pulse-pilot" deck — no code needed.
 *
 *   export default function AcmePulseDeck() {
 *     return (
 *       <PulseDeckTemplate
 *         customerName="Acme Produce"
 *         customerLogo={{ src: "/acme-logo.png", alt: "Acme Produce" }}
 *         deviceCount={10}
 *         defaultLanguage="en"
 *       />
 *     );
 *   }
 */

import React from "react";
import { motion } from "framer-motion";
import PresentationShell, { type DeckScene } from "./PresentationShell";

// ── Public config ────────────────────────────────────────────────────────────

export interface PulseDeckConfig {
  customerName: string;
  accountManagerName?: string;
  customerLogo?: { src: string; alt: string };
  deviceCount: number;
  defaultLanguage?: "en" | "es";
  coverImage?: string;
}

// ── Shared primitives ────────────────────────────────────────────────────────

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

// ── Copy ─────────────────────────────────────────────────────────────────────

type Lang = "en" | "es";

// ── Scene factory ─────────────────────────────────────────────────────────────

function buildScenes(config: PulseDeckConfig): DeckScene[] {
  const { customerName, accountManagerName, customerLogo, deviceCount, coverImage } = config;
  const managerName = accountManagerName?.trim();

  return [
    // 1 ─ Cover
    {
      id: "cover",
      render: ({ next, lang }) => {
        const l = lang as Lang;
        const badges =
          l === "es"
            ? [
                ["Cliente piloto", customerName],
                ["Dispositivos piloto", String(deviceCount)],
                ["Enfoque", "Carga Marítima"],
              ]
            : [
                ["Pilot customer", customerName],
                ["Pilot devices", String(deviceCount)],
                ["Focus", "Sea Freight"],
              ];
        const body =
          l === "es"
            ? `Gracias por asociarse con Suply. En los próximos días recibirá sus dispositivos Suply para implementar en envíos seleccionados. Su plataforma ya ha sido configurada y ${managerName ?? "su responsable de cuenta de Suply"} le guiará a lo largo del proceso de implementación y generación de reportes. El objetivo de este piloto es construir una comprensión más profunda de cómo se mueven sus productos a través de la cadena de suministro global e identificar oportunidades para reducir el riesgo, mejorar los resultados de calidad y fortalecer los procesos de reclamos.`
            : `Thank you for partnering with Suply. Over the coming days you will receive your Suply devices for deployment across selected shipments. Your platform has already been configured and ${managerName ?? "your Suply account manager"} will guide you through deployment and reporting. The objective of this pilot is simple: to build a deeper understanding of how your products move through the global supply chain and identify opportunities to reduce risk, improve quality outcomes, and strengthen claims processes.`;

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
                      <span className="text-suply-white/30 text-[22px] font-sans font-light">×</span>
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
                  {l === "es" ? "Bienvenido a su piloto Suply" : "Welcome to your Suply pilot"}
                </Kicker>
                <h1 className="font-display font-extrabold uppercase leading-[0.94] text-[clamp(42px,8vw,96px)] mb-8 max-w-[980px]">
                  {l === "es" ? (
                    <>
                      Entendiendo sus envíos{" "}
                      <span className="text-suply-mint">más allá del contenedor.</span>
                    </>
                  ) : (
                    <>
                      Understanding your shipments{" "}
                      <span className="text-suply-mint">beyond the container.</span>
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
                      <p className="font-sans font-semibold text-[14px] text-suply-white">{value}</p>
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

    // 2 ─ More than a data logger
    {
      id: "more-than-logger",
      render: ({ next, lang }) => {
        const l = lang as Lang;
        const questions =
          l === "es"
            ? [
                ["¿Qué ocurrió?", "El historial completo de condiciones de cada envío."],
                ["¿Dónde ocurrió?", "Identificado en el tramo, puerto o transferencia exacta."],
                ["¿Por qué ocurrió?", "Causas raíz, no solo lecturas."],
                ["¿Qué debe ocurrir a continuación?", "Acciones para reducir el riesgo en el futuro."],
              ]
            : [
                ["What happened?", "The complete condition history of every shipment."],
                ["Where did it happen?", "Identified at the exact leg, port, or handover."],
                ["Why did it happen?", "Root causes, not just readings."],
                ["What should happen next?", "Actions to reduce risk in future shipments."],
              ];

        return (
          <Scene theme="light">
            <Kicker>{l === "es" ? "Lo que hace Suply" : "What Suply does"}</Kicker>
            <H className="max-w-[880px]">
              {l === "es" ? "Más que un registrador de datos." : "More than a data logger."}
            </H>
            <div className="grid lg:grid-cols-2 gap-10 mb-10 items-start">
              <FadeIn delay={0.1}>
                <p className="text-suply-black/70 text-[18px] md:text-[20px] leading-[1.65] font-medium mb-6">
                  {l === "es"
                    ? "La mayoría de las soluciones responden a una pregunta: ¿Cuál fue la temperatura? Suply responde cuatro:"
                    : "Most monitoring solutions answer one question: What was the temperature? Suply answers four:"}
                </p>
                <div className="flex flex-col gap-3">
                  {questions.map(([q, a], i) => (
                    <FadeIn key={q} delay={0.15 + i * 0.08}>
                      <div className="rounded-[14px] bg-suply-black p-5 flex items-start gap-4">
                        <div className="w-8 h-8 rounded-full bg-suply-mint flex items-center justify-center shrink-0 mt-0.5">
                          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                            <path d="M2 7L6 11L12 3" stroke="#000" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </div>
                        <div>
                          <p className="font-display font-extrabold uppercase text-[15px] text-suply-white leading-none mb-1">{q}</p>
                          <p className="text-suply-white/60 text-[14px] leading-[1.5]">{a}</p>
                        </div>
                      </div>
                    </FadeIn>
                  ))}
                </div>
              </FadeIn>
              <FadeIn delay={0.45}>
                <div className="rounded-[16px] bg-suply-mint p-7">
                  <p className="font-display text-[12px] tracking-[0.18em] uppercase text-suply-black/50 mb-4">
                    {l === "es" ? "Cómo lo hacemos" : "How we do it"}
                  </p>
                  <p className="font-display font-extrabold uppercase text-[clamp(20px,2.8vw,28px)] leading-[1.05] text-suply-black">
                    {l === "es"
                      ? "Combinando hitos de envíos, seguimiento de contenedores, inteligencia de rutas, rendimiento de navieras y datos de sensores."
                      : "By combining shipment milestones, container tracking, route intelligence, carrier performance, and sensor data."}
                  </p>
                </div>
              </FadeIn>
            </div>
            <Next onClick={next} label={l === "es" ? "Continuar" : "Continue"} />
          </Scene>
        );
      },
    },

    // 3 ─ Building shipment intelligence
    {
      id: "shipment-intelligence",
      render: ({ next, lang }) => {
        const l = lang as Lang;
        const items =
          l === "es"
            ? [
                ["Excursiones de temperatura", "Datos de condiciones reales en cada tramo del trayecto."],
                ["Retrasos", "Dónde se pierde tiempo a lo largo de la cadena."],
                ["Cuellos de botella en puertos", "Demoras en los principales puertos de paso."],
                ["Tiempos de estadía prolongados", "Períodos de espera excesivos en origen, transbordo o destino."],
                ["Interrupciones en la ruta", "Desvíos, cambios de buque e imprevistos en tránsito."],
                ["Problemas de rendimiento de navieras", "Cómo se comparan las navieras en resultados de calidad."],
                ["Riesgos de calidad recurrentes", "Señales tempranas antes de que los daños sean visibles."],
              ]
            : [
                ["Temperature excursions", "Real condition data across every leg of the journey."],
                ["Delays", "Where time is lost across the chain."],
                ["Port bottlenecks", "Slowdowns at key transshipment hubs."],
                ["Extended dwell times", "Excessive wait periods at origin, transshipment, or destination."],
                ["Route disruptions", "Diversions, vessel changes, and transit irregularities."],
                ["Carrier performance issues", "How shipping lines compare on quality outcomes."],
                ["Recurring quality risks", "Early signals before damage becomes visible."],
              ];

        return (
          <Scene theme="mint">
            <Kicker>{l === "es" ? "Durante el piloto" : "During the pilot"}</Kicker>
            <H className="max-w-[900px]">
              {l === "es" ? "Construyendo inteligencia de envíos." : "Building shipment intelligence."}
            </H>
            <p className="text-suply-black/70 text-[18px] md:text-[20px] leading-[1.6] font-medium max-w-[640px] mb-8">
              {l === "es"
                ? "Cada envío contiene cientos de eventos operacionales. La mayoría de las empresas nunca los ve. Suply los descubre:"
                : "Every shipment contains hundreds of operational events. Most companies never see them. Suply helps uncover:"}
            </p>
            <div className="grid sm:grid-cols-2 gap-3 mb-8">
              {items.map(([h, p], i) => (
                <FadeIn key={h} delay={0.06 * i}>
                  <div className="rounded-[14px] bg-suply-black/10 p-5 h-full">
                    <p className="font-display font-extrabold uppercase text-[15px] leading-[1.1] mb-1.5">{h}</p>
                    <p className="text-suply-black/65 text-[13px] leading-[1.55]">{p}</p>
                  </div>
                </FadeIn>
              ))}
            </div>
            <p className="text-suply-black/65 text-[15px] leading-[1.6] max-w-[680px] mb-10">
              {l === "es"
                ? "Con el tiempo, estos eventos se convierten en inteligencia que ayuda a mejorar los envíos futuros."
                : "Over time, these events become intelligence that helps improve future shipments."}
            </p>
            <Next onClick={next} label={l === "es" ? "Continuar" : "Continue"} />
          </Scene>
        );
      },
    },

    // 4 ─ Understanding your products
    {
      id: "product-intelligence",
      render: ({ next, lang }) => {
        const l = lang as Lang;
        const cards =
          l === "es"
            ? [
                ["Sensibilidad del producto", "Cómo reaccionan diferentes productos al calor, la humedad y los retrasos."],
                ["Impactos estacionales", "Cómo cambian los riesgos según la época del año y las rutas."],
                ["Riesgos específicos de ruta", "Qué trayectos presentan condiciones más desafiantes para su mercancía."],
                ["Efectos de la duración del tránsito", "Cómo afecta el tiempo total de tránsito a la calidad del producto."],
                ["Rendimiento de navieras por producto", "Qué navieras protegen mejor sus productos específicos."],
                ["Resultados de calidad", "Métricas objetivas de calidad vinculadas a cada envío."],
              ]
            : [
                ["Product sensitivity", "How different products react to heat, humidity, and delays."],
                ["Seasonal impacts", "How risk profiles change by time of year and route."],
                ["Route-specific risks", "Which lanes present the most challenging conditions for your cargo."],
                ["Transit duration effects", "How overall transit time affects product quality outcomes."],
                ["Carrier performance by commodity", "Which shipping lines best protect your specific products."],
                ["Quality outcomes", "Objective quality metrics linked to every shipment."],
              ];

        return (
          <Scene theme="dark">
            <Kicker light>{l === "es" ? "Inteligencia de productos" : "Product intelligence"}</Kicker>
            <H className="max-w-[900px] text-suply-white">
              {l === "es" ? "Entendiendo sus productos." : "Understanding your products."}
            </H>
            <p className="text-suply-white/70 text-[17px] leading-[1.65] max-w-[600px] mb-8">
              {l === "es"
                ? "Diferentes productos se comportan de manera distinta. Durante el piloto comenzaremos a construir una comprensión de:"
                : "Different products behave differently. During the pilot, we will begin building an understanding of:"}
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 max-w-[1000px] mb-10">
              {cards.map(([h, p], i) => (
                <FadeIn key={h} delay={0.08 * i}>
                  <div className="rounded-[14px] bg-suply-white/8 border border-suply-white/10 p-5 h-full">
                    <p className="font-display font-extrabold uppercase text-[15px] leading-[1.1] text-suply-white mb-2">{h}</p>
                    <p className="text-suply-white/60 text-[13px] leading-[1.55]">{p}</p>
                  </div>
                </FadeIn>
              ))}
            </div>
            <FadeIn delay={0.55}>
              <p className="font-display font-extrabold uppercase text-[clamp(18px,2.5vw,26px)] leading-[1.1] text-suply-mint max-w-[760px] mb-10">
                {l === "es"
                  ? "El objetivo no es simplemente rastrear envíos. El objetivo es entender cómo se comportan sus productos a lo largo de toda la cadena."
                  : "The goal is not simply to track shipments. The goal is to understand how specific products perform throughout the supply chain."}
              </p>
            </FadeIn>
            <Next onClick={next} label={l === "es" ? "Continuar" : "Continue"} theme="mint" />
          </Scene>
        );
      },
    },

    // 5 ─ Deployment
    {
      id: "deploying",
      render: ({ next, lang }) => {
        const l = lang as Lang;
        const steps =
          l === "es"
            ? [
                ["01", "Coloque el dispositivo dentro del envío."],
                ["02", "Ingrese el ID del dispositivo en la plataforma Suply."],
                ["03", "Asocie la referencia del envío o el conocimiento de embarque."],
                ["04", "Seleccione el tipo de producto que se envía."],
                ["05", "Monitoree el progreso a través de la plataforma Suply."],
              ]
            : [
                ["01", "Place the device within the shipment."],
                ["02", "Enter the Device ID in the Suply platform."],
                ["03", "Associate the shipment reference or Bill of Lading."],
                ["04", "Select the commodity being shipped."],
                ["05", "Monitor progress through the Suply platform."],
              ];
        const noteText =
          l === "es"
            ? "Pueden implementarse múltiples dispositivos en un mismo envío según el nivel de visibilidad requerido."
            : "Multiple devices can be deployed within a single shipment depending on the level of visibility required.";

        return (
          <Scene theme="light">
            <Kicker>{l === "es" ? "Primeros pasos" : "Getting started"}</Kicker>
            <H className="max-w-[700px]">
              {l === "es"
                ? "Implementar un envío toma menos de un minuto."
                : "Deploying a shipment takes less than a minute."}
            </H>
            <div className="flex flex-col gap-3 max-w-[680px] mb-10">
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
                    <span className="font-display text-[13px] tracking-[0.12em] opacity-40 shrink-0 w-8">{num}</span>
                    <span className="font-sans font-medium text-[16px] leading-[1.5]">{text}</span>
                  </div>
                </FadeIn>
              ))}
            </div>
            <FadeIn delay={0.5}>
              <div className="rounded-[14px] bg-suply-mint/20 border border-suply-mint px-6 py-5 max-w-[620px] mb-10">
                <p className="text-suply-black/80 text-[15px] leading-[1.6]">{noteText}</p>
              </div>
            </FadeIn>
            <Next onClick={next} label={l === "es" ? "Continuar" : "Continue"} />
          </Scene>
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
                ["¿Qué ocurrió?", "¿Qué envíos experimentaron eventos que afectaron la calidad?"],
                ["¿Dónde ocurrió?", "¿En origen, puerto, buque, transbordo, destino o entrega final?"],
                ["¿Por qué ocurrió?", "¿Qué factores operacionales contribuyeron al resultado?"],
                ["¿Cómo se puede mejorar?", "¿Qué acciones pueden reducir las pérdidas futuras y mejorar el rendimiento?"],
              ]
            : [
                ["What happened?", "Which shipments experienced quality-impacting events?"],
                ["Where did it happen?", "At origin, port, vessel, transshipment, destination, or final delivery?"],
                ["Why did it happen?", "Which operational factors contributed to the outcome?"],
                ["How can it be improved?", "What actions can reduce future losses and improve shipment performance?"],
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
                    <p className="font-display font-extrabold uppercase text-[18px] leading-[1.1] mb-3 text-suply-mint">{q}</p>
                    <p className="text-suply-white/70 text-[15px] leading-[1.55]">{a}</p>
                  </div>
                </FadeIn>
              ))}
            </div>
            <Next onClick={next} label={l === "es" ? "Continuar" : "Continue"} />
          </Scene>
        );
      },
    },

    // 7 ─ From visibility to action
    {
      id: "visibility-to-action",
      render: ({ next, lang }) => {
        const l = lang as Lang;
        const capabilities =
          l === "es"
            ? [
                "Reducir pérdidas",
                "Mejorar los resultados de reclamos",
                "Comparar navieras",
                "Comparar rutas",
                "Identificar riesgos recurrentes",
                "Mejorar la toma de decisiones operacionales",
              ]
            : [
                "Reduce losses",
                "Improve claims outcomes",
                "Benchmark carriers",
                "Benchmark routes",
                "Identify recurring risks",
                "Improve operational decision making",
              ];

        return (
          <Scene theme="dark">
            <Kicker light>{l === "es" ? "El mayor valor" : "The greatest value"}</Kicker>
            <H className="max-w-[900px] text-suply-white">
              {l === "es" ? (
                <>De la visibilidad a la <span className="text-suply-mint">acción.</span></>
              ) : (
                <>From visibility to <span className="text-suply-mint">action.</span></>
              )}
            </H>
            <div className="grid lg:grid-cols-2 gap-10 items-start mb-10">
              <FadeIn delay={0.1}>
                <div className="rounded-[16px] bg-suply-white/8 border border-suply-white/10 p-7 mb-4">
                  <p className="text-suply-white/80 text-[18px] md:text-[20px] leading-[1.6] font-medium">
                    {l === "es"
                      ? "El mayor valor no es la visibilidad."
                      : "The greatest value is not visibility."}
                  </p>
                  <p className="text-suply-mint font-display font-extrabold uppercase text-[22px] md:text-[26px] leading-[1.05] mt-4">
                    {l === "es" ? "El mayor valor es la comprensión." : "The greatest value is understanding."}
                  </p>
                </div>
                <p className="text-suply-white/50 text-[14px] leading-[1.6]">
                  {l === "es"
                    ? "Dando a los equipos de operaciones, calidad, compras, logística y dirección una comprensión compartida del rendimiento de los envíos."
                    : "Giving operations, quality, procurement, logistics, and leadership teams a shared understanding of shipment performance."}
                </p>
              </FadeIn>
              <div className="flex flex-col gap-3">
                {capabilities.map((item, i) => (
                  <FadeIn key={item} delay={0.1 + i * 0.07}>
                    <div className="flex items-center gap-4 rounded-[12px] bg-suply-white/8 px-5 py-4">
                      <div className="w-2 h-2 rounded-full bg-suply-mint shrink-0" />
                      <span className="text-suply-white/85 font-sans font-medium text-[15px]">{item}</span>
                    </div>
                  </FadeIn>
                ))}
              </div>
            </div>
            <Next onClick={next} label={l === "es" ? "Continuar" : "Continue"} theme="mint" />
          </Scene>
        );
      },
    },

    // 8 ─ What happens next
    {
      id: "next-steps",
      render: ({ lang }) => {
        const l = lang as Lang;
        const steps =
          l === "es"
            ? [
                "Revisar el rendimiento de los envíos",
                "Analizar los eventos clave",
                "Identificar los riesgos operacionales",
                "Explorar las oportunidades de reclamos",
                "Establecer iniciativas de mejora",
                "Definir oportunidades de expansión",
              ]
            : [
                "Review shipment performance",
                "Analyse key events",
                "Identify operational risks",
                "Explore claims opportunities",
                "Establish improvement initiatives",
                "Define rollout opportunities",
              ];

        return (
          <Scene theme="light">
            <div className="min-h-[65vh] flex flex-col justify-center">
              <FadeIn>
                <Kicker>{l === "es" ? "Después del piloto" : "After the pilot"}</Kicker>
                <H className="max-w-[860px]">
                  {l === "es" ? "¿Qué ocurre a continuación?" : "What happens next."}
                </H>
              </FadeIn>
              <FadeIn delay={0.1}>
                <p className="text-suply-black/70 text-[17px] md:text-[19px] leading-[1.65] max-w-[640px] mb-8 font-medium">
                  {l === "es"
                    ? "Una vez que los envíos del piloto hayan llegado, revisaremos los hallazgos juntos."
                    : "Once pilot shipments have arrived, we will review the findings together."}
                </p>
                <div className="flex flex-col gap-3 max-w-[680px] mb-10">
                  {steps.map((item, i) => (
                    <FadeIn key={item} delay={0.15 + i * 0.06}>
                      <div className="flex items-center gap-4 rounded-[12px] bg-suply-black/5 border border-suply-black/8 px-5 py-4">
                        <div className="w-6 h-6 rounded-full bg-suply-mint flex items-center justify-center shrink-0">
                          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                            <path d="M2 6L5 9L10 3" stroke="#000" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </div>
                        <span className="font-sans font-medium text-suply-black text-[15px]">{item}</span>
                      </div>
                    </FadeIn>
                  ))}
                </div>
              </FadeIn>
              <FadeIn delay={0.7}>
                <div className="rounded-[16px] bg-suply-black text-suply-white p-8 max-w-[720px] mb-10">
                  <p className="text-suply-white/70 text-[16px] leading-[1.6] mb-4">
                    {l === "es"
                      ? "El piloto es el primer paso. El valor real proviene de construir inteligencia en cada envío, permitiendo a su organización aprender, mejorar y reducir el riesgo de forma continua."
                      : "The pilot is the first step. The real value comes from building intelligence across every shipment, allowing your organization to continuously learn, improve, and reduce risk."}
                  </p>
                  <p className="font-display font-extrabold uppercase text-[clamp(18px,2.5vw,26px)] leading-[1.1] text-suply-mint">
                    {l === "es"
                      ? "Cada envío deja un rastro de datos. Suply lo convierte en inteligencia."
                      : "Every shipment leaves a trail of data. Suply turns it into intelligence."}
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

// ── Main component ────────────────────────────────────────────────────────────

export default function PulseDeckTemplate({
  customerName,
  accountManagerName,
  customerLogo,
  deviceCount,
  defaultLanguage = "es",
  coverImage,
}: PulseDeckConfig) {
  const [language, setLanguage] = React.useState<"en" | "es">(defaultLanguage);

  const scenes = React.useMemo(
    () => buildScenes({ customerName, accountManagerName, customerLogo, deviceCount, coverImage }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [customerName, accountManagerName, customerLogo?.src, deviceCount, coverImage],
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
