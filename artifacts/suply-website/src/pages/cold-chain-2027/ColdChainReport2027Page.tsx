import { useEffect, useState, type ReactNode } from "react";
import { Helmet } from "react-helmet-async";
import { Layout } from "@/components/site/Layout";
import { ButtonLink, SmartLink } from "@/components/site/primitives";
import { Reveal, ScrollFill, SplitReveal } from "@/components/site/motion";
import { routeMeta } from "@/routeMeta";
import { ORG_ID, pageUrl } from "@/seo/site";
import { CutToSail, Settlement, TwoLots } from "./figures";

/**
 * The State of the Cold Chain 2027, Suply's outlook of 23 December 2026. The
 * text is the report as written; its figures restate the report's own numbers.
 * The 2026 edition stays at /cold-chain-2026, which this one links to.
 */

export const REPORT_2027_PATH = "/cold-chain-2027";

const CONTENTS = [
  ["payment-short", "The temperature was right. The payment was short."],
  ["el-nino", "El Niño changes the questions at the packhouse"],
  ["african-exporters", "Three decisions facing African exporters"],
  ["arrives-early", "When the ship arrives a week early"],
  ["what-to-pay-for", "What should an exporter still pay for?"],
  ["the-us4000", "What happened to the US$4,000?"],
] as const;

type SectionId = (typeof CONTENTS)[number][0];
const SECTION_IDS: SectionId[] = CONTENTS.map(([id]) => id);
const TITLE = Object.fromEntries(CONTENTS) as Record<SectionId, string>;

/** Every outside source the report cites, for its structured data. */
const SOURCES = [
  "https://public.wmo.int/media/news/exceptional-el-nino-nears-its-peak-impacts-will-persist-2027",
  "https://www.inocar.mil.ec/web/index.php/noticias/2697-el-nino-mantendria-condiciones-calidas-extremas-en-el-pacifico-sudeste-durante-el-primer-trimestre-de-2027",
  "https://repositorio.imarpe.gob.pe/server/api/core/bitstreams/23bf632b-01cf-4f2d-abd9-c0227ad2e7b4/content",
  "https://www.sciencedirect.com/science/article/abs/pii/S0304423819309409",
  "https://site.caes.uga.edu/blueberry/2025/06/impact-of-rainfall-near-harvest-fruit-splits/",
  "https://extension.uga.edu/content/dam/extension-county-offices/bacon-county/anr/2025-Annual-Blueberry-Post-Harvest-Update.pdf#page=22",
  "https://www.hapag-lloyd.com/en/landingpage/flyer/Cherry_Express_Season_2026-2027.html",
  "https://www.freshplaza.com/oceania/article/9890129/chile-s-cherry-harvest-estimate-cut-by-nearly-18/",
  "https://network-airline.com/category/network-airline-management-sets-new-record-for-valentines-day-2026/",
  "https://www.msc.com/en/local-information/africa/ivory-coast/mango",
  "https://www.msc.com/en/solutions/our-trade-services/west-africa-to-north-europe",
  "https://postharvest.hortgro.co.za/pag/fresh-notes-feedback-of-a-packhouse-action-group-pag-meeting-held-in-march-2026/",
  "https://www.maersk.com/news/articles/2026/12/03/maersk-asia-pacific-market-update-december",
  "https://www.produccion.gob.ec/wp-content/uploads/2026/12/Analisis-trimestral-de-comercio-exterior-I-III-Trimestre-2026.pdf#page=9",
  "https://www.shareddocs.com/hvac/docs/2004/Public/07/sensitech-csb-136.pdf",
  "https://en.rcc.org.ru/events-copy/sobytiya-copy_1288.html",
  "https://www.gov.uk/guidance/trading-under-sanctions-with-russia",
  "https://www.maersk.com/~/media_sc9/maersk/local-information/files/asia-pacific/philippines/export/claims-guide-04192017.pdf",
  "https://www.maersk.com/local-information/europe/united-kingdom/import",
];

/** Tracks which section the reader is in, for the contents rail. */
function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const line = window.innerHeight * 0.3;
      let current = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [ids]);
  return active;
}

