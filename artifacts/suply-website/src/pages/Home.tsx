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
import { WorldMap } from "@/components/home/WorldMap";
import { SectionBoundary } from "@/components/home/SectionBoundary";
import { LightsOn, lightsFor } from "../components/LightsOn";
import { LocationJourney } from "../components/LocationJourney";
import { StoryOutcomes } from "../components/ShipmentStory";
import { JourneyOutcomes } from "@/components/home/JourneyOutcomes";
import { AssessmentInvite } from "../components/AssessmentInvite";
import { ProductMarquee } from "../components/ProductMarquee";
import { CarrierMarquee } from "../components/CarrierMarquee";
import { CustomerStories } from "../components/CustomerStories";
import { BriefChosen, BriefExample, BriefSection } from "../brief/BriefSection";
import { PilotPlan } from "../brief/PilotPlan";
import { storyIndex } from "../brief/stories";
import { shipmentsFor } from "../brief/lead";
import { DEFAULT_SHIPMENTS } from "../savings/model";
import { backdropUrl } from "../personalisation/backdrop";
import { resolveView } from "../personalisation/resolve";
import { PersonalisationProvider, usePersonalisation } from "../personalisation/PersonalisationContext";
import { PersonaliseEntry } from "../personalisation/PersonaliseHero";
import { PersonalisedCta, openCalWithNotes } from "../personalisation/PersonalisedSections";
import { enquiryLine } from "../personalisation/labels";
import { PERSONALISE_COPY } from "../personalisation/copy";
import { personalStory } from "../personalisation/story";
import { exampleJourneyFrom, journeyFor } from "../personalisation/journey";
import { companyCarriers } from "../personalisation/facts";
import { COUNTRY_HINTS, DEFAULT_EXAMPLE, IMPORTER_EXAMPLE, importMarket, useVisitorCountry } from "../personalisation/countryHint";
import { CompanyMark } from "../personalisation/CompanyMark";

const PRODUCT_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "Product",
  name: "Suply Cold Chain Monitor",
  brand: { "@type": "Brand", name: "Suply" },
  description:
    "Cold chain intelligence that travels with the cargo, recording temperature and humidity from inside the shipment throughout its journey, in any country. The data is presented as a signed digital record, including automatic excursion detection, carrier performance analytics, and a ready-to-file claim pack.",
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
 * the founders, the product range, customer stories and the close. The device
 * section was taken out: the marketing pages no longer talk about hardware.
 *
 * Sections the live site hides at the client's request (device network, AI
 * integration, pricing, "from data to decisions", the arrival report, the
 * connected record and the objections) are not rendered here. Their components
 * remain in src/components, and the old markup is in the upstream-live commit.
 */

