import React, { useState } from "react";
import { motion } from "framer-motion";
import PresentationShell, { type DeckScene } from "./PresentationShell";
import ProposalPilotConfirmation from "./ProposalPilotConfirmation";

export interface ProposalDeckConfig {
  customerName: string;
  accountManagerName?: string;
  customerLogo?: { src: string; alt: string };
  coverImage?: string;
  commodity?: string;
  defaultLanguage?: "en" | "es";
  deviceCount: number;
  presentationSlug?: string;
  accessCode?: string | null;
}

// ── Shared primitives ───────────────────────────────────────────────────────

type Theme = "light" | "dark" | "mint" | "transparent";

function Scene({
  children,
  theme = "light",
  className = "",
  backdrop,
}: {
  children: React.ReactNode;
  theme?: Theme;
  className?: string;
  backdrop?: React.ReactNode;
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
      {backdrop}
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

// ── Copy & Config ───────────────────────────────────────────────────────────

type Lang = "en" | "es";
const flowersPresentationBackground = `${import.meta.env.BASE_URL}flowers_presentation.jpg`;
const aviancaFlowersBackground = `${import.meta.env.BASE_URL}Avianca_flowers.webp`;

/**
 * A full-slide photographic treatment for proposal scenes. The image remains
 * present and recognisable, while the tonal layers turn it into a background
 * rather than something the copy has to compete against.
 */
function PhotoBackdrop({
  src,
  position = "center",
}: {
  src: string;
  position?: string;
}) {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      <img
        src={src}
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-[0.95] [filter:brightness(0.86)_saturate(0.82)_contrast(1.04)]"
        style={{ objectPosition: position }}
      />
      <div className="absolute inset-0 bg-suply-black/10" />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(10, 10, 10, 0.86) 0%, rgba(10, 10, 10, 0.48) 54%, rgba(10, 10, 10, 0.1) 100%)",
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(0deg, rgba(10, 10, 10, 0.42) 0%, transparent 52%, rgba(10, 10, 10, 0.14) 100%)",
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 78% 42%, rgba(255, 255, 255, 0.07) 0%, transparent 38%, rgba(8, 8, 8, 0.18) 100%)",
        }}
      />
    </div>
  );
}