function Section({ id, children }: { id: SectionId; children: ReactNode }) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="mt-16 scroll-mt-[calc(var(--header-h)+1.5rem)] border-t border-gray-20 pt-10 first:mt-0 first:border-0 first:pt-0 md:mt-24 md:pt-12"
    >
      <h2 id={`${id}-title`} className="type-h2 mb-8">
        {TITLE[id]}
      </h2>
      {children}
    </section>
  );
}

/** A subheading. A trailing "(Country)" is set in grey. */
function H3({ id, children, place }: { id: string; children: ReactNode; place?: string }) {
  return (
    <h3 id={id} className="type-h4 mb-4 mt-12 scroll-mt-[calc(var(--header-h)+1.5rem)]">
      {children}
      {place && <span className="text-gray-40"> ({place})</span>}
    </h3>
  );
}

function Body({ children }: { children: ReactNode }) {
  return (
    <p className="mb-6 text-[1.0625rem] leading-[1.75] text-gray-70 md:text-[1.125rem] [&_strong]:font-medium [&_strong]:text-ink">
      {children}
    </p>
  );
}

/** A link in the text: pages of this site open in place, sources in a new tab. */
function A({ href, children }: { href: string; children: ReactNode }) {
  const external = /^https?:/.test(href);
  return (
    <SmartLink
      href={href}
      className="text-ink underline decoration-gray-30 decoration-1 underline-offset-[0.2em] transition-[text-decoration-color] duration-300 hover:decoration-ink"
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
    </SmartLink>
  );
}

/** Pull quote. */
function Callout({ children }: { children: ReactNode }) {
  return (
    <Reveal className="my-12 md:my-14">
      <blockquote className="border-l-2 border-signal pl-6 md:pl-8">
        <p className="type-h4 text-gray-60">{children}</p>
      </blockquote>
    </Reveal>
  );
}

/** One of the report's central lines, filled word by word as it scrolls past. */
function KeyStatement({ text }: { text: string }) {
  return (
    <blockquote className="my-14 md:my-20">
      <ScrollFill text={text} className="type-h3" />
    </blockquote>
  );
}

