import React, { useState } from "react";
import { motion } from "framer-motion";
import PresentationShell, { type DeckScene } from "../PresentationShell";

// --- Components ---

function Scene({ children, theme = "light", className = "" }: { children: React.ReactNode; theme?: "light" | "dark" | "mint" | "peach" | "cream" | "transparent"; className?: string }) {
  const themeClasses = {
    light: "bg-suply-off-white text-suply-black",
    dark: "bg-suply-black text-suply-white",
    mint: "bg-suply-mint text-suply-black",
    peach: "bg-suply-peach text-suply-black",
    cream: "bg-suply-cream text-suply-black",
    transparent: ""
  };

  return (
    <div className={`flex-1 flex flex-col px-5 sm:px-10 lg:px-20 py-10 lg:py-16 ${themeClasses[theme]} ${className}`}>
      <div className="relative z-10 max-w-[1100px] mx-auto w-full flex-1 flex flex-col justify-center">
        {children}
      </div>
    </div>
  );
}

function Kicker({ children, theme = "dark" }: { children: React.ReactNode; theme?: "dark" | "light" | "mint" }) {
  const colors = {
    dark: "text-suply-black/50",
    light: "text-suply-white/50",
    mint: "text-suply-mint"
  };
  return (
    <span
      data-testid="text-kicker"
      className={`block font-display text-[12px] md:text-[14px] tracking-[0.18em] uppercase mb-4 md:mb-6 ${colors[theme]}`}
    >
      {children}
    </span>
  );
}

function H({ children, className = "", dataTestId = "text-heading" }: { children: React.ReactNode; className?: string; dataTestId?: string }) {
  return (
    <h2
      data-testid={dataTestId}
      className={`font-display font-extrabold uppercase leading-[0.95] text-[clamp(40px,7vw,88px)] mb-6 md:mb-8 ${className}`}
    >
      {children}
    </h2>
  );
}

