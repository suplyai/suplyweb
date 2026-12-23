import { useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { WorldMap } from "@/components/home/WorldMap";
import { DotMap } from "@/components/maps/DotMap";
import { Layout } from "@/components/site/Layout";
import { Reveal, SplitReveal } from "@/components/site/motion";
import { Arrow, Button, buttonClass, openCal } from "@/components/site/primitives";
import { useMediaQuery } from "@/hooks/useHeaderVisible";
import { cn } from "@/lib/utils";
import { CI_COPY, type CollectiveCopy, type Lang } from "./copy";
import { EvidenceChart } from "./EvidenceChart";
import { box } from "./geo";
import { Privacy } from "./Privacy";
import { ScenarioExplorer } from "./ScenarioExplorer";
import { ALL_LANES, LaneSet, NetworkEvents, NetworkLabels, SCENE, YOUR_LANES, YourShipment } from "./scenes";
import { Together } from "./Together";
import { WorldLayers } from "./WorldLayers";

type View = "you" | "network";

const WORLD = box([-130, 66], [150, -44]);
/** On a phone: the Atlantic, from the Americas to the Red Sea. */
const ATLANTIC = box([-112, 64], [60, -42]);
const OTHER_LANES = ALL_LANES.filter((k) => !YOUR_LANES.includes(k));

/**
 * The hero's map: your own shipments alone, then the whole network lighting up
 * round them. It turns to the network by itself shortly after coming into view;
 * the switch lets the visitor compare.
 */
function HeroMap({ c, reduced }: { c: CollectiveCopy["hero"]; reduced: boolean }) {
  const [view, setView] = useState<View>("you");
  const [touched, setTouched] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  // A third of the map in view is enough: on most desktops that is as much as shows below the hero text.
  const seen = useInView(ref, { amount: 0.35, once: true });
  const wide = useMediaQuery("(min-width: 768px)");

  useEffect(() => {
    if (touched) return;
    if (reduced) {
      setView("network");
      return;
    }
    if (!seen) return;
    const t = window.setTimeout(() => setView("network"), 2400);
    return () => window.clearTimeout(t);
  }, [seen, reduced, touched]);

  const network = view === "network";
  const pick = (v: View) => {
    setTouched(true);
    setView(v);
  };

  return (
    <figure ref={ref}>
      <div className="relative aspect-square overflow-hidden rounded-[1.75rem] bg-sage-5 ring-1 ring-inset ring-ink/5 sm:aspect-[16/10] md:aspect-[2.1/1] lg:rounded-[2rem]">
        <DotMap
          focus={wide ? WORLD : ATLANTIC}
          aspect={wide ? 2.1 : 1}
          reduced={reduced}
          className="absolute inset-0"
          svg={(f) => (
            <>
              <LaneSet frame={f} lanes={OTHER_LANES} on={network} stagger={0.07} />
              <LaneSet frame={f} lanes={YOUR_LANES} emphasis={YOUR_LANES} />
              <NetworkEvents frame={f} on={network} storm />
              <YourShipment at={SCENE.you} px={f.px} />
            </>
          )}
          html={(f) => <NetworkLabels frame={f} marks={c.marks} on={network} storm />}
        />
        <div role="group" aria-label={c.views.you + " / " + c.views.network} className="absolute left-3 top-3 flex rounded-full bg-white/90 p-1 shadow-[0_2px_12px_rgba(7,7,7,0.08)] ring-1 ring-ink/5 backdrop-blur-sm md:left-5 md:top-5">
          {(["you", "network"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => pick(v)}
              className={cn(
                "rounded-full px-3.5 py-2 text-[0.875rem] font-medium leading-none transition-colors duration-300 md:px-4 md:text-[0.9375rem]",
                view === v ? "bg-ink text-white" : "text-gray-60 hover:text-ink",
              )}
            >
              {c.views[v]}
            </button>
          ))}
        </div>
      </div>
      <figcaption aria-live="polite" className="mt-3 text-[0.9375rem] leading-snug text-gray-60">
        {c.captions[view]}
      </figcaption>
    </figure>
  );
}

function Heading({ id, title, intro, dark = false, children }: { id: string; title: string; intro: string; dark?: boolean; children?: ReactNode }) {
  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
      <SplitReveal as="h2" id={`${id}-title`} text={title} className={cn("type-h1 text-balance lg:col-span-7", dark && "text-white")} />
      <div className="lg:col-span-5 lg:pb-1.5">
        <Reveal delay={0.1} y={16}>
          <p className={cn("text-l-body text-pretty", dark ? "text-white/70" : "text-gray-60")}>{intro}</p>
        </Reveal>
        {children}
      </div>
    </div>
  );
}

