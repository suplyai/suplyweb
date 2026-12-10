import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { ChevronRight, ChevronLeft, ArrowRight, ArrowLeft, ShieldCheck, MapPin, FileText, CheckCircle2, AlertTriangle, AlertOctagon, Plus, Minus, Radio, Smartphone, Plane, Ship } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useLang } from "@/i18n/LangContext";

const CAL_LINK = "suply/30min";
function openCal() {
  const cal = (window as unknown as Record<string, unknown>)["Cal"] as
    | ({ ns: Record<string, (...a: unknown[]) => void> } & ((...a: unknown[]) => void))
    | undefined;
  cal?.ns?.["30min"]?.("modal", { calLink: CAL_LINK });
}

// Data types
type CargoType = "roses" | "blueberries" | "avocados" | null;

interface CargoSpec {
  name: string;
  mode: "air" | "ocean";
  modeLabel: string;
  temp: string;
  spike: string;
  sustained: string;
  risk: string;
  biology: string;
}

const CARGO_SPECS_EN: Record<NonNullable<CargoType>, CargoSpec> = {
  roses: {
    name: "Cut Roses",
    mode: "air",
    modeLabel: "By air",
    temp: "1°C - 3°C",
    spike: "45-min spike tolerance",
    sustained: "2-hour material deviation",
    risk: "Ethylene sensitive",
    biology: "Highly sensitive to ethylene from neighbors. Temperature control prevents premature blooming.",
  },
  blueberries: {
    name: "Blueberries",
    mode: "air",
    modeLabel: "By air",
    temp: "0°C - 2°C",
    spike: "30-min spike tolerance",
    sustained: "2-hour material deviation",
    risk: "Respiration heat risk",
    biology: "Generates own heat. A 30-minute spike to 4°C triggers specific alerts.",
  },
  avocados: {
    name: "Avocados",
    mode: "ocean",
    modeLabel: "By ocean",
    temp: "4°C - 6°C",
    spike: "1-hour spike tolerance",
    sustained: "4-hour material deviation",
    risk: "Chilling injury risk",
    biology: "Damaged by cold as much as heat. A dip below 3°C matters as much as a spike above 8°C, so the profile watches both directions.",
  },
};

const CARGO_SPECS_ES: Record<NonNullable<CargoType>, CargoSpec> = {
  roses: {
    name: "Rosas Cortadas",
    mode: "air",
    modeLabel: "Por aire",
    temp: "1°C - 3°C",
    spike: "Tolerancia a picos de 45 min",
    sustained: "Desviación material de 2 horas",
    risk: "Sensible al etileno",
    biology: "Muy sensible al etileno de las cargas vecinas. El control de temperatura evita la floración prematura.",
  },
  blueberries: {
    name: "Arándanos",
    mode: "air",
    modeLabel: "Por aire",
    temp: "0°C - 2°C",
    spike: "Tolerancia a picos de 30 min",
    sustained: "Desviación material de 2 horas",
    risk: "Riesgo de calor por respiración",
    biology: "Genera su propio calor. Un pico de 30 minutos a 4°C activa alertas específicas.",
  },
  avocados: {
    name: "Aguacates",
    mode: "ocean",
    modeLabel: "Por mar",
    temp: "4°C - 6°C",
    spike: "Tolerancia a picos de 1 hora",
    sustained: "Desviación material de 4 horas",
    risk: "Riesgo de daño por frío",
    biology: "El frío lo daña tanto como el calor. Una caída por debajo de 3°C importa tanto como un pico por encima de 8°C, así que el perfil vigila ambas direcciones.",
  },
};

const SCENES = [
  "intro",
  "picker",
  "paths",
  "onboarding",
  "profile",
  "alert",
  "phase",
  "verdict",
  "report",
  "cta"
];

