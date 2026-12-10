import React, { useRef } from "react";
import { Helmet } from "react-helmet-async";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useLang } from "../i18n/LangContext";
import { routeMeta } from "../routeMeta";
import { shipmentIntelligenceSchema } from "../lib/shipmentIntelligenceSchema";
import { Layout, stripArrow } from "@/components/site/Layout";
import { Button, openCal } from "@/components/site/primitives";
import { Parallax, Reveal, SplitReveal } from "@/components/site/motion";
import { HeroMedia } from "@/components/home/HeroMedia";
import { TraceCard } from "@/components/home/HeroTelemetry";
import { WorldMap } from "@/components/home/WorldMap";
import { SectionBoundary } from "@/components/home/SectionBoundary";
import { LightsOn, lightsFor } from "../components/LightsOn";
import { LocationJourney } from "../components/LocationJourney";
import { ShipmentStory } from "../components/ShipmentStory";
import { AssessmentInvite } from "../components/AssessmentInvite";
import { ProductMarquee } from "../components/ProductMarquee";
import { CarrierMarquee } from "../components/CarrierMarquee";
import { CustomerStories } from "../components/CustomerStories";
import { BriefChosen, BriefExample, BriefSection } from "../brief/BriefSection";
import { PilotPlan } from "../brief/PilotPlan";
import { storyIndex } from "../brief/stories";
import { backdropUrl } from "../personalisation/backdrop";
import { resolveView } from "../personalisation/resolve";
import { PersonalisationProvider, usePersonalisation } from "../personalisation/PersonalisationContext";
import { PersonaliseEntry } from "../personalisation/PersonaliseHero";
import { PersonalisedCta, openCalWithNotes } from "../personalisation/PersonalisedSections";
import { enquiryLine } from "../personalisation/labels";
import { PERSONALISE_COPY } from "../personalisation/copy";
import { personalStory } from "../personalisation/story";
import { countryExampleStory } from "../personalisation/exampleStory";
import { exampleJourneyFrom, journeyFor } from "../personalisation/journey";
import { companyCarriers } from "../personalisation/facts";
import { COUNTRY_HINTS, DEFAULT_EXAMPLE, useVisitorCountry } from "../personalisation/countryHint";
import { CompanyMark } from "../personalisation/CompanyMark";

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

/*
 * The homepage follows the live site's order: the website field, the brief it
 * produces, Without / With Suply, the journey, the four stages, the pilot plan,
 * the founders, the device, customer stories and the close.
 *
 * Sections the live site hides at the client's request (device network, AI
 * integration, pricing, "from data to decisions", the arrival report, the
 * connected record and the objections) are not rendered here. Their components
 * remain in src/components, and the old markup is in the upstream-live commit.
 */

const HERO_IMAGES = ["/pexels-kelly-6572479.jpg", "/cargopl1.webp", "/truckhero.webp"];
// A tailored view shows the visitor's own mode: container terminal, aircraft or truck.
const MODE_IMAGE = { ocean: HERO_IMAGES[0], air: HERO_IMAGES[1], road: HERO_IMAGES[2] } as const;

