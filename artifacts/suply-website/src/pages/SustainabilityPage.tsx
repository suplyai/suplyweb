import React, { useState } from "react";
import { Helmet } from "react-helmet-async";

/* ─── Design atoms ─────────────────────────────────────────────────────────── */

const SectionLabel = ({ children }: { children: React.ReactNode }) => (
  <p className="font-display font-medium text-[11px] tracking-[0.14em] uppercase text-suply-black/35 mb-5">{children}</p>
);

const H2 = ({ children }: { children: React.ReactNode }) => (
  <h2 className="font-display font-extrabold text-[28px] md:text-[36px] uppercase text-suply-black leading-[1.0] mb-5">{children}</h2>
);

const Body = ({ children }: { children: React.ReactNode }) => (
  <p className="font-sans text-[16px] text-suply-black/70 leading-[1.75] mb-5 last:mb-0">{children}</p>
);

const Divider = () => <div className="border-t border-suply-black/8 my-16" />;

const Stat = ({ value, label }: { value: string; label: string }) => (
  <div className="flex flex-col gap-1.5">
    <p className="font-display font-extrabold text-[42px] md:text-[52px] uppercase text-suply-black leading-none">{value}</p>
    <p className="font-sans text-[14px] text-suply-black/55 leading-[1.55]">{label}</p>
  </div>
);

const PrincipleCard = ({ label, headline, body }: { label: string; headline: string; body: string }) => (
  <div className="border border-suply-black/8 rounded-[16px] p-6 flex flex-col gap-3">
    <p className="font-display font-medium text-[10px] tracking-[0.14em] uppercase text-suply-black/30">{label}</p>
    <p className="font-display font-extrabold text-[18px] uppercase text-suply-black leading-[1.1]">{headline}</p>
    <p className="font-sans text-[14px] text-suply-black/60 leading-[1.7]">{body}</p>
  </div>
);

/* ─── Calculator helpers ────────────────────────────────────────────────────── */

function fmt(n: number): string {
  return Math.round(n).toLocaleString("en-GB");
}

function fmtMass(kg: number): string {
  if (kg >= 1000) return `${(kg / 1000).toLocaleString("en-GB", { maximumFractionDigits: 1 })} t`;
  return `${fmt(kg)} kg`;
}

/* ─── Calculator component ──────────────────────────────────────────────────── */