function FadeIn({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}

function Button({ onClick, label = "Continue", theme = "dark", dataTestId = "button-next" }: { onClick: () => void; label?: string; theme?: "dark" | "light" | "mint"; dataTestId?: string }) {
  const themes = {
    dark: "bg-suply-black text-suply-white hover:bg-suply-black/85",
    light: "bg-suply-white text-suply-black hover:bg-suply-white/85",
    mint: "bg-suply-mint text-suply-black hover:bg-suply-mint/85",
  };
  return (
    <button
      type="button"
      data-testid={dataTestId}
      onClick={onClick}
      className={`inline-flex items-center gap-3 font-sans font-semibold text-[15px] rounded-[12px] px-8 py-4 transition-colors cursor-pointer ${themes[theme]}`}
    >
      {label}
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        <path d="M5 2L10 7L5 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

// --- Copy ---

const copy = {
  en: {
    cover: {
      kicker: "Pilot Review & Roadmap",
      title: "Building the Future of Banana Supply Chain Intelligence",
      text: "Thank you to the Palmar team for the partnership throughout the pilot. Today we want to hear how the platform is landing, gather your feedback, and set clear expectations for the next phase so we can deliver the outcomes that matter most to you.",
      btn: "Begin"
    },
    outcomes: {
      kicker: "The Outcomes",
      title: "Why More Intelligence Matters",
      text: "We are embedding deeper commodity and logistics intelligence so you can:",
      bullets: [
        "Identify which lanes perform better",
        "Gather stronger, more detailed evidence than traditional solutions",
        "Reduce friction and accelerate insurance claims",
        "Settle claims more efficiently and with higher recovery"
      ],
      summary: "The aim is clearer answers and faster commercial outcomes."
    },
    appWorkflow: {
      kicker: "Pilot workflow",
      title: "Pull the full story in seconds",
      steps: [
        "Download the Suply Echo app for iOS or Android.",
        "Stand within 50 m of the container and enter the container number or scan the QR code on the device. It does not need to be touched. You can do this from a distance.",
        "Within 5 seconds, pull all the data from the entire shipment straight into the master timeline for that shipment."
      ],
      summary: "As the exporter, you can understand exactly what happened, where it happened, and why it happened."
    },
    reality: {
      kicker: "Connectivity at scale",
      title: "Strong global connectivity, with a realistic backup plan",
      text: "Our devices connect to a global network of more than 110 million active gateways. This provides strong connectivity across air and sea cargo, often without any additional infrastructure at origin or destination. Every device records continuously.",
      highlight: "Connectivity is never identical in every location. Local conditions can affect whether data is retrieved instantly when cargo arrives, even though the device continues recording throughout the journey.",
      mapLabel: "110M+ active gateways worldwide"
    },
    gateway: {
      kicker: "Closing the Gap",
      title: "Gateways plug the gaps",
      text: "Where instant retrieval cannot be relied on, we deploy Suply gateways at the facilities where your customers regularly receive containers. They are a deliberate backup layer, not the foundation of everyday connectivity.",
      highlight: "Suply covers the full cost of the hardware, shipping, and deployment. Once installed, a gateway automatically collects data from any Suply device that arrives within 0.5 km.",
      summary: "This gives you complete data on high-volume lanes at the lowest practical cost. We work with your team to map concentration points and place gateways quickly and effectively.",
      linkLabel: "Explore connectivity & gateways",
      linkHref: "https://suply.co/stay-connected/"
    },
    leo: {
      kicker: "Future Proofing",
      title: "Low Earth Orbit",
      text: "In early 2027, Suply will be the first in the world to deliver low-cost satellite-connected visibility from the depths of the ocean. Low Earth Orbit satellites will pull temperature data directly from our devices and send it into the system, even where no local infrastructure exists.",
      highlight: "This is not GPS: GPS only locates a device, and it does not receive data from it. No other solution can use satellites to understand the current condition of cargo at sea."
    },
    partnership: {
      kicker: "The Partnership",
      title: "How We Work With You",
      text: "Most providers sell a logger. You download a CSV or log into an outdated platform and are left to interpret the results alone.",
      highlight: "We take a different approach. We deploy one of our engineers to work with your team so that whatever is required, large or small, is delivered efficiently. This support is part of the service. We do not charge for it.",
      summary: "We remain open to building any additional solutions your team needs, at whichever level of the organization requires them."
    },
    closing: {
      kicker: "Next Steps",
      title: "Looking Ahead",
      text: "Our focus is greater visibility, stronger accountability, and deeper operational insight on every shipment. We want to help Palmar make faster decisions and gain a clearer understanding of performance across the supply chain.",
      btnPrimary: "Start the conversation",
      btnSecondary: "Visit suply.ai"
    }
  },
  es: {
    cover: {
      kicker: "Revisión del piloto y próximos pasos",
      title: "El futuro de la inteligencia en la cadena de suministro del banano",
      text: "Gracias al equipo de Palmar por su colaboración durante el piloto. Hoy queremos conocer cómo están usando la plataforma, escuchar sus comentarios y acordar expectativas claras para la siguiente fase, para así entregar los resultados que más les importan.",
      btn: "Comenzar"
    },
    outcomes: {
      kicker: "Los resultados",
      title: "Por qué necesitamos más inteligencia",
      text: "Estamos incorporando inteligencia más profunda sobre el producto y la logística para que puedan:",
      bullets: [
        "Identificar qué rutas comerciales tienen un mejor desempeño",
        "Reunir evidencia más sólida y detallada que las soluciones tradicionales",
        "Reducir la fricción y acelerar los reclamos de seguros",
        "Resolver reclamos con mayor eficiencia y lograr una recuperación más alta"
      ],
      summary: "El objetivo: respuestas más claras y resultados comerciales más rápidos."
    },
    appWorkflow: {
      kicker: "Flujo del piloto",
      title: "Recuperen toda la historia en segundos",
      steps: [
        "Descarguen la app Suply Echo para iOS o Android.",
        "Colóquense a menos de 50 m del contenedor e introduzcan el número del contenedor o escaneen el código QR del dispositivo. No necesitan tocarlo: pueden hacerlo a distancia.",
        "En menos de 5 segundos, recuperen todos los datos de todo el trayecto directamente en la línea de tiempo maestra del envío."
      ],
      summary: "Como exportadores, entenderán exactamente qué ocurrió, dónde ocurrió y por qué ocurrió."
    },
    reality: {
      kicker: "Conectividad a escala",
      title: "Conectividad global sólida, con un plan de respaldo realista",
      text: "Nuestros dispositivos se conectan a una red global de más de 110 millones de gateways activos. Esto ofrece una conectividad sólida para carga aérea y marítima, muchas veces sin infraestructura adicional en origen ni destino. Cada dispositivo registra datos de forma continua.",
      highlight: "La conectividad nunca es idéntica en todos los lugares. Las condiciones locales pueden afectar si los datos se recuperan de inmediato al llegar la carga, aunque el dispositivo continúa registrando durante todo el trayecto.",
      mapLabel: "Más de 110 millones de gateways activos"
    },
    gateway: {
      kicker: "Cerramos las brechas",
      title: "Gateways para cubrir las brechas",
      text: "Cuando no se puede depender de una recuperación inmediata, desplegamos gateways Suply en las instalaciones donde sus clientes reciben contenedores con regularidad. Son una capa de respaldo deliberada, no la base de la conectividad cotidiana.",
      highlight: "Suply cubre el costo total del hardware, el envío y la instalación. Una vez instalado, el gateway recopila automáticamente los datos de cualquier dispositivo Suply que llegue a un radio de 500 metros.",
      summary: "Así obtenemos datos completos en las rutas de mayor volumen al menor costo posible. Trabajamos con su equipo para mapear los puntos de concentración e instalar los gateways de forma rápida y efectiva.",
      linkLabel: "Conoce más sobre conectividad y gateways",
      linkHref: "https://suply.co/es/stay-connected/"
    },
    leo: {
      kicker: "Preparados para el futuro",
      title: "Conectividad satelital LEO",
      text: "A principios de 2027, Suply será la primera empresa del mundo en ofrecer visibilidad global de bajo costo conectada por satélite desde las profundidades del océano. Los satélites LEO recibirán directamente la temperatura de nuestros dispositivos y la enviarán al sistema, incluso sin infraestructura local.",
      highlight: "Esto no es GPS: el GPS solo localiza un dispositivo; no recibe datos de él. Ninguna otra solución puede usar satélites para entender el estado actual de la carga en el mar."
    },
    partnership: {
      kicker: "La alianza",
      title: "Cómo trabajamos con ustedes",
      text: "La mayoría de los proveedores vende un registrador. Ustedes descargan un archivo CSV o ingresan a una plataforma obsoleta y quedan solos para interpretar los resultados.",
      highlight: "Nosotros trabajamos de otra manera. Asignamos a uno de nuestros ingenieros para colaborar con su equipo y entregar de forma eficiente todo lo que necesiten, sea grande o pequeño. Este soporte forma parte del servicio y no tiene costo adicional.",
      summary: "Estamos abiertos a desarrollar cualquier solución adicional que su equipo necesite, en cualquier nivel de la organización."
    },
    closing: {
      kicker: "La siguiente fase",
      title: "Lo que viene",
      text: "Nuestro foco sigue siendo lograr mayor visibilidad, más claridad sobre las responsabilidades y un conocimiento operativo más profundo en cada envío. Queremos ayudar a Palmar a tomar decisiones más rápidas y comprender mejor el desempeño de toda su cadena de suministro.",
      btnPrimary: "Iniciar la conversación",
      btnSecondary: "Visitar suply.ai"
    }
  }
};

// --- Scenes ---

const scenes: DeckScene[] = [
  {
    id: "cover",
    render: ({ next, lang }) => {
      const c = copy[lang].cover;
      return (
        <div className="flex-1 relative text-suply-white bg-suply-black flex flex-col">
          <img
            src="/palmarimg.png"
            alt="Bananas from Palmar ready for shipment"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-suply-black/48" />
          <div className="absolute inset-0 bg-gradient-to-tr from-suply-black/74 via-suply-black/38 to-suply-black/10" />
          <div className="hero-grain opacity-20" />
          <Scene theme="transparent" className="relative z-10">
            <FadeIn>
              <div className="flex items-center gap-6 mb-12">
                <img src="/logo_white (1).png" alt="Suply" className="h-[28px] md:h-[32px] w-auto" />
                <span className="text-suply-white/30 text-[24px] font-sans font-light">×</span>
                <img src="/palmarlogo.png.webp" alt="Palmar Corporación" className="h-[36px] w-auto" />
              </div>
              <Kicker theme="mint">{c.kicker}</Kicker>
              <h1 data-testid="text-title" className="font-display font-extrabold uppercase leading-[0.94] text-[clamp(44px,8vw,100px)] mb-8 max-w-[1000px]">
                {c.title}
              </h1>
            </FadeIn>
            <FadeIn delay={0.15}>
              <p data-testid="text-description" className="text-suply-white/80 max-w-[640px] text-[18px] md:text-[20px] leading-[1.6] mb-10 font-medium">
                {c.text}
              </p>
              <Button onClick={next} label={c.btn} theme="mint" dataTestId="button-begin" />
            </FadeIn>
          </Scene>
        </div>
      );
    },
  },
  {
    id: "outcomes",
    render: ({ next, lang }) => {
      const c = copy[lang].outcomes;
      return (
        <Scene theme="light">
          <Kicker>{c.kicker}</Kicker>
          <H className="max-w-[900px]">{c.title}</H>
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-20 items-start">
            <div className="lg:col-span-5">
              <FadeIn delay={0.1}>
                <p data-testid="text-description" className="text-suply-black/70 text-[18px] md:text-[20px] leading-[1.6] font-medium mb-6">
                  {c.text}
                </p>
              </FadeIn>
            </div>
            <div className="lg:col-span-7">
              <div className="flex flex-col gap-4 mb-10">
                {c.bullets.map((bullet, i) => (
                  <FadeIn key={i} delay={0.15 + i * 0.08}>
                    <div className="flex items-start gap-4 p-5 md:p-6 rounded-[16px] bg-suply-white border border-suply-black/5 shadow-sm">
                      <div className="w-8 h-8 rounded-full bg-suply-mint text-suply-black flex items-center justify-center shrink-0 font-display text-[16px] mt-0.5">
                        {i + 1}
                      </div>
                      <p data-testid={`text-bullet-${i}`} className="text-[17px] md:text-[19px] font-sans font-semibold text-suply-black leading-[1.4]">
                        {bullet}
                      </p>
                    </div>
                  </FadeIn>
                ))}
              </div>
              <FadeIn delay={0.5}>
                <div className="bg-suply-peach/30 text-suply-black px-6 py-5 rounded-[12px] border border-suply-peach/50 mb-10">
                  <p data-testid="text-summary" className="font-display uppercase tracking-wide text-[16px] md:text-[20px]">
                    {c.summary}
                  </p>
                </div>
              </FadeIn>
              <FadeIn delay={0.6}>
                <Button onClick={next} label={lang === "es" ? "Continuar" : "Continue"} theme="dark" dataTestId="button-continue" />
              </FadeIn>
            </div>
          </div>
        </Scene>
      );
    },
  },
  {
    id: "reality",
    render: ({ next, lang }) => {
      const c = copy[lang].reality;
      return (
        <Scene theme="dark">
          <Kicker theme="light">{c.kicker}</Kicker>
          <H className="max-w-[900px] text-suply-white">{c.title}</H>

          <div className="grid md:grid-cols-2 gap-8 md:gap-12 max-w-[1100px] mb-10 items-stretch">
            <FadeIn delay={0.1}>
              <div className="h-full flex flex-col justify-between">
                <p data-testid="text-description" className="text-suply-white/75 text-[20px] md:text-[24px] leading-[1.5] font-medium">
                  {c.text}
                </p>
              </div>
            </FadeIn>
            <FadeIn delay={0.2}>
              <div className="relative min-h-[300px] md:min-h-[360px] rounded-[20px] overflow-hidden border border-suply-white/20 bg-suply-white/5">
                <img
                  src="/maphubble.png"
                  alt="Global connectivity map"
                  className="absolute inset-0 w-full h-full object-cover object-center opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-suply-black via-suply-black/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 md:p-7">
                  <p className="text-suply-mint font-display uppercase tracking-wide text-[13px] md:text-[15px] mb-3">
                    {c.mapLabel}
                  </p>
                  <p data-testid="text-highlight" className="text-suply-white text-[17px] md:text-[19px] leading-[1.4] font-bold">
                    {c.highlight}
                  </p>
                </div>
              </div>
            </FadeIn>
          </div>

          <FadeIn delay={0.3}>
            <Button onClick={next} label={lang === "es" ? "Continuar" : "Continue"} theme="mint" dataTestId="button-continue" />
          </FadeIn>
        </Scene>
      );
    },
  },
  {
    id: "app-workflow",
    render: ({ next, lang }) => {
      const c = copy[lang].appWorkflow;
      return (
        <Scene theme="cream">
          <Kicker>{c.kicker}</Kicker>
          <H className="max-w-[900px]">{c.title}</H>

          <div className="grid md:grid-cols-3 gap-4 md:gap-5 max-w-[1100px] mb-8">
            {c.steps.map((step, i) => (
              <FadeIn key={i} delay={0.1 + i * 0.1}>
                <div className="h-full rounded-[16px] bg-suply-white border border-suply-black/5 shadow-sm p-5 md:p-6">
                  <div className="w-9 h-9 rounded-full bg-suply-mint text-suply-black flex items-center justify-center font-display text-[18px] mb-5">
                    {i + 1}
                  </div>
                  <p data-testid={`text-app-step-${i}`} className="text-suply-black/80 text-[16px] md:text-[17px] leading-[1.45] font-semibold">
                    {step}
                  </p>
                </div>
              </FadeIn>
            ))}
          </div>

          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-7 max-w-[1100px]">
            <FadeIn delay={0.45}>
              <p data-testid="text-app-summary" className="text-suply-black font-display uppercase tracking-wide text-[16px] md:text-[20px] max-w-[560px]">
                {c.summary}
              </p>
            </FadeIn>
            <FadeIn delay={0.55}>
              <div className="flex gap-3 shrink-0">
                <a
                  href="https://suply.co/scan"
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="link-ios-app"
                  className="inline-flex items-center gap-3 rounded-[12px] bg-suply-black text-suply-white px-4 py-3 min-w-[142px] hover:bg-suply-black/85 transition-colors"
                >
                  <img src="/Apple_logo_white.svg.png" alt="Apple" className="w-5 h-6 object-contain" />
                  <span className="font-sans font-semibold text-[14px]">iOS app</span>
                </a>
                <a
                  href="https://suply.co/scan"
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="link-android-app"
                  className="inline-flex items-center gap-3 rounded-[12px] bg-suply-black text-suply-white px-4 py-3 min-w-[142px] hover:bg-suply-black/85 transition-colors"
                >
                  <img src="/Google_Play_2022_icon.svg.png" alt="Android" className="w-5 h-5 object-contain" />
                  <span className="font-sans font-semibold text-[14px]">Android app</span>
                </a>
              </div>
            </FadeIn>
          </div>

          <FadeIn delay={0.65}>
            <div className="mt-8">
              <Button onClick={next} label={lang === "es" ? "Continuar" : "Continue"} theme="dark" dataTestId="button-continue" />
            </div>
          </FadeIn>
        </Scene>
      );
    },
  },
  {
    id: "gateway",
    render: ({ next, lang }) => {
      const c = copy[lang].gateway;
      return (
        <Scene theme="peach">
          <Kicker theme="dark">{c.kicker}</Kicker>
          <H className="max-w-[900px] text-suply-black">{c.title}</H>

          <div className="max-w-[800px] mb-12">
            <FadeIn delay={0.1}>
              <p data-testid="text-description" className="text-suply-black/80 text-[20px] md:text-[24px] leading-[1.5] font-medium mb-8">
                {c.text}
              </p>
            </FadeIn>
            <FadeIn delay={0.2}>
              <div className="bg-suply-white p-8 md:p-10 rounded-[20px] shadow-sm border border-suply-black/5">
                <div className="flex items-start gap-6">
                  <div className="w-12 h-12 rounded-full bg-suply-peach flex items-center justify-center shrink-0">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-suply-black">
                      <path d="M5 12.55a11 11 0 0 1 14.08 0" />
                      <path d="M1.42 9a16 16 0 0 1 21.16 0" />
                      <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
                      <line x1="12" y1="20" x2="12.01" y2="20" />
                    </svg>
                  </div>
                  <p data-testid="text-highlight" className="text-suply-black font-sans text-[20px] md:text-[24px] leading-[1.4] font-bold">
                    {c.highlight}
                  </p>
                </div>
              </div>
            </FadeIn>
            <FadeIn delay={0.28}>
              <p data-testid="text-summary" className="mt-5 text-suply-black/65 text-[16px] md:text-[18px] leading-[1.55] font-medium">
                {c.summary}
              </p>
            </FadeIn>
            <FadeIn delay={0.36}>
              <a
                href={c.linkHref}
                data-testid="link-connectivity-details"
                className="inline-flex mt-6 items-center gap-2 font-sans font-semibold text-[15px] text-suply-black underline underline-offset-4 decoration-suply-black/35 hover:decoration-suply-black transition-colors"
              >
                {c.linkLabel}
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                  <path d="M3 11L11 3M5 3H11V9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
            </FadeIn>
          </div>

          <FadeIn delay={0.3}>
            <Button onClick={next} label={lang === "es" ? "Continuar" : "Continue"} theme="dark" dataTestId="button-continue" />
          </FadeIn>
        </Scene>
      );
    },
  },
  {
    id: "leo",
    render: ({ next, lang }) => {
      const c = copy[lang].leo;
      return (
        <Scene theme="mint" className="relative overflow-hidden">
          <img
            src="/sattelite.png"
            alt="Suply satellite"
            className="hidden md:block absolute top-6 right-8 z-0 w-80 lg:w-[26rem] h-auto object-contain pointer-events-none"
          />
          <div className="relative z-10">
            <Kicker theme="dark">{c.kicker}</Kicker>
            <H className="max-w-[760px] md:pr-48 text-suply-black">{c.title}</H>

            <div className="max-w-[800px] mb-12">
              <FadeIn delay={0.1}>
                <p data-testid="text-description" className="text-suply-black/80 text-[20px] md:text-[24px] leading-[1.5] font-medium mb-8">
                  {c.text}
                </p>
              </FadeIn>
              <FadeIn delay={0.2}>
                <div className="bg-suply-black p-8 md:p-10 rounded-[20px] text-suply-white">
                  <p data-testid="text-highlight" className="font-display uppercase tracking-wide text-[22px] md:text-[28px] leading-[1.2] text-suply-mint">
                    {c.highlight}
                  </p>
                </div>
              </FadeIn>
            </div>

            <FadeIn delay={0.3}>
              <Button onClick={next} label={lang === "es" ? "Continuar" : "Continue"} theme="dark" dataTestId="button-continue" />
            </FadeIn>
          </div>
        </Scene>
      );
    },
  },
  {
    id: "partnership",
    render: ({ next, lang }) => {
      const c = copy[lang].partnership;
      return (
        <Scene theme="light">
          <Kicker>{c.kicker}</Kicker>
          <H className="max-w-[900px] text-suply-black">{c.title}</H>

          <div className="grid md:grid-cols-2 gap-8 md:gap-16 max-w-[1100px] mb-12">
            <FadeIn delay={0.1}>
              <div className="p-8 md:p-10 rounded-[20px] bg-suply-black/5 border border-suply-black/10 h-full flex flex-col justify-center">
                <p data-testid="text-description" className="text-suply-black/70 text-[20px] md:text-[24px] leading-[1.5] font-medium">
                  {c.text}
                </p>
              </div>
            </FadeIn>
            <FadeIn delay={0.2}>
              <div className="p-8 md:p-10 rounded-[20px] bg-suply-black text-suply-white h-full shadow-xl flex flex-col justify-center relative overflow-hidden">
                <div className="absolute top-0 right-0 p-6 opacity-10">
                  <svg width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m11 17 2 2a1 1 0 1 0 3-3" />
                    <path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06 7.06l-1.4 1.4" />
                    <path d="m3 3 18 18" />
                  </svg>
                </div>
                <div className="relative z-10">
                  <p data-testid="text-highlight" className="text-suply-white font-sans text-[20px] md:text-[24px] leading-[1.5] font-bold mb-6">
                    {c.highlight}
                  </p>
                  <div className="w-12 h-1 bg-suply-mint mb-6"></div>
                  <p data-testid="text-summary" className="text-suply-white/70 text-[18px] md:text-[20px]">
                    {c.summary}
                  </p>
                </div>
              </div>
            </FadeIn>
          </div>

          <FadeIn delay={0.3}>
            <Button onClick={next} label={lang === "es" ? "Continuar" : "Continue"} theme="dark" dataTestId="button-continue" />
          </FadeIn>
        </Scene>
      );
    },
  },
  {
    id: "closing",
    render: ({ lang }) => {
      const c = copy[lang].closing;
      return (
        <Scene theme="dark" className="relative overflow-hidden">
          {/* Subtle network glow in bg */}
          <div className="absolute inset-0 z-0 opacity-30">
            <div className="network-sheen absolute inset-0"></div>
          </div>

          <div className="relative z-10">
            <FadeIn>
              <Kicker theme="mint">{c.kicker}</Kicker>
              <H className="max-w-[1000px] text-suply-white">{c.title}</H>
            </FadeIn>

            <FadeIn delay={0.15}>
              <p data-testid="text-description" className="text-suply-white/80 max-w-[640px] text-[20px] md:text-[24px] leading-[1.5] font-medium mb-12">
                {c.text}
              </p>
            </FadeIn>

            <FadeIn delay={0.3}>
              <div className="flex flex-wrap gap-4">
                <a
                  href="mailto:simon@suply.ai"
                  data-testid="link-contact"
                  className="inline-flex items-center gap-3 bg-suply-mint text-suply-black font-sans font-semibold text-[15px] rounded-[12px] px-8 py-4 hover:bg-suply-mint/85 transition-colors cursor-pointer"
                >
                  {c.btnPrimary}
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M2.5 7H11.5M11.5 7L7.5 3M11.5 7L7.5 11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
                <a
                  href="/"
                  data-testid="link-website"
                  className="inline-flex items-center gap-3 border-2 border-suply-white/20 text-suply-white font-sans font-semibold text-[15px] rounded-[12px] px-8 py-4 hover:bg-suply-white/10 transition-colors cursor-pointer"
                >
                  {c.btnSecondary}
                </a>
              </div>
            </FadeIn>
          </div>
        </Scene>
      );
    },
  },
];

export default function PalmarDeck() {
  const [lang, setLang] = useState<"en" | "es">("es");

  return (
    <PresentationShell
      scenes={scenes}
      clientName="Palmar"
      clientLogo={{ src: "/palmarlogo.png.webp", alt: "Palmar Corporación" }}
      language={lang}
      onLanguageChange={setLang}
    />
  );
}