function DeviceSection() {
  const { t } = useLang();
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "end end"] });
  const slideY = useTransform(scrollYProgress, [0, 0.6], ["70%", "0%"]);
  const glow = useTransform(scrollYProgress, [0.2, 0.7], [0.2, 1]);

  return (
    <section id="device" ref={sectionRef} className="on-dark relative overflow-hidden bg-ink text-white">
      <motion.div
        aria-hidden="true"
        style={reduced ? undefined : { opacity: glow }}
        className="pointer-events-none absolute -bottom-[20rem] right-[-10rem] h-[48rem] w-[48rem] rounded-full bg-[radial-gradient(circle,rgba(69,237,125,0.18)_0%,rgba(69,237,125,0.05)_40%,transparent_70%)] lg:right-[2%]"
      />
      <div aria-hidden="true" className="pointer-events-none absolute bottom-[-14rem] right-[-6rem] hidden lg:block lg:right-[8%]">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="device-ring absolute left-1/2 top-1/2 block h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10"
            style={{ animationDelay: `${i * 1.6}s` }}
          />
        ))}
      </div>
      <div className="container-x relative z-10 grid grid-cols-1 gap-10 pt-24 lg:grid-cols-12 lg:pb-40 lg:pt-36">
        <div className="lg:col-span-6">
          <SplitReveal as="h2" text={t.device.headline} className="type-h1 mb-10 max-w-[34rem]" />
          <Reveal delay={0.15}>
            <p className="type-h3 mb-8 max-w-[30rem] whitespace-pre-line text-white">{t.device.p2}</p>
            <p className="text-l-body max-w-[30rem] text-white/60">
              {t.device.p3}
              <br />
              {t.device.p4}
            </p>
          </Reveal>
        </div>
        {/* Mobile image: in the document flow. */}
        <div className="flex justify-center lg:hidden">
          <img src="/handecho.webp" alt="Suply Eco tracker" className="pointer-events-none block h-[320px] w-auto select-none object-contain sm:h-[420px]" />
        </div>
      </div>
      {/* Desktop image: rises into place as the section scrolls in. */}
      <motion.div style={reduced ? undefined : { y: slideY }} className="absolute bottom-0 right-[8%] hidden lg:block xl:right-[12%]">
        <img src="/handecho.webp" alt="Suply Eco tracker" className="pointer-events-none block h-[600px] w-auto select-none object-contain" />
      </motion.div>
    </section>
  );
}

const LinkedInIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" className="shrink-0" aria-hidden="true">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
  </svg>
);