function LearnMore({ children }: { children: React.ReactNode }) {
  const { lang } = useLang();
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-6">
      <button
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-suply-black/60 hover:text-suply-black transition-colors border-b border-suply-black/20 hover:border-suply-black pb-1"
      >
        {open ? <Minus className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
        {lang === "es" ? "Saber más" : "Learn more"}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="pt-4 text-[15px] leading-relaxed text-suply-black/70 max-w-xl">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Kicker({ children, dark }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <p className={cn("text-xs font-bold uppercase tracking-[0.25em] mb-4", dark ? "text-white/40" : "text-suply-black/40")}>
      {children}
    </p>
  );
}

function Outcome({ children }: { children: React.ReactNode }) {
  const { lang } = useLang();
  return (
    <div className="mt-8 flex items-start gap-3 rounded-2xl bg-suply-mint/25 border border-suply-mint/50 p-4 md:p-5 max-w-2xl text-left">
      <ArrowRight className="w-5 h-5 shrink-0 mt-1" />
      <div>
        <span className="font-bold uppercase tracking-widest text-[11px] block mb-1 text-suply-black/50">{lang === "es" ? "El resultado" : "The outcome"}</span>
        <p className="text-[15px] md:text-base font-medium leading-relaxed text-suply-black">{children}</p>
      </div>
    </div>
  );
}

export default function HowItWorksPage() {
  const { lang } = useLang();
  const es = lang === "es";
  const L = useCallback((en: string, esStr: string) => (es ? esStr : en), [es]);
  const CARGO_SPECS = es ? CARGO_SPECS_ES : CARGO_SPECS_EN;
  const homeHref = es ? "/es" : "/";

  const [currentSceneIdx, setCurrentSceneIdx] = useState(0);
  const [cargo, setCargo] = useState<CargoType>(null);
  const [introHeroImage] = useState(() => {
    const images = ["/pexels-kelly-6572479.jpg", "/cargopl1.webp"];
    return images[Math.floor(Math.random() * images.length)];
  });
  const [direction, setDirection] = useState(1);
  const advanceTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const mainRef = React.useRef<HTMLElement | null>(null);

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [currentSceneIdx]);

  useEffect(() => {
    return () => {
      if (advanceTimer.current) clearTimeout(advanceTimer.current);
    };
  }, []);

  const currentScene = SCENES[currentSceneIdx];

  const goNext = useCallback(() => {
    setDirection(1);
    setCurrentSceneIdx(prev => Math.min(prev + 1, SCENES.length - 1));
  }, []);

  const goPrev = useCallback(() => {
    setDirection(-1);
    setCurrentSceneIdx(prev => Math.max(prev - 1, 0));
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goNext, goPrev]);

  // Swipe handlers
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(null);
  const [touchEnd, setTouchEnd] = useState<{ x: number; y: number } | null>(null);
  const minSwipeDistance = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest("button, a, input, [data-no-swipe]")) {
      setTouchStart(null);
      setTouchEnd(null);
      return;
    }
    setTouchEnd(null);
    setTouchStart({ x: e.targetTouches[0].clientX, y: e.targetTouches[0].clientY });
  };
  const onTouchMove = (e: React.TouchEvent) => {
    if (!touchStart) return;
    setTouchEnd({ x: e.targetTouches[0].clientX, y: e.targetTouches[0].clientY });
  };
  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const dx = touchStart.x - touchEnd.x;
    const dy = touchStart.y - touchEnd.y;
    // Only navigate when horizontal intent clearly dominates
    if (Math.abs(dx) < minSwipeDistance || Math.abs(dx) <= Math.abs(dy) * 1.5) return;
    if (dx > 0) goNext();
    else goPrev();
  };

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 50 : -50,
      opacity: 0,
      scale: 0.98
    }),
    center: {
      z: 0,
      x: 0,
      opacity: 1,
      scale: 1
    },
    exit: (direction: number) => ({
      x: direction < 0 ? 50 : -50,
      opacity: 0,
      scale: 0.98
    })
  };

  const spec = cargo ? CARGO_SPECS[cargo] : null;
  const isAir = spec?.mode === "air";

  return (
    <div 
      className="fixed inset-0 bg-suply-off-white text-suply-black overflow-hidden flex flex-col font-sans"
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      <div className="hero-grain" />

      {/* Progress Bar */}
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-suply-black/5 z-50 flex">
        {SCENES.map((scene, idx) => (
          <div 
            key={scene} 
            className="flex-1 border-r border-suply-black/10 last:border-0 h-full relative"
          >
            {idx <= currentSceneIdx && (
              <motion.div 
                className="absolute inset-0 bg-suply-mint"
                initial={idx === currentSceneIdx ? { scaleX: 0, transformOrigin: "left" } : { scaleX: 1 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.4 }}
              />
            )}
          </div>
        ))}
      </div>

      {/* Navigation Top Bar */}
      <header className="absolute top-6 left-6 right-6 z-50 flex justify-between items-center mix-blend-difference text-white">
        <Link href={homeHref} className="hover:opacity-70 transition-opacity">
          <img src="/logo_white (1).png" alt="Suply" className="h-[28px] w-auto" />
        </Link>
        <div className="flex items-center gap-4">
          <button 
            onClick={goPrev} 
            disabled={currentSceneIdx === 0}
            aria-label={L("Previous step", "Paso anterior")}
            className="p-2 rounded-full hover:bg-white/10 disabled:opacity-30 transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <span className="font-sans text-sm font-medium tracking-widest uppercase opacity-80">
            {currentSceneIdx + 1} / {SCENES.length}
          </span>
          <button 
            onClick={goNext} 
            disabled={currentSceneIdx === SCENES.length - 1}
            aria-label={L("Next step", "Paso siguiente")}
            className="p-2 rounded-full hover:bg-white/10 disabled:opacity-30 transition-colors"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main ref={mainRef} className="flex-1 relative z-10 flex px-6 pb-16 pt-24 md:px-12 md:pb-12 lg:px-24 lg:pb-16 h-full min-h-0 overflow-y-auto">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={currentScene}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-5xl m-auto"
          >
            
            {currentScene === "intro" && (
              <div className="grid md:grid-cols-2 gap-12 lg:gap-24 items-center">
                <div>
                  <h1 className="text-[44px] md:text-[64px] lg:text-[84px] leading-[0.9] font-display uppercase tracking-[-0.02em] mb-5">
                    {es ? <>Resultados.<br />No más<br />paneles.</> : <>Outcomes.<br />Not more<br />dashboards.</>}
                  </h1>
                  <p className="text-lg md:text-xl leading-relaxed text-suply-black/80 font-medium mb-5">
                    {L(
                      "We are not a sensor company. We are not a tracking company. Sensors and tracking are inputs. What we sell is the judgment layer that answers four questions:",
                      "No somos una empresa de sensores. No somos una empresa de tracking. Los sensores y el tracking son insumos. Lo que vendemos es la capa de juicio que responde cuatro preguntas:"
                    )}
                  </p>
                  <div className="grid grid-cols-2 gap-2 mb-6 max-w-md">
                    {(es
                      ? ["¿Qué salió mal?", "¿Dónde ocurrió?", "¿Por qué importa?", "¿Quién cobra?"]
                      : ["What went wrong?", "Where did it happen?", "Why does it matter?", "Who gets paid?"]
                    ).map((q, i) => (
                      <motion.div
                        key={q}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 + i * 0.12 }}
                        className="bg-white border border-black/5 rounded-xl px-4 py-3 text-sm font-bold"
                      >
                        {q}
                      </motion.div>
                    ))}
                  </div>
                  <p className="text-[15px] leading-relaxed text-suply-black/70 mb-6 max-w-md">
                    {L(
                      "How does Suply work? A single-use sensor travels with the cargo and records temperature, humidity and shock continuously. The platform judges the data against 120+ commodity profiles, tags every excursion to a journey phase and custodian, and issues a signed verdict — in a $430–500B cold chain market losing 526Mt of food a year.",
                      "¿Cómo funciona Suply? Un sensor de un solo uso viaja con la carga y registra temperatura, humedad e impactos de forma continua. La plataforma juzga los datos contra más de 120 perfiles de producto, etiqueta cada excursión con una fase del trayecto y un custodio, y emite un veredicto firmado — en un mercado de cadena de frío de $430–500B que pierde 526Mt de alimentos al año."
                    )}
                  </p>
                  <Button onClick={goNext} size="lg" className="bg-suply-black text-suply-off-white hover:bg-suply-black/80 rounded-full px-8 py-6 text-lg font-bold group">
                    {L("See How It Works", "Ver cómo funciona")} <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </div>
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="relative aspect-square rounded-[40px] overflow-hidden"
                >
                  <img src={introHeroImage} alt={L("Suply cold chain freight", "Carga de cadena de frío Suply")} className="absolute inset-0 w-full h-full object-cover object-center" />
                  <div className="hero-sun-rays opacity-50" />
                  <div className="hero-grain opacity-30" />
                </motion.div>
              </div>
            )}

            {currentScene === "picker" && (
              <div className="text-center w-full max-w-4xl mx-auto">
                <h2 className="text-[40px] md:text-[64px] font-display uppercase mb-4">{L("Choose your cargo", "Elige tu carga")}</h2>
                <p className="text-xl text-suply-black/70 mb-12">{L("Temperature means nothing without biology. What are we shipping?", "La temperatura no significa nada sin biología. ¿Qué vamos a enviar?")}</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {(["roses", "blueberries", "avocados"] as NonNullable<CargoType>[]).map((c) => (
                    <button
                      key={c}
                      onClick={() => {
                        setCargo(c);
                        if (advanceTimer.current) clearTimeout(advanceTimer.current);
                        advanceTimer.current = setTimeout(() => {
                          advanceTimer.current = null;
                          goNext();
                        }, 400);
                      }}
                      className={cn(
                        "p-8 rounded-[32px] border-2 transition-all duration-300 text-left flex flex-col items-center justify-center aspect-square",
                        cargo === c ? "border-suply-black bg-suply-black text-white" : "border-suply-black/10 bg-white hover:border-suply-black/30 hover:-translate-y-2"
                      )}
                    >
                      <span className={cn("text-xs font-bold uppercase tracking-[0.25em] mb-3 flex items-center gap-1.5", cargo === c ? "text-white/50" : "text-suply-black/40")}>
                        {CARGO_SPECS[c!].mode === "air" ? <Plane className="w-3.5 h-3.5" /> : <Ship className="w-3.5 h-3.5" />}
                        {CARGO_SPECS[c!].modeLabel}
                      </span>
                      <span className="font-display text-3xl uppercase mb-2">
                        {CARGO_SPECS[c!].name}
                      </span>
                      <span className={cn("text-sm font-medium mb-3", cargo === c ? "text-white/70" : "text-suply-black/60")}>
                        {CARGO_SPECS[c!].risk}
                      </span>
                      <span className={cn("px-3 py-1 rounded-full text-xs font-bold tracking-wider", cargo === c ? "bg-white/15 text-white" : "bg-suply-mint/30 text-suply-black")}>
                        {CARGO_SPECS[c!].temp}
                      </span>
                    </button>
                  ))}
                </div>
                {!cargo && (
                  <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-8 text-sm font-bold uppercase tracking-widest text-suply-black/40">
                    {L("Select one to continue", "Selecciona una para continuar")}
                  </motion.p>
                )}
              </div>
            )}

            {currentScene === "paths" && (
              <div className="w-full">
                <div className="max-w-3xl mb-8">
                  <Kicker>{L("Chapter 01: The Signal", "Capítulo 01: La señal")}</Kicker>
                  <h2 className="text-[36px] md:text-[56px] font-display uppercase leading-[0.9] mb-4">{es ? <>Uno vigila.<br/>Uno demuestra.</> : <>One watches.<br/>One proves.</>}</h2>
                  <p className="text-lg md:text-xl text-suply-black/80">
                    {L(
                      "Every shipment carries an Echo, a matchbox-sized sensor that just broadcasts. From there, two paths work together.",
                      "Cada envío lleva un Echo, un sensor del tamaño de una caja de fósforos que simplemente transmite. A partir de ahí, dos caminos trabajan juntos."
                    )}
                  </p>
                </div>
                <div className="grid md:grid-cols-2 gap-6 max-w-4xl">
                  <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 }} className="bg-white p-8 rounded-[32px] border border-black/5">
                    <div className="w-12 h-12 bg-suply-mint/40 rounded-full flex items-center justify-center mb-6">
                      <Radio className="w-6 h-6" />
                    </div>
                    <p className="text-xs font-bold uppercase tracking-[0.25em] text-suply-black/40 mb-2">{L("The Watch", "La vigilancia")}</p>
                    <h3 className="font-display text-2xl uppercase mb-3">{L("The Suply Network", "La red Suply")}</h3>
                    <p className="text-suply-black/70">{L(
                      "120 million gateways worldwide pick up the Echo in transit. Wherever your shipment goes, something is listening. If a reading drifts, you know while there's still time to react.",
                      "120 millones de gateways en todo el mundo captan el Echo en tránsito. Vaya donde vaya tu envío, algo está escuchando. Si una lectura se desvía, lo sabes mientras aún hay tiempo para reaccionar."
                    )}</p>
                  </motion.div>
                  <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }} className="bg-suply-black text-white p-8 rounded-[32px] relative overflow-hidden">
                    <div className="hero-grain opacity-20" />
                    <div className="relative z-10">
                      <div className="w-12 h-12 bg-suply-peach text-suply-black rounded-full flex items-center justify-center mb-6">
                        <Smartphone className="w-6 h-6" />
                      </div>
                      <p className="text-xs font-bold uppercase tracking-[0.25em] text-white/40 mb-2">{L("The Proof", "La prueba")}</p>
                      <h3 className="font-display text-2xl uppercase mb-3">{L("The Arrival Scan", "El escaneo de llegada")}</h3>
                      <p className="text-white/75">{L(
                        "When the network flags something, anyone walks within range with the app and pulls the complete history straight off the device. The definitive, evidence-grade record, exactly when you need it.",
                        "Cuando la red marca algo, cualquiera se acerca con la app y descarga el historial completo directamente del dispositivo. El registro definitivo, con calidad de evidencia, justo cuando lo necesitas."
                      )}</p>
                    </div>
                  </motion.div>
                </div>
                <Outcome>
                  {L(
                    "The network watches everywhere and tells you when to look closer. You act in transit, and land holding the record a claim rests on.",
                    "La red vigila en todas partes y te dice cuándo mirar más de cerca. Actúas en tránsito y aterrizas con el registro sobre el que se sostiene un reclamo."
                  )}
                </Outcome>
              </div>
            )}

            {currentScene === "onboarding" && (
              <div className="w-full">
                <div className="max-w-3xl">
                  <Kicker>{L("Chapter 02: The Setup", "Capítulo 02: La configuración")}</Kicker>
                  <h2 className="text-[40px] md:text-[64px] font-display uppercase leading-[0.9] mb-4">{es ? <>Tres identificadores.<br/>Todo el trayecto.</> : <>Three identifiers.<br/>The whole journey.</>}</h2>
                  <p className="text-lg md:text-xl text-suply-black/80 mb-8">
                    {isAir
                      ? L(
                          "Airway bill, device ID, commodity type. That is everything we need from you. No integration, no data feed, no IT project.",
                          "Guía aérea, ID del dispositivo, tipo de producto. Eso es todo lo que necesitamos de ti. Sin integraciones, sin feeds de datos, sin proyectos de IT."
                        )
                      : L(
                          "Container number, device ID, commodity type. That is everything we need from you. No integration, no data feed, no IT project.",
                          "Número de contenedor, ID del dispositivo, tipo de producto. Eso es todo lo que necesitamos de ti. Sin integraciones, sin feeds de datos, sin proyectos de IT."
                        )}
                  </p>
                </div>
                <div className="grid md:grid-cols-3 gap-6">
                  <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }} className="bg-white p-8 rounded-3xl">
                    <div className="w-12 h-12 bg-suply-mint/30 text-suply-black rounded-full flex items-center justify-center mb-6">
                      <span className="font-display text-xl">1</span>
                    </div>
                    <h3 className="text-xl font-bold mb-2">{isAir ? L("Airway Bill", "Guía aérea") : L("Container Number", "Número de contenedor")}</h3>
                    <p className="text-suply-black/60">{isAir
                      ? L("Resolves to flight numbers and airport-to-airport tracking.", "Se resuelve en números de vuelo y tracking de aeropuerto a aeropuerto.")
                      : L("Resolves to carrier milestones and deep-sea AIS tracking.", "Se resuelve en hitos del transportista y tracking AIS de alta mar.")}</p>
                  </motion.div>
                  <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="bg-white p-8 rounded-3xl">
                    <div className="w-12 h-12 bg-suply-mint/30 text-suply-black rounded-full flex items-center justify-center mb-6">
                      <span className="font-display text-xl">2</span>
                    </div>
                    <h3 className="text-xl font-bold mb-2">{L("Device ID", "ID del dispositivo")}</h3>
                    <p className="text-suply-black/60">{L("Connects the physical Echo device to the digital twin.", "Conecta el dispositivo Echo físico con su gemelo digital.")}</p>
                  </motion.div>
                  <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }} className="bg-white p-8 rounded-3xl border-2 border-suply-black">
                    <div className="w-12 h-12 bg-suply-black text-white rounded-full flex items-center justify-center mb-6">
                      <span className="font-display text-xl">3</span>
                    </div>
                    <h3 className="text-xl font-bold mb-2">{L("Commodity Type", "Tipo de producto")}</h3>
                    <p className="font-bold text-suply-black">
                      {cargo
                        ? (es ? `Perfil de ${spec?.name} aplicado` : `${spec?.name} Profile Applied`)
                        : L("e.g. Roses, Blueberries, Avocados", "p. ej. rosas, arándanos, aguacates")}
                    </p>
                  </motion.div>
                </div>
                <div className="mt-6 bg-suply-black text-white rounded-[28px] p-6 md:p-8 relative overflow-hidden max-w-4xl">
                  <div className="hero-grain opacity-20" />
                  <div className="relative z-10">
                    <p className="font-display uppercase tracking-widest text-white/50 text-sm mb-4">{L("From those three, we reconstruct automatically:", "A partir de esos tres, reconstruimos automáticamente:")}</p>
                    <div className="flex flex-wrap gap-2">
                      {(isAir
                        ? (es
                            ? [
                                "Hitos del transportista",
                                "Tracking de vuelo, del despegue al aterrizaje",
                                "Detección de reprogramación entre vuelos",
                                "Medición de tránsito en aeropuerto y espera en pista",
                              ]
                            : [
                                "Carrier milestones",
                                "Flight tracking, departure to touchdown",
                                "Rebooking detection between flights",
                                "Airport transit and tarmac dwell measurement",
                              ])
                        : (es
                            ? [
                                "Hitos del transportista",
                                "Posiciones AIS por satélite: alta mar, no solo cerca de costa",
                                "Detección de transbordos",
                                "Medición de espera en puerto",
                              ]
                            : [
                                "Carrier milestones",
                                "Satellite AIS vessel positions: deep sea, not just near shore",
                                "Transshipment detection",
                                "Port dwell measurement",
                              ])
                      ).map((item) => (
                        <span key={item} className="px-3 py-1.5 bg-white/10 rounded-full text-xs md:text-sm font-medium">{item}</span>
                      ))}
                    </div>
                  </div>
                </div>
                <Outcome>
                  {isAir
                    ? L(
                        "The entire journey is reconstructed for you, which flight, which airport, which leg, without your team lifting a finger or connecting a single system.",
                        "Todo el trayecto se reconstruye por ti, qué vuelo, qué aeropuerto, qué tramo, sin que tu equipo mueva un dedo ni conecte un solo sistema."
                      )
                    : L(
                        "The entire journey is reconstructed for you, which vessel, which port, which leg, without your team lifting a finger or connecting a single system.",
                        "Todo el trayecto se reconstruye por ti, qué buque, qué puerto, qué tramo, sin que tu equipo mueva un dedo ni conecte un solo sistema."
                      )}
                </Outcome>
                <LearnMore>
                  {isAir
                    ? L(
                        "When your freight is rebooked onto another flight, we detect it automatically because we are already tracking that flight. That is how we identify rebookings and measure airport transit time. Satellite device connectivity, reading device data from anywhere on Earth, is on the roadmap for the next 12 to 24 months.",
                        "Cuando tu carga se reprograma en otro vuelo, lo detectamos automáticamente porque ya estamos siguiendo ese vuelo. Así identificamos reprogramaciones y medimos el tiempo de tránsito en aeropuerto. La conectividad satelital del dispositivo, leer sus datos desde cualquier punto del planeta, está en la hoja de ruta para los próximos 12 a 24 meses."
                      )
                    : L(
                        "When the carrier moves your container onto another vessel, we detect it automatically because we are already tracking that vessel. That is how we identify transshipments and measure port dwell. Satellite device connectivity, reading device data from anywhere on Earth, is on the roadmap for the next 12 to 24 months.",
                        "Cuando el transportista mueve tu contenedor a otro buque, lo detectamos automáticamente porque ya estamos siguiendo ese buque. Así identificamos transbordos y medimos la espera en puerto. La conectividad satelital del dispositivo, leer sus datos desde cualquier punto del planeta, está en la hoja de ruta para los próximos 12 a 24 meses."
                      )}
                </LearnMore>
              </div>
            )}

            {currentScene === "profile" && (
              <div className="grid md:grid-cols-2 gap-16 items-center">
                <div className="order-2 md:order-1 relative aspect-square bg-white rounded-[40px] p-8 md:p-12 shadow-sm border border-black/5 flex flex-col justify-center">
                  <div className="absolute top-6 left-6 right-6 flex justify-between items-start">
                    <span className="font-display text-sm uppercase tracking-widest text-suply-black/40">{L("Commodity Profile", "Perfil del producto")}</span>
                    <ShieldCheck className="w-6 h-6 text-suply-mint" />
                  </div>
                  <h3 className="font-display text-[48px] uppercase leading-none mb-8">{spec?.name || L("Cargo", "Carga")}</h3>
                  <div className="space-y-6">
                    <div className="flex justify-between items-end border-b border-black/10 pb-4">
                      <span className="font-bold text-lg">{L("Target Range", "Rango objetivo")}</span>
                      <span className="font-display text-2xl">{spec?.temp || "0°C - 2°C"}</span>
                    </div>
                    <div className="flex justify-between items-end border-b border-black/10 pb-4">
                      <span className="font-bold text-lg">{L("Spike Tolerance", "Tolerancia a picos")}</span>
                      <span className="font-display text-2xl">{spec?.spike || "30 min"}</span>
                    </div>
                    <div>
                      <span className="font-bold text-lg block mb-2">{L("Biology", "Biología")}</span>
                      <p className="text-suply-black/70 leading-relaxed">{spec?.biology || L("Specific biological traits dictate the alert rules.", "Los rasgos biológicos específicos dictan las reglas de alerta.")}</p>
                    </div>
                  </div>
                </div>
                <div className="order-1 md:order-2">
                  <Kicker>{L("Chapter 03: The Rulebook", "Capítulo 03: El reglamento")}</Kicker>
                  <h2 className="text-[40px] md:text-[56px] font-display uppercase leading-[0.9] mb-4">{es ? <>No todos los picos<br/>son iguales.</> : <>Not all spikes<br/>are created equal.</>}</h2>
                  <p className="text-lg md:text-xl text-suply-black/80 mb-4">
                    {L(
                      "A temperature reading on its own is meaningless. 28°C is fine for dry goods and catastrophic for live lobster. So every shipment is judged against a commodity profile: 120+ of them, across nine product categories.",
                      "Una lectura de temperatura por sí sola no significa nada. 28°C está bien para carga seca y es catastrófico para langosta viva. Por eso cada envío se juzga contra un perfil de producto: más de 120, en nueve categorías."
                    )}
                  </p>
                  <p className="text-sm font-bold uppercase tracking-widest text-suply-black/40 mb-3">{L("Each profile carries", "Cada perfil incluye")}</p>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {(es
                      ? [
                          "Setpoint del reefer",
                          "Bandas de alerta",
                          "Rango de humedad",
                          "Vida útil",
                          "Tasa de respiración",
                          "Sensibilidad al etileno",
                          "Riesgo de daño por frío",
                          "Reglas de picos y sostenidos",
                          "Specs de mar vs aire",
                        ]
                      : [
                          "Reefer setpoint",
                          "Alert bands",
                          "Humidity range",
                          "Shelf life",
                          "Respiration rate",
                          "Ethylene sensitivity",
                          "Chilling-injury risk",
                          "Spike & sustained rules",
                          "Ocean vs air specs",
                        ]
                    ).map((item) => (
                      <span key={item} className="px-3 py-1.5 bg-white border border-black/5 rounded-full text-xs md:text-sm font-medium">{item}</span>
                    ))}
                  </div>
                  <Outcome>
                    {L(
                      "When we say \"in breach\", we mean outside the thresholds this specific commodity requires, with tolerance for its biology. That is what turns readings into evidence.",
                      "Cuando decimos \"en incumplimiento\", queremos decir fuera de los umbrales que este producto específico requiere, con tolerancia para su biología. Eso es lo que convierte lecturas en evidencia."
                    )}
                  </Outcome>
                  <LearnMore>
                    {L(
                      "You can override any field if your spec is tighter than standard, or create a fully private custom profile for a novel packaging format, a proprietary blend, or a pharmaceutical product. When a shipment is created, the platform resolves its spec through a hierarchy: master profile with your overrides applied, then custom profile, then a simple fallback.",
                      "Puedes sobrescribir cualquier campo si tu spec es más estricta que la estándar, o crear un perfil personalizado totalmente privado para un formato de empaque nuevo, una mezcla propietaria o un producto farmacéutico. Cuando se crea un envío, la plataforma resuelve su spec por jerarquía: perfil maestro con tus ajustes aplicados, luego perfil personalizado, luego un respaldo simple."
                    )}
                  </LearnMore>
                </div>
              </div>
            )}

            {currentScene === "alert" && (
              <div className="w-full text-center">
                <Kicker>{L("Chapter 04: The Filter", "Capítulo 04: El filtro")}</Kicker>
                <h2 className="text-[40px] md:text-[64px] font-display uppercase leading-[0.9] mb-6">{es ? <>Solo alertas<br/>que importan</> : <>Meaningful Alerts<br/>Only</>}</h2>
                <div className="max-w-3xl mx-auto mb-10">
                  <p className="text-lg md:text-xl text-suply-black/80">
                    {L(
                      "Most platforms alert on every reading over threshold. That is noise, and noise gets ignored. Every reading we receive passes through three filters before anyone gets paged.",
                      "La mayoría de las plataformas alertan con cada lectura fuera de umbral. Eso es ruido, y el ruido se ignora. Cada lectura que recibimos pasa por tres filtros antes de que alguien reciba un aviso."
                    )}
                  </p>
                </div>
                
                <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto text-left items-stretch">
                  <div className="bg-white p-8 rounded-[32px] opacity-60 flex flex-col">
                    <h3 className="font-bold text-xl mb-2">{L("1. Defrost Cycles", "1. Ciclos de descongelamiento")}</h3>
                    <p className="text-suply-black/70 mb-6">{L(
                      "Below-minimum readings within 2.5°C of the floor, lasting under 60 minutes. That's the reefer's normal cooling cycle. Otherwise every frozen shipment would \"breach\" daily.",
                      "Lecturas por debajo del mínimo dentro de 2,5°C del piso, con duración menor a 60 minutos. Ese es el ciclo normal de enfriamiento del reefer. De lo contrario, cada envío congelado estaría \"en incumplimiento\" a diario."
                    )}</p>
                    <span className="mt-auto inline-flex items-center w-max px-3 py-1 bg-black/5 rounded-full text-sm font-bold uppercase tracking-wider">{L("Filtered Out", "Filtrado")}</span>
                  </div>
                  <div className="bg-white p-8 rounded-[32px] opacity-60 flex flex-col">
                    <h3 className="font-bold text-xl mb-2">{L("2. Brief Spikes", "2. Picos breves")}</h3>
                    <p className="text-suply-black/70 mb-6">{es
                      ? `Excursiones por debajo de la tolerancia a picos del producto (${spec ? spec.spike.toLowerCase() : "normalmente 30 minutos"}). Una puerta que se abre o un fallo del sensor, no una falla.`
                      : `Excursions under the commodity's spike tolerance (${spec ? spec.spike : "typically 30 minutes"}). A door opening or a sensor glitch, not a failure.`}</p>
                    <span className="mt-auto inline-flex items-center w-max px-3 py-1 bg-black/5 rounded-full text-sm font-bold uppercase tracking-wider">{L("Filtered Out", "Filtrado")}</span>
                  </div>
                  <div className="bg-suply-peach p-8 rounded-[32px] shadow-lg border border-red-500/20 flex flex-col">
                    <h3 className="font-bold text-xl mb-2">{L("3. Sustained Deviations", "3. Desviaciones sostenidas")}</h3>
                    <p className="text-suply-black/80 mb-6">{es
                      ? `Excursiones que superan el umbral sostenido (${spec ? spec.sustained.toLowerCase() : "normalmente 2 horas"}). Territorio real, material, de reclamos de alto riesgo.`
                      : `Excursions past the sustained threshold (${spec ? spec.sustained : "typically 2 hours"}). Real, material, high-risk claim territory.`}</p>
                    <span className="mt-auto inline-flex items-center gap-2 w-max px-3 py-1 bg-red-500 text-white rounded-full text-sm font-bold uppercase tracking-wider">
                      <AlertTriangle className="w-4 h-4" /> {L("Alert Sent", "Alerta enviada")}
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap justify-center gap-2 mt-6">
                  <span className="px-3 py-1.5 bg-white border border-black/5 rounded-full text-xs md:text-sm font-medium">{L("4-hour dedup: one alert per shipment breach, you already know", "Dedup de 4 horas: una alerta por incumplimiento por envío, ya lo sabes")}</span>
                  <span className="px-3 py-1.5 bg-white border border-black/5 rounded-full text-xs md:text-sm font-medium">{L("Per-recipient throttle: no one gets paged twice for the same thing", "Límite por destinatario: nadie recibe dos avisos por lo mismo")}</span>
                </div>
                <div className="max-w-2xl mx-auto flex justify-center">
                  <Outcome>
                    {L(
                      "If we send an alert, act on it. If we don't, trust that nothing warranting your attention has happened. This is where the intelligence layer earns its keep.",
                      "Si enviamos una alerta, actúa. Si no, confía en que no ha pasado nada que merezca tu atención. Aquí es donde la capa de inteligencia se gana su lugar."
                    )}
                  </Outcome>
                </div>
              </div>
            )}

            {currentScene === "phase" && (
              <div className="grid md:grid-cols-2 gap-16 items-center">
                <div>
                  <Kicker>{L("Chapter 05: The Map", "Capítulo 05: El mapa")}</Kicker>
                  <h2 className="text-[40px] md:text-[56px] font-display uppercase leading-[0.9] mb-4">{es ? <>Dónde ocurrió<br/>lo cambia todo.</> : <>Where it happened<br/>changes everything.</>}</h2>
                  <p className="text-lg md:text-xl text-suply-black/80 mb-6">
                    {L(
                      "Every journey is split into a formal phase model, and every excursion is tagged to the phase it happened in, because a 6°C spike in Houston in July with 38°C ambient is not the same event as an identical spike in Rotterdam in November.",
                      "Cada trayecto se divide en un modelo formal de fases, y cada excursión se etiqueta con la fase en la que ocurrió, porque un pico de 6°C en Houston en julio con 38°C de ambiente no es el mismo evento que un pico idéntico en Róterdam en noviembre."
                    )}
                  </p>
                  <div className="space-y-3">
                    {((isAir
                      ? (es
                          ? [
                              ["Aeropuerto de origen", "De la creación al despegue del primer vuelo", false],
                              ["Tramo de vuelo", "Mientras está confirmado a bordo de un vuelo identificado", false],
                              ["Tránsito en aeropuerto", "Entre vuelos, en pista y en terminales de carga. Aquí se esconden la mayoría de las excursiones.", true],
                              ["Post-llegada", "Se excluye automáticamente del veredicto. Lo que pasa después de la entrega es problema del receptor. Viene de fábrica, no es un ajuste.", false],
                            ]
                          : [
                              ["Origin Airport", "Creation to wheels-up on the first flight", false],
                              ["Flight Leg", "While confirmed aboard a named flight", false],
                              ["Airport Transit", "Between flights, on the tarmac and in cargo terminals. This is where most excursions hide.", true],
                              ["Post-Arrival", "Automatically excluded from the verdict. What happens after delivery is the receiver's problem. Baked in, not a setting.", false],
                            ])
                      : (es
                          ? [
                              ["Puerto de origen", "De la creación a la primera salida confirmada", false],
                              ["Tramo de buque", "Mientras está confirmado a bordo de un buque identificado", false],
                              ["Espera en puerto", "Durante el transbordo entre tramos. Aquí se esconden la mayoría de las excursiones.", true],
                              ["Post-llegada", "Se excluye automáticamente del veredicto. Lo que pasa después de la entrega es problema del receptor. Viene de fábrica, no es un ajuste.", false],
                            ]
                          : [
                              ["Origin Port", "Creation to first confirmed departure", false],
                              ["Vessel Leg", "While confirmed aboard a named vessel", false],
                              ["Port Dwell", "During transshipment between legs. This is where most excursions hide.", true],
                              ["Post-Arrival", "Automatically excluded from the verdict. What happens after delivery is the receiver's problem. Baked in, not a setting.", false],
                            ])) as [string, string, boolean][]).map(([name, desc, highlight]) => (
                      <div key={name} className={cn("flex items-center gap-4 p-4 rounded-2xl", highlight ? "bg-suply-peach" : "bg-white")}>
                        <MapPin className="text-suply-black w-5 h-5 shrink-0" />
                        <div>
                          <p className="font-bold text-sm uppercase tracking-wider">{name}</p>
                          <p className="text-suply-black/60 text-sm">{desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <Outcome>
                    {L(
                      "Every excursion is placed at sea, in a port, or on the tarmac, then cross-referenced against our ports database and enriched with ambient weather. That placement is what determines who is responsible.",
                      "Cada excursión se ubica en el mar, en un puerto o en la pista, luego se cruza con nuestra base de datos de puertos y se enriquece con el clima ambiente. Esa ubicación es lo que determina quién es responsable."
                    )}
                  </Outcome>
                  <LearnMore>
                    {isAir
                      ? L(
                          "Phases are computed automatically from carrier milestones and live flight tracking, so we know which flight your freight is on at any point and when it moves between them. Every GPS check-in is checked against our ports and airports database, so we know whether the device is somewhere expected. For ocean freight the phases are origin port, vessel leg, port dwell, and post-arrival.",
                          "Las fases se calculan automáticamente a partir de los hitos del transportista y el tracking de vuelos en vivo, así que sabemos en qué vuelo va tu carga en cada momento y cuándo se mueve entre ellos. Cada registro GPS se verifica contra nuestra base de datos de puertos y aeropuertos, así que sabemos si el dispositivo está en un lugar esperado. Para carga marítima las fases son puerto de origen, tramo de buque, espera en puerto y post-llegada."
                        )
                      : L(
                          "Phases are computed automatically from carrier milestones and our own satellite-AIS vessel tracking, so we know which vessel your container is on at any point and when it moves between them. Every GPS check-in is checked against our ports and airports database, so we know whether the device is somewhere expected. For air freight the phases are origin airport, flight leg, airport transit, and post-arrival.",
                          "Las fases se calculan automáticamente a partir de los hitos del transportista y nuestro propio tracking AIS satelital de buques, así que sabemos en qué buque va tu contenedor en cada momento y cuándo se mueve entre ellos. Cada registro GPS se verifica contra nuestra base de datos de puertos y aeropuertos, así que sabemos si el dispositivo está en un lugar esperado. Para carga aérea las fases son aeropuerto de origen, tramo de vuelo, tránsito en aeropuerto y post-llegada."
                        )}
                  </LearnMore>
                </div>
                <div className="relative aspect-[4/3] bg-suply-black text-white rounded-[40px] p-8 overflow-hidden flex flex-col justify-between">
                  <div className="hero-grain opacity-20" />
                  <div className="flex justify-between items-center relative z-10">
                    <span className="font-display uppercase tracking-widest text-white/50">{L("Phase Model", "Modelo de fases")}</span>
                    <span className="px-3 py-1 bg-white/10 rounded-full text-xs font-bold uppercase tracking-wider">{isAir ? L("Air Freight", "Carga aérea") : L("Ocean Freight", "Carga marítima")}</span>
                  </div>
                  <div className="relative z-10 space-y-6 mt-12">
                    <div className="h-1 w-full bg-white/10 rounded-full relative">
                      <div className="absolute top-0 left-[20%] right-[40%] h-full bg-suply-peach rounded-full" />
                      {/* Nodes */}
                      <div className="absolute top-1/2 left-[20%] -translate-y-1/2 w-3 h-3 bg-white rounded-full" />
                      <div className="absolute top-1/2 left-[60%] -translate-y-1/2 w-4 h-4 bg-suply-peach rounded-full shadow-[0_0_15px_rgba(255,180,150,0.5)] border-2 border-white" />
                    </div>
                    <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-white/50">
                      <span>{L("Origin", "Origen")}</span>
                      <span className="text-suply-peach">{isAir ? L("Airport transit", "Tránsito en aeropuerto") : L("Transshipment", "Transbordo")}</span>
                      <span>{L("Arrival", "Llegada")}</span>
                    </div>
                    <p className="text-2xl font-display uppercase text-suply-peach mt-8">{isAir
                      ? L("Excursion detected during airport transit.", "Excursión detectada durante el tránsito en aeropuerto.")
                      : L("Excursion detected during port dwell.", "Excursión detectada durante la espera en puerto.")}</p>
                  </div>
                </div>
              </div>
            )}

            {currentScene === "verdict" && (
              <div className="w-full text-center">
                <Kicker>{L("Chapter 06: The Judgment", "Capítulo 06: El juicio")}</Kicker>
                <h2 className="text-[48px] md:text-[72px] font-display uppercase leading-[0.9] mb-4">{L("The Verdict", "El veredicto")}</h2>
                <p className="text-lg md:text-xl text-suply-black/80 max-w-3xl mx-auto mb-10">
                  {L(
                    "Three levels, precisely defined, computed automatically from the data. No one at Suply decides it.",
                    "Tres niveles, definidos con precisión, calculados automáticamente a partir de los datos. Nadie en Suply lo decide."
                  )}
                </p>
                <div className="grid md:grid-cols-3 gap-6 text-left max-w-5xl mx-auto">
                  <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }} className="bg-white p-8 rounded-[32px] border border-black/5">
                    <div className="w-12 h-12 bg-suply-mint text-suply-black rounded-full flex items-center justify-center mb-6">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <h3 className="font-display text-3xl uppercase mb-2">{L("In Spec", "En spec")}</h3>
                    <p className="text-suply-black/70">{L(
                      "No excursions survived the noise filter. Shipment arrived exactly as intended.",
                      "Ninguna excursión sobrevivió al filtro de ruido. El envío llegó exactamente como debía."
                    )}</p>
                  </motion.div>
                  <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="bg-white p-8 rounded-[32px] border border-black/5">
                    <div className="w-12 h-12 bg-suply-cream text-suply-black rounded-full flex items-center justify-center mb-6">
                      <AlertOctagon className="w-6 h-6" />
                    </div>
                    <h3 className="font-display text-3xl uppercase mb-2">{L("Borderline", "Al límite")}</h3>
                    <p className="text-suply-black/70">{L(
                      "At least one real excursion, but every one was spike-only, under 30 minutes each. Inspect on receipt.",
                      "Al menos una excursión real, pero todas fueron solo picos, de menos de 30 minutos cada una. Inspecciona al recibir."
                    )}</p>
                  </motion.div>
                  <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }} className="bg-suply-black text-white p-8 rounded-[32px] shadow-xl relative overflow-hidden">
                    <div className="hero-grain opacity-20" />
                    <div className="relative z-10">
                      <div className="w-12 h-12 bg-suply-peach text-suply-black rounded-full flex items-center justify-center mb-6">
                        <AlertTriangle className="w-6 h-6" />
                      </div>
                      <h3 className="font-display text-3xl text-suply-peach uppercase mb-2">{L("Compromised", "Comprometido")}</h3>
                      <p className="text-white/80">{L(
                        "Any excursion of 30 minutes or more, or one that ended without temperature ever recovering into range.",
                        "Cualquier excursión de 30 minutos o más, o una que terminó sin que la temperatura volviera nunca al rango."
                      )}</p>
                    </div>
                  </motion.div>
                </div>
                <div className="max-w-2xl mx-auto flex justify-center">
                  <Outcome>
                    {L(
                      "You, your counterparty, and your insurer all read the same verdict, computed the same way, from the same data. Nothing to argue about.",
                      "Tú, tu contraparte y tu asegurador leen el mismo veredicto, calculado de la misma forma, con los mismos datos. No hay nada que discutir."
                    )}
                  </Outcome>
                </div>
                <div className="max-w-3xl mx-auto text-left flex justify-center">
                  <LearnMore>
                    {L(
                      "For pallets or reefer containers with multiple devices, device verdicts roll up: by default the worst-performing device sets the unit verdict, and the overall shipment verdict is the worst of its units. This is tunable for high-density deployments.",
                      "Para pallets o contenedores reefer con varios dispositivos, los veredictos se consolidan: por defecto el dispositivo con peor desempeño define el veredicto de la unidad, y el veredicto general del envío es el peor de sus unidades. Esto es ajustable para despliegues de alta densidad."
                    )}
                  </LearnMore>
                </div>
              </div>
            )}

            {currentScene === "report" && (
              <div className="grid md:grid-cols-2 gap-16 items-center">
                <div className="relative">
                  <div className="aspect-[3/4] bg-white rounded-[24px] shadow-2xl border border-black/10 p-8 flex flex-col">
                    <div className="flex justify-between items-center border-b-2 border-suply-black pb-4 mb-6">
                      <span className="font-display text-2xl uppercase">{L("Suply Report", "Informe Suply")}</span>
                      <FileText className="w-6 h-6" />
                    </div>
                    <div className="space-y-4 mb-8">
                      <div className="h-4 w-1/3 bg-black/10 rounded-full" />
                      <div className="h-4 w-1/2 bg-black/10 rounded-full" />
                    </div>
                    <div className="bg-suply-mint/20 p-6 rounded-xl border border-suply-mint mb-8">
                      <span className="font-bold uppercase tracking-widest text-xs block mb-2">{L("Verdict", "Veredicto")}</span>
                      <span className="font-display text-4xl uppercase text-suply-black">{L("In Spec", "En spec")}</span>
                    </div>
                    <div className="space-y-3 mt-auto">
                      <div className="h-3 w-full bg-black/5 rounded-full" />
                      <div className="h-3 w-5/6 bg-black/5 rounded-full" />
                      <div className="h-3 w-4/6 bg-black/5 rounded-full" />
                    </div>
                  </div>
                  <motion.div 
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.5, type: "spring" }}
                    className="absolute -bottom-8 -right-8 bg-suply-black text-white p-6 rounded-[24px] max-w-[280px] shadow-xl"
                  >
                    <p className="font-bold text-sm mb-2">{L("AI Observations", "Observaciones de IA")}</p>
                    <p className="text-xs text-white/70">{L(
                      "\"Temperature held well for 95% of the journey. Minor spike at origin port consistent with normal reefer defrost cycle.\"",
                      "\"La temperatura se mantuvo bien durante el 95% del trayecto. Pico menor en el puerto de origen consistente con un ciclo normal de descongelamiento del reefer.\""
                    )}</p>
                  </motion.div>
                </div>
                <div>
                  <Kicker>{L("Chapter 07: The Evidence", "Capítulo 07: La evidencia")}</Kicker>
                  <h2 className="text-[40px] md:text-[56px] font-display uppercase leading-[0.9] mb-4">{es ? <>La evidencia<br/>que tu asegurador necesita.</> : <>The evidence<br/>your insurer needs.</>}</h2>
                  <p className="text-lg md:text-xl text-suply-black/80 mb-4">
                    {L(
                      "One PDF, designed for professional use. The document you send to your insurer, claims adjuster, auditor, or quality team.",
                      "Un solo PDF, diseñado para uso profesional. El documento que envías a tu asegurador, ajustador de reclamos, auditor o equipo de calidad."
                    )}
                  </p>
                  <p className="text-sm font-bold uppercase tracking-widest text-suply-black/40 mb-3">{L("Inside every report", "Dentro de cada informe")}</p>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {(es
                      ? [
                          "Historial completo de lecturas, cada dispositivo",
                          "Línea de tiempo de hitos del transportista",
                          isAir ? "Posiciones de vuelo" : "Posiciones del buque",
                          "Clima ambiente en cada evento",
                          "Observaciones de IA: hallazgos vs contraevidencia",
                          "Línea de tiempo del trayecto con marcadores de excursiones",
                          "Exportación CSV",
                        ]
                      : [
                          "Full readings history, every device",
                          "Carrier milestone timeline",
                          isAir ? "Flight positions" : "Vessel positions",
                          "Ambient weather at each event",
                          "AI observations: findings vs counter-evidence",
                          "Journey timeline with excursion markers",
                          "CSV export",
                        ]
                    ).map((item) => (
                      <span key={item} className="px-3 py-1.5 bg-white border border-black/5 rounded-full text-xs md:text-sm font-medium">{item}</span>
                    ))}
                  </div>
                  <Outcome>
                    {L(
                      "You don't have to explain the data. The report makes the case for you, and the counter-evidence keeps it honest, so the other side trusts it too.",
                      "No tienes que explicar los datos. El informe presenta el caso por ti, y la contraevidencia lo mantiene honesto, así la otra parte también confía en él."
                    )}
                  </Outcome>
                  <LearnMore>
                    {es
                      ? `La IA recibe la spec resuelta, las métricas de excursión, la clasificación de patrones, el contexto de fase y la posición y velocidad ${isAir ? "del vuelo" : "del buque"}. Tiene instrucciones de mantener un lenguaje mesurado, evitar recomendar acciones y nunca afirmar daño como un hecho salvo que los datos lo justifiquen claramente. La contraevidencia, como temperaturas que se mantuvieron el 95% del trayecto, se señala de forma explícita.`
                      : <>The AI is given the resolved spec, excursion metrics, pattern classification, phase context, and {isAir ? "flight" : "vessel"} position and speed. It is instructed to keep language measured, to avoid recommending actions, and to never state damage as fact unless the data clearly warrants it. Counter-evidence, like temperatures holding for 95% of the journey, is called out explicitly.</>}
                  </LearnMore>
                </div>
              </div>
            )}

            {currentScene === "cta" && (
              <div className="text-center w-full max-w-4xl mx-auto">
                <div className="w-24 h-24 bg-suply-black text-white rounded-[32px] mx-auto flex items-center justify-center mb-8">
                  <ShieldCheck className="w-10 h-10" />
                </div>
                <h2 className="text-[56px] md:text-[96px] font-display uppercase leading-[0.9] mb-8">{es ? <>La imagen,<br/>no el ruido.</> : <>The Picture,<br/>Not The Noise.</>}</h2>
                <p className="text-xl md:text-2xl text-suply-black/80 mb-4">
                  {L(
                    "The cold chain loses tens of billions a year, not because data isn't captured, but because it lands as a PDF in an archive, disconnected from the decisions that need it. Excursions get filed, not resolved.",
                    "La cadena de frío pierde decenas de miles de millones al año, no porque los datos no se capturen, sino porque terminan como un PDF en un archivo, desconectados de las decisiones que los necesitan. Las excursiones se archivan, no se resuelven."
                  )}
                </p>
                <p className="text-lg md:text-xl font-bold text-suply-black mb-12">
                  {L(
                    "We give every party the same evidence-grade record of what happened, when, where, and why it matters.",
                    "Le damos a cada parte el mismo registro con calidad de evidencia de qué pasó, cuándo, dónde y por qué importa."
                  )}
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button onClick={openCal} size="lg" className="bg-suply-black text-suply-off-white hover:bg-suply-black/80 rounded-full px-12 py-8 text-xl font-bold">
                    {L("Talk to us", "Habla con nosotros")} <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                  <Button asChild size="lg" variant="outline" className="border-suply-black text-suply-black hover:bg-suply-black/5 rounded-full px-12 py-8 text-xl font-bold bg-transparent">
                    <Link href={homeHref}>{L("Back to Home", "Volver al inicio")}</Link>
                  </Button>
                </div>
              </div>
            )}

          </motion.div>
        </AnimatePresence>
      </main>
      
      {/* Desktop Edge Navigation */}
      <button
        onClick={goPrev}
        disabled={currentSceneIdx === 0}
        aria-label={L("Previous step", "Paso anterior")}
        className="hidden md:flex fixed left-5 lg:left-8 top-1/2 -translate-y-1/2 z-40 w-14 h-14 rounded-full bg-suply-black text-white items-center justify-center shadow-lg hover:scale-110 transition-transform disabled:opacity-0 disabled:pointer-events-none"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      <button
        onClick={goNext}
        disabled={currentSceneIdx === SCENES.length - 1}
        aria-label={L("Next step", "Paso siguiente")}
        className="hidden md:flex fixed right-5 lg:right-8 top-1/2 -translate-y-1/2 z-40 w-14 h-14 rounded-full bg-suply-black text-white items-center justify-center shadow-lg hover:scale-110 transition-transform disabled:opacity-0 disabled:pointer-events-none"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      {/* Mobile Swipe Hint */}
      <div className="absolute bottom-8 left-0 right-0 text-center md:hidden text-suply-black/40 text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2">
        <ArrowLeft className="w-3 h-3" /> {L("Swipe", "Desliza")} <ArrowRight className="w-3 h-3" />
      </div>
    </div>
  );
}
