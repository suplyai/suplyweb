import { useInView, useReducedMotion } from "framer-motion";
import { Plane, Ship } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { WorldMap } from "@/components/home/WorldMap";
import { DotMap } from "@/components/maps/DotMap";
import { Layout } from "@/components/site/Layout";
import { Reveal, SplitReveal } from "@/components/site/motion";
import { Arrow, Button, buttonClass, openCal } from "@/components/site/primitives";
import { useMediaQuery } from "@/hooks/useHeaderVisible";
import { cn } from "@/lib/utils";
import { readSavedView } from "@/personalisation/PersonalisationContext";
import { CI_AIR, CI_COPY, ciCopy, type CollectiveCopy, type Lang, type Mode } from "./copy";
import { EvidenceChart } from "./EvidenceChart";
import { box } from "./geo";
import { Privacy } from "./Privacy";
import { ScenarioExplorer } from "./ScenarioExplorer";
import { Show } from "./marks";
import { AIR_SCENE, ALL_FLIGHTS, ALL_LANES, AirEvents, LaneSet, NetworkEvents, NetworkLabels, SCENE, YOUR_FLIGHTS, YOUR_LANES, YourShipment } from "./scenes";
import { Together } from "./Together";
import { WorldLayers } from "./WorldLayers";

type View = "you" | "network";

const WORLD = box([-130, 66], [150, -44]);
/** On a phone: the Atlantic, from the Americas to the Red Sea. */
const ATLANTIC = box([-112, 64], [60, -42]);
const OTHER_LANES = ALL_LANES.filter((k) => !YOUR_LANES.includes(k));
const OTHER_FLIGHTS = ALL_FLIGHTS.filter((k) => !YOUR_FLIGHTS.includes(k));

/**
 * The switch at the top of the page between the ocean and air versions. The
 * whole page follows it: the maps, the six forces, the evidence and the
 * scenarios.
 */
function ModeSwitch({ mode, onChange, c }: { mode: Mode; onChange: (m: Mode) => void; c: CollectiveCopy["hero"]["modes"] }) {
  return (
    <div role="group" aria-label={c.label} className="relative inline-grid grid-cols-2 rounded-full bg-gray-5 p-1 ring-1 ring-inset ring-ink/10">
      <span
        aria-hidden
        className="absolute bottom-1 left-1 top-1 w-[calc(50%-0.25rem)] rounded-full bg-ink shadow-[0_2px_8px_rgba(7,7,7,0.18)] transition-transform duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none"
        style={{ transform: mode === "air" ? "translateX(100%)" : "translateX(0)" }}
      />
      {(["ocean", "air"] as const).map((m) => {
        const Icon = m === "air" ? Plane : Ship;
        return (
          <button
            key={m}
            type="button"
            aria-pressed={mode === m}
            onClick={() => onChange(m)}
            className={cn(
              "relative inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-[0.9375rem] font-medium leading-none transition-colors duration-300 md:px-6 md:text-[1rem]",
              mode === m ? "text-white" : "text-gray-60 hover:text-ink",
            )}
          >
            <Icon aria-hidden className="h-4 w-4" strokeWidth={1.75} />
            {c[m]}
          </button>
        );
      })}
    </div>
  );
}

/**
 * The hero's map: your own shipments alone, then the whole network lighting up
 * round them. It turns to the network by itself shortly after coming into view;
 * the switch lets the visitor compare.
 */
function HeroMap({ c, lang, mode, reduced }: { c: CollectiveCopy["hero"]; lang: Lang; mode: Mode; reduced: boolean }) {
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
  const air = mode === "air";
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
            // Both versions are drawn, so switching between them crossfades.
            <>
              <LaneSet frame={f} lanes={OTHER_LANES} on={network && !air} stagger={0.07} />
              <LaneSet frame={f} lanes={OTHER_FLIGHTS} on={network && air} stagger={0.07} />
              <LaneSet frame={f} lanes={YOUR_LANES} on={!air} emphasis={YOUR_LANES} />
              <LaneSet frame={f} lanes={YOUR_FLIGHTS} on={air} emphasis={YOUR_FLIGHTS} />
              <NetworkEvents frame={f} on={network && !air} storm />
              <AirEvents frame={f} on={network && air} storm />
              <Show on={!air}>
                <YourShipment at={SCENE.you} px={f.px} />
              </Show>
              <Show on={air}>
                <YourShipment at={AIR_SCENE.you} px={f.px} />
              </Show>
            </>
          )}
          html={(f) => (
            <>
              <NetworkLabels frame={f} marks={CI_COPY[lang].hero.marks} on={network} shown={!air} storm />
              <NetworkLabels frame={f} mode="air" marks={CI_AIR[lang].hero.marks} on={network} shown={air} storm />
            </>
          )}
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
        <span key={`${mode}-${view}`} className="ci-swap inline-block">
          {c.captions[view]}
        </span>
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
  const [mode, setMode] = useState<Mode>("ocean");
  const c = ciCopy(lang, mode);
  const reduced = useReducedMotion() ?? false;

  // The page is prerendered as the ocean version. A visitor whose company lookup on the home page
  // showed that they ship by air sees the air version, once the page is running in their browser.
  useEffect(() => {
    if (readSavedView()?.view.mode === "air") setMode("air");
  }, []);

  return (
    <Layout lang={lang}>
      {/* Individually informed. Collectively stronger. */}
      <section className="pb-16 pt-10 md:pb-24 md:pt-16">
        <div className="container-x">
          <div className="mb-8 md:mb-12">
            <ModeSwitch mode={mode} onChange={setMode} c={c.hero.modes} />
          </div>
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
            <HeroMap c={c.hero} lang={lang} mode={mode} reduced={reduced} />
          </Reveal>
        </div>
      </section>

      {/* The world is constantly changing */}
      <section id="world" aria-labelledby="world-title" className="section pt-0 md:pt-4">
        <div className="container-x">
          <Heading id="world" title={c.world.title} intro={c.world.intro} />
          <div className="mt-10 md:mt-14">
            <WorldLayers key={mode} c={c.world} mode={mode} reduced={reduced} />
          </div>
        </div>
      </section>

      {/* Learning from the real world */}
      <section id="evidence" aria-labelledby="evidence-title" className="section bg-gray-5">
        <div className="container-x">
          <Heading id="evidence" title={c.evidence.title} intro={c.evidence.intro} />
          <Reveal className="mt-10 md:mt-14">
            <EvidenceChart key={mode} c={c.evidence} mode={mode} reduced={reduced} />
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
            <ScenarioExplorer key={mode} c={c.scenarios} reduced={reduced} />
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
