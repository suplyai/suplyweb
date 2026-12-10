import React from "react";
import { motion } from "framer-motion";
import PresentationShell, { type DeckScene } from "../PresentationShell";

type Theme = "light" | "dark" | "mint" | "peach" | "cream";

function Scene({ children, theme = "light" }: { children: React.ReactNode; theme?: Theme }) {
  const t: Record<Theme, string> = {
    light: "bg-suply-off-white text-suply-black",
    dark: "bg-suply-black text-suply-white",
    mint: "bg-suply-mint text-suply-black",
    peach: "bg-suply-peach text-suply-black",
    cream: "bg-suply-cream text-suply-black",
  };
  return (
    <div className={`flex-1 flex flex-col px-5 sm:px-10 lg:px-20 py-10 lg:py-16 ${t[theme]}`}>
      <div className="relative z-10 max-w-[1100px] mx-auto w-full flex-1 flex flex-col justify-center">{children}</div>
    </div>
  );
}

function Kicker({ children, light }: { children: React.ReactNode; light?: boolean }) {
  return (
    <span
      data-testid="text-kicker"
      className={`block font-display text-[12px] md:text-[14px] tracking-[0.18em] uppercase mb-4 md:mb-6 ${light ? "text-suply-mint" : "text-suply-black/50"}`}
    >
      {children}
    </span>
  );
}

function H({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <h2
      data-testid="text-heading"
      className={`font-display font-extrabold uppercase leading-[0.97] text-[clamp(32px,5.6vw,68px)] mb-6 md:mb-8 max-w-[1000px] ${className}`}
    >
      {children}
    </h2>
  );
}