export function CollectiveIntelligencePage({ lang }: { lang: Lang }) {
  const c = CI_COPY[lang];
  const reduced = useReducedMotion() ?? false;

  return (
    <Layout lang={lang}>
      {/* Individually informed. Collectively stronger. */}
      <section className="pb-16 pt-14 md:pb-24 md:pt-24">
        <div className="container-x">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
            <SplitReveal as="h1" trigger="mount" text={c.hero.title} className="type-display lg:col-span-7" />
            <div className="lg:col-span-5 lg:pb-2">
              <Reveal delay={0.25} y={16}>
                <p className="text-xl-body text-pretty text-ink">{c.hero.intro}</p>
              </Reveal>
              <Reveal delay={0.35} y={16}>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Button onClick={openCal}>{c.hero.demo}</Button>
                  <a href="#scenarios" className={buttonClass("outline")}>
                    <span>{c.hero.see}</span>
                    <Arrow />
                  </a>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
        <div className="container-wide mt-12 md:mt-16">
          <Reveal delay={0.2} y={24}>
            <HeroMap c={c.hero} reduced={reduced} />
          </Reveal>
        </div>
      </section>

      {/* The world is constantly changing */}
      <section id="world" aria-labelledby="world-title" className="section pt-0 md:pt-4">
        <div className="container-x">
          <Heading id="world" title={c.world.title} intro={c.world.intro} />
          <div className="mt-10 md:mt-14">
            <WorldLayers c={c.world} reduced={reduced} />
          </div>
        </div>
      </section>

      {/* Learning from the real world */}
      <section id="evidence" aria-labelledby="evidence-title" className="section bg-gray-5">
        <div className="container-x">
          <Heading id="evidence" title={c.evidence.title} intro={c.evidence.intro} />
          <Reveal className="mt-10 md:mt-14">
            <EvidenceChart c={c.evidence} reduced={reduced} />
          </Reveal>
          <ul className="mt-12 grid gap-x-8 gap-y-8 sm:grid-cols-2 md:mt-16 lg:grid-cols-3">
            {c.evidence.items.map((item) => (
              <li key={item.title} className="border-t border-gray-30 pt-5">
                <h3 className="text-[1.125rem] font-medium leading-snug tracking-[-0.01em] text-ink">{item.title}</h3>
                <p className="mt-2 text-[1rem] leading-[1.6] text-gray-60">{item.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* From global complexity to individual clarity */}
      <section id="scenarios" aria-labelledby="scenarios-title" className="section scroll-mt-[var(--header-h)] bg-ink text-white">
        <div className="container-x">
          <Heading id="scenarios" title={c.scenarios.title} intro={c.scenarios.intro} dark />
          <div className="mt-10 md:mt-14">
            <ScenarioExplorer c={c.scenarios} reduced={reduced} />
          </div>
        </div>
      </section>

      {/* Stronger together */}
      <section id="together" aria-labelledby="together-title" className="section">
        <div className="container-x">
          <Heading id="together" title={c.together.title} intro={c.together.intro} />
          <div className="mt-10 md:mt-14">
            <Together c={c.together} reduced={reduced} />
          </div>
        </div>
      </section>

      {/* Private by design */}
      <section id="privacy" aria-labelledby="privacy-title" className="section pt-0">
        <div className="container-x">
          <Heading id="privacy" title={c.privacy.title} intro={c.privacy.intro}>
            <Reveal delay={0.15} y={16}>
              <p className="mt-5 text-[1.25rem] font-medium leading-snug tracking-[-0.01em] text-ink">{c.privacy.line}</p>
            </Reveal>
          </Heading>
          <div className="mt-10 md:mt-14">
            <Privacy c={c.privacy} />
          </div>
        </div>
      </section>

      {/* The more we see together, the more we can prevent. */}
      <section aria-labelledby="ci-close" className="section-sm pt-0">
        <div className="container-wide">
          <div className="relative overflow-hidden rounded-[2rem] bg-gray-5 px-5 py-24 text-center md:py-32 lg:rounded-[2.5rem] lg:py-40">
            <WorldMap tone="light" className="absolute inset-0 opacity-80" />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(246,245,244,0.96)_0%,rgba(246,245,244,0.85)_35%,rgba(246,245,244,0)_75%)]"
            />
            <div className="relative mx-auto max-w-[52rem]">
              <SplitReveal as="h2" id="ci-close" text={c.close.title} className="type-h1 text-balance" />
              <Reveal delay={0.15} y={16}>
                <p className="text-l-body mx-auto mt-6 max-w-[36rem] text-pretty text-gray-60">{c.close.body}</p>
              </Reveal>
              <Reveal delay={0.25} y={16}>
                <Button onClick={openCal} className="mt-9">
                  {c.close.cta}
                </Button>
              </Reveal>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
