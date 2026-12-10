import React, { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Helmet } from "react-helmet-async";
import { useLang } from "../i18n/LangContext";
import { routeMeta } from "../routeMeta";
import { shipmentIntelligenceSchema } from "../lib/shipmentIntelligenceSchema";

const PRODUCT_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "Product",
  name: "Suply Cold Chain Monitor",
  brand: { "@type": "Brand", name: "Suply" },
  description:
    "A single-use IoT environmental monitoring device that records temperature, humidity, and shock data throughout a shipment's journey. Data is transmitted through a global sensor network and presented as a signed digital record, including automatic excursion detection, carrier performance analytics, and a ready-to-file claim pack.",
  category: "Cold Chain Monitoring",
};

function HomeHelmet() {
  const { lang } = useLang();
  const m = routeMeta[lang === "es" ? "/es" : "/"];
  return (
    <Helmet>
      <html lang={m.lang} />
      <title>{m.title}</title>
      {m.description && <meta name="description" content={m.description} />}
      <link rel="canonical" href={m.canonical} />
      <link rel="alternate" hrefLang="en" href="https://suply.co/" />
      <link rel="alternate" hrefLang="es" href="https://suply.co/es" />
      <link rel="alternate" hrefLang="x-default" href="https://suply.co/" />
      <meta property="og:title" content={m.ogTitle} />
      {m.ogDescription && <meta property="og:description" content={m.ogDescription} />}
      <meta property="og:url" content={m.ogUrl} />
      <meta property="og:locale" content={m.ogLocale} />
      <meta name="twitter:title" content={m.ogTitle} />
      {m.ogDescription && <meta name="twitter:description" content={m.ogDescription} />}
      <script type="application/ld+json">{JSON.stringify(PRODUCT_SCHEMA)}</script>
      <script type="application/ld+json">{JSON.stringify(shipmentIntelligenceSchema(lang))}</script>
    </Helmet>
  );
}

const CAL_LINK = "suply/30min";
// Temporarily hidden at the user's request; keep the section available to restore.
const SHOW_DEVICE_NETWORK = false;
// Retained for a possible future return to the homepage.
const SHOW_VISIBILITY_OBJECTIONS = false;
// Hidden at the user's request; retain the full report section for later.
const SHOW_OUTPUTS_REPORT = false;
function openCal() {
  const cal = (window as unknown as Record<string, unknown>)["Cal"] as
    | ({ ns: Record<string, (...a: unknown[]) => void> } & ((...a: unknown[]) => void))
    | undefined;
  cal?.ns?.["30min"]?.("modal", { calLink: CAL_LINK });
}

import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import { Ship, Package, Truck, Clock, Repeat2, Thermometer, AlertTriangle, Plane, FileText, GitMerge } from "lucide-react";
import { useLocation } from "wouter";
import { SavingsCalculator } from "../components/SavingsCalculator";
import { PersonalisedSavings } from "../savings/PersonalisedSavings";
import { ConnectedRecord } from "../components/ConnectedRecord";
import { ArrivalReport } from "../components/ArrivalReport";
import { TransportCards } from "../components/TransportCards";
import { LocationJourney } from "../components/LocationJourney";
import { ShipmentStory } from "../components/ShipmentStory";
import { ProductMarquee } from "../components/ProductMarquee";
import { CarrierMarquee } from "../components/CarrierMarquee";
import { CustomerStories } from "../components/CustomerStories";
import { AgentResponsePanel, AiStackStrip } from "../components/AgentResponsePanel";
import { PersonalisationProvider, usePersonalisation } from "../personalisation/PersonalisationContext";
import { PersonaliseEntry } from "../personalisation/PersonaliseHero";
import { ShipmentExplorer, explorerHeadline } from "../personalisation/ShipmentExplorer";
import {
  ChallengesBody,
  PersonalisedCta,
  PersonalisedProduct,
  challengesHeadline,
  openCalWithNotes,
} from "../personalisation/PersonalisedSections";
import { enquiryLine, heroHeadline, heroSub } from "../personalisation/labels";
import { PERSONALISE_COPY } from "../personalisation/copy";

function RotatingHeadline({ anyWord, words }: { anyWord: string; words: string[] }) {
  const [idx, setIdx] = React.useState(0);
  React.useEffect(() => {
    const id = setInterval(() => setIdx((i) => (i + 1) % words.length), 2200);
    return () => clearInterval(id);
  }, [words.length]);

  return (
    <h2 className="mb-6 max-w-[1000px] !text-[56px] sm:!text-[64px] lg:!text-[96px]">
      <span className="block">{anyWord}</span>
      <span className="block relative overflow-hidden" style={{ height: "1em" }} aria-live="polite">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={words[idx]}
            className="block"
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            exit={{ y: "-100%", opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
          >
            {words[idx]}
          </motion.span>
        </AnimatePresence>
      </span>
    </h2>
  );
}

function DeviceSection() {
  const { t } = useLang();
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end end"],
  });
  const slideY = useTransform(scrollYProgress, [0, 0.55], ["100%", "0%"]);

  return (
    <section
      ref={sectionRef}
      className="w-full bg-suply-black overflow-hidden relative"
      style={{ minHeight: "520px" }}
    >
      <div className="max-w-[1280px] mx-auto px-[32px] md:px-[48px] lg:px-[80px] pt-[80px] lg:pt-[120px] pb-0 relative z-10">
        <FadeUp>
          <span className="section-label block mb-6 text-suply-white/50">{t.device.label}</span>
          <h2 className="mb-5 !text-[40px] sm:!text-[56px] lg:!text-[72px] max-w-[480px] lg:max-w-[560px] !text-suply-white">
            {t.device.headline}
          </h2>
          <p className="text-suply-white/65 max-w-[480px] text-[15px] lg:text-[17px] leading-[1.7] mb-6">
            {t.device.p1}
          </p>
          <p className="font-display font-extrabold text-[28px] lg:text-[36px] uppercase text-suply-white max-w-[480px] leading-[1.1] mb-6 whitespace-pre-line">
            {t.device.p2}
          </p>
          <p className="text-suply-white/65 max-w-[480px] text-[15px] lg:text-[17px] leading-[1.7] mb-8">
            {t.device.p3}<br />{t.device.p4}
          </p>
          {/* Mobile image — in document flow, no overlap possible */}
          <div className="lg:hidden flex justify-center mt-10 mb-0">
            <img
              src="/handecho.webp"
              alt="Suply Eco tracker"
              className="h-[300px] sm:h-[400px] w-auto object-contain pointer-events-none select-none block"
            />
          </div>
          <div className="hidden lg:block lg:pb-[80px]" />
        </FadeUp>
      </div>
      {/* Desktop image — absolutely positioned with scroll animation */}
      <motion.div
        style={{ y: slideY }}
        className="hidden lg:block absolute bottom-0 right-[10%]"
      >
        <img
          src="/handecho.webp"
          alt="Suply Eco tracker"
          className="h-[580px] w-auto object-contain pointer-events-none select-none block"
        />
      </motion.div>
    </section>
  );
}

const FadeUp = ({ children, delay = 0, className = "" }: { children: React.ReactNode, delay?: number, className?: string }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0 }}
    transition={{ duration: 0.5, ease: "easeOut", delay }}
    className={className}
  >
    {children}
  </motion.div>
);

