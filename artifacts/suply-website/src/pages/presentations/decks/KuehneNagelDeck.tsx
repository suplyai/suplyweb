import React from "react";
import { motion } from "framer-motion";
import PresentationShell, { type DeckScene } from "../PresentationShell";

/* ── Small helpers in the Suply design language ── */

function Scene({ children, dark, mint }: { children: React.ReactNode; dark?: boolean; mint?: boolean }) {
  return (
    <div
      className={`flex-1 px-5 sm:px-10 lg:px-20 py-10 lg:py-16 ${
        dark ? "bg-suply-black text-suply-white" : mint ? "bg-suply-mint text-suply-black" : "text-suply-black"
      }`}
    >
      <div className="max-w-[1100px] mx-auto w-full">{children}</div>
    </div>
  );
}

function Kicker({ children, light }: { children: React.ReactNode; light?: boolean }) {
  return (
    <span
      className={`block font-display text-[12px] tracking-[0.18em] uppercase mb-6 ${
        light ? "text-suply-mint" : "text-suply-black/50"
      }`}
    >
      {children}
    </span>
  );
}

function H({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <h2
      className={`font-display font-extrabold uppercase leading-[0.98] text-[clamp(34px,6.5vw,76px)] mb-8 ${className}`}
    >
      {children}
    </h2>
  );
}

function FadeIn({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.4 }}>
      {children}
    </motion.div>
  );
}