function WasteCalculator() {
  const [shipments, setShipments] = useState(5000);
  const [inputText, setInputText] = useState("5000");
  const [returnMode, setReturnMode] = useState<"single" | "returned">("single");
  const [showAssumptions, setShowAssumptions] = useState(false);

  const [trackerG, setTrackerG] = useState(100);
  const [echoG, setEchoG] = useState(8);
  const [costPerDevice, setCostPerDevice] = useState(6);
  const [returnPct, setReturnPct] = useState(60);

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

  const inputBase = "w-full text-[14px] font-sans rounded-[8px] border border-suply-black/15 bg-suply-white px-3 py-2 focus:outline-none focus:border-suply-black/40";

  return (
    <section className="mb-16">
      <SectionLabel>The cost of real-time tracker monitoring</SectionLabel>
      <H2>What real-time trackers generate each year</H2>
      <p className="font-sans text-[15px] text-suply-black/60 leading-[1.65] -mt-3 mb-2">
        Real-time 5G trackers carry a lithium battery, cellular modem and antenna in every unit. Enter your shipment volumes to see the batteries discarded, e-waste generated, and — if you run a returns programme — the freight cost on top.
      </p>

      <div className="bg-suply-mint/25 rounded-[20px] p-6 md:p-8 flex flex-col gap-8">

        {/* ── Inputs ─────────────────────────────────────────────── */}
        <div className="flex flex-col gap-6">

          {/* Shipments */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <label className="font-sans font-semibold text-[14px] text-suply-black">
                Shipments monitored per year
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={inputText}
                onChange={e => handleNumberInput(e.target.value)}
                onBlur={handleNumberBlur}
                className="w-[90px] text-[14px] font-semibold font-sans text-right rounded-[8px] border border-suply-black/15 bg-suply-white px-3 py-1.5 focus:outline-none focus:border-suply-black/40"
              />
            </div>
            <input
              type="range"
              min={500}
              max={50000}
              step={500}
              value={shipments}
              onChange={e => handleSlider(Number(e.target.value))}
              className="w-full accent-suply-black h-[3px] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-suply-black/35 font-sans">
              <span>500</span>
              <span>50,000</span>
            </div>
          </div>

          {/* Toggle */}
          <div className="flex flex-col gap-2">
            <p className="font-sans font-semibold text-[14px] text-suply-black">Do you return your real-time trackers for reuse?</p>
            <div className="flex rounded-[10px] border border-suply-black/12 overflow-hidden w-fit">
              {(["single", "returned"] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setReturnMode(mode)}
                  className={`px-4 py-2 text-[13px] font-sans font-medium transition-colors ${
                    returnMode === mode
                      ? "bg-suply-black text-suply-white"
                      : "bg-transparent text-suply-black/55 hover:text-suply-black"
                  }`}
                >
                  {mode === "single" ? "No, single-use" : "Yes, returned"}
                </button>
              ))}
            </div>
          </div>

          {/* Assumptions toggle */}
          <div>
            <button
              onClick={() => setShowAssumptions(v => !v)}
              className="flex items-center gap-2 text-[13px] font-sans font-medium text-suply-black/45 hover:text-suply-black/70 transition-colors"
            >
              <svg
                width="14" height="14" viewBox="0 0 14 14" fill="none"
                className={`transition-transform duration-200 ${showAssumptions ? "rotate-180" : ""}`}
              >
                <path d="M3 5L7 9L11 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Edit assumptions
            </button>

            {showAssumptions && (
              <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { label: "Tracker weight (g)", value: trackerG, set: setTrackerG },
                  { label: "Suply ECHO weight (g)", value: echoG, set: setEchoG },
                  { label: "Return cost per device ($)", value: costPerDevice, set: setCostPerDevice },
                  { label: "Devices returned (%)", value: returnPct, set: setReturnPct },
                ].map(({ label, value, set }) => (
                  <div key={label} className="flex flex-col gap-1.5">
                    <label className="font-sans text-[11px] text-suply-black/50 leading-[1.4]">{label}</label>
                    <input
                      type="number"
                      value={value}
                      onChange={e => set(Number(e.target.value))}
                      className={inputBase}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Result cards ───────────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

          {/* Card 1: Lithium batteries */}
          <div className="bg-suply-white rounded-[14px] p-5 flex flex-col gap-2 border border-suply-black/6">
            <p className="font-display font-medium text-[10px] tracking-[0.12em] uppercase text-suply-black/30">
              Lithium batteries discarded
            </p>
            <p className="font-sans text-[11px] text-suply-black/30 -mt-1">real-time trackers</p>
            <p className="font-display font-extrabold text-[32px] md:text-[36px] uppercase text-suply-black leading-none">
              {fmt(shipments)}
            </p>
            <p className="font-sans text-[12px] text-suply-black/40 leading-[1.5]">
              with Suply: 0
            </p>
          </div>

          {/* Card 2: E-waste mass */}
          <div className="bg-suply-white rounded-[14px] p-5 flex flex-col gap-2 border border-suply-black/6">
            <p className="font-display font-medium text-[10px] tracking-[0.12em] uppercase text-suply-black/30">
              Electronic waste generated
            </p>
            <p className="font-sans text-[11px] text-suply-black/30 -mt-1">real-time trackers</p>
            <p className="font-display font-extrabold text-[32px] md:text-[36px] uppercase text-suply-black leading-none">
              {fmtMass(trackerWaste)}
            </p>
            <p className="font-sans text-[12px] text-suply-black/40 leading-[1.5]">
              with Suply: {fmtMass(echoWaste)}
            </p>
          </div>

          {/* Card 3: conditional */}
          {returnMode === "single" ? (
            <div className="bg-suply-mint/15 rounded-[14px] p-5 flex flex-col gap-2 border border-suply-mint/40">
              <p className="font-display font-medium text-[10px] tracking-[0.12em] uppercase text-suply-black/40">
                Waste avoided with Suply
              </p>
              <p className="font-display font-extrabold text-[32px] md:text-[36px] uppercase text-suply-black leading-none">
                {fmtMass(avoided)}
              </p>
              <p className="font-sans text-[12px] text-suply-black/50 leading-[1.5]">
                {avoidedPct}% less device waste
              </p>
            </div>
          ) : (
            <div className="bg-suply-peach/20 rounded-[14px] p-5 flex flex-col gap-2 border border-suply-peach/50">
              <p className="font-display font-medium text-[10px] tracking-[0.12em] uppercase text-suply-black/40">
                Return freight cost
              </p>
              <p className="font-display font-extrabold text-[32px] md:text-[36px] uppercase text-suply-black leading-none">
                ${fmt(returnFreightCost)}
              </p>
              <p className="font-sans text-[12px] text-suply-black/50 leading-[1.5]">
                {fmt(returnedUnits)} devices shipped back
              </p>
            </div>
          )}
        </div>

        {/* Returns breakdown panel */}
        {returnMode === "returned" && (
          <div className="bg-suply-white rounded-[14px] border border-suply-black/8 overflow-hidden">
            <div className="px-5 pt-5 pb-4">
              <p className="font-display font-medium text-[10px] tracking-[0.12em] uppercase text-suply-black/30 mb-4">
                Where your {fmt(shipments)} devices end up
              </p>

              {/* Proportional bar */}
              <div className="flex rounded-full overflow-hidden h-2.5 mb-5 bg-suply-black/8">
                <div
                  className="bg-suply-peach h-full transition-all duration-300"
                  style={{ width: `${returnPct}%` }}
                />
                <div
                  className="bg-suply-black/20 h-full transition-all duration-300"
                  style={{ width: `${100 - returnPct}%` }}
                />
              </div>

              {/* Two rows */}
              <div className="flex flex-col divide-y divide-suply-black/6">
                <div className="flex items-start justify-between gap-4 py-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="shrink-0 w-2.5 h-2.5 rounded-full bg-suply-peach mt-[3px]" />
                    <div>
                      <p className="font-sans font-semibold text-[13px] text-suply-black leading-snug">
                        Returned for reprocessing
                      </p>
                      <p className="font-sans text-[12px] text-suply-black/45 leading-snug mt-0.5">
                        Collected, boxed, and freighted back — at ${costPerDevice} per device
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-sans font-semibold text-[14px] text-suply-black">{fmt(returnedUnits)}</p>
                    <p className="font-sans text-[12px] text-suply-black/40">${fmt(returnFreightCost)}</p>
                  </div>
                </div>
                <div className="flex items-start justify-between gap-4 py-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="shrink-0 w-2.5 h-2.5 rounded-full bg-suply-black/20 mt-[3px]" />
                    <div>
                      <p className="font-sans font-semibold text-[13px] text-suply-black leading-snug">
                        Still disposed at destination
                      </p>
                      <p className="font-sans text-[12px] text-suply-black/45 leading-snug mt-0.5">
                        Never made it back — local e-waste with lithium intact
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-sans font-semibold text-[14px] text-suply-black">{fmt(remainingWaste)}</p>
                    <p className="font-sans text-[12px] text-suply-black/40">{fmtMass((remainingWaste * trackerG) / 1000)}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-suply-mint/15 border-t border-suply-black/8 px-5 py-3.5">
              <p className="font-sans text-[12px] text-suply-black/55 leading-[1.65]">
                A returns programme splits the problem — it doesn't solve it. The lithium is still present in every device that comes back, and {100 - returnPct}% never make it back at all. You pay the freight cost on top of the e-waste that remains.
              </p>
            </div>
          </div>
        )}

        {/* Honesty line */}
        <p className="font-sans text-[12px] text-suply-black/40 leading-[1.65] border-t border-suply-black/8 pt-4">
          Suply ECHO is also single-trip. This comparison reflects differences in lithium content, device mass and return logistics, not single-use versus reusable.
        </p>
      </div>

      {/* Footnote */}
      <p className="mt-4 font-sans text-[12px] text-suply-black/35 leading-[1.65]">
        Defaults are based on the published specifications of a leading real-time 5G single-use tracker (100 g, lithium-ion battery) compared with a gum-stick-class Suply ECHO device. Figures are estimates for illustration; adjust any value to match your own data.
      </p>
    </section>
  );
}

/* ─── Page ─────────────────────────────────────────────────────────────────── */

export default function SustainabilityPage() {
  return (
    <div className="min-h-screen bg-suply-white font-sans">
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

      {/* Nav */}
      <nav className="sticky top-0 z-10 bg-suply-white border-b border-suply-black/[0.08] px-6 md:px-12 py-4 flex items-center justify-between">
        <a href="/">
          <img src="/logo_white (1).png" alt="Suply" className="h-[26px] w-auto" style={{ filter: "invert(1)" }} />
        </a>
        <a href="/" className="text-[13px] text-suply-black/45 hover:text-suply-black transition-colors">
          Back to site
        </a>
      </nav>

      {/* Hero */}
      <section className="bg-suply-black px-6 md:px-12 pt-20 pb-24 md:pt-28 md:pb-32">
        <div className="max-w-[860px] mx-auto">
          <SectionLabel><span className="text-suply-white/35">Sustainability</span></SectionLabel>
          <h1 className="font-display font-extrabold text-[40px] md:text-[64px] lg:text-[76px] uppercase text-suply-white leading-[0.95] mb-8">
            The greenest shipment is the one that doesn't spoil.
          </h1>
          <p className="font-sans text-[17px] md:text-[19px] text-suply-white/65 leading-[1.7] max-w-[680px]">
            Cold chain has a waste problem before it has a carbon problem. Around an eighth of the world's food is lost to insufficient refrigeration, and a large share of that is lost in transit, after all the water, land, energy and freight that went into producing and moving it. Every spoiled load is emissions already spent for nothing.
          </p>
          <p className="font-sans text-[17px] md:text-[19px] text-suply-white/65 leading-[1.7] max-w-[680px] mt-5">
            That makes spoilage prevention the single largest sustainability lever in our industry. And it's the one we're built around.
          </p>
        </div>
      </section>

      {/* Stats bar */}
      <section className="bg-suply-cream border-b border-suply-black/8 px-6 md:px-12 py-12">
        <div className="max-w-[860px] mx-auto grid grid-cols-2 md:grid-cols-3 gap-10">
          <Stat value="1/8" label="of the world's food is lost to insufficient refrigeration" />
          <Stat value="1 trip" label="per device — no reverse logistics, no return freight" />
          <Stat value="0" label="lithium, modems or antenna stacks per device" />
        </div>
      </section>

      {/* Main content */}
      <div className="px-6 md:px-12 py-20">
        <div className="max-w-[860px] mx-auto">

          {/* Section 1 */}
          <section className="mb-16">
            <SectionLabel>Loss and emissions</SectionLabel>
            <H2>Preventing loss is preventing emissions</H2>
            <Body>
              When a shipment arrives compromised, the environmental cost isn't just the cargo. It's everything already invested in growing it, cooling it, and carrying it across the world, written off in a single rejection.
            </Body>
            <Body>
              Suply exists to catch those failures, and to catch them in time to act. Continuous monitoring and plain-language intelligence mean an excursion is seen while something can still be done about it, not confirmed on arrival when the only options left are disposal and a claim.
            </Body>
            <Body>
              The more shipments you can watch, the more loss you can prevent. Which is where the design of the device matters.
            </Body>
          </section>

          <Divider />

          {/* Section 2 */}
          <section className="mb-16">
            <SectionLabel>Supply chain intelligence</SectionLabel>
            <H2>Intelligence that drives waste out of your supply chain</H2>
            <Body>
              Preventing a single shipment from spoiling is only the start. The larger opportunity is what we learn across all of them.
            </Body>
            <Body>
              Suply continuously analyses shipment data at a global scale, studying how cargo actually moves, where condition slips, which lanes and handoffs repeatedly cause loss, and where energy and time are being wasted. We feed that intelligence back into our customers' supply chains as specific, practical improvements: the lane that consistently runs too warm, the transhipment that keeps breaking the chain, the route that wastes days and emissions it doesn't need to.
            </Body>
            <Body>
              This turns monitoring into a continuous optimisation loop. Every shipment makes the next one smarter, and the gains compound: less spoilage, lower emissions, less cost, and less waste designed out of the operation over time rather than simply reported after the fact.
            </Body>

            <div className="mt-10 bg-suply-black rounded-[16px] px-8 py-7">
              <p className="font-display font-extrabold text-[20px] md:text-[24px] uppercase text-suply-white leading-[1.15]">
                Most monitoring tells you what went wrong. Ours tells you how to stop it happening again.
              </p>
            </div>
          </section>

          <Divider />

          {/* Section 3 */}
          <section className="mb-16">
            <SectionLabel>Coverage</SectionLabel>
            <H2>Protection you don't have to ration</H2>
            <Body>
              Monitoring only reduces waste on the shipments it's actually on. When devices are large, costly and complicated, they get reserved for the "important" loads, and every unmonitored shipment is a blind spot where spoilage goes unseen and unprevented.
            </Body>
            <Body>
              Suply is built to go on everything. Because the device is small, low-cost and simple, you don't have to choose which loads are worth protecting. You protect them all, and you prevent loss across your whole operation, not just the loads you happened to instrument.
            </Body>
            <Body>
              Comprehensive monitoring prevents more spoilage than selective monitoring. It's that simple, and spoilage is where the real emissions are.
            </Body>
          </section>

          <Divider />

          {/* Section 4 + 5 side-by-side principle cards */}
          <section className="mb-16">
            <SectionLabel>Hardware footprint</SectionLabel>
            <H2>Designed to leave less behind</H2>
            <div className="grid md:grid-cols-2 gap-4 mt-8">
              <PrincipleCard
                label="A smaller device, by design"
                headline="Less material in, less waste out"
                body="A self-connected tracker carries a lithium battery, cellular modem, antenna, and all the circuitry to drive them. Suply carries none of that. The sensor is about the size of a stick of gum, with no lithium, no modem, no antenna stack, and no hazardous battery. It doesn't need them, because it's found by our network of gateways rather than fighting to reach a cell tower itself."
              />
              <PrincipleCard
                label="No returns programme"
                headline="The journey ends where the cargo's does"
                body="A durable, powered, lithium tracker is too costly and too hazardous to throw away, so it has to be collected, boxed, and freighted back to be reprocessed, journey after journey, often across the same oceans the cargo just crossed. Suply is single-trip and safe to dispose of at destination. There's no reverse logistics, no global return freight, and no fleet of powered electronics in perpetual circulation."
              />
            </div>
            <p className="mt-6 font-sans text-[14px] text-suply-black/45 leading-[1.65] italic">
              It's worth asking whether flying and trucking used lithium trackers back around the planet is really the greener answer, or just a way to manage the consequences of a device that was never meant to be let go.
            </p>
          </section>

          <Divider />

          {/* ── Waste Calculator ── */}
          <WasteCalculator />

          <Divider />

          {/* Honest trade-off */}
          <section className="mb-16">
            <SectionLabel>Honest accounting</SectionLabel>
            <H2>Honest about the trade-off</H2>
            <Body>
              A single-trip device is still a device that ends its life after one journey, and we don't pretend otherwise. Here's why we're confident it's the more sustainable model.
            </Body>

            <div className="bg-suply-off-white rounded-[16px] p-6 md:p-8 mt-6 flex flex-col gap-4">
              {[
                "Deliberately minimal: no lithium, no modem, no antenna, no hazardous battery, far less material than a conventional tracker, and nothing that requires special handling to ship or dispose of.",
                "No powered electronic to keep in circulation and no return freight to generate.",
                "It earns its footprint many times over, because the spoilage a single device helps prevent vastly outweighs the material in the device itself.",
                "Our devices are produced and disposed of close to where they're used, which means less shipping of the hardware itself.",
              ].map((item, i) => (
                <div key={i} className="flex gap-4 items-start">
                  <span className="mt-[5px] shrink-0 w-5 h-5 rounded-full bg-suply-mint flex items-center justify-center">
                    <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                      <path d="M1.5 4L3 5.5L6.5 2" stroke="#0a0a0a" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <p className="font-sans text-[15px] text-suply-black/70 leading-[1.65]">{item}</p>
                </div>
              ))}
            </div>

            <Body>
              Sustainability in cold chain isn't about having no footprint. It's about preventing far more waste than you create, and continuously designing more of it out.
            </Body>
          </section>

          <Divider />

          {/* Where this is heading */}
          <section>
            <SectionLabel>Direction</SectionLabel>
            <H2>Where this is heading</H2>
            <Body>
              Our footprint per shipment falls as the network grows and the hardware gets simpler, and as our intelligence catches more failures earlier and feeds more improvements back, the waste prevented per device keeps rising.
            </Body>
            <Body>
              The direction is the same one our whole company is pointed in: less hardware, more intelligence, and less waste in a part of global trade that has tolerated far too much of it for far too long.
            </Body>

            <div className="mt-10 bg-suply-black rounded-[20px] px-8 py-10 flex flex-col gap-5">
              <p className="font-display font-extrabold text-[28px] md:text-[36px] uppercase text-suply-white leading-[1.0]">
                Every shipment is a mission. Wasting less is part of it.
              </p>
              <a
                href="https://cal.com/suply/30min"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-suply-mint text-suply-black font-sans font-semibold text-[14px] px-5 py-3 rounded-full w-fit hover:bg-suply-mint/85 transition-colors"
              >
                Talk to us
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M2.5 9.5L9.5 2.5M9.5 2.5H5M9.5 2.5V7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
            </div>
          </section>

        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-suply-black/8 px-6 md:px-12 py-10 flex flex-wrap items-center justify-between gap-4">
        <a href="/">
          <img src="/logo_white (1).png" alt="Suply" className="h-[22px] w-auto opacity-60 hover:opacity-100 transition-opacity" style={{ filter: "invert(1)" }} />
        </a>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <a href="/trust" className="text-[13px] text-suply-black/35 hover:text-suply-black/70 transition-colors">Trust</a>
          <a href="/privacy" className="text-[13px] text-suply-black/35 hover:text-suply-black/70 transition-colors">Privacy</a>
          <a href="/terms" className="text-[13px] text-suply-black/35 hover:text-suply-black/70 transition-colors">Terms</a>
          <a href="mailto:hello@suply.ai" className="text-[13px] text-suply-black/35 hover:text-suply-black/70 transition-colors">hello@suply.ai</a>
        </div>
      </footer>
    </div>
  );
}