type BtnProps = { children: React.ReactNode; className?: string; href?: string; onClick?: () => void; };

const ButtonPrimary = ({ children, className = "", href, onClick }: BtnProps) => {
  const baseClasses = "inline-flex items-center justify-center bg-suply-black text-suply-white rounded-[8px] px-[28px] py-[14px] font-sans text-[15px] font-medium transition-transform duration-200 hover:scale-[0.98] cursor-pointer";
  if (href) return <a href={href} className={`${baseClasses} ${className}`}>{children}</a>;
  return <button onClick={onClick} className={`${baseClasses} ${className}`}>{children}</button>;
};

const ButtonInverted = ({ children, className = "", href, onClick }: BtnProps) => {
  const baseClasses = "inline-flex items-center justify-center bg-suply-white text-suply-black rounded-[8px] px-[28px] py-[14px] font-sans text-[15px] font-medium transition-transform duration-200 hover:scale-[0.98] cursor-pointer";
  if (href) return <a href={href} className={`${baseClasses} ${className}`}>{children}</a>;
  return <button onClick={onClick} className={`${baseClasses} ${className}`}>{children}</button>;
};

const ButtonTransparent = ({ children, className = "", href, onClick }: BtnProps) => {
  const baseClasses = "inline-flex items-center justify-center bg-transparent border border-suply-white text-suply-white rounded-[8px] px-[28px] py-[14px] font-sans text-[15px] font-medium transition-transform duration-200 hover:scale-[0.98] cursor-pointer";
  if (href) return <a href={href} className={`${baseClasses} ${className}`}>{children}</a>;
  return <button onClick={onClick} className={`${baseClasses} ${className}`}>{children}</button>;
};

export default function Home() {
  return (
    <PersonalisationProvider>
      <HomeContent />
    </PersonalisationProvider>
  );
}