export default function ColdChainReport2027Page() {
  const active = useActiveSection(SECTION_IDS);
  const activeIndex = Math.max(0, SECTION_IDS.indexOf(active as SectionId));
  const meta = routeMeta[REPORT_2027_PATH];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Report",
    "@id": pageUrl(REPORT_2027_PATH),
    name: meta.name,
    headline: CONTENTS[0][1],
    description: meta.description,
    author: { "@id": ORG_ID },
    publisher: { "@id": ORG_ID },
    datePublished: "2026-12-23",
    dateModified: "2026-12-23",
    inLanguage: "en",
    genre: "Industry Report",
    about: [
      { "@type": "Thing", name: "Cold chain logistics" },
      { "@type": "Thing", name: "Perishable exports" },
      { "@type": "Thing", name: "El Niño 2026–27" },
      { "@type": "Thing", name: "Buyer deductions" },
      { "@type": "Thing", name: "Reefer cargo claims" },
      { "@type": "Thing", name: "Demurrage and detention" },
    ],
    keywords:
      "state of the cold chain 2027, cold chain outlook 2027, El Niño 2027 exporters, banana green life, buyer deductions, reefer claims, Suez return 2027, Valentine's flowers Kenya, cold chain AI",
    citation: SOURCES,
    url: pageUrl(REPORT_2027_PATH),
  };

  return (
    <Layout lang="en">
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      {/* Cover */}
      <section className="pb-14 pt-14 md:pb-20 md:pt-24">
        <div className="container-x">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
            <SplitReveal as="h1" trigger="mount" text={"The State of\nthe Cold Chain\n2027"} className="type-display lg:col-span-8" />
            <div className="lg:col-span-4 lg:pb-2">
              <Reveal delay={0.25} y={16}>
                <p className="text-[0.9375rem] leading-relaxed text-gray-60">
                  Suply, <time dateTime="2026-12-23">23 December 2026</time>
                </p>
              </Reveal>
              <Reveal delay={0.32} y={16}>
                <ButtonLink href="/assessment" className="mt-6 max-w-full whitespace-normal text-center">
                  Take the free cold chain assessment
                </ButtonLink>
              </Reveal>
            </div>
          </div>
          <div className="mt-12 md:mt-16">
            <TwoLots />
          </div>
        </div>
      </section>

      {/* Report */}
      <section className="pb-20 md:pb-28">
        <div className="container-x lg:grid lg:grid-cols-12 lg:gap-12">
          {/* Contents rail: a block on small screens, sticky beside the text on desktop */}
          <div className="mb-14 lg:col-span-3 lg:mb-0">
            <nav
              aria-label="Report contents"
              className="rounded-[1.25rem] bg-gray-5 p-4 sm:p-6 lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:bg-transparent lg:p-0"
            >
              <div className="relative lg:pl-4">
                <span className="absolute inset-y-0 left-0 hidden w-px bg-gray-20 lg:block" aria-hidden />
                <span
                  className="absolute left-0 top-0 hidden h-full w-px origin-top bg-ink transition-transform duration-500 ease-brand lg:block"
                  style={{ transform: `scaleY(${(activeIndex + 1) / CONTENTS.length})` }}
                  aria-hidden
                />
                <ol className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-1">
                  {CONTENTS.map(([id, label]) => {
                    const isActive = active === id;
                    return (
                      <li key={id}>
                        <a
                          href={`#${id}`}
                          aria-current={isActive ? "location" : undefined}
                          className={`flex min-h-11 items-center py-1.5 text-[0.9375rem] leading-snug transition-colors lg:min-h-0 lg:text-[0.875rem] ${
                            isActive ? "text-ink lg:font-medium" : "text-gray-60 hover:text-ink lg:text-gray-50"
                          }`}
                        >
                          {label}
                        </a>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </nav>
          </div>

          <article className="min-w-0 lg:col-span-7 lg:col-start-5">
            <Section id="payment-short">
              <Body>
                Imagine you export bananas from Ecuador. Two containers arrive in Rotterdam on the same ship. The buyer pays in full for Lot A and deducts US$4,000 from Lot B. Some of the fruit is already turning.
              </Body>
              <Body>
                You send both temperature charts. Every reading is within the agreed range. The buyer still has bananas to sell. You are still waiting for your money.
              </Body>
              <Body>
                Part of what you sold the buyer was time. Time to ripen the fruit, distribute it and put it on a supermarket shelf. Neither chart tells you how much of that time was left.
              </Body>

              <H3 id="one-phone-call">What if you’d made one phone call before the ship arrived?</H3>
              <Body>
                The grower cut Lot B on Monday and Lot A on Wednesday. Both sailed on Friday. When the containers left Ecuador, one lot had already spent an extra 48 hours off the plant.
              </Body>
              <CutToSail />
              <Body>
                Those two days don’t explain why the fruit turned. They do give you a reason to ask the buyer to open Lot B first. Check the colour, take pulp temperatures and, if the fruit is further along, see whether it can go straight into an earlier order. By the time a credit request lands in your inbox, the buyer may have filled that order with somebody else’s fruit.
              </Body>
              <Body>
                In our <A href="/cold-chain-2026">2026 report</A>, we asked why it was so hard to explain what happened to a shipment. In 2027, as El Niño tests growers and AI makes it easier to build tracking software, exporters should ask companies like ours a harder question.
              </Body>
              <KeyStatement text="What did you help me do while I still had a choice, and what was it worth?" />
            </Section>

            <Section id="el-nino">
              <Body>
                On 22 December, the{" "}
                <A href="https://public.wmo.int/media/news/exceptional-el-nino-nears-its-peak-impacts-will-persist-2027">World Meteorological Organization</A>{" "}
                forecast that El Niño would probably peak around January 2027. It expects very strong conditions through March, even as the event begins to weaken.
              </Body>
              <Body>
                For exporters on South America’s Pacific coast, the local forecasts matter more than the global headline.{" "}
                <A href="https://www.inocar.mil.ec/web/index.php/noticias/2697-el-nino-mantendria-condiciones-calidas-extremas-en-el-pacifico-sudeste-durante-el-primer-trimestre-de-2027">
                  Ecuador’s oceanographic institute
                </A>{" "}
                expects above-average rainfall on the coast.{" "}
                <A href="https://repositorio.imarpe.gob.pe/server/api/core/bitstreams/23bf632b-01cf-4f2d-abd9-c0227ad2e7b4/content">Peru’s ENFEN</A> warns that the north
                could see particularly intense rain. Neither forecast can tell a buyer what is inside a particular carton.
              </Body>

              <H3 id="ecuadorian-bananas">Ecuadorian bananas</H3>
              <Body>
                Growers call the interval between harvesting a bunch and the start of natural ripening its{" "}
                <A href="https://www.sciencedirect.com/science/article/abs/pii/S0304423819309409">green life</A>. Temperatures while the bunch is growing and the severity of
                black Sigatoka, a leaf disease, can both affect it. Even two lots cut on the same morning can have different amounts of time left before they ripen.
              </Body>
              <Body>
                This season, keep the cut date and the packhouse maturity check with the booking. If rain delays the truck and the fruit misses a sailing, the sales team can decide whether that lot needs a faster service or a nearer buyer.
              </Body>

              <H3 id="peruvian-blueberries">Peruvian blueberries</H3>
              <Body>
                Rain close to harvest can <A href="https://site.caes.uga.edu/blueberry/2025/06/impact-of-rainfall-near-harvest-fruit-splits/">split ripe berries</A>. If a
                buyer in the US reports leaking punnets, a temperature chart from the ocean crossing answers only part of the question. Trace the affected pallets back to the
                variety, the packhouse sample and the{" "}
                <A href="https://extension.uga.edu/content/dam/extension-county-offices/bacon-county/anr/2025-Annual-Blueberry-Post-Harvest-Update.pdf#page=22">
                  time it took to cool the fruit
                </A>
                . Did the problem follow one picking day across several containers, or one container across several picking days?
              </Body>

              <H3 id="chilean-cherries">Chilean cherries</H3>
              <Body>
                For fruit booked on a{" "}
                <A href="https://www.hapag-lloyd.com/en/landingpage/flyer/Cherry_Express_Season_2026-2027.html">Valparaíso to Hong Kong sailing</A>, work backwards from
                the buyer’s last wholesale dispatch ahead of{" "}
                <A href="https://www.freshplaza.com/oceania/article/9890129/chile-s-cherry-harvest-estimate-cut-by-nearly-18/">Lunar New Year on 6 February 2027</A>. Allow
                for inspection, release and the onward truck. A ship can arrive on schedule with perfectly good cherries that have already missed their most valuable week.
              </Body>
              <ButtonLink href="/el-nino" variant="outline-lg" className="mt-4 max-w-full whitespace-normal text-center">
                Read Suply’s full El Niño briefing for exporters
              </ButtonLink>
            </Section>

            <Section id="african-exporters">
              <Body>
                The <A href="https://public.wmo.int/media/news/exceptional-el-nino-nears-its-peak-impacts-will-persist-2027">first-quarter outlook</A> points to wetter
                conditions in parts of East Africa and hotter, drier conditions across southern Africa. For one exporter, the critical deadline is a truck leaving an airport.
                For another, it comes before the truck leaves the packhouse.
              </Body>

              <H3 id="kenya-flowers" place="Kenya">
                Will the flowers make the truck?
              </H3>
              <Body>
                Eight days after Lunar New Year comes Valentine’s Day, a Sunday in 2027. For the 2026 rush,{" "}
                <A href="https://network-airline.com/category/network-airline-management-sets-new-record-for-valentines-day-2026/">Network Airline Management</A> flew 3,100
                tonnes of flowers from Nairobi to Liège in Belgium, adding 15 flights to its 16 scheduled services.
              </Body>
              <Body>
                Before committing to flights for February 2027, ask your forwarder how long flowers actually spent between landing and collection in 2026. If the truck to the auction departs at 5 am, how often did flowers on the flight arriving at 3 am make that truck? The answer could be worth more than a discount on the freight rate.
              </Body>

              <H3 id="cote-divoire-mangoes" place="Côte d’Ivoire">
                Which port should take the mangoes?
              </H3>
              <Body>
                <A href="https://www.msc.com/en/local-information/africa/ivory-coast/mango">MSC</A> puts the harvest window at as little as six weeks and offers{" "}
                <A href="https://www.msc.com/en/solutions/our-trade-services/west-africa-to-north-europe">San Pedro as well as Abidjan</A> for shipments to northern Europe.
                Before dispatching a truck from Korhogo, compare the next confirmed sailing from each port, the driving time and the terminal cut-off. The longer drive can
                get the fruit to Antwerp first.
              </Body>

              <H3 id="south-africa-diversion" place="South Africa">
                What is a diversion worth?
              </H3>
              <Body>
                In March 2026,{" "}
                <A href="https://postharvest.hortgro.co.za/pag/fresh-notes-feedback-of-a-packhouse-action-group-pag-meeting-held-in-march-2026/">
                  Hortgro’s Packhouse Action Group
                </A>{" "}
                reported that wind and poor productivity had disrupted Cape Town. It put the cost of diverting fruit to Port Elizabeth at R38,000 per container.
              </Body>
              <Body>
                At that price, which containers would you move? Start with the orders most likely to miss a delivery commitment. Then ask the buyer what they would actually pay for a later arrival. Check whether a missed slot carries a penalty or puts the next order at risk.
              </Body>
              <Callout>
                Suppose a day’s delay costs R25,000 in lost sales and nothing else. A R38,000 diversion to save that day would leave you R13,000 worse off.
              </Callout>
            </Section>

            <Section id="arrives-early">
              <Body>
                Exporters have spent years planning for the extra days at sea when conflict in the Red Sea sends vessels around the Cape of Good Hope. A shorter voyage can catch a buyer out too.
              </Body>
              <Body>
                In its <A href="https://www.maersk.com/news/articles/2026/12/03/maersk-asia-pacific-market-update-december">December schedule update</A>, Maersk set out a
                phased return to Suez for three Asia–Europe services. It listed 14 January 2027 for the first affected AE1 departure from Shanghai, with routings still
                subject to change.
              </Body>
              <Body>
                Suppose a consignment of frozen seafood is now due a week earlier. Has anyone brought forward the cold-store booking? If the warehouse is full, the importer may end up paying to keep the container at the terminal. The first person who needs the revised arrival time could be the person who books the loading bay.
              </Body>
              <Body>
                At Suply, we compare the vessel’s actual movements with carrier updates for the container. An earlier arrival gives the buyer a head start only if someone passes it on. Exporters can choose which milestones their buyers see as the booking changes.
              </Body>

              <H3 id="russia">Will your device work in Russia?</H3>
              <Body>
                Russia accounted for{" "}
                <A href="https://www.produccion.gob.ec/wp-content/uploads/2026/12/Analisis-trimestral-de-comercio-exterior-I-III-Trimestre-2026.pdf#page=9">
                  20% of Ecuador’s banana export value
                </A>{" "}
                in the first nine months of 2026. For an exporter selling into St Petersburg, it matters whether the device packed with the fruit can go there and whether it
                can report when the buyer needs it.
              </Body>
              <Body>
                <A href="https://www.shareddocs.com/hvac/docs/2004/Public/07/sensitech-csb-136.pdf">Sensitech’s September 2026 bulletin</A>, for example, lists Russia
                among the territories where its terms prohibit use of its products. Separately,{" "}
                <A href="https://en.rcc.org.ru/events-copy/sobytiya-copy_1288.html">Russian roaming restrictions</A> can interrupt mobile data for foreign SIMs. Check{" "}
                <A href="https://www.gov.uk/guidance/trading-under-sanctions-with-russia">applicable export controls</A> for the specific device and trade before booking,
                even where a supplier offers coverage.
              </Body>
              <Body>
                Our <A href="/devices">Pulse device</A> works in Russia on supported routes. It continues recording when a network is unavailable and uploads stored readings
                when it reconnects. Those readings can help explain a loss later. For a warning before the doors open, what matters is when the reading reaches your team.
              </Body>
              <Callout>
                Ask your supplier to show you a shipment on your route. When was each reading taken, and when could your team first see it?
              </Callout>
            </Section>

            <Section id="what-to-pay-for">
              <Body>
                For years, the traditional thermograph business has had a remarkably convenient finish line. The device produces a graph. The supplier has done its job. The exporter is still US$4,000 short.
              </Body>
              <Body>
                A <A href="/data-loggers-vs-cold-chain-intelligence">passive logger</A> can give you an accurate record. A connected tracker can buy you time. But who calls
                the receiver, works out which pallets to check and assembles the evidence to challenge a deduction? Too often the team that paid for the technology ends up
                doing all of that work itself.
              </Body>

              <H3 id="build-the-software">By all means, build the software</H3>
              <Body>
                In 2027, we expect more exporters to build their own software. With AI, a small team can quickly turn bookings, carrier updates and delivery slots into a list of tomorrow’s orders at risk.
              </Body>
              <Body>
                Test it the way we’d ask you to test Suply. Pick a claim you settled last season. Put aside every record that arrived after the last moment you could have changed the outcome. Would the software have picked the right container then? Could it explain why, say what was missing and get the right person to act?
              </Body>

              <H3 id="what-suply-brings">What Suply brings to that decision</H3>
              <Body>
                We put <A href="/devices">Pulse in ocean shipments and Echo on air freight</A>. Our AI compares readings inside the shipment with vessel or flight movements,
                carrier events and time spent at each facility. It flags changes that matter for that product and explains where to investigate. The exporter can share the
                relevant part of that record with the buyer and agree what to inspect before delivery.
              </Body>
              <Body>
                Take frozen shrimp moving from Ecuador to Asia. If a sensor records a rise during a transfer, request the refrigeration unit’s logs and the receiver’s product temperatures. A warmer reading beside one carton cannot establish that the shrimp thawed.
              </Body>
              <Body>
                Where the evidence supports a claim, Suply <A href="/outcomes">assembles the records and drafts the notice</A> for the exporter to review. A{" "}
                <A href="https://www.maersk.com/~/media_sc9/maersk/local-information/files/asia-pacific/philippines/export/claims-guide-04192017.pdf">
                  carrier’s own claims guide
                </A>{" "}
                shows why the graph alone falls short. Photographs, survey findings and a calculation of the loss can all matter.
              </Body>
              <KeyStatement text="If all we give you is a better explanation of how you lost US$4,000, we haven’t earned our place in the container." />
            </Section>

            <Section id="the-us4000">
              <Body>
                Go back to our two containers. The buyer was right about the condition of some of the bananas. Was the deduction right too?
              </Body>
              <Body>
                Suppose the inspection identifies 400 affected cartons. The buyer’s sales records show they sold for US$3 less per carton. Both parties agree that this was the full loss and settle on a US$1,200 credit. The buyer pays the remaining US$2,800.
              </Body>
              <Body>
                The exporter can point to US$2,800 in the bank. Any further saving from an earlier inspection is an estimate. Keep it out of the recovery figure.
              </Body>
              <Settlement />
              <Body>
                Apply the same discipline to freight. If a carrier bills six days of detention, Suply checks the charge against the{" "}
                <A href="https://www.maersk.com/local-information/europe/united-kingdom/import">agreed free time and counting rules</A> and the actual gate records. Count the
                saving when the carrier corrects the invoice.
              </Body>
              <Body>
                In one <A href="/#customer-stories">Suply customer case</A>, a Peruvian blueberry exporter shipping to the US cut claim preparation from three days to 20
                minutes. Resolution time fell from 21 days to six. These are time savings. We count any money recovered separately.
              </Body>

              <H3 id="other-exporters">What other exporters can tell you</H3>
              <Body>
                Your own software can tell you that you missed a connection twice. How would you know whether everyone else on the same service missed it too? Suply’s{" "}
                <A href="/collective-intelligence">Collective Intelligence</A> uses aggregated, anonymised patterns so a business can learn from other journeys while each
                company’s buyers, rates and shipment records stay private.
              </Body>
              <Body>
                If other exporters are making the connection and you keep missing it, look at your own collection times. If the whole service has slipped, change next week’s booking and take the evidence into your next rate negotiation.
              </Body>

              <p className="text-xl-body mb-8 mt-12 text-ink">There’s one message we’d like our exporter to get from Rotterdam in 2027.</p>
              <Reveal className="mb-12 flex">
                <blockquote className="max-w-[36rem] rounded-[1.75rem] rounded-bl-[0.5rem] bg-sage-10 px-6 py-5 md:px-8 md:py-7">
                  <p className="type-h3 text-ink">“We opened that one first. Sold the lot at full price.”</p>
                </blockquote>
              </Reveal>
              <ButtonLink href="/assessment" className="max-w-full whitespace-normal text-center">
                Take the free cold chain assessment
              </ButtonLink>
            </Section>

            {/* Method note */}
            <div className="mt-16 border-t border-gray-20 pt-8">
              <p className="text-[0.875rem] leading-[1.75] text-gray-50">
                This outlook draws on forecasts and shipping schedules available on 23 December 2026. The banana settlement, the South African price comparison and the early seafood arrival are illustrative. The blueberry results come from Suply’s own customer reporting.
              </p>
            </div>
          </article>
        </div>
      </section>
    </Layout>
  );
}