const HERO_IMAGES = ["/pexels-kelly-6572479.jpg", "/cargopl1.webp", "/truckhero.webp"];
// A tailored view shows the visitor's own mode: container terminal, aircraft or truck.
const MODE_IMAGE = { ocean: HERO_IMAGES[0], air: HERO_IMAGES[1], road: HERO_IMAGES[2] } as const;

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
  // Beside it, the importer: the London avocado importer from the customer stories. Shown first where cargo mostly arrives.
  const importerView = React.useMemo(
    () =>
      resolveView(null, {
        commodity: IMPORTER_EXAMPLE.commodity,
        mode: IMPORTER_EXAMPLE.mode,
        fromPort: IMPORTER_EXAMPLE.fromPort,
        toPort: IMPORTER_EXAMPLE.toPort,
        receiving: true,
      }),
    [],
  );
  const workedExamples = React.useMemo(
    () => [
      { id: "exporter" as const, view: exampleView, profile: example.example },
      { id: "importer" as const, view: importerView, profile: IMPORTER_EXAMPLE.example },
    ],
    [exampleView, importerView, example],
  );
  const story = React.useMemo(() => (view ? personalStory(view, lang, t.story) : null), [view, lang, t.story]);
  // The journey the outcomes are found on: the visitor's own lane by sea or air, otherwise the worked example's.
  const ownJourney = Boolean(view?.lane && (view.mode === "ocean" || view.mode === "air"));
  const journeyView = ownJourney && view ? view : exampleView;
  // The receipt at the end of the journey uses the calculator's numbers: the visitor's own loads a year and figures where they gave them.
  const receiptSavings = React.useMemo(
    () =>
      ownJourney && view
        ? { shipments: shipmentsFor(view, personalState.overrides.shipments), assumptions: personalState.overrides.assumptions }
        : { shipments: DEFAULT_SHIPMENTS },
    [ownJourney, view, personalState.overrides.shipments, personalState.overrides.assumptions],
  );
  const lights = React.useMemo(() => (view ? lightsFor(view, lang) : null), [view, lang]);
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

  return (
    <Layout>
      <HomeHelmet />

      {/* Hero: the website field is the one action. The frame fits the first screen with a gap below,
          so it reads as a container with all four corners showing. It starts right at the header's
          bottom edge, so the white band above it is the header itself, with the logo and menu centred in it. */}
      <section className="px-2 pb-2 sm:px-3 sm:pb-3 md:px-4 md:pb-6">
        <HeroMedia
          images={heroImages}
          alt=""
          className="min-h-[calc(100svh-var(--header-h)-0.5rem)] sm:min-h-[calc(100svh-var(--header-h)-0.75rem)] md:min-h-[calc(100svh-var(--header-h)-1.5rem)]"
          contentClassName="lg:col-span-9"
        >
          <SplitReveal
            as="h1"
            trigger="mount"
            text={`${t.hero.headlineLine1}\n${t.hero.headlineLine2}`}
            className="type-display text-white lg:text-[min(6.25rem,10svh)]"
          />
          <Reveal delay={0.35} y={18}>
            <p className="text-xl-body mt-6 max-w-[36rem] text-pretty text-white/85 md:mt-[min(2rem,3svh)] lg:max-w-[40rem]">{t.hero.subtextLine1}</p>
          </Reveal>
          <Reveal delay={0.5} y={24} className="mt-8 md:mt-[min(2.5rem,3.5svh)]">
            <PersonaliseEntry />
          </Reveal>
        </HeroMedia>
      </section>

      {/* The brief: what we found about the company, or an example of it before they enter a website. */}
      <SectionBoundary name="brief">
        {view?.company ? <BriefSection /> : view ? <BriefChosen view={view} /> : <BriefExample examples={workedExamples} prefer={importMarket(visitorCountry) ? "importer" : null} />}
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

      {/* Every shipment tells a story: one journey, and the four places on it where Suply finds money. */}
      <section data-track="story" className="section bg-gray-5">
        <div className="container-x">
          {/* Heading and intro share one left edge with the journey's lane below. */}
          <div className="max-w-[52rem]">
            <SplitReveal as="h2" text={story ? story.headline : t.story.headline} className="type-h1 whitespace-pre-line" />
            <Reveal delay={0.1}>
              <p className="text-l-body mt-6 max-w-[44rem] text-pretty text-gray-60 lg:mt-8">{story ? story.sub : t.story.sub}</p>
            </Reveal>
          </div>
        </div>
        <SectionBoundary name="story">
          <JourneyOutcomes
            view={journeyView}
            mark={ownJourney ? companyMark(40) : undefined}
            receiptMark={ownJourney ? companyMark(22) : undefined}
            savings={receiptSavings}
            className="mt-10 lg:mt-14"
          />
        </SectionBoundary>
        <div className="container-x mt-14 lg:mt-20">
          <Reveal>
            <StoryOutcomes
              label={(story ?? t.story).outcomesLabel}
              outcomes={(story ?? t.story).outcomes}
              backdrop={story ? backdropUrl(view, personalState.status === "ready") : null}
              cta={<AssessmentInvite />}
              href={lang === "es" ? "/assessment?lang=es" : "/assessment"}
              assessLabel={t.s3.assessLabel}
              assessSub={t.s3.assessSub}
            />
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