function HomeContent() {
  const { t, lang } = useLang();
  // Tailored view once a company profile (or manual choice) is applied.
  const { view } = usePersonalisation();
  // Booking from a tailored page carries company, commodity and lane into Cal's notes.
  const talk = () => (view ? openCalWithNotes(PERSONALISE_COPY[lang].cta.notes(enquiryLine(view, lang))) : openCal());
  const [, navigate] = useLocation();
  const [scrolled, setScrolled] = React.useState(false);
  const [calcOpen, setCalcOpen] = React.useState(false);
  // On a tailored page the calculator is already in the page, prefilled; elsewhere it opens as a dialog.
  const calc = () => {
    const inline = view ? document.getElementById("savings") : null;
    if (inline) inline.scrollIntoView({ behavior: "smooth", block: "start" });
    else setCalcOpen(true);
  };
  const [deviceModal, setDeviceModal] = useState<{ title: string; tagline: string; paras: string[] } | null>(null);

  React.useEffect(() => {
    if (!deviceModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDeviceModal(null);
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [deviceModal]);
  const [intelMode, setIntelMode] = useState<'ocean' | 'air'>('ocean');
  React.useEffect(() => {
    if (view) setIntelMode(view.mode === "air" ? "air" : "ocean");
  }, [view?.mode]);
  const intelMonitorIcons = intelMode === "ocean"
    ? [Ship, Package, Truck, Clock, Repeat2, Thermometer, AlertTriangle]
    : [Plane, FileText, Truck, Clock, GitMerge, Thermometer, AlertTriangle];
  const intelMonitorLabels = intelMode === "ocean" ? t.intel.oceanIcons : t.intel.airIcons;

  const [photoKey] = React.useState(() => Math.random() < 0.5 ? "pedro" : "kenya");
  const missionPhoto = photoKey === "pedro"
    ? { src: "/pedro.jpg", caption: t.s5.caption1, credit: "Pedro, Operations Manager, São Paulo, Brazil" }
    : { src: "/kenyafem.webp", caption: t.s5.caption2, credit: "Amina, Flower Harvester, Nairobi, Kenya" };

  const heroImages = ["/pexels-kelly-6572479.jpg", "/cargopl1.webp", "/truckhero.webp"];
  const [randomHeroImage] = React.useState(() => heroImages[Math.floor(Math.random() * heroImages.length)]);
  // A tailored view shows the visitor's own mode: container terminal, aircraft or truck.
  const heroImage = view ? { ocean: heroImages[0], air: heroImages[1], road: heroImages[2] }[view.mode] : randomHeroImage;

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <HomeHelmet />
      {/* Floating Nav — outside the transformed wrapper so position:fixed works correctly */}
      <nav className="fixed top-[28px] left-1/2 -translate-x-1/2 w-[88%] sm:w-[93%] md:w-[96%] max-w-[1320px] rounded-[14px] bg-suply-white border border-suply-black/[0.08] px-6 py-3 flex items-center justify-between z-50 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
        <img src="/logo_white (1).png" alt="Suply" className="h-[28px] w-auto" style={{ filter: "invert(1)" }} />
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(lang === "en" ? "/es" : "/")}
            className="font-sans text-[13px] text-suply-black/40 hover:text-suply-black transition-colors cursor-pointer"
          >
            {lang === "en" ? "ES" : "EN"}
          </button>
          <ButtonPrimary onClick={() => window.location.href = "https://suply.app/login"} className="!py-2 !px-5 !text-[14px] cursor-pointer">
            {t.nav.login}
          </ButtonPrimary>
        </div>
      </nav>
      <div className="w-full relative overflow-x-hidden selection:bg-suply-mint selection:text-suply-black page-enter">
        {/* Section 1 - Hero */}
        <section className="w-full min-h-[100dvh] p-2 sm:p-3 md:p-4 flex">
          <div className="relative flex-1 rounded-[20px] sm:rounded-[24px] overflow-hidden flex flex-col justify-end pt-[104px] pb-7 sm:pb-10 md:pb-16 lg:pb-24 px-5 sm:px-6 md:px-[48px] lg:px-[80px]">
            <img
              src={heroImage}
              alt="Hero Background"
              className="absolute inset-0 w-full h-full object-cover object-center [filter:brightness(0.84)_saturate(0.84)_contrast(1.04)]"
            />
            <div className="absolute inset-0 bg-suply-black/10" />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(90deg, rgba(10, 10, 10, 0.68) 0%, rgba(10, 10, 10, 0.32) 50%, rgba(10, 10, 10, 0.1) 100%)",
              }}
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(0deg, rgba(10, 10, 10, 0.74) 0%, rgba(10, 10, 10, 0.28) 42%, rgba(10, 10, 10, 0.12) 100%)",
              }}
            />
            <div className="hero-sun-rays" />
            <div className="hero-grain" />
            <div className="relative z-10 w-full max-w-[1280px] mx-auto text-suply-white">
              <FadeUp>
                {view ? (
                  <motion.h1
                    key={heroHeadline(view, lang)}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                    className="text-[34px] sm:text-[44px] md:text-[60px] lg:text-[76px] max-w-[1150px] mb-4 sm:mb-5 md:mb-8 text-suply-white leading-[1.0]"
                  >
                    {heroHeadline(view, lang)}
                  </motion.h1>
                ) : (
                  <h1 className="text-[40px] sm:text-[52px] md:text-[80px] lg:text-[112px] max-w-[1000px] mb-4 sm:mb-5 md:mb-8 text-suply-white leading-[1.0]">
                    {t.hero.headlineLine1}<br />{t.hero.headlineLine2}
                  </h1>
                )}
              </FadeUp>

              {/* Mobile layout */}
              <div className="lg:hidden">
                <FadeUp delay={0.1}>
                  <p className="text-[17px] text-suply-white/85 mb-6 max-w-[480px] leading-[1.65]">
                    {view ? heroSub(view, lang) : t.hero.subtextLine1}
                  </p>
                </FadeUp>
                <FadeUp delay={0.15} className="mb-5">
                  <PersonaliseEntry />
                </FadeUp>
                <FadeUp delay={0.2} className="flex flex-row gap-3 mb-5">
                  <ButtonInverted onClick={talk} className="flex-1 text-center">{t.hero.talkToUs}</ButtonInverted>
                  <ButtonTransparent onClick={calc} className="flex-1 text-center cursor-pointer">{t.hero.calcSavings}</ButtonTransparent>
                </FadeUp>
              </div>

              {/* Desktop layout */}
              <div className="hidden lg:grid grid-cols-12 gap-16">
                <div className="col-span-6 text-suply-white/90">
                  <FadeUp delay={0.1}>
                    <p className="text-[18px] leading-[1.65] mb-6 max-w-[560px]">{view ? heroSub(view, lang) : t.hero.subtextLine1}</p>
                  </FadeUp>
                  <FadeUp delay={0.15}>
                    <PersonaliseEntry />
                  </FadeUp>
                </div>
                <div className="col-span-6 flex flex-col items-end justify-end">
                  <FadeUp delay={0.2} className="flex flex-row gap-4">
                    <ButtonInverted onClick={talk}>{t.hero.talkToUs}</ButtonInverted>
                    <ButtonTransparent onClick={calc} className="cursor-pointer">{t.hero.calcSavings}</ButtonTransparent>
                  </FadeUp>
                </div>
              </div>
            </div>
            <FadeUp delay={0.4} className="relative z-10 w-full mt-8 sm:mt-10 lg:mt-12">
              <CarrierMarquee variant="dark" />
            </FadeUp>
          </div>
        </section>
        {/* Section 2 - The numbers */}
        <section className="w-full bg-suply-off-white py-[96px] lg:py-[160px] px-[32px] md:px-[48px] lg:px-[80px]">
          <div className="max-w-[1280px] mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-center">
              <div>
                <FadeUp>
                  <h2 className={view ? "mb-10 !text-[40px] sm:!text-[52px] lg:!text-[64px]" : "mb-12"}>{view ? challengesHeadline(view, lang) : t.s2.headline}</h2>
                </FadeUp>
                <FadeUp delay={0.1}>
                  {view ? <ChallengesBody view={view} /> : <p className="text-suply-black/80 mb-8">{t.s2.body}</p>}
                </FadeUp>
              </div>
              <FadeUp delay={0.2} className="flex items-center justify-center lg:justify-end">
                <div className="relative flex items-center justify-center w-full overflow-hidden">
                  <div className="absolute w-[240px] h-[240px] sm:w-[340px] sm:h-[340px] lg:w-[420px] lg:h-[420px] rounded-full bg-suply-mint opacity-30" />
                  <motion.img
                    src="/cycle.webp"
                    alt="Time vs cost comparison"
                    className="relative w-full max-w-[280px] sm:max-w-[400px] lg:max-w-[520px] object-contain drop-shadow-xl"
                    animate={{ y: [0, -12, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  />
                </div>
              </FadeUp>
            </div>
          </div>
        </section>
        {/* Section 3 - Every shipment tells a story */}
        <section className="w-full bg-suply-off-white pt-[24px] lg:pt-[40px] pb-[96px] lg:pb-[160px] px-[32px] md:px-[48px] lg:px-[80px]">
          <div className="max-w-[1280px] mx-auto">
            {view ? (
              <>
                <span className="section-label block mb-6 text-suply-black/70">{PERSONALISE_COPY[lang].explorer.label}</span>
                <h2 className="mb-6 max-w-[1000px] !text-[40px] sm:!text-[52px] lg:!text-[72px]">{explorerHeadline(view, lang)}</h2>
                <p className="text-suply-black/70 max-w-[640px] mb-8 text-[15px] lg:text-[17px]">{PERSONALISE_COPY[lang].explorer.sub}</p>
                <ShipmentExplorer view={view} />
              </>
            ) : (
              <>
                <FadeUp>
                  <h2 className="mb-6 max-w-[900px] whitespace-pre-line">{t.story.headline}</h2>
                  <p className="text-suply-black/70 max-w-[640px] mb-12 lg:mb-16 text-[15px] lg:text-[17px]">{t.story.sub}</p>
                </FadeUp>
                <FadeUp delay={0.1}>
                  <ShipmentStory />
                </FadeUp>
              </>
            )}
          </div>
        </section>
        {view && <PersonalisedProduct view={view} />}
        {/* Section 5 - Mission */}
        <section id="about" className="w-full bg-suply-white pt-[56px] lg:pt-[80px] pb-[56px] lg:pb-[80px] px-[32px] md:px-[48px] lg:px-[80px]">
          <div className="max-w-[1280px] mx-auto">
            <div className="bg-suply-black rounded-[20px] sm:rounded-[24px] overflow-hidden grid grid-cols-1 lg:grid-cols-2">
              <div className="flex flex-col justify-end px-6 md:px-[48px] lg:px-[80px] pt-[80px] pb-[60px] lg:pb-[80px]">
                <FadeUp>
                  <h2 className="mb-8 text-suply-white">{t.s5.headline}</h2>
                  <p className="text-suply-white/70 max-w-[520px] mb-4 text-[17px] leading-[1.65]">{t.s5.p1}</p>
                  <p className="text-suply-white/70 max-w-[520px] mb-4 text-[17px] leading-[1.65]">{t.s5.p2}</p>
                  <p className="text-suply-white/70 max-w-[520px] mb-10 text-[17px] leading-[1.65]">{t.s5.p3l1}<br />{t.s5.p3l2}</p>
                  <p className="text-suply-white/70 max-w-[520px] mb-4 text-[17px] leading-[1.65]">{t.s5.p4}</p>
                  <p className="text-suply-white/70 max-w-[520px] mb-4 text-[17px] leading-[1.65]">{t.s5.p5}</p>
                  <p className="text-suply-white/70 max-w-[520px] mb-4 text-[17px] leading-[1.65]">{t.s5.p6l1}<br />{t.s5.p6l2}</p>
                  <p className="text-suply-white/70 max-w-[520px] text-[17px] leading-[1.65]">{t.s5.p7l1}<br />{t.s5.p7l2}</p>
                </FadeUp>
              </div>
              <div className="p-3 lg:p-4 flex">
                <FadeUp className="relative flex-1 rounded-[16px] overflow-hidden min-h-[60vh] lg:min-h-0">
                  <img src={missionPhoto.src} alt="Cold chain operations" className="absolute inset-0 w-full h-full object-cover object-center" />
                  <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 via-black/30 to-transparent">
                    <p className="font-display font-extrabold text-[20px] uppercase text-suply-white leading-[1.1] mb-1">{missionPhoto.caption}</p>
                    <p className="text-suply-white/60 text-[13px]">{missionPhoto.credit}</p>
                  </div>
                </FadeUp>
              </div>
            </div>
          </div>
        </section>
        {/* Section 6 - The network */}
        <section className="w-full bg-suply-white pt-[56px] lg:pt-[80px] pb-[96px] lg:pb-[160px] px-[32px] md:px-[48px] lg:px-[80px]">
          <div className="max-w-[1280px] mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 mb-16">
              <div className="lg:col-span-8">
                <FadeUp>
                  <RotatingHeadline anyWord={t.s6.anyWord} words={t.s6.rotatingWords} />
                  <p className="font-sans font-semibold text-suply-black text-[17px] lg:text-[19px] mb-8 max-w-[720px]">{t.s6.sub}</p>
                </FadeUp>
                <FadeUp delay={0.1} className="text-suply-black/80 max-w-[720px]">
                  <p className="mb-6">{t.s6.p1l1}<br />{t.s6.p1l2}</p>
                  <p className="mb-6">{t.s6.pStory}</p>
                  <p className="mb-10">{t.s6.p2}</p>
                </FadeUp>
              </div>
            </div>

            <TransportCards />
          </div>
        </section>
        <LocationJourney />
        {/* Section 7 - Outputs */}
        {SHOW_OUTPUTS_REPORT && <section className="w-full bg-suply-off-white py-[96px] lg:py-[160px] px-[32px] md:px-[48px] lg:px-[48px]">
          <div className="w-full max-w-[1320px] mx-auto">
            <FadeUp>
              <span className="section-label block mb-6 text-suply-black/70">{t.s7.label}</span>
              <h2 className="mb-5 max-w-[960px] !text-[36px] sm:!text-[48px] lg:!text-[80px]">
                {t.s7.hl1}<br />{t.s7.hl2}<br />{t.s7.hl3}<br />{t.s7.hl4}
              </h2>
              <p className="text-suply-black/70 max-w-[640px] mb-6 text-[15px] lg:text-[17px]">{t.s7.sub}</p>
              <a
                href={lang === "es" ? "/assessment?lang=es" : "/assessment"}
                className="inline-flex items-center gap-2 bg-suply-black text-suply-white hover:bg-suply-black/85 font-sans font-semibold text-[14px] rounded-[12px] px-5 py-3 transition-colors mb-8 lg:mb-16"
              >
                {t.s7.assessmentCta}
              </a>
            </FadeUp>
            <ArrivalReport />
          </div>
        </section>}
        {/* Section 8 - One record, every party */}
        <section className="w-full bg-suply-white py-[96px] lg:py-[160px] px-[32px] md:px-[48px] lg:px-[80px]">
          <div className="max-w-[1280px] mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 mb-16">
              <div>
                <FadeUp>
                  <span className="section-label block mb-8 text-suply-black/70">{t.s8.label}</span>
                  <h2 className="mb-8">{t.s8.headline}</h2>
                </FadeUp>
              </div>
              <div className="lg:pt-4">
                <FadeUp delay={0.1} className="text-suply-black/80 max-w-[720px] mb-12">
                  <p className="mb-6">{t.s8.p1l1}<br />{t.s8.p1l2}</p>
                  <p className="mb-6">{t.s8.p2l1}<br />{t.s8.p2l2}</p>
                  <p className="mb-6">{t.s8.p3l1}<br />{t.s8.p3l2}</p>
                  <p className="mb-6">{t.s8.p4}</p>
                  <p>{t.s8.p5l1}<br />{t.s8.p5l2}<br />{t.s8.p5l3}</p>
                </FadeUp>
                <FadeUp delay={0.2}>
                  <div className="statement-type text-suply-black">
                    <p>{t.s8.st1}</p>
                    <p>{t.s8.st2}</p>
                  </div>
                </FadeUp>
              </div>
            </div>
            <ConnectedRecord />
          </div>
        </section>
        {/* Section 9 - The Device */}
        <DeviceSection />

        {/* Section 9b — Connected Intelligence */}
        <section className="w-full bg-suply-off-white py-[64px] lg:py-[140px] px-[32px] md:px-[48px] lg:px-[80px]">
          <div className="max-w-[1280px] mx-auto">

            {/* Header */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-20 mb-12 lg:mb-14">
              <FadeUp>
                <span className="section-label block mb-5">{t.intel.label}</span>
                <h2 className="max-w-[780px] !text-[40px] sm:!text-[52px] lg:!text-[64px] leading-[0.95]">{t.intel.headline}</h2>
              </FadeUp>
              <FadeUp delay={0.1} className="flex items-end">
                <p className="text-suply-black/65 text-[16px] lg:text-[17px] leading-[1.65]">
                  {intelMode === 'ocean' ? t.intel.bodyOcean : t.intel.bodyAir}
                </p>
              </FadeUp>
            </div>

            {/* Mode toggle */}
            <FadeUp delay={0.05}>
              <div className="flex items-center gap-1 mb-8 bg-suply-white border border-suply-black/[0.08] rounded-full p-1 w-fit">
                {(['ocean', 'air'] as const).map(m => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setIntelMode(m)}
                    aria-pressed={intelMode === m}
                    className={`px-4 py-1.5 rounded-full font-sans text-[13px] font-medium transition-all duration-200 ${
                      intelMode === m
                        ? 'bg-suply-black text-suply-white'
                        : 'text-suply-black/45 hover:text-suply-black/70'
                    }`}
                  >
                    {m === 'ocean' ? t.arrivalReport.ocean : t.arrivalReport.air}
                  </button>
                ))}
              </div>
            </FadeUp>

            {/* Before / After */}
            <FadeUp delay={0.1}>
              <div className="grid grid-cols-1 md:grid-cols-2 items-stretch gap-4 mb-10">
                <article className="flex flex-col bg-suply-white border border-suply-black/[0.08] rounded-[20px] overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.03)]">
                  <img
                    src="/bwcsv.png"
                    alt={t.intel.oldWayImageAlt}
                    className="w-full aspect-[2.25/1] object-cover object-top grayscale"
                  />
                  <div className="flex flex-col flex-1 p-6 lg:p-8">
                    <span className="inline-flex w-fit items-center rounded-full border border-suply-black/25 px-3 py-1 font-sans text-[10px] font-semibold uppercase text-suply-black tracking-[0.1em] mb-4">{t.intel.oldWayLabel}</span>
                    <h3 className="font-display font-extrabold text-[25px] lg:text-[30px] uppercase text-suply-black leading-[0.98] mb-3">
                      {t.intel.oldWayTitle}
                    </h3>
                    <p className="font-sans text-[14px] leading-[1.55] text-suply-black/55 mb-6 max-w-[440px]">{t.intel.oldWayDescription}</p>
                    <ul className="mb-6 flex-1 divide-y divide-suply-black/[0.07] border-y border-suply-black/[0.07]">
                      {(intelMode === 'ocean' ? t.intel.oldWayOcean : t.intel.oldWayAir).map(item => (
                        <li key={item} className="flex items-start gap-3 py-3">
                          <span className="mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full bg-suply-black/20" aria-hidden="true" />
                          <span className="font-sans text-[13px] leading-snug text-suply-black/40 tracking-wide">{item}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="font-sans text-[14px] font-semibold text-suply-black/45">{t.intel.oldWayFooter}</p>
                  </div>
                </article>

                <article className="flex flex-col bg-suply-white border border-suply-black/[0.08] rounded-[20px] overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.03)]">
                  {(() => {
                    // Scatter positions as percentages [left, top] — pill sits at 50%, 44%
                    const positions = [
                      [7,  16],
                      [22, 74],
                      [37, 12],
                      [50, 82],
                      [64, 14],
                      [80, 70],
                      [92, 28],
                    ];
                    return (
                      <div className="relative min-h-[260px] sm:aspect-[2.25/1] sm:min-h-0 overflow-hidden bg-suply-mint border-b border-suply-black/[0.08]">
                        {/* Animated dotted convergence lines */}
                        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" aria-hidden="true">
                          <defs>
                            <style>{`
                              @keyframes suply-feed {
                                to { stroke-dashoffset: -6.5; }
                              }
                            `}</style>
                          </defs>
                          {positions.map(([x, y], i) => (
                            <line
                              key={i}
                              x1={x} y1={y} x2={50} y2={44}
                              stroke="rgba(0,0,0,0.22)"
                              strokeWidth="0.7"
                              strokeLinecap="round"
                              strokeDasharray="1.5 5"
                              style={{
                                animation: 'suply-feed 1.6s linear infinite',
                                animationDelay: `${-(i * 0.23)}s`,
                              }}
                            />
                          ))}
                        </svg>
                        {/* Central record pill */}
                        <div className="absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2 z-10 flex items-center gap-2 rounded-full bg-suply-black px-3 py-2 shadow-[0_5px_20px_rgba(0,0,0,0.18)]">
                          <span className="h-1.5 w-1.5 rounded-full bg-suply-mint" />
                          <span className="font-sans text-[9px] font-semibold uppercase tracking-[0.1em] text-suply-white whitespace-nowrap">{t.intel.recordLabel}</span>
                        </div>
                        {/* Scattered signal icons */}
                        {intelMonitorIcons.map((Icon, i) => (
                          <div
                            key={i}
                            className="absolute z-10 flex flex-col items-center gap-1"
                            style={{ left: `${positions[i][0]}%`, top: `${positions[i][1]}%`, transform: 'translate(-50%, -50%)' }}
                          >
                            <div className="w-8 h-8 rounded-[9px] bg-suply-white/85 flex items-center justify-center shadow-[0_2px_10px_rgba(0,0,0,0.07)]">
                              <Icon size={15} strokeWidth={1.5} className="text-suply-black/70" />
                            </div>
                            <span className="font-sans text-[8px] font-medium text-suply-black/60 text-center leading-tight whitespace-nowrap">{intelMonitorLabels[i]}</span>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                  <div className="flex flex-col flex-1 p-6 lg:p-8">
                    <span className="inline-flex w-fit items-center rounded-full bg-suply-black px-3 py-1 font-sans text-[10px] font-semibold uppercase text-suply-white tracking-[0.1em] mb-4">{t.intel.suplyWayLabel}</span>
                    <h3 className="font-display font-extrabold text-[25px] lg:text-[30px] uppercase text-suply-black leading-[0.98] mb-3">
                      {t.intel.suplyWayTitle}
                    </h3>
                    <p className="font-sans text-[14px] leading-[1.55] text-suply-black/60 mb-6 max-w-[440px]">{t.intel.suplyWayDescription}</p>
                    <ul className="mb-6 flex-1 divide-y divide-suply-black/[0.07] border-y border-suply-black/[0.07]">
                    {(intelMode === 'ocean' ? t.intel.suplyWayOcean : t.intel.suplyWayAir).map(item => (
                      <li key={item} className="flex items-start gap-3 py-3">
                        <span className="mt-[5px] h-2 w-2 shrink-0 rounded-full bg-suply-black" aria-hidden="true" />
                        <span className="font-sans text-[14px] font-semibold leading-snug text-suply-black">{item}</span>
                      </li>
                    ))}
                  </ul>
                  </div>
                  <div className="bg-suply-black px-6 lg:px-8 py-4 font-sans text-[14px] font-semibold text-suply-white">{t.intel.suplyWayFooter}</div>
                </article>
              </div>
            </FadeUp>

          </div>
        </section>

        {/* Section 10 - Objections */}
        {SHOW_VISIBILITY_OBJECTIONS && <section className="w-full bg-suply-white py-[96px] lg:py-[160px] px-[32px] md:px-[48px] lg:px-[80px]">
          <div className="max-w-[1280px] mx-auto">
            <FadeUp>
              <h2 className="mb-16 max-w-[900px]">{t.objections.headline}</h2>
            </FadeUp>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {t.objections.items.map((item, i) => (
                <FadeUp key={i} delay={i * 0.1}>
                  <div className="bg-suply-off-white rounded-[16px] p-8 lg:p-12 h-full flex flex-col justify-center">
                    <p className="font-sans text-suply-black/70 mb-4">{item.q}</p>
                    <p className="font-display font-extrabold text-[36px] text-suply-black leading-[1.0]">{item.a}</p>
                    {item.note && <p className="font-sans text-[13px] text-suply-black/45 mt-2">{item.note}</p>}
                  </div>
                </FadeUp>
              ))}
            </div>
          </div>
        </section>}
        {/* Customer Stories */}
        <CustomerStories />
        {/* Connected devices network */}
        {SHOW_DEVICE_NETWORK && (
        <section id="network" className="relative w-full bg-suply-black py-[64px] lg:py-[96px] px-[32px] md:px-[48px] lg:px-[80px] overflow-hidden">
          <div className="network-bg absolute inset-0 bg-[url('/bg.webp')] bg-cover bg-center" aria-hidden="true" />
          <div className="absolute inset-0 bg-suply-black/30" aria-hidden="true" />
          <div className="network-sheen absolute inset-0" aria-hidden="true" />
          <div className="relative w-full">
            <FadeUp>
              <div className="max-w-[1600px] lg:max-w-[min(1600px,calc(100%-2.5rem))] xl:max-w-[min(1600px,calc(100%-4rem))] ml-auto flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6 mb-12">
                <div>
                  <span className="section-label block mb-6 text-suply-white/50">{t.network.label}</span>
                  <h2 className="!text-[30px] sm:!text-[38px] lg:!text-[48px] leading-[1.0] text-suply-white whitespace-pre-line">{t.network.headline}</h2>
                </div>
                <div className="bg-suply-white/10 rounded-[14px] px-6 py-5 shrink-0">
                  <p className="font-display font-extrabold text-suply-white text-[32px] lg:text-[38px] leading-none mb-1">{t.network.stat}</p>
                  <p className="font-sans text-[13px] text-suply-white/60 max-w-[220px]">{t.network.statBody}</p>
                </div>
              </div>
            </FadeUp>
            <FadeUp delay={0.1}>
              <div className="max-w-[1600px] lg:max-w-[min(1600px,calc(100%-2.5rem))] xl:max-w-[min(1600px,calc(100%-4rem))] ml-auto bg-suply-white/10 backdrop-blur-sm rounded-[20px] p-5 lg:p-6 flex gap-4 overflow-x-auto snap-x snap-mandatory [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:grid lg:grid-cols-5 lg:gap-5 lg:overflow-visible">
                <div className="shrink-0 w-[78%] sm:w-[46%] snap-center lg:w-auto lg:shrink bg-suply-black/25 rounded-[16px] p-6 flex flex-col justify-between min-h-[340px] xl:min-h-[400px]">
                  <p className="font-sans font-semibold text-[16px] text-suply-white whitespace-pre-line">{t.network.browse}</p>
                  <button type="button" onClick={talk} className="font-sans text-[14px] text-suply-white/60 hover:text-suply-white transition-colors mt-6 text-left whitespace-pre-line">
                    {t.network.cta}
                  </button>
                </div>
                {t.network.devices.map((d) => (
                  <div key={d.img} tabIndex={d.hoverText ? 0 : undefined} aria-label={d.hoverText ? `${d.label}. ${d.hoverText}` : undefined} className="group relative shrink-0 w-[78%] sm:w-[46%] snap-center lg:w-auto lg:shrink bg-suply-off-white rounded-[16px] overflow-hidden flex flex-col min-h-[340px] xl:min-h-[400px] focus:outline-none focus-visible:ring-2 focus-visible:ring-suply-white/70">
                    {!d.hideLabel && (
                      <div className={`z-20 flex flex-col items-center gap-2.5 ${d.labelLight ? "absolute top-0 left-0 right-0 pt-5" : "relative pt-5"}`}>
                        <p className={`font-sans font-medium text-[13px] ${d.labelLight ? "text-suply-white" : "text-suply-black/70"} group-hover:text-suply-white group-focus-within:text-suply-white transition-colors duration-300 text-center`}>{d.label}</p>
                        {d.details && (
                          <button
                            type="button"
                            onClick={() => setDeviceModal(d.details!)}
                            className={`inline-flex items-center gap-1.5 rounded-full ${d.labelLight ? "bg-suply-white/20 text-suply-white hover:bg-suply-white/30" : "bg-suply-black/10 text-suply-black hover:!bg-suply-black/20 group-hover:hover:!bg-suply-white/30"} group-hover:bg-suply-white/20 group-hover:text-suply-white group-focus-within:bg-suply-white/20 group-focus-within:text-suply-white font-sans font-semibold text-[12px] pl-3.5 pr-3 py-1.5 transition-colors duration-300`}
                          >
                            {t.network.learnMore}
                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                              <path d="M6 1.5V10.5M1.5 6H10.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                            </svg>
                          </button>
                        )}
                      </div>
                    )}
                    <div className="relative flex-1">
                      {d.video ? (
                        <video
                          src={d.video}
                          ref={(el) => { if (el) el.playbackRate = 0.5; }}
                          autoPlay
                          muted
                          loop
                          playsInline
                          poster={d.img}
                          aria-label={d.label}
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                      ) : (
                      <img
                        src={d.img}
                        alt={d.label}
                        className={`absolute inset-0 w-full h-full ${d.cover ? "object-cover" : d.flush ? "z-30 pointer-events-none object-contain object-bottom pt-4 pb-0 scale-[1.2] lg:scale-[1.5] origin-bottom [filter:drop-shadow(0_6px_12px_rgba(10,10,10,0.18))]" : "object-contain px-12 pt-6 pb-12 xl:px-14 xl:pb-14 [filter:drop-shadow(0_6px_12px_rgba(10,10,10,0.18))]"} transition-opacity duration-700 ease-in-out ${d.zoom ? "group-hover:opacity-0" : ""}`}
                      />
                      )}
                    </div>
                    {d.hoverText && (
                      <p className="relative lg:hidden font-sans font-medium text-[14px] text-suply-black/70 text-center py-5 px-4">{d.hoverText}</p>
                    )}
                    {d.zoom && (
                      <img
                        src={d.zoom}
                        alt=""
                        aria-hidden="true"
                        className={`absolute inset-0 w-full h-full object-cover ${d.zoomPos ?? "object-center"} opacity-0 group-hover:opacity-100 transition-opacity duration-700 ease-in-out z-10 brightness-[0.88] saturate-[0.92]`}
                      />
                    )}
                    {d.hoverText && (
                      <div className="absolute inset-0 bg-suply-black/70 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-700 ease-in-out flex items-center justify-center p-6 z-10">
                        <p className="font-sans font-semibold text-[15px] text-suply-white text-center leading-[1.5]">{d.hoverText}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </FadeUp>
          </div>
        </section>
        )}
        {view && <PersonalisedSavings view={view} />}
        {/* Section 11 - Pricing */}
        <section id="pricing" className="w-full bg-suply-white pt-[56px] lg:pt-[80px] pb-[56px] lg:pb-[80px] px-[32px] md:px-[48px] lg:px-[80px]">
          <div className="max-w-[1280px] mx-auto">
            <FadeUp delay={0.1}>
              <div className="bg-suply-mint rounded-[24px] p-8 lg:p-[64px] grid grid-cols-1 lg:grid-cols-[2fr_2fr_1fr] gap-10 lg:gap-16 items-center">
                <div>
                  <h2 className="mb-5 !text-[36px] sm:!text-[44px] lg:!text-[52px] leading-[1.0]">{t.pricing.headline}</h2>
                  <p className="text-suply-black/70 text-[15px] leading-[1.65] mb-8 max-w-[340px]">{t.pricing.body}</p>
                  <div className="flex flex-wrap gap-3">
                    <ButtonPrimary onClick={talk}>{t.pricing.talkToUs}</ButtonPrimary>
                    <ButtonPrimary onClick={calc} className="!bg-suply-black/10 !text-suply-black hover:!bg-suply-black/20">{t.pricing.calcSavings}</ButtonPrimary>
                  </div>
                </div>
                <div className="flex flex-col">
                  {t.pricing.features.map((item) => (
                    <div key={item} className="flex items-center gap-3 py-[14px] border-b border-suply-black/10 last:border-0">
                      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
                        <path d="M3.5 9.5L7 13L14.5 5" stroke="#0a0a0a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <span className="font-sans font-medium text-[15px] text-suply-black">{item}</span>
                    </div>
                  ))}
                </div>
                <div className="flex flex-col items-start lg:items-center lg:text-center">
                  <span className="font-sans text-suply-black/50 text-[13px] uppercase tracking-widest mb-1">{t.pricing.from}</span>
                  <span className="font-display text-suply-black uppercase leading-[0.95] whitespace-pre-line" style={{ fontSize: "clamp(44px, 4.5vw, 64px)" }}>{t.pricing.onePrice}</span>
                  <span className="font-sans text-suply-black/60 text-[14px] mt-3 uppercase tracking-wide">{t.pricing.perShipment}</span>
                </div>
              </div>
            </FadeUp>
          </div>
        </section>
        {/* Section 12 - Founder voice */}
        <section className="w-full bg-suply-white pt-[56px] lg:pt-[80px] pb-[96px] lg:pb-[160px] px-[32px] md:px-[48px] lg:px-[80px]">
          <div className="max-w-[1000px] mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
              <div className="lg:col-span-5">
                <FadeUp>
                  <div className="relative">
                    <img src="/simonbarry.webp" alt="Barry Rollins and Simon Porter, founders of Suply" className="w-full rounded-[24px] object-cover" />
                    <div className="absolute inset-x-0 bottom-0 h-32 rounded-b-[24px] pointer-events-none" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.52) 0%, transparent 100%)" }} />
                    {/* Barry — left */}
                    <a href="https://www.linkedin.com/in/barryrollinssuply/" target="_blank" rel="noopener noreferrer"
                      className="absolute bottom-5 left-5 flex flex-col items-center group">
                      <svg width="38" height="58" viewBox="0 0 38 58" fill="none" className="mb-0.5 group-hover:scale-105 transition-transform duration-200 origin-bottom" style={{ transform: "rotate(-6deg)" }}>
                        <path d="M 22 54 C 18 42 12 26 9 7" stroke="white" strokeWidth="1.7" strokeLinecap="round"/>
                        <path d="M 5 13 L 9 6 L 15 12" stroke="white" strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      <span className="font-serif italic text-white text-[13px] leading-none opacity-90 group-hover:opacity-100 transition-opacity" style={{ textShadow: "0 1px 4px rgba(0,0,0,0.5)" }}>Barry</span>
                    </a>
                    {/* Simon — right */}
                    <a href="https://www.linkedin.com/in/simon-porter-7876351/" target="_blank" rel="noopener noreferrer"
                      className="absolute bottom-5 right-5 flex flex-col items-center group">
                      <svg width="38" height="58" viewBox="0 0 38 58" fill="none" className="mb-0.5 group-hover:scale-105 transition-transform duration-200 origin-bottom" style={{ transform: "rotate(6deg)" }}>
                        <path d="M 16 54 C 20 42 26 26 29 7" stroke="white" strokeWidth="1.7" strokeLinecap="round"/>
                        <path d="M 33 13 L 29 6 L 23 12" stroke="white" strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      <span className="font-serif italic text-white text-[13px] leading-none opacity-90 group-hover:opacity-100 transition-opacity" style={{ textShadow: "0 1px 4px rgba(0,0,0,0.5)" }}>Simon</span>
                    </a>
                  </div>
                </FadeUp>
              </div>
              <div className="lg:col-span-7 lg:pl-8">
                <FadeUp delay={0.1}>
                  <span className="section-label block mb-8 text-suply-black/70">{t.founder.label}</span>
                  <p className="italic text-[20px] lg:text-[24px] text-suply-black/90 leading-[1.5] mb-8 font-serif">
                    {t.founder.quote}
                  </p>
                  <p className="font-display font-bold text-[18px] uppercase tracking-wide text-suply-black mb-5">{t.founder.names}</p>
                  <div className="flex flex-col sm:flex-row gap-4">
                    <a href="https://www.linkedin.com/in/barryrollinssuply/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-suply-black/60 hover:text-suply-black transition-colors">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="shrink-0"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" /></svg>
                      <span className="text-[14px] font-sans">Barry Rollins</span>
                    </a>
                    <a href="https://www.linkedin.com/in/simon-porter-7876351/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-suply-black/60 hover:text-suply-black transition-colors">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="shrink-0"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" /></svg>
                      <span className="text-[14px] font-sans">Simon Porter</span>
                    </a>
                  </div>
                </FadeUp>
              </div>
            </div>
          </div>
        </section>
        {/* Product Marquee */}
        <ProductMarquee />
        {/* Developer Section */}
        <section id="ai-integration" className="w-full bg-suply-black pt-[80px] lg:pt-[120px] pb-[80px] lg:pb-[120px] px-[32px] md:px-[48px] lg:px-[80px]">
          <div className="max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-start">
            <FadeUp>
              <h2 className="text-suply-white mb-6">
                {t.developer.headline.split("\n").map((line, i, arr) => (
                  <React.Fragment key={i}>{line}{i < arr.length - 1 && <br />}</React.Fragment>
                ))}
              </h2>
              <p className="text-suply-white text-[18px] font-medium leading-[1.4] mb-3">{t.developer.body}</p>
              <p className="text-suply-white/55 text-[16px] leading-[1.7] mb-10">{t.developer.intro}</p>
              <ul className="divide-y divide-suply-white/15 mb-10">
                {t.developer.items.map((item) => (
                  <li key={item.title} className="flex items-start gap-4 py-4">
                    <span className="font-mono text-[13px] text-suply-white/55 pt-[2px] shrink-0">—</span>
                    <span className="text-[15px] leading-[1.6] text-suply-white/65"><strong className="font-semibold text-suply-white">{item.title}</strong> {item.text}</span>
                  </li>
                ))}
              </ul>
              <a
                href="https://cal.com/suply/30min"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block font-sans text-[14px] bg-suply-white text-suply-black px-6 py-3 rounded-[8px] hover:opacity-80 transition-opacity font-medium"
              >
                {t.developer.cta}
              </a>
              <p className="text-suply-white/25 text-[13px] mt-6">{t.developer.note}</p>
            </FadeUp>
            <div>
              <AgentResponsePanel />
            </div>
          </div>
          <AiStackStrip />
        </section>
        {/* Section 13 - Final CTA */}
        <section id="contact" className="w-full bg-suply-black py-[120px] lg:py-[200px] px-[32px] md:px-[48px] lg:px-[80px]">
          <div className="max-w-[800px] mx-auto text-center">
            <FadeUp>
              {view ? (
                <PersonalisedCta view={view} />
              ) : (
                <>
                  <h2 className="text-suply-white mb-8">{t.cta.headline}</h2>
                  <p className="text-suply-white/80 max-w-[580px] mx-auto mb-12 text-[18px]">{t.cta.body}</p>
                  <ButtonInverted onClick={talk} className="mb-6 w-full sm:w-auto">{t.cta.talkToUs}</ButtonInverted>
                </>
              )}
              <div className="block">
                <a href="mailto:hello@suply.ai" className="text-suply-white/50 hover:text-suply-white transition-colors duration-200 text-[14px]">hello@suply.ai</a>
              </div>
            </FadeUp>
          </div>
        </section>
        {/* Footer */}
        <footer className="w-full bg-suply-black border-t border-suply-white/10 py-16 lg:py-24 px-[32px] md:px-[48px] lg:px-[80px]">
          <div className="max-w-[1280px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 text-suply-white mb-12">

            {/* Col 1 — Brand */}
            <div className="flex flex-col gap-4">
              <img src="/logo_white (1).png" alt="Suply" className="h-[28px] w-auto self-start" />
              <p className="text-suply-white/70 text-[14px] leading-[1.6]">{t.footer.tagline}</p>
              <div className="flex flex-col gap-2 mt-2">
                <a href="mailto:hello@suply.ai" className="text-suply-white/55 hover:text-suply-white transition-colors text-[13px] w-fit">hello@suply.ai</a>
                <p className="text-suply-white/35 text-[13px]">London</p>
              </div>
              <div className="flex flex-col gap-2 mt-auto pt-4">
                <p className="text-suply-white/30 text-[13px]">&copy; {new Date().getFullYear()} Suply Ltd</p>
                <div className="inline-flex items-center gap-2 border border-suply-white/15 rounded-[8px] px-3 py-1.5 w-fit">
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="shrink-0 text-suply-white/40">
                    <path d="M6 1L7.5 4.5H11L8.5 6.5L9.5 10L6 8L2.5 10L3.5 6.5L1 4.5H4.5L6 1Z" fill="currentColor"/>
                  </svg>
                  <span className="text-suply-white/35 text-[11px] tracking-[0.04em]">D-U-N-S® <span className="text-suply-white/50 font-medium">231537078</span></span>
                </div>
              </div>
            </div>

            {/* Col 2 — Links */}
            <div className="flex flex-col gap-4">
              <a href="/partners" className="text-suply-white/70 hover:text-suply-white transition-colors w-fit">{t.footer.partners}</a>
              <a href={lang === "es" ? "/es/how-it-works" : "/how-it-works"} className="text-suply-white/70 hover:text-suply-white transition-colors w-fit">{lang === "es" ? "Cómo funciona Suply" : "How Suply works"}</a>
              <a href={lang === "es" ? "/assessment?lang=es" : "/assessment"} className="text-suply-white/70 hover:text-suply-white transition-colors w-fit">Cold chain assessment</a>
              <a href="/connectivity" className="text-suply-white/70 hover:text-suply-white transition-colors w-fit">Route connectivity</a>
              <a href={lang === "es" ? "/es/stay-connected" : "/stay-connected"} className="text-suply-white/70 hover:text-suply-white transition-colors w-fit">{lang === "es" ? "Mantente conectado a cada envío" : "Stay connected to every shipment"}</a>
              <a href="/carriers" className="text-suply-white/70 hover:text-suply-white transition-colors w-fit">{lang === "es" ? "Compatibilidad de transportistas" : "Carrier Compatibility"}</a>
              <a href="/cold-chain-2026" className="text-suply-white/70 hover:text-suply-white transition-colors w-fit">State of Cold Chain 2026</a>
            </div>

            {/* Col 3 — More links */}
            <div className="flex flex-col gap-4">
              <a href={lang === "es" ? "/es/faq" : "/faq"} className="text-suply-white/70 hover:text-suply-white transition-colors w-fit">FAQ</a>
              <a href={lang === "es" ? "/es/data-loggers-vs-cold-chain-intelligence" : "/data-loggers-vs-cold-chain-intelligence"} className="text-suply-white/70 hover:text-suply-white transition-colors w-fit">{t.footer.comparison}</a>
              <a href="/sustainability" className="text-suply-white/70 hover:text-suply-white transition-colors w-fit">Sustainability</a>
              <a href="https://suply.app/gateway-setup" className="text-suply-white/70 hover:text-suply-white transition-colors w-fit">{lang === "es" ? "Instalación del gateway" : "Gateway Installation"}</a>
              <a href="/scan" className="text-suply-white/70 hover:text-suply-white transition-colors w-fit">Get the app</a>
              <a href="/trust" className="inline-flex items-center gap-2 border border-suply-white/20 hover:border-suply-white/40 rounded-[8px] px-3 py-1.5 transition-colors w-fit group mt-1">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="text-suply-white/50 group-hover:text-suply-white/80 transition-colors shrink-0">
                  <path d="M6 1L10.5 3V6.5C10.5 8.8 8.5 10.7 6 11C3.5 10.7 1.5 8.8 1.5 6.5V3L6 1Z" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round"/>
                </svg>
                <span className="text-suply-white/70 group-hover:text-suply-white text-[12px] font-medium tracking-[0.03em] transition-colors">{t.footer.trust}</span>
              </a>
            </div>

            {/* Col 4 — Received a device? */}
            <div className="flex flex-col gap-4">
              <p className="font-display font-medium text-[10px] tracking-[0.14em] uppercase text-suply-white/30 mb-1">Received a device?</p>
              <p className="text-suply-white/55 text-[13px] leading-[1.6]">Download the Suply app to sync data from devices placed in the shipment.</p>
              <a
                href="https://play.google.com/store/apps/details?id=app.suply.echoair"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 bg-suply-white/10 hover:bg-suply-white/18 border border-suply-white/15 rounded-[10px] px-4 py-3 transition-colors w-[190px]"
              >
                <img src="/Google_Play_2022_icon.svg.png" alt="Google Play" className="w-5 h-5 shrink-0" />
                <div>
                  <p className="font-sans text-[10px] text-suply-white/50 leading-none mb-0.5">GET IT ON</p>
                  <p className="font-sans font-semibold text-[13px] text-suply-white leading-none">Google Play</p>
                </div>
              </a>
              <a
                href="https://apps.apple.com/app/id6768947069"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 bg-suply-white/10 hover:bg-suply-white/18 border border-suply-white/15 rounded-[10px] px-4 py-3 transition-colors w-[190px]"
              >
                <img src="/Apple_logo_white.svg.png" alt="Apple" className="w-4 h-5 shrink-0 object-contain" />
                <div>
                  <p className="font-sans text-[10px] text-suply-white/50 leading-none mb-0.5">DOWNLOAD ON THE</p>
                  <p className="font-sans font-semibold text-[13px] text-suply-white leading-none">App Store</p>
                </div>
              </a>
              <a
                href="/install/android"
                className="inline-flex items-center gap-2.5 bg-suply-white/10 hover:bg-suply-white/18 border border-suply-white/15 rounded-[10px] px-4 py-3 transition-colors w-[190px]"
              >
                <img src="/apk.png" alt="APK" className="w-5 h-5 shrink-0 object-contain" />
                <div>
                  <p className="font-sans text-[10px] text-suply-white/50 leading-none mb-0.5">DOWNLOAD</p>
                  <p className="font-sans font-semibold text-[13px] text-suply-white leading-none">Android APK</p>
                </div>
              </a>
            </div>

          </div>
          <div className="max-w-[1280px] mx-auto border-t border-suply-white/10 pt-8 flex flex-wrap gap-x-8 gap-y-3">
            <a href="/terms" className="text-suply-white/35 hover:text-suply-white/70 transition-colors text-[13px]">{t.footer.terms}</a>
            <a href="/privacy" className="text-suply-white/35 hover:text-suply-white/70 transition-colors text-[13px]">{t.footer.privacy}</a>
            <a href="/cookies" className="text-suply-white/35 hover:text-suply-white/70 transition-colors text-[13px]">{t.footer.cookies}</a>
          </div>
        </footer>
        <SavingsCalculator isOpen={calcOpen} onClose={() => setCalcOpen(false)} />
        {typeof document !== "undefined" && createPortal(
        <AnimatePresence>
          {deviceModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-[100] bg-suply-black/60 backdrop-blur-sm flex items-center justify-center p-5"
              onClick={() => setDeviceModal(null)}
              role="dialog"
              aria-modal="true"
              aria-label={deviceModal.title}
            >
              <motion.div
                initial={{ opacity: 0, y: 16, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 16, scale: 0.98 }}
                transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
                className="relative bg-suply-white rounded-[20px] max-w-[560px] w-full max-h-[85vh] overflow-y-auto p-8 lg:p-10"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => setDeviceModal(null)}
                  aria-label="Close"
                  className="absolute top-5 right-5 w-9 h-9 rounded-full bg-suply-black/5 hover:bg-suply-black/10 transition-colors flex items-center justify-center"
                >
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                    <path d="M2 2L12 12M12 2L2 12" stroke="#0A0A0A" strokeWidth="1.6" strokeLinecap="round" />
                  </svg>
                </button>
                <h3 className="font-display font-extrabold text-[28px] lg:text-[32px] leading-[1.05] text-suply-black mb-3 pr-10">
                  {deviceModal.title}
                </h3>
                <p className="font-sans font-semibold text-[15px] text-suply-black mb-5">{deviceModal.tagline}</p>
                <div className="flex flex-col gap-4">
                  {deviceModal.paras.map((p, i) => (
                    <p key={i} className="font-sans text-[15px] leading-[1.65] text-suply-black/70">{p}</p>
                  ))}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body)}
      </div>
    </>
  );
}