function FounderArrow({ side }: { side: "left" | "right" }) {
  return (
    <svg
      width="38"
      height="58"
      viewBox="0 0 38 58"
      fill="none"
      className="mb-0.5 origin-bottom transition-transform duration-300 group-hover:scale-105"
      style={{ transform: `rotate(${side === "left" ? -6 : 6}deg)` }}
      aria-hidden="true"
    >
      {side === "left" ? (
        <>
          <path d="M 22 54 C 18 42 12 26 9 7" stroke="white" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M 5 13 L 9 6 L 15 12" stroke="white" strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : (
        <>
          <path d="M 16 54 C 20 42 26 26 29 7" stroke="white" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M 33 13 L 29 6 L 23 12" stroke="white" strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
    </svg>
  );
}

function FounderSection() {
  const { t } = useLang();
  const nameClass = "font-serif text-[15px] italic leading-none text-white opacity-90 transition-opacity group-hover:opacity-100";
  return (
    <section id="founders" className="section">
      <div className="container-x grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <Reveal>
            <div className="relative overflow-hidden rounded-[1.5rem]">
              <Parallax amount={24} scale={[1.08, 1]}>
                <img src="/simonbarry.webp" alt="Barry Rollins and Simon Porter, founders of Suply" className="w-full object-cover" />
              </Parallax>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-[linear-gradient(to_top,rgba(0,0,0,0.52)_0%,transparent_100%)]" />
              <a href="https://www.linkedin.com/in/barryrollinssuply/" target="_blank" rel="noopener noreferrer" className="group absolute bottom-5 left-5 flex flex-col items-center">
                <FounderArrow side="left" />
                <span className={nameClass} style={{ textShadow: "0 1px 4px rgba(0,0,0,0.5)" }}>
                  Barry
                </span>
              </a>
              <a href="https://www.linkedin.com/in/simon-porter-7876351/" target="_blank" rel="noopener noreferrer" className="group absolute bottom-5 right-5 flex flex-col items-center">
                <FounderArrow side="right" />
                <span className={nameClass} style={{ textShadow: "0 1px 4px rgba(0,0,0,0.5)" }}>
                  Simon
                </span>
              </a>
            </div>
          </Reveal>
        </div>
        <div className="lg:col-span-7 lg:pl-6">
          <Reveal delay={0.1}>
            <blockquote className="relative">
              <span className="absolute -left-1 -top-12 select-none font-serif text-[7rem] leading-none text-gray-20 md:-left-14 md:-top-8" aria-hidden="true">
                “
              </span>
              <p className="type-h3 relative mb-10 text-pretty">{t.founder.quote}</p>
            </blockquote>
            <p className="text-body mb-6 text-gray-60">{t.founder.names}</p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <a href="https://www.linkedin.com/in/barryrollinssuply/" target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                <LinkedInIcon />
                <span>Barry Rollins</span>
              </a>
              <a href="https://www.linkedin.com/in/simon-porter-7876351/" target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                <LinkedInIcon />
                <span>Simon Porter</span>
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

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
  const { view, state: personalState } = usePersonalisation();
  // Before a website is entered, the visitor's likely country (from their IP address) picks closer
  // examples. It is never shown to them as a fact: they may be an importer, a forwarder or on a VPN.
  const visitorCountry = useVisitorCountry(!view);
  const hint = !view && visitorCountry ? COUNTRY_HINTS[visitorCountry] ?? null : null;
  const example = hint ?? DEFAULT_EXAMPLE;
  // Booking from a tailored page carries company, commodity and lane into Cal's notes.
  const talk = () => (view ? openCalWithNotes(PERSONALISE_COPY[lang].cta.notes(enquiryLine(view, lang, personalState.overrides.laneText))) : openCal());
  // The example brief shown before a website is entered.
  const exampleView = React.useMemo(
    () => resolveView(null, { commodity: example.commodity, originCountry: example.country, mode: example.mode }),
    [example],
  );
  const story = React.useMemo(() => (view ? personalStory(view, lang, t.story) : null), [view, lang, t.story]);
  const lights = React.useMemo(() => (view ? lightsFor(view, lang) : null), [view, lang]);
  // Before a website is entered: the site's story, with timelines from a typical exporter in the visitor's likely country.
  const hintedStory = React.useMemo(
    () => (!view && hint ? countryExampleStory(t.story, exampleView, hint, lang) : undefined),
    [view, hint, exampleView, lang, t.story],
  );
  const journey = React.useMemo(
    () =>
      view
        ? journeyFor(view, lang, companyCarriers(personalState.profile, view.mode).names)
        : hint
          ? exampleJourneyFrom(hint.country, hint.mode, lang)
          : null,
    [view, hint, lang, personalState.profile],
  );
  const companyMark = (size: number) =>
    view?.company ? <CompanyMark favicon={view.company.favicon} initial={view.company.initial} size={size} /> : undefined;

  const heroImages = React.useMemo(() => (view ? [MODE_IMAGE[view.mode]] : HERO_IMAGES), [view]);
  const heroMode = view?.mode === "air" ? "air" : "ocean";
  const signals = heroMode === "air" ? t.intel.signalAir : t.intel.signalOcean;

  return (
    <Layout>
      <HomeHelmet />

      {/* Hero: the website field is the one action. */}
      <section className="px-2 pt-2 sm:px-3 sm:pt-3 md:px-4 md:pt-4">
        <HeroMedia
          images={heroImages}
          alt=""
          className="min-h-[calc(100svh-var(--header-h)-1rem)]"
          contentClassName="lg:col-span-9"
          aside={<TraceCard label={signals[0]} caption={(heroMode === "air" ? t.intel.suplyWayAir : t.intel.suplyWayOcean)[1]} live={t.connectedRecord.live} />}
        >
          <SplitReveal
            as="h1"
            trigger="mount"
            text={`${t.hero.headlineLine1}\n${t.hero.headlineLine2}`}
            className="type-display text-white"
          />
          <Reveal delay={0.35} y={18}>
            <p className="text-xl-body mt-6 max-w-[36rem] text-pretty text-white/85 md:mt-8">{t.hero.subtextLine1}</p>
          </Reveal>
          <Reveal delay={0.5} y={24} className="mt-8 md:mt-10">
            <PersonaliseEntry />
          </Reveal>
        </HeroMedia>
      </section>

      {/* The brief: what we found about the company, or an example of it before they enter a website. */}
      <SectionBoundary name="brief">
        {view?.company ? <BriefSection /> : view ? <BriefChosen view={view} /> : <BriefExample exampleView={exampleView} example={example.example} />}
      </SectionBoundary>

      {/* Without Suply / With Suply: the notice clock running, then the evidence already waiting. */}
      <SectionBoundary name="lights">
        <LightsOn personal={lights} />
      </SectionBoundary>

      <SectionBoundary name="journey">
        <div data-track="route">
          <LocationJourney personal={journey} />
        </div>
      </SectionBoundary>

      {/* Every shipment tells a story: the four stages. */}
      <section data-track="story" className="section bg-gray-5">
        <div className="container-x">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <SplitReveal as="h2" text={story ? story.headline : t.story.headline} className="type-h1 whitespace-pre-line lg:col-span-7" />
            <Reveal delay={0.1} className="lg:col-span-5 lg:pt-3">
              <p className="text-l-body text-pretty text-gray-60">{story ? story.sub : t.story.sub}</p>
            </Reveal>
          </div>
          <Reveal delay={0.1} className="mt-14 lg:mt-20">
            <SectionBoundary name="story">
              {story ? (
                <ShipmentStory story={story} mark={companyMark(32)} cta={<AssessmentInvite />} backdrop={backdropUrl(view, personalState.status === "ready")} />
              ) : (
                <ShipmentStory story={hintedStory} cta={<AssessmentInvite />} />
              )}
            </SectionBoundary>
          </Reveal>
        </div>
      </section>

      {/* The ask, straight after the four stages show how value is found and recovered. */}
      <SectionBoundary name="pilot">
        <PilotPlan />
      </SectionBoundary>

      <FounderSection />

      {/* The range we carry, on the general page only (a tailored page is already about their cargo). */}
      {!view && <ProductMarquee />}

      {/* The device, then the results: near the end, just before the close. */}
      <DeviceSection />

      <SectionBoundary name="stories">
        <CustomerStories
          exclude={view?.company ? storyIndex(view) : null}
          lead={hint?.story ?? (view && !view.company ? Object.values(COUNTRY_HINTS).find((h) => h.country === view.originCountry)?.story ?? null : null)}
        />
      </SectionBoundary>

      {/* The close. A company's tailored page ends on its pilot plan, so it keeps only the carriers here. */}
      <section id="contact" data-track={view?.company ? undefined : "contact"} className="section-sm">
        <div className="container-wide">
          {!view?.company && (
            <div className="relative overflow-hidden rounded-[2rem] bg-gray-5 px-5 py-24 text-center md:py-32 lg:rounded-[2.5rem] lg:py-40">
              <WorldMap tone="light" className="absolute inset-0 opacity-80" />
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(246,245,244,0.96)_0%,rgba(246,245,244,0.85)_35%,rgba(246,245,244,0)_75%)]" aria-hidden="true" />
              <div className="relative mx-auto max-w-[56rem]">
                {view ? (
                  <PersonalisedCta view={view} />
                ) : (
                  <>
                    <SplitReveal as="h2" text={t.cta.headline} className="type-display" />
                    <Reveal delay={0.15}>
                      <p className="text-xl-body mx-auto mt-7 max-w-[38rem] text-gray-60">{t.cta.body}</p>
                      <Button onClick={talk} className="mt-10 w-full sm:w-auto">
                        {stripArrow(t.cta.talkToUs)}
                      </Button>
                    </Reveal>
                  </>
                )}
                <div className="mt-8">
                  <a href="mailto:hello@suply.ai" className="link-underline text-[0.9375rem] text-gray-60 hover:text-ink">
                    hello@suply.ai
                  </a>
                </div>
              </div>
            </div>
          )}
          {/* The carriers we work with, just above the footer. */}
          <Reveal className={view?.company ? "" : "mt-16 md:mt-20"}>
            <CarrierMarquee />
          </Reveal>
        </div>
      </section>
    </Layout>
  );
}
