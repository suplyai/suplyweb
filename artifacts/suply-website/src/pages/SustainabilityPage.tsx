import { Helmet } from "react-helmet-async";
import { Layout, PageHero } from "@/components/site/Layout";
import { ButtonLink } from "@/components/site/primitives";
import { ClipReveal, Parallax, Reveal, ScrollFill } from "@/components/site/motion";
import { BodyCopy, EditorialSplit, GrowFrame } from "@/components/company/parts";
import "@/components/company/company.css";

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
              <img
                src="/pexels-pedrofurtadoo-31095026 (1).jpg"
                alt="A grower holding a freshly picked mango"
                className="h-full w-full object-cover object-[center_30%]"
                fetchPriority="high"
              />
            </Parallax>
          </div>
        </GrowFrame>
      </Reveal>

      {/* The thesis */}
      <section className="section">
        <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-6">
          <ScrollFill
            text="Cold chain has a waste problem before it has a carbon problem. Around an eighth of the world's food is lost to insufficient refrigeration, and a large share of that is lost in transit, after all the water, land, energy and freight that went into producing and moving it. Every spoiled load is emissions already spent for nothing."
            className="type-h2 lg:col-span-11"
          />
          <Reveal className="lg:col-span-7">
            <p className="text-xl-body text-gray-60">
              That makes spoilage prevention the single largest sustainability lever in our industry. And it's the one we're built around.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Loss and emissions */}
      <section className="pb-24 md:pb-36">
        <div className="container-x">
          <EditorialSplit title="Preventing loss is preventing emissions">
            <BodyCopy>
              <p>When a shipment arrives compromised, the environmental cost isn't just the cargo. It's everything already invested in growing it, cooling it, and carrying it across the world, written off in a single rejection.</p>
              <p>Suply exists to catch those failures, and to catch them in time to act. Continuous monitoring and plain-language intelligence mean an excursion is seen while something can still be done about it, not confirmed on arrival when the only options left are disposal and a claim.</p>
              <p>The more shipments you can watch, the more loss you can prevent.</p>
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
              <p>Monitoring only reduces waste on the shipments it's actually on. When monitoring is costly and complicated, it gets reserved for the "important" loads, and every unmonitored shipment is a blind spot where spoilage goes unseen and unprevented.</p>
              <p>Suply is built to go on everything. Because it's low-cost and simple, you don't have to choose which loads are worth protecting. You protect them all, and you prevent loss across your whole operation, not just the loads you happened to instrument.</p>
              <p>Comprehensive monitoring prevents more spoilage than selective monitoring. It's that simple, and spoilage is where the real emissions are.</p>
            </BodyCopy>
          </EditorialSplit>
        </div>
      </section>

      {/* Where this is heading */}
      <section className="pb-24 md:pb-36">
        <div className="container-x">
          <EditorialSplit title="Where this is heading">
            <BodyCopy>
              <p>As our intelligence catches more failures earlier and feeds more improvements back, the waste prevented on every shipment keeps rising.</p>
              <p>The direction is the same one our whole company is pointed in: more intelligence, and less waste in a part of global trade that has tolerated far too much of it for far too long.</p>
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