function buildScenes(config: ProposalDeckConfig): DeckScene[] {
  const { customerName, customerLogo, coverImage, commodity, deviceCount, presentationSlug, accessCode } = config;
  const isFlowers = commodity === "flowers";

  return [
    // 1 ─ Cover
    {
      id: "cover",
      render: ({ next, lang }) => {
        const l = lang as Lang;
        const focusLabel = isFlowers ? (l === "es" ? "Flores" : "Flowers") : (l === "es" ? "Logística general" : "General logistics");
        const badges = l === "es" 
          ? [
                ["Preparado para", customerName],
                ["Mercancía", focusLabel],
            ]
          : [
                ["Prepared for", customerName],
                ["Commodity", focusLabel],
            ];
            
        return (
          <div className="flex-1 relative text-suply-white bg-suply-black flex flex-col">
            {coverImage && (
              <img
                src={coverImage}
                alt={`${customerName} cover`}
                className="absolute inset-0 w-full h-full object-cover object-center opacity-70"
              />
            )}
            <div className="absolute inset-0 bg-suply-black/60" />
            <div className="absolute inset-0 bg-gradient-to-t from-suply-black/80 via-suply-black/30 to-suply-black/50" />
            
            <Scene theme="transparent" className="relative z-10">
              <FadeIn>
                <div className="flex items-center gap-5 mb-12">
                  <img src="/logo_white (1).png" alt="Suply" className="h-[28px] md:h-[32px] w-auto" />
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
                  {l === "es" ? "Pruebas automáticas para acabar con las disputas" : "Automated proof to end disputes"}
                </Kicker>
                <h1 className="font-display font-extrabold uppercase leading-[0.94] text-[clamp(42px,8vw,96px)] mb-8 max-w-[980px]">
                  {l === "es" ? (
                    <>Otros te dan datos.<br/><span className="text-suply-mint">Nosotros te damos respuestas.</span></>
                  ) : (
                    <>Others give you data.<br/><span className="text-suply-mint">We give you answers.</span></>
                  )}
                </h1>
              </FadeIn>
              <FadeIn delay={0.15}>
                <p className="text-suply-white/75 max-w-[620px] text-[17px] md:text-[19px] leading-[1.65] mb-8 font-medium">
                  {l === "es" 
                    ? isFlowers
                      ? `Una propuesta para proteger la cadena de frío de flores de ${customerName}, con pruebas independientes desde el empaque hasta la entrega.`
                      : `Una propuesta para darle a ${customerName} pruebas independientes y verificables de lo que ocurre con cada envío, desde el origen hasta la entrega.`
                    : isFlowers
                      ? `A proposal to protect ${customerName}'s flower cold chain with independent proof from packhouse to delivery.`
                      : `A proposal to give ${customerName} independent, verifiable proof of what happens to every shipment from origin to delivery.`}
                </p>
                <div className="flex flex-wrap gap-3 mb-10">
                  {badges.map(([label, value]) => (
                    <div key={label} className="rounded-[10px] border border-suply-white/20 bg-suply-white/10 px-5 py-3">
                      <p className="font-display text-[10px] tracking-[0.18em] uppercase text-suply-white/50 mb-1">{label}</p>
                      <p className="font-sans font-semibold text-[14px] text-suply-white">{value}</p>
                    </div>
                  ))}
                </div>
                <Next onClick={next} label={l === "es" ? "Comenzar" : "Begin"} theme="mint" />
              </FadeIn>
            </Scene>
          </div>
        );
      }
    },

    // 2 ─ The Challenge
    {
      id: "challenge",
      render: ({ next, lang }) => {
        const l = lang as Lang;
        return (
          <Scene
            theme={isFlowers ? "dark" : "light"}
            className="relative overflow-hidden !py-7 lg:!py-8"
            backdrop={
              isFlowers ? (
                <PhotoBackdrop
                  src={aviancaFlowersBackground}
                  position="62% center"
                />
              ) : undefined
            }
          >
            <Kicker light={!isFlowers} mint={isFlowers}>{l === "es" ? "El problema" : "The challenge"}</Kicker>
            <H className={`max-w-[880px] ${isFlowers ? "text-suply-white drop-shadow-[0_4px_22px_rgba(0,0,0,0.8)]" : ""}`}>
              {l === "es"
                ? isFlowers ? "Las flores no pueden esperar a que termine el viaje." : "Las herramientas actuales te dejan a ciegas."
                : isFlowers ? "Flowers cannot wait until the journey ends." : "The old tools leave you guessing."}
            </H>
            <div className="grid lg:grid-cols-2 gap-10 mb-10 items-start">
              <FadeIn delay={0.1}>
                <p className={`${isFlowers ? "rounded-[16px] border border-suply-white/10 bg-suply-black/40 px-5 py-5 text-suply-white/90 shadow-[0_12px_36px_rgba(0,0,0,0.2)] backdrop-blur-[2px] md:px-6" : "text-suply-black/70"} text-[18px] md:text-[20px] leading-[1.65] font-medium mb-6`}>
                  {l === "es"
                    ? isFlowers
                      ? "Para flores cortadas, el tiempo y la temperatura se acumulan desde el preenfriado hasta el destino. Un fallo puede ocurrir durante la espera en rampa, una conexión o la entrega, y solo aparece cuando ya es demasiado tarde para intervenir."
                      : "Los registradores de datos revelan fallos demasiado tarde y dejan CSVs editables que las aseguradoras suelen cuestionar. Los rastreadores en tiempo real pueden perder señal durante el vuelo y dejar vacíos en los traspasos de aeropuerto. Ninguno establece la responsabilidad."
                    : isFlowers
                      ? "For cut flowers, time and temperature accumulate from pre-cooling to destination. A failure can happen during ramp waiting, a connection, or delivery, yet only becomes visible when it is too late to intervene."
                      : "Data loggers reveal failures after arrival and leave you with editable CSVs that insurers challenge. Real-time trackers can lose signal in flight and leave gaps at airport handovers. Neither establishes responsibility."}
                </p>
                <div className={`hidden lg:block w-16 h-1 rounded mt-8 ${isFlowers ? "bg-suply-mint" : "bg-suply-black/10"}`}></div>
              </FadeIn>
              <FadeIn delay={0.35}>
                <div className={`rounded-[16px] bg-suply-black p-7 ${isFlowers ? "border border-suply-white/15 shadow-[0_14px_40px_rgba(0,0,0,0.28)]" : ""}`}>
                  <p className="font-display text-[12px] tracking-[0.18em] uppercase text-suply-white/50 mb-4">
                      {l === "es" ? "Lo que esto crea" : "What this creates"}
                  </p>
                  <ul className="flex flex-col gap-4">
                    {[
                      l === "es"
                        ? isFlowers ? "Calidad y vida útil comprometidas antes de la venta." : "Semanas invertidas investigando daños."
                        : isFlowers ? "Quality and vase life compromised before sale." : "Weeks spent investigating damage claims.",
                      l === "es"
                        ? isFlowers ? "Vacíos entre el empaque, el aeropuerto y el manejo en destino." : "Disputas sobre quién es el responsable."
                        : isFlowers ? "Gaps between packhouse, airport, and destination handling." : "Endless disputes over who is responsible.",
                      l === "es"
                        ? isFlowers ? "Reclamos débiles cuando no se puede probar el punto de falla." : "Reclamos impagados por falta de evidencia sólida."
                        : isFlowers ? "Weak claims when the point of failure cannot be proved." : "Unpaid claims due to missing or weak evidence."
                    ].map((text, idx) => (
                      <li key={idx} className="flex gap-3 text-suply-white text-[16px]">
                        <span className="text-suply-mint mt-1">
                          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 7L6 11L12 3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
                        </span>
                        <span className="leading-[1.5]">{text}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </FadeIn>
            </div>
            <Next onClick={next} label={l === "es" ? "Continuar" : "Continue"} theme={isFlowers ? "mint" : "dark"} />
          </Scene>
        );
      }
    },

    // 3 ─ The Solution
    {
      id: "solution",
      render: ({ next, lang }) => {
        const l = lang as Lang;
        return (
          <Scene theme="mint">
            <Kicker>{l === "es" ? "La solución" : "The solution"}</Kicker>
            <H className="max-w-[900px]">
              {l === "es" ? "Un dispositivo. Un registro firmado. Reclamos cerrados." : "One device. One signed record. Closed claims."}
            </H>
            <p className="text-suply-black/70 text-[18px] md:text-[20px] leading-[1.6] font-medium max-w-[640px] mb-8">
              {l === "es"
                ? "Obtienes un dispositivo de un solo uso que registra continuamente y es detectado por una red global de gateways. Sin litio, sin recargas, sin devoluciones."
                : "You get a single-use monitor that records continuously and is detected by a global gateway network. No lithium, no charging, no reverse logistics."}
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-10">
              {[
                [l === "es" ? "Registro continuo" : "Continuous record", l === "es" ? "Registra de forma continua, incluso sin señal. Un historial completo de temperatura, humedad y ubicación desde el origen hasta la entrega." : "Records continuously, even without a signal. A complete history of temperature, humidity, and location from origin to delivery."],
                [l === "es" ? "Detección global" : "Gateway detection", l === "es" ? "Nuestra red detecta los envíos incluso donde los rastreadores celulares fallan." : "Our network picks up shipments even where traditional cellular trackers fail."],
                [l === "es" ? "Cero carga logística" : "Zero logistics burden", l === "es" ? "De un solo uso y no peligroso. Sin papeleo de mercancías peligrosas y sin proceso de retorno." : "Single-use and non-hazardous. No dangerous-goods paperwork and no return process."]
              ].map(([h, p], i) => (
                <FadeIn key={h} delay={0.07 * i}>
                  <div className="rounded-[14px] bg-suply-black/10 p-5 h-full">
                    <p className="font-display font-extrabold uppercase text-[16px] leading-[1.1] mb-2">{h}</p>
                    <p className="text-suply-black/65 text-[14px] leading-[1.55]">{p}</p>
                  </div>
                </FadeIn>
              ))}
            </div>
            <Next onClick={next} label={l === "es" ? "Continuar" : "Continue"} theme="dark" />
          </Scene>
        );
      }
    },

    // 4 ─ The commodity journey
    {
      id: "commodity-journey",
      render: ({ next, lang }) => {
        const l = lang as Lang;
        const journey = l === "es"
          ? [
              ["01", "Empaque y preenfriado", "Las flores salen de condiciones controladas; el registro comienza antes de que abandonen el origen."],
              ["02", "Aeropuerto de origen", "Espera, consolidación y manejo en rampa son puntos críticos antes de la salida."],
              ["03", "Vuelo y conexión", "Suply mantiene una cronología continua incluso cuando el envío no tiene conectividad celular."],
              ["04", "Destino y entrega", "La evidencia muestra cómo llegó la carga a la última entrega y quién tuvo la custodia."],
            ]
          : [
              ["01", "Packhouse & pre-cool", "Flowers leave controlled conditions; the record begins before they leave origin."],
              ["02", "Origin airport", "Waiting, consolidation, and ramp handling are critical points before departure."],
              ["03", "Flight & transit", "Suply maintains a continuous timeline even when the shipment has no cellular connectivity."],
              ["04", "Destination & delivery", "Evidence shows how cargo reached the final handover and who had custody."],
            ];
        const headline = l === "es"
          ? isFlowers ? "Cada envío de flores tiene una cadena de custodia aérea." : "Cerrando el círculo de la responsabilidad."
          : isFlowers ? "Every flower shipment has an air-freight chain of custody." : "Closing the loop on responsibility.";
        const description = l === "es"
          ? isFlowers
            ? "Suply convierte cada traspaso entre el empaque, el aeropuerto, el vuelo y el destino en una historia verificable de condiciones y custodia."
            : "Cuando ocurre un daño, no basta con saber que la temperatura bajó; necesitas saber exactamente cuándo ocurrió y bajo qué custodia estaba la carga."
          : isFlowers
            ? "Suply turns every handover between packhouse, airport, flight, and destination into a verifiable story of conditions and custody."
            : "When damage occurs, you do not just need to know that temperature dropped; you need to know exactly when it happened and whose custody the cargo was in.";

        return (
          <Scene
            theme={isFlowers ? "dark" : "light"}
            className="relative overflow-hidden"
            backdrop={
              isFlowers ? (
                <PhotoBackdrop
                  src={flowersPresentationBackground}
                  position="center"
                />
              ) : undefined
            }
          >
            <Kicker light={!isFlowers} mint={isFlowers}>{l === "es" ? "Resultados comerciales" : "Business Outcomes"}</Kicker>
            <H className={`max-w-[900px] !text-[clamp(38px,5vw,68px)] !mb-5 ${isFlowers ? "text-suply-white drop-shadow-[0_4px_22px_rgba(0,0,0,0.8)]" : "text-suply-black"}`}>
              {headline}
            </H>
            <p className={`${isFlowers ? "rounded-[16px] border border-suply-white/10 bg-suply-black/40 px-5 py-4 text-suply-white/90 shadow-[0_12px_36px_rgba(0,0,0,0.2)] backdrop-blur-[2px] md:px-6" : "text-suply-black/70"} text-[18px] md:text-[20px] leading-[1.65] max-w-[640px] !mb-6 font-medium`}>
              {description}
            </p>
            {isFlowers && (
              <div className="grid sm:grid-cols-2 gap-3 mb-6">
                {journey.map(([number, title, detail], index) => (
                  <FadeIn key={number} delay={0.08 * index}>
                    <div className="rounded-[14px] border border-suply-mint/40 bg-suply-mint p-4 h-full text-suply-black shadow-[0_16px_44px_rgba(0,0,0,0.32)]">
                      <p className="font-display text-[11px] tracking-[0.16em] text-suply-black/45 mb-2">{number}</p>
                      <p className="font-display font-extrabold uppercase text-[17px] leading-[1.05] mb-2 text-suply-black">{title}</p>
                      <p className="font-sans text-[14px] leading-[1.45] text-suply-black/75">{detail}</p>
                    </div>
                  </FadeIn>
                ))}
              </div>
            )}
            <FadeIn delay={0.2}>
              <Next onClick={next} label={l === "es" ? "Continuar" : "Continue"} theme={isFlowers ? "mint" : "dark"} />
            </FadeIn>
          </Scene>
        );
      }
    },

    // 5 ─ The Platform
    {
      id: "platform",
      render: ({ next, lang }) => {
        const l = lang as Lang;
        
        const columns =
          l === "es"
            ? [
                {
                  label: "El veredicto",
                  items: [
                    "Qué ocurrió",
                    "Dónde ocurrió",
                    "Quién tenía la custodia",
                    "Si la carga fue afectada",
                  ],
                  accent: "bg-suply-white/10",
                  dark: true,
                },
                {
                  label: "El expediente de reclamo",
                  items: [
                    "Registro firmado",
                    "Firmado y con marcas de tiempo",
                    "Listo para la aseguradora",
                    "Compartido en el idioma de cada actor"
                  ],
                  accent: "bg-suply-mint",
                  dark: false,
                },
                {
                  label: "El impacto comercial",
                  items: [
                    "Investigaciones rápidas",
                    "Reclamos sólidos",
                    "Reducción de pérdidas",
                    "Mayor recuperación financiera",
                  ],
                  accent: "bg-suply-white/10",
                  dark: true,
                },
              ]
            : [
                {
                  label: "The verdict",
                  items: [
                    "What happened",
                    "Where it happened",
                    "Who had custody",
                    "Was cargo affected",
                  ],
                  accent: "bg-suply-white/10",
                  dark: true,
                },
                {
                  label: "The claim pack",
                  items: [
                    "Signed record",
                    "Signed and timestamped",
                    "Ready to file immediately",
                    "Shared in each stakeholder's language"
                  ],
                  accent: "bg-suply-mint",
                  dark: false,
                },
                {
                  label: "The business impact",
                  items: [
                    "Faster investigations",
                    "Stronger claims",
                    "Reduced losses",
                    "Higher financial recoveries",
                  ],
                  accent: "bg-suply-white/10",
                  dark: true,
                },
              ];
              
        return (
          <Scene theme="dark">
            <Kicker light>{l === "es" ? "Los resultados" : "The outputs"}</Kicker>
            <H className="max-w-[900px] text-suply-white">
              {l === "es" ? "Un veredicto, no solo un panel." : "A verdict, not just a dashboard."}
            </H>
            <p className="text-suply-white/70 text-[17px] leading-[1.65] max-w-[600px] mb-8">
              {l === "es"
                ? "No le damos datos crudos para que los interprete. Le damos respuestas procesables, presentadas como evidencia lista para reclamos que puede ayudar a cerrarlos en días, no en semanas."
                : "We don't just give you raw data to interpret. We give you actionable answers, presented as claim-ready evidence that can help close claims in days, not weeks."}
            </p>
            <div className="grid sm:grid-cols-3 gap-4 max-w-[1000px] mb-10">
              {columns.map(({ label, items, accent, dark: isDark }, i) => (
                <FadeIn key={label} delay={0.1 * i}>
                  <div className={`rounded-[16px] p-6 h-full ${accent} ${isDark ? "text-suply-white" : "text-suply-black"}`}>
                    <p className={`font-display text-[11px] tracking-[0.18em] uppercase mb-4 ${isDark ? "text-suply-white/50" : "text-suply-black/50"}`}>
                      {label}
                    </p>
                    <ul className="flex flex-col gap-2.5">
                      {items.map((item) => (
                        <li key={item} className="text-[15px] font-sans font-medium leading-[1.4]">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </FadeIn>
              ))}
            </div>
            <Next onClick={next} label={l === "es" ? "Continuar" : "Continue"} theme="mint" />
          </Scene>
        );
      }
    },

    // 6 ─ The Proposal (Next Steps)
    {
      id: "proposal",
      render: ({ lang }) => {
        const l = lang as Lang;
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
              <Kicker>{l === "es" ? "Siguientes pasos" : "Next steps"}</Kicker>
              <H className="max-w-[800px]">
                {l === "es" ? "Compruébelo en sus propias rutas." : "Let's prove it on your own lanes."}
              </H>
              <p className="text-suply-black/70 text-[18px] leading-[1.6] mb-8 max-w-[640px]">
                {l === "es"
                  ? isFlowers
                    ? "Pruebe Suply en sus rutas de flores. Vea cómo se comporta la cadena de frío entre el empaque, los aeropuertos y la entrega."
                    : "Ejecute Suply junto con lo que usa hoy. Compare la evidencia, la facilidad de uso y los resultados de los reclamos. Sin compromisos a largo plazo, solo respuestas puras."
                  : isFlowers
                    ? "Run Suply on your flower lanes. See how the cold chain performs between packhouse, airports, and delivery."
                    : "Run Suply alongside whatever you use today. Compare the evidence, the ease of use, and the claims outcomes. No long-term commitments, just pure answers."}
              </p>
              <div className="flex flex-col gap-3 max-w-[600px] mb-10">
                {[
                  ["01", l === "es" ? (isFlowers ? "Definir rutas de flores, flores objetivo y condiciones a vigilar." : "Definir rutas y objetivos del piloto.") : (isFlowers ? "Define flower lanes, target blooms, and conditions to monitor." : "Define pilot routes and objectives.")],
                  ["02", l === "es" ? (isFlowers ? "Colocar dispositivos en las cajas seleccionadas antes de la salida." : "Recibir e implementar dispositivos.") : (isFlowers ? "Place devices in selected cartons before departure." : "Receive and deploy devices.")],
                  ["03", l === "es" ? (isFlowers ? "Revisar los traspasos de aeropuerto y los eventos de la cadena de frío." : "Comparar los resultados operativos.") : (isFlowers ? "Review airport handovers and cold-chain events." : "Compare operational outcomes.")],
                  ["04", l === "es" ? (isFlowers ? "Revisión conjunta de calidad, custodia y hallazgos." : "Revisión conjunta de hallazgos.") : (isFlowers ? "Joint review of quality, custody, and findings." : "Joint review of findings.")],
                ].map(([num, text], i) => (
                  <FadeIn key={num} delay={0.08 * i}>
                    <div className="rounded-[14px] px-6 py-5 flex items-center gap-5 bg-suply-black/5 border border-suply-black/10 text-suply-black">
                      <span className="font-display text-[13px] tracking-[0.12em] opacity-40 shrink-0 w-8">{num}</span>
                      <span className="font-sans font-medium text-[16px] leading-[1.5]">{text}</span>
                    </div>
                  </FadeIn>
                ))}
              </div>
              <ProposalPilotConfirmation
                slug={presentationSlug}
                accessCode={accessCode}
                deviceCount={deviceCount}
                language={l}
              />
            </Scene>
          </div>
        );
      }
    }
  ];
}

export default function ProposalDeckTemplate(config: ProposalDeckConfig) {
  const [lang, setLang] = useState<Lang>(config.defaultLanguage || "en");
  const scenes = buildScenes(config);

  return (
    <PresentationShell
      scenes={scenes}
      clientName={config.customerName}
      clientLogo={config.customerLogo}
      language={lang}
      onLanguageChange={setLang}
    />
  );
}