function FadeIn({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function Button({ onClick, label = "Continue", theme = "dark" }: { onClick: () => void; label?: string; theme?: "dark" | "mint" }) {
  const c = theme === "mint" ? "bg-suply-mint text-suply-black hover:bg-suply-mint/85" : "bg-suply-black text-suply-white hover:bg-suply-black/85";
  return (
    <button
      type="button"
      data-testid="button-continue"
      onClick={onClick}
      className={`inline-flex items-center gap-3 font-sans font-semibold text-[15px] rounded-[12px] px-8 py-4 transition-colors cursor-pointer ${c}`}
    >
      {label}
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        <path d="M5 2L10 7L5 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

function Lead({ children, dark, className = "" }: { children: React.ReactNode; dark?: boolean; className?: string }) {
  return (
    <p className={`text-[18px] md:text-[21px] leading-[1.55] font-medium ${dark ? "text-suply-white/75" : "text-suply-black/75"} ${className}`}>
      {children}
    </p>
  );
}

function Note({ children, dark }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <p
      data-testid="text-caveat"
      className={`font-display text-[12px] md:text-[13px] tracking-[0.14em] uppercase ${dark ? "text-suply-white/50" : "text-suply-black/50"}`}
    >
      {children}
    </p>
  );
}

const scenes: DeckScene[] = [
  {
    id: "cover",
    render: ({ next }) => (
      <div className="flex-1 relative text-suply-white bg-suply-black flex flex-col overflow-hidden">
        <div className="absolute inset-0 opacity-30">
          <div className="network-sheen absolute inset-0" />
        </div>
        <div className="hero-grain opacity-20" />
        <Scene theme="dark">
          <FadeIn>
            <img src="/logo_white (1).png" alt="Suply" className="h-[30px] w-auto mb-12" />
            <Kicker light>Suply</Kicker>
            <h1 data-testid="text-title" className="font-display font-extrabold uppercase leading-[0.94] text-[clamp(44px,8vw,100px)] mb-8 max-w-[1000px]">
              The intelligence and decision layer for <span className="text-suply-mint">perishable cargo</span>
            </h1>
          </FadeIn>
          <FadeIn delay={0.15}>
            <p className="text-suply-white/80 max-w-[640px] text-[18px] md:text-[20px] leading-[1.6] mb-10 font-medium">
              Suply turns shipment data into an understanding of product impact and a clear next step.
            </p>
            <Button onClick={next} label="Begin" theme="mint" />
          </FadeIn>
        </Scene>
      </div>
    ),
  },
  {
    id: "problem",
    render: ({ next }) => (
      <Scene theme="light">
        <Kicker>The problem</Kicker>
        <H>The data arrives. The decision is still missing.</H>
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-14 items-start mb-10">
          <FadeIn className="lg:col-span-5" delay={0.1}>
            <Lead className="mb-5">Perishable products need controlled conditions throughout their journey. This is the cold chain.</Lead>
            <Lead>Dashboards, PDFs and spreadsheets report what happened. Customers still have to work out which events matter, how they affect the product and what to do next.</Lead>
          </FadeIn>
          <div className="lg:col-span-7 flex flex-col gap-3">
            {["Which events matter?", "How do they affect the product?", "What to do next?"].map((q, i) => (
              <FadeIn key={q} delay={0.2 + i * 0.1}>
                <div className="flex items-center gap-4 p-5 rounded-[16px] bg-suply-white border border-suply-black/5 shadow-sm">
                  <div className="w-8 h-8 rounded-full bg-suply-mint flex items-center justify-center font-display text-[16px] shrink-0">{i + 1}</div>
                  <p className="font-display font-extrabold uppercase text-[18px] md:text-[22px]">{q}</p>
                </div>
              </FadeIn>
            ))}
            <FadeIn delay={0.55}>
              <div className="bg-suply-peach/40 border border-suply-peach/60 rounded-[12px] px-6 py-5">
                <p className="font-display uppercase tracking-wide text-[15px] md:text-[18px]">
                  That interpretation takes time while cargo, money and customer relationships remain at risk.
                </p>
              </div>
            </FadeIn>
          </div>
        </div>
        <FadeIn delay={0.6}><Button onClick={next} /></FadeIn>
      </Scene>
    ),
  },
  {
    id: "solution",
    render: ({ next }) => (
      <Scene theme="dark">
        <Kicker light>The solution</Kicker>
        <H>Intelligence that connects shipment conditions to business decisions</H>
        <div className="grid md:grid-cols-3 gap-4 mb-10">
          {[
            "A small sensor travels with the cargo.",
            "Suply combines its readings with shipment events, handling information and product requirements.",
            "It surfaces the events that matter, assesses their potential impact and helps customers take the next step.",
          ].map((s, i) => (
            <FadeIn key={i} delay={0.1 + i * 0.12} className="h-full">
              <div className="h-full rounded-[16px] bg-suply-white/10 border border-suply-white/10 p-6">
                <div className="w-9 h-9 rounded-full bg-suply-mint text-suply-black flex items-center justify-center font-display text-[18px] mb-5">{i + 1}</div>
                <p className="text-[17px] md:text-[18px] leading-[1.45] font-semibold">{s}</p>
              </div>
            </FadeIn>
          ))}
        </div>
        <FadeIn delay={0.5}><Button onClick={next} theme="mint" /></FadeIn>
      </Scene>
    ),
  },
  {
    id: "customer",
    render: ({ next }) => (
      <Scene theme="cream">
        <Kicker>What the customer gets</Kicker>
        <H>What happened. What it means. What to do next.</H>
        <div className="grid md:grid-cols-3 gap-4 mb-5">
          {[
            ["What happened", "The shipment exceeded its agreed temperature limit during a seven-hour airport stop.", "bg-suply-white"],
            ["What it means", "Suply assesses the exposure against the product’s requirements and flags the potential quality impact.", "bg-suply-mint"],
            ["What to do next", "The customer can initiate a quality review and use the supporting handling evidence to pursue a potential claim.", "bg-suply-black text-suply-white"],
          ].map(([h, p, cls], i) => (
            <FadeIn key={h} delay={0.1 + i * 0.12} className="h-full">
              <div className={`h-full rounded-[16px] border border-suply-black/5 shadow-sm p-6 ${cls}`}>
                <p className="font-display text-[12px] tracking-[0.18em] opacity-50 mb-3">0{i + 1}</p>
                <p className="font-display font-extrabold uppercase text-[22px] leading-[1.05] mb-4">{h}</p>
                <p className="text-[16px] leading-[1.5] font-medium opacity-85">{p}</p>
              </div>
            </FadeIn>
          ))}
        </div>
        <div className="mb-8"><Note>Illustrative example.</Note></div>
        <FadeIn delay={0.5}><Button onClick={next} /></FadeIn>
      </Scene>
    ),
  },
  {
    id: "business-model",
    render: ({ next }) => (
      <Scene theme="mint">
        <Kicker>Business model</Kicker>
        <H>Shipment intelligence for $20 per shipment</H>
        <div className="grid lg:grid-cols-12 gap-8 items-stretch mb-10">
          <FadeIn className="lg:col-span-5" delay={0.1}>
            <div className="h-full rounded-[20px] bg-suply-black text-suply-white p-8 flex flex-col justify-center">
              <p data-testid="text-price" className="font-display font-extrabold text-[clamp(72px,12vw,140px)] leading-none text-suply-mint">$20</p>
              <p className="font-display uppercase tracking-wide text-[14px] mt-3 text-suply-white/60">per shipment</p>
            </div>
          </FadeIn>
          <FadeIn className="lg:col-span-7" delay={0.2}>
            <div className="h-full flex flex-col gap-4">
              <div className="grid grid-cols-3 gap-3">
                {["Device", "Analysis", "Claim evidence"].map((x) => (
                  <div key={x} className="rounded-[12px] bg-suply-white px-4 py-5 font-display font-extrabold uppercase text-[14px] md:text-[18px] text-center">{x}</div>
                ))}
              </div>
              <p className="text-[18px] md:text-[20px] font-semibold">The device, analysis and supporting claim evidence in one price.</p>
              <Lead>Customers pay as they ship. Revenue grows as they extend Suply across more shipments and routes.</Lead>
              <p className="font-display uppercase tracking-wide text-[15px] md:text-[18px]">No device collection. No separate platform fee.</p>
            </div>
          </FadeIn>
        </div>
        <FadeIn delay={0.5}><Button onClick={next} /></FadeIn>
      </Scene>
    ),
  },
  {
    id: "traction",
    render: ({ next }) => (
      <Scene theme="light">
        <Kicker>Traction</Kicker>
        <H>Camposol and Palmar onboarding after extensive two-month trials</H>
        <FadeIn delay={0.05}>
          <Lead className="mb-8 max-w-[760px]">Suply went live in September 2026. Both companies are onboarding in the week of 26 October.</Lead>
        </FadeIn>
        <div className="grid md:grid-cols-2 gap-4 mb-4">
          {[
            ["/fundraising-camposol.png", "Camposol", "CAMPOSOL", "A leading global blueberry producer and exporter."],
            ["/fundraising-palmar.png", "Palmar", "PALMAR", "One of Ecuador’s leading banana exporters."],
          ].map(([src, alt, name, d], i) => (
            <FadeIn key={name} delay={0.1 + i * 0.1} className="h-full">
              <div className="h-full rounded-[16px] bg-suply-white border border-suply-black/5 shadow-sm p-6 flex items-center gap-5">
                <div className="w-[120px] h-[72px] shrink-0 flex items-center justify-center">
                  <img src={src} alt={alt} className="max-h-full max-w-full object-contain" />
                </div>
                <div>
                  <p className="font-display font-extrabold uppercase text-[20px] mb-1">{name}</p>
                  <p className="text-suply-black/70 text-[15px] leading-[1.45] font-medium">{d}</p>
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
        <div className="grid sm:grid-cols-3 gap-4 mb-6">
          {[
            ["$152k", "signed business", "bg-suply-mint text-suply-black"],
            ["$1.2m", "expansion commitments", "bg-suply-peach text-suply-black"],
            ["$10.7m", "potential revenue in late-stage discussions", "bg-suply-black text-suply-white"],
          ].map(([n, l, cls], i) => (
            <FadeIn key={n} delay={0.3 + i * 0.1} className="h-full">
              <div className={`h-full rounded-[16px] p-6 ${cls}`}>
                <p data-testid={`text-metric-${i}`} className="font-display font-extrabold text-[clamp(40px,6vw,64px)] leading-none mb-3">{n}</p>
                <p className="text-[15px] font-semibold opacity-80">{l}</p>
              </div>
            </FadeIn>
          ))}
        </div>
        <p className="text-[17px] font-semibold mb-3">50+ companies in early conversations.</p>
        <div className="mb-8"><Note>Management figures. Commitments and pipeline are separate from recognised revenue.</Note></div>
        <FadeIn delay={0.6}><Button onClick={next} /></FadeIn>
      </Scene>
    ),
  },
  {
    id: "market",
    render: ({ next }) => (
      <Scene theme="peach">
        <Kicker>Market opportunity</Kicker>
        <H>Starting with exporters whose margins depend on product condition</H>
        <div className="grid lg:grid-cols-2 gap-8 mb-10 items-stretch">
          <FadeIn delay={0.1}>
            <Lead className="mb-5">For exporters of perishable goods, compromised cargo can mean rejected deliveries, discounts and disputed claims.</Lead>
            <Lead>Suply gives their operations, quality and claims teams intelligence to support those decisions.</Lead>
          </FadeIn>
          <FadeIn delay={0.2}>
            <div className="h-full rounded-[20px] bg-suply-black text-suply-white p-8">
              <p className="font-display text-[13px] tracking-[0.14em] uppercase text-suply-white/60 mb-4">$20 per shipment</p>
              <p className="font-display text-[clamp(18px,2.4vw,24px)] uppercase text-suply-white/80 mb-2">1,000,000 paid shipments</p>
              <p data-testid="text-market-revenue" className="font-display font-extrabold text-[clamp(56px,9vw,100px)] leading-none text-suply-mint mb-4">$20m</p>
              <p className="text-[15px] text-suply-white/70 font-medium">in revenue</p>
            </div>
          </FadeIn>
        </div>
        <div className="mb-8"><Note>Illustrative revenue calculation, not a forecast.</Note></div>
        <FadeIn delay={0.4}><Button onClick={next} /></FadeIn>
      </Scene>
    ),
  },
  {
    id: "growth",
    render: ({ next }) => (
      <Scene theme="dark">
        <Kicker light>Growth strategy</Kicker>
        <H>An intelligence layer that grows with every shipment</H>
        <div className="flex flex-col gap-3 mb-6">
          {[
            ["Today", "Informed decisions", "Identify significant events, assess potential product impact and support the customer’s next action.", "bg-suply-mint text-suply-black"],
            ["Next", "Connected insurance", "Bring shipment evidence into insurance workflows to support claims assessment and eligible payouts.", "bg-suply-white/10 border border-suply-white/15"],
            ["Longer term", "Earlier intervention", "Use shipment histories and verified outcomes to identify emerging risks and recommend action before damage occurs.", "bg-suply-white/5 border border-dashed border-suply-white/25"],
          ].map(([w, h, p, cls], i) => (
            <FadeIn key={w} delay={0.1 + i * 0.12}>
              <div className={`rounded-[16px] p-5 md:p-6 grid md:grid-cols-12 gap-3 md:gap-6 items-center ${cls}`}>
                <div className="md:col-span-3">
                  <p className="font-display text-[12px] tracking-[0.18em] uppercase opacity-60 mb-1">{w}</p>
                  <p className="font-display font-extrabold uppercase text-[20px] leading-[1.05]">{h}</p>
                </div>
                <p className="md:col-span-9 text-[16px] md:text-[17px] leading-[1.5] font-medium opacity-90">{p}</p>
              </div>
            </FadeIn>
          ))}
        </div>
        <div className="mb-8"><Note dark>Insurance integration and prediction are roadmap opportunities.</Note></div>
        <FadeIn delay={0.5}><Button onClick={next} theme="mint" /></FadeIn>
      </Scene>
    ),
  },
  {
    id: "competition",
    render: ({ next }) => (
      <Scene theme="light">
        <Kicker>Competitive position</Kicker>
        <H>Our focus is the decision the customer needs to make</H>
        <div className="grid md:grid-cols-2 gap-4 mb-5">
          <FadeIn delay={0.1}>
            <div className="h-full rounded-[20px] bg-suply-black/5 border border-suply-black/10 p-7">
              <p className="font-display text-[12px] tracking-[0.18em] uppercase text-suply-black/50 mb-3">Established platforms</p>
              <p className="text-[19px] leading-[1.5] font-medium text-suply-black/80">Established platforms provide tracking, condition monitoring and alerts. Some also offer analytics and intervention tools.</p>
            </div>
          </FadeIn>
          <FadeIn delay={0.2}>
            <div className="h-full rounded-[20px] bg-suply-black text-suply-white p-7">
              <p className="font-display text-[12px] tracking-[0.18em] uppercase text-suply-mint mb-3">Suply</p>
              <p className="text-[19px] leading-[1.5] font-semibold">Suply’s focus is connecting significant shipment events to product impact and a practical next step.</p>
            </div>
          </FadeIn>
        </div>
        <FadeIn delay={0.3}>
          <div className="rounded-[16px] bg-suply-mint px-6 py-5 mb-3">
            <p className="font-display uppercase tracking-wide text-[16px] md:text-[20px] mb-4">A low-cost sensor, shipment context and decision support come together in one service.</p>
            <div className="flex flex-wrap gap-2">
              {["Low-cost sensor", "Shipment context", "Decision support"].map((x) => (
                <span key={x} className="rounded-full bg-suply-white px-4 py-2 text-[14px] font-semibold">{x}</span>
              ))}
            </div>
          </div>
        </FadeIn>
        <div className="mt-6"><FadeIn delay={0.4}><Button onClick={next} /></FadeIn></div>
      </Scene>
    ),
  },
  {
    id: "team",
    render: ({ next }) => (
      <Scene theme="cream">
        <Kicker>Team</Kicker>
        <H>Experience building, selling and scaling in this market</H>
        <div className="grid md:grid-cols-3 gap-4 mb-10">
          {[
            ["Barry Rollins", "Founder & CEO", "Built and sold a supply chain visibility business to private equity. Leads Suply’s strategy and growth.", "BR"],
            ["Simon Porter", "Co-founder", "A decade building commercial teams across freight and export markets. Leads customer acquisition and expansion.", "SP"],
            ["Ivan Marfei", "CTO", "Built logistics technology and machine learning platforms, including AI solutions for cold chain operations.", "IM"],
          ].map(([n, r, b, ini], i) => (
            <FadeIn key={n} delay={0.1 + i * 0.12} className="h-full">
              <div className="h-full rounded-[16px] bg-suply-white border border-suply-black/5 shadow-sm p-6">
                <div className="w-14 h-14 rounded-full bg-suply-mint flex items-center justify-center font-display font-extrabold text-[20px] mb-5">{ini}</div>
                <p className="font-display font-extrabold uppercase text-[20px] leading-[1.05]">{n}</p>
                <p className="font-display text-[12px] tracking-[0.14em] uppercase text-suply-black/50 mt-1 mb-4">{r}</p>
                <p className="text-[16px] leading-[1.5] font-medium text-suply-black/80">{b}</p>
              </div>
            </FadeIn>
          ))}
        </div>
        <FadeIn delay={0.5}><Button onClick={next} /></FadeIn>
      </Scene>
    ),
  },
  {
    id: "raise",
    render: ({ next }) => (
      <Scene theme="mint">
        <Kicker>The raise</Kicker>
        <H>$2m to scale adoption of Suply’s intelligence layer</H>
        <div className="grid lg:grid-cols-12 gap-4 mb-10">
          <FadeIn className="lg:col-span-5" delay={0.1}>
            <div className="h-full rounded-[20px] bg-suply-black text-suply-white p-7">
              <p className="font-display text-[12px] tracking-[0.18em] uppercase text-suply-mint mb-5">12-month commercial targets</p>
              <p data-testid="text-target-revenue" className="font-display font-extrabold text-[clamp(40px,6vw,64px)] leading-none mb-2">$4–6m</p>
              <p className="text-suply-white/70 text-[15px] font-semibold mb-6">revenue</p>
              <p data-testid="text-target-customers" className="font-display font-extrabold text-[clamp(40px,6vw,64px)] leading-none mb-2">80–120</p>
              <p className="text-suply-white/70 text-[15px] font-semibold">paying customers</p>
            </div>
          </FadeIn>
          <div className="lg:col-span-7 flex flex-col gap-3">
            <p className="font-display text-[12px] tracking-[0.18em] uppercase text-suply-black/50">Investment priorities</p>
            {[
              "Commercial leads across Latin America, Europe, the Middle East and Africa, and Asia-Pacific.",
              "Product development to support larger shipment volumes and expand decision support.",
              "The planned Otonomi integration to connect shipment intelligence with insurance workflows.",
            ].map((p, i) => (
              <FadeIn key={i} delay={0.2 + i * 0.1}>
                <div className="flex items-start gap-4 p-5 rounded-[16px] bg-suply-white">
                  <div className="w-8 h-8 rounded-full bg-suply-mint flex items-center justify-center shrink-0 font-display text-[16px]">{i + 1}</div>
                  <p className="text-[17px] font-semibold leading-[1.4]">{p}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
        <FadeIn delay={0.5}><Button onClick={next} /></FadeIn>
      </Scene>
    ),
  },
  {
    id: "closing",
    render: () => (
      <div className="flex-1 relative flex flex-col bg-suply-black text-suply-white overflow-hidden">
        <div className="absolute inset-0 opacity-30">
          <div className="network-sheen absolute inset-0" />
        </div>
        <Scene theme="dark">
          <FadeIn>
            <img src="/logo_white (1).png" alt="Suply" className="h-[30px] w-auto mb-10" />
            <Kicker light>Suply</Kicker>
            <h2 data-testid="text-heading" className="font-display font-extrabold uppercase leading-[0.95] text-[clamp(40px,7.5vw,96px)] mb-8 max-w-[1000px]">
              Understand the impact. <span className="text-suply-mint">Take the next step.</span>
            </h2>
          </FadeIn>
          <FadeIn delay={0.15}>
            <p className="text-suply-white/80 max-w-[640px] text-[20px] md:text-[24px] leading-[1.5] font-medium mb-10">
              The intelligence and decision layer for perishable cargo.
            </p>
            <a
              href="mailto:Barry@suply.ai"
              data-testid="link-contact"
              className="inline-flex items-center gap-3 bg-suply-mint text-suply-black font-sans font-semibold text-[15px] rounded-[12px] px-8 py-4 hover:bg-suply-mint/85 transition-colors"
            >
              Barry@suply.ai
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M2.5 7H11.5M11.5 7L7.5 3M11.5 7L7.5 11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </FadeIn>
        </Scene>
      </div>
    ),
  },
];

export default function FundraisingDeck() {
  return <PresentationShell scenes={scenes} clientName="Suply · Fundraising" language="en" />;
}
