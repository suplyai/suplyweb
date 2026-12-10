import { useId, useState, type CSSProperties, type ReactNode } from "react";
import { Helmet } from "react-helmet-async";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Layout, PageHero, SectionHeader } from "@/components/site/Layout";
import { ButtonLink, CheckIcon } from "@/components/site/primitives";
import { ClipReveal, CountUp, EASE, Parallax, Reveal, ScrollFill, Stagger, StaggerItem } from "@/components/site/motion";
import { BodyCopy, EditorialSplit, GrowFrame } from "@/components/company/parts";
import { cn } from "@/lib/utils";
import "@/components/company/company.css";

/* ─── Calculator helpers ────────────────────────────────────────────────────── */

function fmt(n: number): string {
  return Math.round(n).toLocaleString("en-GB");
}

function fmtMass(kg: number): string {
  if (kg >= 1000) return `${(kg / 1000).toLocaleString("en-GB", { maximumFractionDigits: 1 })} t`;
  return `${fmt(kg)} kg`;
}

/* ─── Calculator component ──────────────────────────────────────────────────── */

function ResultCard({
  label,
  sub,
  value,
  note,
  tone = "white",
}: {
  label: string;
  sub?: string;
  value: string;
  note: ReactNode;
  tone?: "white" | "ink";
}) {
  const ink = tone === "ink";
  return (
    <div className={cn("flex flex-col rounded-[1.25rem] p-5 md:p-6", ink ? "bg-ink text-white" : "bg-white")}>
      <p className={cn("text-[0.9375rem] font-medium", ink ? "text-white/75" : "text-gray-70")}>{label}</p>
      {sub && <p className={cn("mt-1 text-sm", ink ? "text-white/60" : "text-gray-60")}>{sub}</p>}
      <p className="mt-auto pt-8 text-[2.5rem] leading-none tracking-[-0.04em] tabular-nums md:text-[2.75rem]">{value}</p>
      <p className={cn("mt-3 text-[0.8125rem] leading-snug", ink ? "text-white/70" : "text-gray-60")}>{note}</p>
    </div>
  );
}

