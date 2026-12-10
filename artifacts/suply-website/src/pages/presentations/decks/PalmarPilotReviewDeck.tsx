import React from "react";
import { motion } from "framer-motion";
import PresentationShell, { type DeckScene } from "../PresentationShell";
import { usePresentationLanguage } from "../PresentationLanguageContext";
import { palmarReviewEnglish, palmarReviewSpanish, type PalmarReviewCopy } from "./palmarReviewCopy";

type Theme = "light" | "dark" | "mint" | "cream";

function Scene({ children, theme = "light", className = "" }: { children: React.ReactNode; theme?: Theme; className?: string }) {
  const t: Record<Theme, string> = {
    light: "bg-suply-off-white text-suply-black",
    dark: "bg-suply-black text-suply-white",
    mint: "bg-suply-mint text-suply-black",
    cream: "bg-suply-cream text-suply-black",
  };
  return (
    <div className={`flex-1 flex flex-col px-5 sm:px-10 lg:px-20 py-10 lg:py-16 relative overflow-hidden ${t[theme]} ${className}`}>
      <div className="relative z-10 max-w-[1100px] mx-auto w-full flex-1 flex flex-col justify-center">{children}</div>
    </div>
  );
}

function Kicker({ children, light }: { children: React.ReactNode; light?: boolean }) {
  return (
    <span data-testid="text-kicker" className={`block font-display text-[12px] md:text-[14px] tracking-[0.18em] uppercase mb-4 md:mb-6 ${light ? "text-suply-mint" : "text-suply-black/50"}`}>
      {children}
    </span>
  );
}

function H({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <h2 data-testid="text-heading" className={`font-display font-extrabold uppercase leading-[0.97] text-[clamp(34px,5.8vw,72px)] mb-8 md:mb-10 max-w-[1000px] ${className}`}>
      {children}
    </h2>
  );
}