function NextButton({ onClick, label = "Continue" }: { onClick: () => void; label?: string }) {
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-2 bg-suply-black text-suply-white font-sans font-semibold text-[14px] rounded-[12px] px-6 py-3.5 hover:bg-suply-black/85 transition-colors"
    >
      {label}
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        <path d="M5 2L10 7L5 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

/* ── Scenes ── */

const scenes: DeckScene[] = [
  {
    id: "cover",
    render: ({ next }) => (
      <div className="flex-1 relative text-suply-white">
        <img
          src="/cargopl1.webp"
          alt=""
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-suply-black/70" />
        <div className="absolute inset-0 bg-gradient-to-t from-suply-black/70 via-transparent to-suply-black/40" />
        <div className="relative px-5 sm:px-10 lg:px-20 py-10 lg:py-16">
          <div className="max-w-[1100px] mx-auto w-full">
        <div className="min-h-[70vh] flex flex-col justify-center">
          <FadeIn>
            <div className="flex items-center gap-5 mb-10">
              <img src="/logo_white (1).png" alt="Suply" className="h-[28px] w-auto" />
              <span className="text-suply-white/40 text-[22px] font-sans font-light">×</span>
              <img
                src="/kn-logo.svg"
                alt="Kuehne + Nagel"
                className="h-[26px] w-auto"
                style={{ filter: "brightness(0) invert(1)" }}
              />
            </div>
            <Kicker light>A strategic discussion</Kicker>
            <h1 className="font-display font-extrabold uppercase leading-[0.96] text-[clamp(40px,8vw,96px)] mb-10">
              The intelligence layer for perishable supply chains.
            </h1>
          </FadeIn>
          <FadeIn delay={0.15}>
            <p className="text-suply-white/70 max-w-[560px] text-[17px] leading-[1.65] mb-10">
              Most operators can determine where cargo is. Far fewer can explain why quality outcomes differ between
              seemingly identical shipments.
            </p>
            <button
              onClick={next}
              className="inline-flex items-center gap-2 bg-suply-mint text-suply-black font-sans font-semibold text-[14px] rounded-[12px] px-6 py-3.5 hover:bg-suply-mint/85 transition-colors"
            >
              Begin
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M5 2L10 7L5 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </FadeIn>
        </div>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "questions",
    render: ({ next }) => (
      <Scene>
        <Kicker>Executive summary</Kicker>
        <H>
          When quality fails, the same questions always emerge.
        </H>
        <div className="grid sm:grid-cols-2 gap-3 max-w-[820px] mb-10">
          {[
            "What happened?",
            "Where did it happen?",
            "How severe was the impact?",
            "Who was responsible?",
            "What was the commercial consequence?",
            "How can value be recovered?",
          ].map((q, i) => (
            <FadeIn key={q} delay={0.08 * i}>
              <div className="rounded-[12px] bg-suply-black/5 border border-suply-black/10 px-5 py-4 font-sans font-medium text-[16px]">
                {q}
              </div>
            </FadeIn>
          ))}
        </div>
        <p className="text-suply-black/60 max-w-[620px] text-[16px] leading-[1.65] mb-10">
          These questions often remain unanswered until after cargo has arrived and commercial disputes have already
          begun. Suply was built to address this problem.
        </p>
        <NextButton onClick={next} />
      </Scene>
    ),
  },
  {
    id: "hidden-cost",
    render: ({ next }) => (
      <Scene mint>
        <Kicker>The hidden cost of perishable logistics</Kicker>
        <H>
          The challenge is not visibility. It's causation.
        </H>
        <div className="grid lg:grid-cols-2 gap-10 mb-10">
          <div className="flex flex-col gap-4">
            {[
              "A temperature excursion lasting only a few hours may reduce remaining shelf life by several days.",
              "A delayed handover may impact product quality long before visible symptoms appear.",
              "A handling event at one point in the chain may only become evident at destination.",
            ].map((s, i) => (
              <FadeIn key={i} delay={0.08 * i}>
                <p className="rounded-[12px] bg-suply-black/10 px-5 py-4 text-[15px] leading-[1.6]">{s}</p>
              </FadeIn>
            ))}
          </div>
          <FadeIn delay={0.2}>
            <div className="rounded-[12px] bg-suply-black text-suply-white p-7">
              <p className="font-display text-[12px] tracking-[0.18em] uppercase text-suply-white/50 mb-5">
                Without causation
              </p>
              <ul className="flex flex-col gap-3 text-[16px] font-sans font-medium">
                <li>— Liability is disputed</li>
                <li>— Claims take longer to resolve</li>
                <li>— Operational failures repeat</li>
                <li>— Valuable learning opportunities are lost</li>
              </ul>
            </div>
          </FadeIn>
        </div>
        <NextButton onClick={next} />
      </Scene>
    ),
  },
  {
    id: "why-built",
    render: ({ next }) => (
      <Scene>
        <Kicker>Why we built Suply</Kicker>
        <H>
          Most logistics tech begins with tracking. Suply began with claims.
        </H>
        <p className="text-suply-black/60 max-w-[620px] text-[16px] leading-[1.65] mb-8">
          Working directly with exporters, importers and quality teams, we saw the same pattern: when shipments
          failed, stakeholders possessed vast amounts of data but very little understanding. Customers rarely asked
          "where is my shipment?" — they asked:
        </p>
        <div className="grid sm:grid-cols-2 gap-3 max-w-[820px] mb-10">
          {['"What happened?"', '"Can we prove it?"', '"Who is responsible?"', '"How quickly can we recover our losses?"'].map(
            (q, i) => (
              <FadeIn key={q} delay={0.08 * i}>
                <div className="rounded-[12px] bg-suply-mint px-5 py-5 font-display font-extrabold uppercase text-[19px] leading-[1.15]">
                  {q}
                </div>
              </FadeIn>
            ),
          )}
        </div>
        <p className="text-suply-black/60 max-w-[620px] text-[16px] leading-[1.65] mb-10">
          Suply creates objective evidence throughout the journey — and transforms that evidence into actionable
          intelligence.
        </p>
        <NextButton onClick={next} />
      </Scene>
    ),
  },
  {
    id: "who-we-serve",
    render: ({ next }) => (
      <Scene>
        <Kicker>Who we serve today</Kicker>
        <H>High-value perishables. Consistent objectives.</H>
        <p className="text-suply-black/60 max-w-[620px] text-[16px] leading-[1.65] mb-8">
          Fresh produce exporters. Seafood exporters. Importers. Quality assurance teams. Claims and risk specialists.
          Logistics operators. Although products differ, their objectives remain remarkably consistent:
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-10">
          {[
            ["Reduce risk", "Identify quality-impacting events before they become losses."],
            ["Understand root causes", "Move beyond identifying that a shipment failed and understand why."],
            ["Improve accountability", "Objective evidence across all participants in the chain."],
            ["Accelerate recovery", "Improve claim outcomes and reduce time to resolution."],
            ["Learn from every shipment", "Transform operational failures into future improvements."],
          ].map(([h, p], i) => (
            <FadeIn key={h} delay={0.07 * i}>
              <div className="rounded-[12px] bg-suply-black/5 border border-suply-black/10 p-5 h-full">
                <p className="font-display font-extrabold uppercase text-[17px] leading-[1.1] mb-2">{h}</p>
                <p className="text-suply-black/60 text-[14px] leading-[1.55]">{p}</p>
              </div>
            </FadeIn>
          ))}
        </div>
        <NextButton onClick={next} />
      </Scene>
    ),
  },
  {
    id: "learned",
    render: ({ next }) => (
      <Scene dark>
        <Kicker light>What we have learned</Kicker>
        <H>
          Visibility is no longer the challenge. <span className="text-suply-mint">Intelligence is.</span>
        </H>
        <p className="text-suply-white/70 max-w-[620px] text-[16px] leading-[1.65] mb-8">
          Customers rarely ask us "where is my cargo?" Instead they ask:
        </p>
        <div className="flex flex-wrap gap-2.5 max-w-[860px] mb-10">
          {[
            "Why was quality reduced?",
            "Which handover created risk?",
            "Which route performs best?",
            "Which carrier performs best?",
            "Which facilities repeatedly create issues?",
            "How much shelf life was lost?",
            "How can future losses be prevented?",
          ].map((q, i) => (
            <FadeIn key={q} delay={0.06 * i}>
              <span className="inline-block rounded-full border border-suply-white/25 px-4 py-2.5 text-[14px] font-sans font-medium text-suply-white/85">
                {q}
              </span>
            </FadeIn>
          ))}
        </div>
        <p className="font-display font-extrabold uppercase text-[clamp(22px,3.4vw,36px)] leading-[1.05] max-w-[720px] mb-10">
          The industry's next phase is not greater visibility. It is explainability.
        </p>
        <button
          onClick={next}
          className="inline-flex items-center gap-2 bg-suply-mint text-suply-black font-sans font-semibold text-[14px] rounded-[12px] px-6 py-3.5 hover:bg-suply-mint/85 transition-colors"
        >
          Continue
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M5 2L10 7L5 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </Scene>
    ),
  },
  {
    id: "what-we-built",
    render: ({ next }) => (
      <Scene>
        <Kicker>What we have built</Kicker>
        <H>One platform. Four levels of value.</H>
        <p className="text-suply-black/60 max-w-[620px] text-[16px] leading-[1.65] mb-8">
          Suply combines condition monitoring, shipment milestones, route information, environmental data, commercial
          documentation and AI-powered analysis into a single intelligence platform.
        </p>
        <div className="flex flex-col gap-3 max-w-[720px] mb-10">
          {[
            ["01", "Visibility", "Where cargo is.", "bg-suply-black/5 border border-suply-black/10"],
            ["02", "Evidence", "What happened.", "bg-suply-black/10"],
            ["03", "Analysis", "Why it happened.", "bg-suply-mint"],
            ["04", "Intelligence", "How future outcomes can be improved.", "bg-suply-black text-suply-white"],
          ].map(([num, h, p, cls], i) => (
            <FadeIn key={h} delay={0.08 * i}>
              <div className={`rounded-[12px] px-6 py-5 flex items-center gap-5 ${cls}`}>
                <span className="font-display text-[13px] tracking-[0.12em] opacity-50">{num}</span>
                <span className="font-display font-extrabold uppercase text-[20px] leading-none w-[190px] shrink-0">
                  {h}
                </span>
                <span className="font-sans text-[15px] opacity-75">{p}</span>
              </div>
            </FadeIn>
          ))}
        </div>
        <NextButton onClick={next} />
      </Scene>
    ),
  },
  {
    id: "hardware",
    render: ({ next }) => (
      <div className="flex-1 relative overflow-hidden bg-suply-mint text-suply-black">
        <motion.img
          src="/handecho.webp"
          alt="Hand holding the Suply tracking device"
          initial={{ opacity: 0, y: "30%" }}
          animate={{ opacity: 1, y: "12%" }}
          transition={{ delay: 0.25, duration: 0.6, ease: "easeOut" }}
          className="hidden sm:block absolute bottom-0 right-[-4%] lg:right-[2%] w-[56vw] max-w-[900px] min-w-[380px] pointer-events-none select-none"
        />
        <div className="relative px-5 sm:px-10 lg:px-20 py-10 lg:py-16">
          <div className="max-w-[1100px] mx-auto w-full">
            <Kicker>Hardware designed for mass deployment</Kicker>
            <H>The size of a stick of gum. The economics of scale.</H>
            <div className="grid sm:grid-cols-2 gap-3 mb-8 max-w-[640px]">
              {[
                "Approximately the size of a stick of gum",
                "Runs on a standard watch battery",
                "Classified as non-dangerous goods",
                "No recovery process required",
                "No refurbishment cycle",
                "Economics that support deployment at scale",
              ].map((f, i) => (
                <FadeIn key={f} delay={0.07 * i}>
                  <div className="rounded-[12px] bg-suply-black/10 px-5 py-4 text-[15px] font-sans font-medium leading-[1.5] h-full">
                    {f}
                  </div>
                </FadeIn>
              ))}
            </div>
            <FadeIn delay={0.3}>
              <div className="rounded-[12px] bg-suply-white px-6 py-5 max-w-[560px] mb-10">
                <p className="text-[16px] font-sans font-semibold leading-[1.6]">
                  Rather than selectively monitoring a small percentage of shipments, customers can build intelligence
                  across entire trade lanes and product categories.
                </p>
              </div>
            </FadeIn>
            <NextButton onClick={next} />
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "compounds",
    render: ({ next }) => (
      <Scene>
        <Kicker>Intelligence compounds</Kicker>
        <H>The most valuable asset is not the device. It's the learning.</H>
        <p className="text-suply-black/60 max-w-[620px] text-[16px] leading-[1.65] mb-8">
          Every deployment contributes route performance, facility performance, carrier performance, product-specific
          behaviour, seasonal patterns and quality outcomes.
        </p>
        <div className="grid lg:grid-cols-2 gap-3 max-w-[900px] mb-10">
          <FadeIn>
            <div className="rounded-[12px] bg-suply-black/5 border border-suply-black/10 p-6 h-full">
              <p className="font-display text-[12px] tracking-[0.18em] uppercase text-suply-black/50 mb-3">Today</p>
              <p className="text-[16px] leading-[1.6]">
                Monitor shipments, understand failures, improve recovery outcomes.
              </p>
            </div>
          </FadeIn>
          <FadeIn delay={0.12}>
            <div className="rounded-[12px] bg-suply-black text-suply-white p-6 h-full">
              <p className="font-display text-[12px] tracking-[0.18em] uppercase text-suply-mint mb-3">At scale</p>
              <p className="text-[16px] leading-[1.6]">
                Risk prediction · Shelf-life intelligence · Route, carrier and facility benchmarking · Quality
                optimisation.
              </p>
            </div>
          </FadeIn>
        </div>
        <p className="font-display font-extrabold uppercase text-[clamp(20px,3vw,32px)] leading-[1.08] max-w-[760px] mb-10">
          A continuously improving intelligence network — identifying patterns invisible at individual shipment level.
        </p>
        <NextButton onClick={next} />
      </Scene>
    ),
  },
  {
    id: "why-kn",
    render: ({ next }) => (
      <Scene dark>
        <Kicker light>Why this matters for Kuehne + Nagel</Kicker>
        <img
          src="/kn-logo.svg"
          alt="Kuehne + Nagel"
          className="h-[30px] w-auto mb-8"
          style={{ filter: "brightness(0) invert(1)" }}
        />
        <H>
          A new layer of premium perishables services.
        </H>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-10">
          {[
            ["Continuous quality assurance", "Objective condition intelligence throughout the shipment lifecycle."],
            ["Exception management", "Earlier identification of quality-impacting events while cargo remains in motion."],
            ["Root cause analysis", "Understanding not only that an issue occurred, but why."],
            ["Customer transparency", "Objective evidence and explainable outcomes for your customers."],
            ["Operational improvement", "Recurring weaknesses identified across routes, facilities and handovers."],
            ["Data-driven differentiation", "Beyond visibility, towards explainable logistics performance."],
          ].map(([h, p], i) => (
            <FadeIn key={h} delay={0.07 * i}>
              <div className="rounded-[12px] bg-suply-white/10 border border-suply-white/10 p-5 h-full">
                <p className="font-display font-extrabold uppercase text-[16px] leading-[1.12] mb-2 text-suply-mint">
                  {h}
                </p>
                <p className="text-suply-white/70 text-[14px] leading-[1.55]">{p}</p>
              </div>
            </FadeIn>
          ))}
        </div>
        <button
          onClick={next}
          className="inline-flex items-center gap-2 bg-suply-mint text-suply-black font-sans font-semibold text-[14px] rounded-[12px] px-6 py-3.5 hover:bg-suply-mint/85 transition-colors"
        >
          Continue
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M5 2L10 7L5 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </Scene>
    ),
  },
  {
    id: "closing",
    render: () => (
      <Scene dark>
        <div className="min-h-[70vh] flex flex-col justify-center">
          <FadeIn>
            <Kicker light>Closing thought</Kicker>
            <h2 className="font-display font-extrabold uppercase leading-[0.98] text-[clamp(34px,6.5vw,80px)] mb-8 max-w-[1000px]">
              The industry spent decades learning to move cargo. The next decade will be defined by{" "}
              <span className="text-suply-mint">understanding it.</span>
            </h2>
          </FadeIn>
          <FadeIn delay={0.15}>
            <p className="text-suply-white/70 max-w-[560px] text-[17px] leading-[1.65] mb-10">
              Suply is building the intelligence layer that makes that possible. We'd welcome the opportunity to
              explore what this could look like for Kuehne + Nagel.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href="mailto:simon@suply.ai"
                className="inline-flex items-center gap-2 bg-suply-mint text-suply-black font-sans font-semibold text-[14px] rounded-[12px] px-6 py-3.5 hover:bg-suply-mint/85 transition-colors"
              >
                Start the conversation
              </a>
              <a
                href="/"
                className="inline-flex items-center gap-2 border border-suply-white/25 text-suply-white font-sans font-semibold text-[14px] rounded-[12px] px-6 py-3.5 hover:bg-suply-white/10 transition-colors"
              >
                Visit suply.ai
              </a>
            </div>
          </FadeIn>
        </div>
      </Scene>
    ),
  },
];

export default function KuehneNagelDeck() {
  return <PresentationShell scenes={scenes} clientName="Kuehne + Nagel" />;
}