function WasteCalculator() {
  const [shipments, setShipments] = useState(5000);
  const [inputText, setInputText] = useState("5000");
  const [returnMode, setReturnMode] = useState<"single" | "returned">("single");
  const [showAssumptions, setShowAssumptions] = useState(false);

  const [trackerG, setTrackerG] = useState(100);
  const [echoG, setEchoG] = useState(8);
  const [costPerDevice, setCostPerDevice] = useState(6);
  const [returnPct, setReturnPct] = useState(60);
  const reduced = useReducedMotion();
  const uid = useId();

  function handleSlider(v: number) {
    setShipments(v);
    setInputText(String(v));
  }

  function handleNumberInput(raw: string) {
    setInputText(raw);
    const v = parseInt(raw.replace(/[^0-9]/g, ""), 10);
    if (!isNaN(v)) setShipments(Math.min(50000, Math.max(500, v)));
  }

  function handleNumberBlur() {
    const v = parseInt(inputText.replace(/[^0-9]/g, ""), 10);
    const clamped = isNaN(v) ? 5000 : Math.min(50000, Math.max(500, v));
    const snapped = Math.round(clamped / 500) * 500;
    setShipments(snapped);
    setInputText(String(snapped));
  }

  /* calculations */
  const trackerWaste = (shipments * trackerG) / 1000;
  const echoWaste = (shipments * echoG) / 1000;
  const avoided = Math.max(0, trackerWaste - echoWaste);
  const avoidedPct = trackerWaste > 0 ? Math.round((avoided / trackerWaste) * 100) : 0;
  const returnedUnits = Math.round(shipments * (returnPct / 100));
  const returnFreightCost = returnedUnits * costPerDevice;
  const remainingWaste = shipments - returnedUnits;
  const fill = `${((shipments - 500) / (50000 - 500)) * 100}%`;

  const ids = {
    shipments: `${uid}-shipments`,
    returnQ: `${uid}-return`,
    assumptions: `${uid}-assumptions`,
  };

  return (
    <section aria-labelledby={`${uid}-title`}>
      <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-6">
        <div className="lg:col-span-7">
          <h2 id={`${uid}-title`} className="type-h1 max-w-[44rem]">What real-time trackers generate each year</h2>
        </div>
        <p className="text-l-body text-gray-60 lg:col-span-5 lg:pb-2">
          Real-time 5G trackers carry a lithium battery, cellular modem and antenna in every unit. Enter your shipment volumes to see the batteries discarded, e-waste generated, and — if you run a returns programme — the freight cost on top.
        </p>
      </div>

      <Reveal className="mt-12 md:mt-16">
        <div className="surface-panel grid gap-4 bg-gray-5 p-3 md:p-4 lg:grid-cols-12">
          {/* ── Inputs ─────────────────────────────────────────────── */}
          <div className="flex flex-col gap-8 rounded-[1.5rem] bg-white p-5 md:p-8 lg:col-span-5">
            {/* Shipments */}
            <div>
              <div className="flex items-center justify-between gap-4">
                <label htmlFor={ids.shipments} id={`${ids.shipments}-label`} className="text-[0.9375rem] font-medium">
                  Shipments monitored per year
                </label>
                <input
                  id={ids.shipments}
                  type="text"
                  inputMode="numeric"
                  value={inputText}
                  onChange={e => handleNumberInput(e.target.value)}
                  onBlur={handleNumberBlur}
                  className="field-input w-[7.5rem] py-2.5 text-right font-medium tabular-nums"
                />
              </div>
              <input
                type="range"
                min={500}
                max={50000}
                step={500}
                value={shipments}
                onChange={e => handleSlider(Number(e.target.value))}
                aria-labelledby={`${ids.shipments}-label`}
                className="range-ink mt-3"
                style={{ "--fill": fill } as CSSProperties}
              />
              <div className="flex justify-between text-sm text-gray-60 tabular-nums">
                <span>500</span>
                <span>50,000</span>
              </div>
            </div>

            {/* Toggle */}
            <div>
              <p id={ids.returnQ} className="text-[0.9375rem] font-medium">Do you return your real-time trackers for reuse?</p>
              <div className="segmented mt-3" role="group" aria-labelledby={ids.returnQ}>
                {(["single", "returned"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setReturnMode(mode)}
                    aria-pressed={returnMode === mode}
                    className="min-h-11 cursor-pointer px-4"
                  >
                    {mode === "single" ? "No, single-use" : "Yes, returned"}
                  </button>
                ))}
              </div>
            </div>

            {/* Assumptions toggle */}
            <div className="border-t border-gray-20 pt-6">
              <button
                type="button"
                onClick={() => setShowAssumptions(v => !v)}
                aria-expanded={showAssumptions}
                aria-controls={ids.assumptions}
                className="group flex min-h-11 cursor-pointer items-center gap-3 text-[0.9375rem] text-gray-60 transition-colors hover:text-ink"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full border border-gray-30 transition-colors group-hover:border-ink">
                  <svg
                    width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden
                    className={cn("transition-transform duration-300 ease-brand", showAssumptions && "rotate-180")}
                  >
                    <path d="M3 5L7 9L11 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                Edit assumptions
              </button>

              <AnimatePresence initial={false}>
                {showAssumptions && (
                  <motion.div
                    id={ids.assumptions}
                    initial={reduced ? false : { height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                    transition={{ duration: 0.45, ease: EASE }}
                    className="overflow-hidden"
                  >
                    <div className="grid grid-cols-2 gap-x-3 gap-y-4 pt-5">
                      {[
                        { label: "Tracker weight (g)", value: trackerG, set: setTrackerG },
                        { label: "Suply ECHO weight (g)", value: echoG, set: setEchoG },
                        { label: "Return cost per device ($)", value: costPerDevice, set: setCostPerDevice },
                        { label: "Devices returned (%)", value: returnPct, set: setReturnPct },
                      ].map(({ label, value, set }, i) => (
                        <div key={label} className="flex flex-col">
                          <label htmlFor={`${uid}-a${i}`} className="field-label text-sm text-gray-60">{label}</label>
                          <input
                            id={`${uid}-a${i}`}
                            type="number"
                            value={value}
                            onChange={e => set(Number(e.target.value))}
                            className="field-input mt-auto py-2.5 tabular-nums"
                          />
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* ── Results ───────────────────────────────────────── */}
          <div className="flex flex-col gap-4 lg:col-span-7">
            <div className="grid gap-4 sm:grid-cols-3">
              <ResultCard label="Lithium batteries discarded" sub="real-time trackers" value={fmt(shipments)} note="with Suply: 0" />
              <ResultCard label="Electronic waste generated" sub="real-time trackers" value={fmtMass(trackerWaste)} note={`with Suply: ${fmtMass(echoWaste)}`} />
              {returnMode === "single" ? (
                <ResultCard tone="ink" label="Waste avoided with Suply" value={fmtMass(avoided)} note={<span className="inline-flex items-center gap-2"><span aria-hidden className="h-1.5 w-1.5 rounded-full bg-signal" />{avoidedPct}% less device waste</span>} />
              ) : (
                <ResultCard tone="ink" label="Return freight cost" value={`$${fmt(returnFreightCost)}`} note={<span className="inline-flex items-center gap-2"><span aria-hidden className="h-1.5 w-1.5 rounded-full bg-warning" />{fmt(returnedUnits)} devices shipped back</span>} />
              )}
            </div>

            {/* Returns breakdown panel */}
            {returnMode === "returned" && (
              <motion.div
                initial={reduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: EASE }}
                className="overflow-hidden rounded-[1.25rem] bg-white"
              >
                <div className="px-5 pb-3 pt-5 md:px-6">
                  <p className="mb-4 text-[0.9375rem] font-medium text-ink">
                    Where your {fmt(shipments)} devices end up
                  </p>

                  {/* Proportional bar */}
                  <div className="mb-4 flex h-2.5 overflow-hidden rounded-full bg-gray-10" aria-hidden>
                    <div className="h-full bg-warning transition-all duration-300" style={{ width: `${returnPct}%` }} />
                    <div className="h-full bg-gray-30 transition-all duration-300" style={{ width: `${100 - returnPct}%` }} />
                  </div>

                  {/* Two rows */}
                  <div className="flex flex-col divide-y divide-gray-10">
                    <div className="flex items-start justify-between gap-4 py-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="mt-[0.4rem] h-2.5 w-2.5 shrink-0 rounded-full bg-warning" aria-hidden />
                        <div>
                          <p className="text-[0.9375rem] font-medium leading-snug">Returned for reprocessing</p>
                          <p className="mt-0.5 text-[0.8125rem] leading-snug text-gray-60">
                            Collected, boxed, and freighted back — at ${costPerDevice} per device
                          </p>
                        </div>
                      </div>
                      <div className="shrink-0 text-right tabular-nums">
                        <p className="text-[0.9375rem] font-medium">{fmt(returnedUnits)}</p>
                        <p className="text-[0.8125rem] text-gray-60">${fmt(returnFreightCost)}</p>
                      </div>
                    </div>
                    <div className="flex items-start justify-between gap-4 py-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="mt-[0.4rem] h-2.5 w-2.5 shrink-0 rounded-full bg-gray-30" aria-hidden />
                        <div>
                          <p className="text-[0.9375rem] font-medium leading-snug">Still disposed at destination</p>
                          <p className="mt-0.5 text-[0.8125rem] leading-snug text-gray-60">
                            Never made it back — local e-waste with lithium intact
                          </p>
                        </div>
                      </div>
                      <div className="shrink-0 text-right tabular-nums">
                        <p className="text-[0.9375rem] font-medium">{fmt(remainingWaste)}</p>
                        <p className="text-[0.8125rem] text-gray-60">{fmtMass((remainingWaste * trackerG) / 1000)}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-gray-10 bg-sage-10 px-5 py-4 md:px-6">
                  <p className="text-[0.8125rem] leading-relaxed text-sage-60">
                    A returns programme splits the problem — it doesn't solve it. The lithium is still present in every device that comes back, and {100 - returnPct}% never make it back at all. You pay the freight cost on top of the e-waste that remains.
                  </p>
                </div>
              </motion.div>
            )}

            {/* Honesty line */}
            <p className="mt-auto rounded-[1.25rem] border border-gray-20 px-5 py-4 text-[0.8125rem] leading-relaxed text-gray-60 md:px-6">
              Suply ECHO is also single-trip. This comparison reflects differences in lithium content, device mass and return logistics, not single-use versus reusable.
            </p>
          </div>
        </div>
      </Reveal>

      {/* Footnote */}
      <p className="mt-5 max-w-[52rem] text-[0.8125rem] leading-relaxed text-gray-50">
        Defaults are based on the published specifications of a leading real-time 5G single-use tracker (100 g, lithium-ion battery) compared with a gum-stick-class Suply ECHO device. Figures are estimates for illustration; adjust any value to match your own data.
      </p>
    </section>
  );
}

/* ─── Page ─────────────────────────────────────────────────────────────────── */

const stats = [
  { value: "1/8", label: "of the world's food is lost to insufficient refrigeration" },
  { value: "1 trip", label: "per device — no reverse logistics, no return freight" },
  { value: "0", label: "lithium, modems or antenna stacks per device" },
];

const principles = [
  {
    headline: "Less material in, less waste out",
    body: "A self-connected tracker carries a lithium battery, cellular modem, antenna, and all the circuitry to drive them. Suply carries none of that. The sensor is about the size of a stick of gum, with no lithium, no modem, no antenna stack, and no hazardous battery. It doesn't need them, because it's found by our network of gateways rather than fighting to reach a cell tower itself.",
  },
  {
    headline: "The journey ends where the cargo's does",
    body: "A durable, powered, lithium tracker is too costly and too hazardous to throw away, so it has to be collected, boxed, and freighted back to be reprocessed, journey after journey, often across the same oceans the cargo just crossed. Suply is single-trip and safe to dispose of at destination. There's no reverse logistics, no global return freight, and no fleet of powered electronics in perpetual circulation.",
  },
];

const tradeOffs = [
  "Deliberately minimal: no lithium, no modem, no antenna, no hazardous battery, far less material than a conventional tracker, and nothing that requires special handling to ship or dispose of.",
  "No powered electronic to keep in circulation and no return freight to generate.",
  "It earns its footprint many times over, because the spoilage a single device helps prevent vastly outweighs the material in the device itself.",
  "Our devices are produced and disposed of close to where they're used, which means less shipping of the hardware itself.",
];

/** A single trip, drawn: origin, one-way route, destination. */
function OneWayRoute() {
  return (
    <svg aria-hidden viewBox="0 0 320 120" fill="none" className="h-auto w-full">
      <path d="M18 96 C 90 96, 110 24, 196 24 S 290 40, 302 40" stroke="rgb(255 255 255 / 0.28)" strokeWidth="1.5" strokeDasharray="3 6" strokeLinecap="round" />
      <circle cx="18" cy="96" r="5" fill="#fff" />
      <circle cx="302" cy="40" r="11" fill="rgb(69 237 125 / 0.2)" />
      <circle cx="302" cy="40" r="5" fill="#45ed7d" />
    </svg>
  );
}

export default function SustainabilityPage() {
  return (
    <Layout>
      <Helmet>
        <title>Sustainability — Suply</title>
        <meta name="description" content="The greenest shipment is the one that doesn't spoil. How Suply prevents cold chain waste and why spoilage prevention is the largest sustainability lever in global trade." />
        <link rel="canonical" href="https://suply.co/sustainability" />
        <meta property="og:title" content="Sustainability — Suply" />
        <meta property="og:description" content="The greenest shipment is the one that doesn't spoil. Cold chain has a waste problem before it has a carbon problem." />
        <meta property="og:url" content="https://suply.co/sustainability" />
        <meta name="twitter:title" content="Sustainability — Suply" />
        <meta name="twitter:description" content="The greenest shipment is the one that doesn't spoil. Cold chain has a waste problem before it has a carbon problem." />
      </Helmet>

      <PageHero title="The greenest shipment is the one that doesn't spoil." className="pb-12 md:pb-16" />

      <Reveal y={40} className="container-wide">
        <GrowFrame>
          <div className="relative aspect-[4/5] sm:aspect-[16/10] lg:aspect-[16/7]">
            <Parallax amount={40} scale={[1.12, 1]} className="absolute inset-0">
              <img src="/suply_device_zoom.webp" alt="" className="h-full w-full object-cover" fetchPriority="high" />
            </Parallax>
          </div>
        </GrowFrame>
      </Reveal>

      {/* The thesis */}
      <section className="section">
        <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-6">
          <ScrollFill
            text="Cold chain has a waste problem before it has a carbon problem. Around an eighth of the world's food is lost to insufficient refrigeration, and a large share of that is lost in transit, after all the water, land, energy and freight that went into producing and moving it. Every spoiled load is emissions already spent for nothing."
            className="type-h2 lg:col-span-11"
          />
          <Reveal className="lg:col-span-6 lg:col-start-6">
            <div className="flex gap-4">
              <span aria-hidden className="mt-3 h-2 w-2 shrink-0 rounded-full bg-signal shadow-[0_0_0_4px_rgb(69_237_125/0.2)]" />
              <p className="text-xl-body text-gray-60">
                That makes spoilage prevention the single largest sustainability lever in our industry. And it's the one we're built around.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Stat bento */}
      <section className="pb-24 md:pb-36">
        <div className="container-x">
          <Stagger className="grid gap-4 md:grid-cols-3" stagger={0.1}>
            <StaggerItem className="card relative flex min-h-[26rem] flex-col overflow-hidden bg-gray-5 md:min-h-[32rem]">
              <p className="relative text-[4.5rem] leading-none tracking-[-0.05em] md:text-[5.5rem]">
                <CountUp value={stats[0].value} />
              </p>
              <p className="relative mt-3 max-w-[18rem] text-[0.9375rem] leading-snug text-gray-60">{stats[0].label}</p>
              <div className="mt-auto overflow-hidden rounded-2xl pt-8">
                <img src="/banana.jpg" alt="" loading="lazy" className="aspect-[4/3] w-full rounded-2xl object-cover" />
              </div>
            </StaggerItem>
            <StaggerItem className="card relative flex min-h-[26rem] flex-col overflow-hidden bg-ink text-white md:min-h-[32rem]">
              <div aria-hidden className="dot-grid pointer-events-none absolute inset-0 opacity-50 mask-fade-b" />
              <p className="relative text-[4.5rem] leading-none tracking-[-0.05em] md:text-[5.5rem]">
                <CountUp value={stats[1].value} />
              </p>
              <p className="relative mt-3 max-w-[18rem] text-[0.9375rem] leading-snug text-white/70">{stats[1].label}</p>
              <div className="relative mt-auto pt-8">
                <OneWayRoute />
              </div>
            </StaggerItem>
            <StaggerItem className="card relative flex min-h-[26rem] flex-col overflow-hidden bg-sage-20 md:min-h-[32rem]">
              <p className="relative text-[4.5rem] leading-none tracking-[-0.05em] md:text-[5.5rem]">
                <CountUp value={stats[2].value} />
              </p>
              <p className="relative mt-3 max-w-[18rem] text-[0.9375rem] leading-snug text-sage-60">{stats[2].label}</p>
              <img
                src="/handecho.webp"
                alt=""
                loading="lazy"
                className="pointer-events-none -mb-7 ml-auto mt-auto w-[85%] max-w-[22rem] translate-x-6 mix-blend-multiply md:-mb-7"
              />
            </StaggerItem>
          </Stagger>
        </div>
      </section>

      {/* Loss and emissions */}
      <section className="pb-24 md:pb-36">
        <div className="container-x">
          <EditorialSplit title="Preventing loss is preventing emissions">
            <BodyCopy>
              <p>When a shipment arrives compromised, the environmental cost isn't just the cargo. It's everything already invested in growing it, cooling it, and carrying it across the world, written off in a single rejection.</p>
              <p>Suply exists to catch those failures, and to catch them in time to act. Continuous monitoring and plain-language intelligence mean an excursion is seen while something can still be done about it, not confirmed on arrival when the only options left are disposal and a claim.</p>
              <p>The more shipments you can watch, the more loss you can prevent. Which is where the design of the device matters.</p>
            </BodyCopy>
          </EditorialSplit>
        </div>
      </section>

      {/* Supply chain intelligence */}
      <section className="section bg-gray-5">
        <div className="container-x">
          <EditorialSplit title="Intelligence that drives waste out of your supply chain">
            <BodyCopy>
              <p>Preventing a single shipment from spoiling is only the start. The larger opportunity is what we learn across all of them.</p>
              <p>Suply continuously analyses shipment data at a global scale, studying how cargo actually moves, where condition slips, which lanes and handoffs repeatedly cause loss, and where energy and time are being wasted. We feed that intelligence back into our customers' supply chains as specific, practical improvements: the lane that consistently runs too warm, the transhipment that keeps breaking the chain, the route that wastes days and emissions it doesn't need to.</p>
              <p>This turns monitoring into a continuous optimisation loop. Every shipment makes the next one smarter, and the gains compound: less spoilage, lower emissions, less cost, and less waste designed out of the operation over time rather than simply reported after the fact.</p>
            </BodyCopy>
            <Reveal delay={0.1} className="mt-12">
              <figure className="card relative overflow-hidden bg-ink p-7 text-white md:p-10">
                <div aria-hidden className="dot-grid pointer-events-none absolute inset-0 opacity-40 mask-fade-b" />
                <span aria-hidden className="relative mb-8 flex h-10 w-10 items-center justify-center rounded-full bg-signal/15">
                  <span className="h-2 w-2 rounded-full bg-signal" />
                </span>
                <blockquote className="type-h3 relative max-w-[36rem]">
                  Most monitoring tells you what went wrong. Ours tells you how to stop it happening again.
                </blockquote>
              </figure>
            </Reveal>
          </EditorialSplit>
        </div>
      </section>

      {/* Coverage */}
      <section className="section">
        <div className="container-wide">
          <ClipReveal className="surface-panel aspect-[4/3] md:aspect-[21/8]">
            <img src="/pexels-njeromin-12378286 (1).jpg" alt="" loading="lazy" className="h-full w-full object-cover" />
          </ClipReveal>
        </div>
        <div className="container-x mt-16 md:mt-24">
          <EditorialSplit title="Protection you don't have to ration">
            <BodyCopy>
              <p>Monitoring only reduces waste on the shipments it's actually on. When devices are large, costly and complicated, they get reserved for the "important" loads, and every unmonitored shipment is a blind spot where spoilage goes unseen and unprevented.</p>
              <p>Suply is built to go on everything. Because the device is small, low-cost and simple, you don't have to choose which loads are worth protecting. You protect them all, and you prevent loss across your whole operation, not just the loads you happened to instrument.</p>
              <p>Comprehensive monitoring prevents more spoilage than selective monitoring. It's that simple, and spoilage is where the real emissions are.</p>
            </BodyCopy>
          </EditorialSplit>
        </div>
      </section>

      {/* Hardware footprint: sage band with dark translucent cards */}
      <section className="relative overflow-hidden bg-sage-20 py-24 md:py-36">
        <img
          src="/handecho.webp"
          alt=""
          aria-hidden
          loading="lazy"
          className="pointer-events-none absolute -left-24 top-10 hidden w-[34rem] max-w-none -rotate-12 opacity-90 mix-blend-multiply lg:block xl:-left-10"
        />
        <div className="container-x relative">
          <SectionHeader align="center" title="Designed to leave less behind" />
          <Stagger className="mx-auto mt-14 grid max-w-[64rem] gap-3 md:mt-20 md:grid-cols-2" stagger={0.1}>
            {principles.map((p) => (
              <StaggerItem key={p.headline} className="card flex flex-col bg-sage-60/85 text-white backdrop-blur-md md:p-9">
                <h3 className="type-h3 md:max-w-[22rem]">{p.headline}</h3>
                <p className="mt-4 text-[0.9375rem] leading-relaxed text-white/80">{p.body}</p>
              </StaggerItem>
            ))}
          </Stagger>
          <Reveal className="mx-auto mt-12 max-w-[46rem] text-center md:mt-16">
            <p className="text-l-body text-sage-60">
              It's worth asking whether flying and trucking used lithium trackers back around the planet is really the greener answer, or just a way to manage the consequences of a device that was never meant to be let go.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Waste calculator */}
      <div className="section">
        <div className="container-x">
          <WasteCalculator />
        </div>
      </div>

      {/* Honest trade-off */}
      <section className="pb-24 md:pb-36">
        <div className="container-x">
          <EditorialSplit title="Honest about the trade-off">
            <BodyCopy>
              <p>A single-trip device is still a device that ends its life after one journey, and we don't pretend otherwise. Here's why we're confident it's the more sustainable model.</p>
            </BodyCopy>
            <Stagger as="ul" className="mt-8 grid gap-3 sm:grid-cols-2" stagger={0.07}>
              {tradeOffs.map((item) => (
                <StaggerItem as="li" key={item} className="card flex flex-col gap-6 bg-sage-10">
                  <span aria-hidden className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-signal">
                    <CheckIcon className="h-3.5 w-3.5" />
                  </span>
                  <p className="text-[0.9375rem] leading-relaxed text-gray-70">{item}</p>
                </StaggerItem>
              ))}
            </Stagger>
            <div className="mt-8">
              <BodyCopy>
                <p>Sustainability in cold chain isn't about having no footprint. It's about preventing far more waste than you create, and continuously designing more of it out.</p>
              </BodyCopy>
            </div>
          </EditorialSplit>
        </div>
      </section>

      {/* Where this is heading */}
      <section className="pb-24 md:pb-36">
        <div className="container-x">
          <EditorialSplit title="Where this is heading">
            <BodyCopy>
              <p>Our footprint per shipment falls as the network grows and the hardware gets simpler, and as our intelligence catches more failures earlier and feeds more improvements back, the waste prevented per device keeps rising.</p>
              <p>The direction is the same one our whole company is pointed in: less hardware, more intelligence, and less waste in a part of global trade that has tolerated far too much of it for far too long.</p>
            </BodyCopy>
          </EditorialSplit>
        </div>
      </section>

      {/* Closing */}
      <section className="pb-4 md:pb-6">
        <div className="container-wide">
          <Reveal>
            <div className="surface-panel on-dark relative overflow-hidden bg-ink px-6 py-20 text-center text-white md:py-32">
              <div aria-hidden className="dot-grid pointer-events-none absolute inset-0 opacity-40 mask-fade-b" />
              <p className="type-h1 relative mx-auto max-w-[48rem]">Every shipment is a mission. Wasting less is part of it.</p>
              <div className="relative mt-10 flex justify-center">
                <ButtonLink href="https://cal.com/suply/30min" target="_blank" rel="noopener noreferrer" variant="signal">
                  Talk to us
                </ButtonLink>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </Layout>
  );
}