function FadeIn({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}

function Button({ onClick, label = "Continue", theme = "dark", testId = "button-continue" }: { onClick: () => void; label?: string; theme?: "dark" | "mint"; testId?: string }) {
  const c = theme === "mint" ? "bg-suply-mint text-suply-black hover:bg-suply-mint/85" : "bg-suply-black text-suply-white hover:bg-suply-black/85";
  return (
    <button type="button" data-testid={testId} onClick={onClick} className={`inline-flex items-center gap-3 font-sans font-semibold text-[15px] rounded-[12px] px-8 py-4 transition-colors cursor-pointer ${c}`}>
      {label}
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
        <path d="M5 2L10 7L5 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

function CoBrand({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-5 ${className}`} data-testid="cobrand-lockup">
      <img src="/logo_white (1).png" alt="Suply" className="h-[26px] md:h-[30px] w-auto" />
      <span className="text-suply-white/30 text-[22px] font-light" aria-hidden="true">×</span>
      <img src="/palmarlogo.png.webp" alt="Palmar" className="h-[32px] md:h-[38px] w-auto object-contain" />
    </div>
  );
}

function LogoWatermark() {
  return (
    <img
      src="/palmarlogo.png.webp"
      alt=""
      aria-hidden="true"
      className="absolute -right-16 -bottom-10 w-[70vw] max-w-[620px] opacity-[0.06] pointer-events-none select-none"
    />
  );
}

function Row({ title, text, i, dark }: { title?: string; text: string; i: number; dark?: boolean }) {
  return (
    <div className={`h-full flex items-start gap-4 p-5 md:p-6 rounded-[16px] ${dark ? "bg-suply-white/10 border border-suply-white/10" : "bg-suply-white border border-suply-black/5 shadow-sm"}`}>
      <div className="w-8 h-8 rounded-full bg-suply-mint text-suply-black flex items-center justify-center shrink-0 font-display text-[16px] mt-0.5">{i + 1}</div>
      <div>
        {title && <p className="font-display font-extrabold uppercase text-[18px] md:text-[21px] leading-[1.05] mb-2">{title}</p>}
        <p data-testid={`text-point-${i}`} className={`text-[16px] md:text-[18px] leading-[1.45] font-semibold ${title ? "opacity-75 font-medium" : ""}`}>{text}</p>
      </div>
    </div>
  );
}

function createScenes(copy: PalmarReviewCopy): DeckScene[] { return [
  {
    id: "pilot",
    render: ({ next }) => (
      <div className="flex-1 relative bg-suply-black text-suply-white flex flex-col overflow-hidden">
        <div className="absolute inset-0 opacity-30"><div className="network-sheen absolute inset-0" /></div>
        <div className="hero-grain opacity-20" />
        <LogoWatermark />
        <Scene theme="dark" className="!bg-transparent">
          <FadeIn>
            <CoBrand className="mb-10 md:mb-12" />
            <Kicker light>{copy.pilotKicker}</Kicker>
            <h1 data-testid="text-title" className="font-display font-extrabold uppercase leading-[0.94] text-[clamp(40px,7.5vw,96px)] mb-10 max-w-[1000px]">
              {copy.pilotTitle} <span className="text-suply-mint">{copy.shipments}</span>
            </h1>
          </FadeIn>
          <div className="grid md:grid-cols-3 gap-4 mb-10">
            {copy.pilotPoints.map((t, i) => (
              <FadeIn key={i} delay={0.15 + i * 0.1} className="h-full"><Row text={t} i={i} dark /></FadeIn>
            ))}
          </div>
          <FadeIn delay={0.5}><Button onClick={next} label={copy.begin} theme="mint" testId="button-begin" /></FadeIn>
        </Scene>
      </div>
    ),
  },
  {
    id: "intelligence",
    render: ({ next }) => (
      <Scene theme="light">
        <Kicker>{copy.intelligenceKicker}</Kicker>
        <H>{copy.intelligenceTitle}</H>
        <div className="grid lg:grid-cols-12 gap-4 mb-5 items-stretch">
          <FadeIn className="lg:col-span-5" delay={0.1}>
            <div className="h-full rounded-[20px] bg-suply-black text-suply-white p-7 md:p-8 flex flex-col justify-between gap-6">
              <p className="font-display text-[12px] tracking-[0.18em] uppercase text-suply-mint">{copy.flagged}</p>
              <div>
                <p data-testid="text-flagged-shipments" className="font-display font-extrabold text-[clamp(64px,10vw,120px)] leading-none text-suply-mint">1</p>
                <p className="font-display uppercase tracking-wide text-[14px] mt-3 text-suply-white/60">{copy.elevatedRisk}</p>
              </div>
              <span className="self-start rounded-full border border-suply-white/25 px-4 py-1.5 font-display uppercase tracking-wide text-[13px]">{copy.lessNoise}</span>
            </div>
          </FadeIn>
          <div className="lg:col-span-7 flex flex-col gap-3">
            <FadeIn delay={0.2}><Row title={copy.commodityTitle} text={copy.commodityText} i={0} /></FadeIn>
            <FadeIn delay={0.28}>
              <div className="flex items-start gap-4 p-5 md:p-6 rounded-[16px] bg-suply-white border border-suply-black/5 shadow-sm">
                <div className="w-8 h-8 rounded-full bg-suply-mint flex items-center justify-center shrink-0 font-display text-[16px] mt-0.5">2</div>
                <div>
                  <p data-testid="text-point-1" className="text-[16px] md:text-[18px] leading-[1.45] font-semibold mb-3">{copy.findings}</p>
                  <div className="flex flex-wrap gap-2">
                    {copy.channels.map((x) => (
                      <span key={x} className="rounded-full bg-suply-mint/40 px-3 py-1 text-[13px] font-semibold">{x}</span>
                    ))}
                  </div>
                </div>
              </div>
            </FadeIn>
            <FadeIn delay={0.36}><Row title={copy.attentionTitle} text={copy.attentionText} i={2} /></FadeIn>
          </div>
        </div>
        <FadeIn delay={0.45}>
          <div className="rounded-[12px] border border-suply-black/15 px-6 py-4 mb-8">
            <p data-testid="text-caveat" className="font-display uppercase tracking-wide text-[14px] md:text-[17px] text-suply-black/70">
              {copy.caveat}
            </p>
          </div>
        </FadeIn>
        <FadeIn delay={0.55}><Button onClick={next} label={copy.continue} /></FadeIn>
      </Scene>
    ),
  },
  {
    id: "capabilities",
    render: ({ next }) => (
      <Scene theme="cream">
        <Kicker>{copy.capabilitiesKicker}</Kicker>
        <H>{copy.capabilitiesTitle}</H>
        <div className="grid md:grid-cols-2 gap-4 mb-10">
          {copy.capabilities.map(([t, d], i) => (
            <FadeIn key={t} delay={0.1 + i * 0.08} className="h-full"><Row title={t} text={d} i={i} /></FadeIn>
          ))}
        </div>
        <FadeIn delay={0.5}><Button onClick={next} label={copy.continue} /></FadeIn>
      </Scene>
    ),
  },
  {
    id: "value",
    render: ({ next }) => (
      <Scene theme="mint">
        <Kicker>{copy.valueKicker}</Kicker>
        <H>{copy.valueTitle}</H>
        <div className="grid md:grid-cols-2 gap-4 mb-10">
          {copy.values.map(([t, d], i) => (
            <FadeIn key={t} delay={0.1 + i * 0.08} className="h-full">
              <div className={`h-full rounded-[16px] p-6 md:p-7 ${i === 0 ? "bg-suply-black text-suply-white" : "bg-suply-white"}`}>
                <p className={`font-display text-[12px] tracking-[0.18em] mb-3 ${i === 0 ? "text-suply-mint" : "opacity-50"}`}>0{i + 1}</p>
                <p className="font-display font-extrabold uppercase text-[22px] md:text-[26px] leading-[1.02] mb-3">{t}</p>
                <p data-testid={`text-value-${i}`} className="text-[16px] md:text-[17px] leading-[1.5] font-medium opacity-80">{d}</p>
              </div>
            </FadeIn>
          ))}
        </div>
        <FadeIn delay={0.5}><Button onClick={next} label={copy.continue} /></FadeIn>
      </Scene>
    ),
  },
  {
    id: "learning",
    render: ({ next }) => (
      <Scene theme="dark">
        <Kicker light>{copy.learningKicker}</Kicker>
        <H>{copy.learningTitle}</H>
        <div className="flex flex-col gap-3 mb-10">
          {copy.learning.map(([w, p], i) => (
            <FadeIn key={w} delay={0.1 + i * 0.1}>
              <div className={`rounded-[16px] p-5 md:p-6 grid md:grid-cols-12 gap-2 md:gap-6 items-center ${i === 3 ? "bg-suply-mint text-suply-black" : "bg-suply-white/10 border border-suply-white/10"}`}>
                <div className="md:col-span-3 flex items-center gap-3">
                  <span className="font-display text-[12px] tracking-[0.18em] opacity-60">0{i + 1}</span>
                  <p className="font-display font-extrabold uppercase text-[19px] leading-[1.05]">{w}</p>
                </div>
                <p data-testid={`text-loop-${i}`} className="md:col-span-9 text-[16px] md:text-[18px] leading-[1.5] font-medium opacity-90">{p}</p>
              </div>
            </FadeIn>
          ))}
        </div>
        <FadeIn delay={0.55}><Button onClick={next} label={copy.continue} theme="mint" /></FadeIn>
      </Scene>
    ),
  },
  {
    id: "closing",
    render: () => (
      <div className="flex-1 relative bg-suply-black text-suply-white flex flex-col overflow-hidden">
        <div className="absolute inset-0 opacity-30"><div className="network-sheen absolute inset-0" /></div>
        <LogoWatermark />
        <Scene theme="dark" className="!bg-transparent">
          <FadeIn>
            <CoBrand className="mb-12" />
            <div className="w-14 h-1 bg-suply-mint mb-10" />
          </FadeIn>
          <FadeIn delay={0.15}>
            <blockquote data-testid="text-quote" className="font-display font-extrabold uppercase leading-[1.02] text-[clamp(28px,4.6vw,56px)] max-w-[1050px]">
              {copy.closingStart} <span className="text-suply-mint">{copy.closingHighlight}</span> {copy.closingEnd}
            </blockquote>
          </FadeIn>
        </Scene>
      </div>
    ),
  },
]; }

export default function PalmarPilotReviewDeck() {
  const { language, setLanguage } = usePresentationLanguage();
  const copy = language === "es" ? palmarReviewSpanish : palmarReviewEnglish;
  const scenes = React.useMemo(() => createScenes(copy), [copy]);
  return (
    <PresentationShell
      scenes={scenes}
      clientName={copy.clientName}
      clientLogo={{ src: "/palmarlogo.png.webp", alt: "Palmar" }}
      language={language}
      onLanguageChange={setLanguage}
    />
  );
}
