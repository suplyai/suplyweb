import { useMemo, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Package, Plane, PlaneTakeoff, Search, Ship, X } from "lucide-react";
import { compatCarriers, type CarrierType, type CompatCarrier } from "@/data/compatCarriers";
import { Layout, stripArrow } from "@/components/site/Layout";
import { ButtonLink, MediaFrame } from "@/components/site/primitives";
import { CountUp, EASE, Marquee, Parallax, Reveal, SplitReveal, Stagger, StaggerItem } from "@/components/site/motion";
import { Accordion } from "@/components/explainers/Accordion";
import { useHeaderVisible } from "@/hooks/useHeaderVisible";

const icons = import.meta.glob("../assets/compat/*.png", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;

function iconUrl(slug: string): string | undefined {
  return icons[`../assets/compat/${slug}.png`];
}

const CATEGORY_ORDER: CarrierType[] = [
  "container_shipping_line",
  "cargo_airline",
  "passenger_airline",
  "courier",
];

const CATEGORY_META: Record<
  CarrierType,
  { title: string; blurb: string }
> = {
  container_shipping_line: {
    title: "Ocean container shipping lines",
    blurb:
      "Suply is compatible with every major ocean container line and connected to their systems. For every ocean shipment we receive container milestones, vessel positions, port calls, transshipments, and estimated arrival updates directly from the carrier's network. No carrier approval required.",
  },
  cargo_airline: {
    title: "Cargo airlines",
    blurb:
      "Suply tracks air waybill (AWB) milestones across all major cargo airlines: booking confirmed, cargo accepted, departed, arrived, and delivered, together with flight and aircraft data for every leg of the journey.",
  },
  passenger_airline: {
    title: "Passenger airlines with cargo capacity",
    blurb:
      "Most air freight flies in the belly hold of passenger aircraft. Suply tracks cargo milestones on all major passenger airlines that carry freight, covering AWB status and flight events on every belly-cargo route.",
  },
  courier: {
    title: "Couriers and integrators",
    blurb:
      "Suply tracks courier shipment milestones end to end across the global integrators and postal networks: pickup, linehaul, customs, out for delivery, and proof of delivery.",
  },
};

const TYPE_LABEL: Record<CarrierType, string> = {
  container_shipping_line: "Ocean line",
  cargo_airline: "Cargo airline",
  passenger_airline: "Passenger airline",
  courier: "Courier",
};

const TYPE_ICON: Record<CarrierType, typeof Ship> = {
  container_shipping_line: Ship,
  cargo_airline: Plane,
  passenger_airline: PlaneTakeoff,
  courier: Package,
};

const FAQS: { q: string; a: string; paragraphs?: string[] }[] = [
  {
    q: "Which carriers is Suply compatible with?",
    a: "Suply is compatible with all major global carriers: 40 ocean container shipping lines including Maersk, MSC, CMA CGM, Hapag-Lloyd and COSCO; 40 cargo airlines including FedEx Express, Lufthansa Cargo, Emirates SkyCargo and Cathay Cargo; 71 passenger airlines that carry belly cargo; and 44 couriers including DHL, UPS and FedEx.",
  },
  {
    q: "Do I need approval from my carrier to use Suply?",
    a: "No. Suply requires no carrier approval, onboarding, or integration project. Suply is already connected to carrier systems, so tracking works from your first shipment, starting today.",
  },
  {
    q: "What data does Suply receive from ocean shipping lines?",
    a: "For ocean freight, Suply receives container milestones, live vessel positions, port call events, transshipment updates, and estimated time of arrival changes directly from every major container shipping line's systems.",
  },
  {
    q: "What data does Suply receive from airlines?",
    a: "For air freight, Suply tracks air waybill (AWB) milestones (booked, accepted, departed, arrived, delivered) plus flight numbers and aircraft details on both dedicated freighters and passenger belly-cargo flights.",
  },
  {
    q: "How quickly can I start tracking shipments with a new carrier?",
    a: "Immediately. Because Suply is pre-connected to carrier systems, there is no setup time when you switch carriers or add a new one. Every carrier listed on this page is ready to go today.",
  },
  {
    q: "Does the Suply Echo tracker need dangerous goods paperwork, airline approval, or flight mode?",
    a: "No dangerous goods paperwork. No airline approval. No flight mode. Most connected trackers run on large rechargeable lithium batteries to power their cellular radios. That comes with a cost: those batteries can push the device into dangerous goods territory, which means classification, declarations, and handling paperwork before the shipment can fly. Many also have to be individually approved by the airline and switched into flight mode in the air, leaving a blind spot for the whole journey. ECHO is built differently. It runs on a small single-use cell, the same kind found in a car key or a watch, and it broadcasts over Bluetooth rather than transmitting over a cellular network. That means no dangerous goods classification, no special documentation, and no airline approval to arrange. It travels as ordinary cargo and keeps recording throughout the flight, including the moments in the air where cellular devices go dark. Activate it, ship it, and it does the rest.",
    paragraphs: [
      "No dangerous goods paperwork. No airline approval. No flight mode.",
      "Most connected trackers run on large rechargeable lithium batteries to power their cellular radios. That comes with a cost: those batteries can push the device into dangerous goods territory, which means classification, declarations, and handling paperwork before the shipment can fly. Many also have to be individually approved by the airline and switched into flight mode in the air, leaving a blind spot for the whole journey.",
      "ECHO is built differently. It runs on a small single-use cell, the same kind found in a car key or a watch, and it broadcasts over Bluetooth rather than transmitting over a cellular network. That means no dangerous goods classification, no special documentation, and no airline approval to arrange. It travels as ordinary cargo and keeps recording throughout the flight, including the moments in the air where cellular devices go dark.",
      "Activate it, ship it, and it does the rest.",
    ],
  },
];

function CarrierLogo({ carrier, size = "md" }: { carrier: CompatCarrier; size?: "sm" | "md" }) {
  const url = carrier.icon ? iconUrl(carrier.slug) : undefined;
  const box = size === "sm" ? "h-7 w-7 rounded-[0.5rem]" : "h-11 w-11 rounded-[0.75rem]";
  const img = size === "sm" ? "h-5 w-5" : "h-7 w-7";
  return url ? (
    <span className={`flex shrink-0 items-center justify-center bg-white ring-1 ring-inset ring-gray-20 ${box}`}>
      <img
        src={url}
        alt={`${carrier.name} logo`}
        loading="lazy"
        width={28}
        height={28}
        className={`${img} rounded-[4px] object-contain`}
      />
    </span>
  ) : (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center bg-gray-10 text-[0.9375rem] text-gray-60 ${box}`}
    >
      {carrier.name.charAt(0)}
    </span>
  );
}

function CarrierCard({ carrier }: { carrier: CompatCarrier }) {
  return (
    <li className="group flex items-center gap-3.5 rounded-[1.125rem] bg-white p-3 pr-4 ring-1 ring-inset ring-gray-20 transition-[box-shadow,transform] duration-300 ease-brand hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-24px_rgb(7_7_7/0.35)] hover:ring-gray-30">
      <CarrierLogo carrier={carrier} />
      <div className="min-w-0">
        <p className="line-clamp-2 text-[0.9375rem] leading-snug text-ink">{carrier.name}</p>
        <p className="mt-0.5 text-[0.8125rem] text-gray-50">
          {TYPE_LABEL[carrier.type]}
        </p>
      </div>
    </li>
  );
}

/** A strip of carrier chips for the marquee under the hero. */
function CarrierChip({ carrier }: { carrier: CompatCarrier }) {
  return (
    <span className="mx-1.5 inline-flex items-center gap-2.5 whitespace-nowrap rounded-full bg-white py-1.5 pl-1.5 pr-4 text-[0.875rem] text-gray-70 ring-1 ring-inset ring-gray-20">
      <CarrierLogo carrier={carrier} size="sm" />
      {carrier.name}
    </span>
  );
}

const STAT_STYLE: Record<CarrierType, { card: string; muted: string; icon: string }> = {
  container_shipping_line: { card: "bg-ink text-white", muted: "text-white/60", icon: "bg-white/10 text-signal" },
  cargo_airline: { card: "bg-sage-20 text-ink", muted: "text-sage-60", icon: "bg-white/70 text-ink" },
  passenger_airline: { card: "bg-gray-5 text-ink", muted: "text-gray-60", icon: "bg-white text-ink" },
  courier: { card: "bg-sage-90 text-white", muted: "text-white/60", icon: "bg-white/10 text-signal" },
};

export default function CarriersPage() {
  const reduced = useReducedMotion();
  const headerVisible = useHeaderVisible();
  const [query, setQuery] = useState("");
  const [type, setType] = useState<CarrierType | "all">("all");
  const [openFaq, setOpenFaq] = useState<string | null>("carrier-faq-0");
  const inputRef = useRef<HTMLInputElement>(null);

  // Carriers matching the search, before the type filter (the chips count these).
  const matching = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return compatCarriers;
    return compatCarriers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        TYPE_LABEL[c.type].toLowerCase().includes(q) ||
        c.slug.replace(/-/g, " ").includes(q),
    );
  }, [query]);

  const filtered = useMemo(
    () => (type === "all" ? matching : matching.filter((c) => c.type === type)),
    [matching, type],
  );

  const chipCounts = useMemo(() => {
    const m = { container_shipping_line: 0, cargo_airline: 0, passenger_airline: 0, courier: 0 } as Record<CarrierType, number>;
    matching.forEach((c) => m[c.type]++);
    return m;
  }, [matching]);

  const counts = useMemo(() => {
    const m = { container_shipping_line: 0, cargo_airline: 0, passenger_airline: 0, courier: 0 } as Record<CarrierType, number>;
    compatCarriers.forEach((c) => m[c.type]++);
    return m;
  }, []);

  // Carriers with logos, for the marquee: ocean lines and airlines on one row, couriers and the rest on the other.
  const marqueeRows = useMemo(() => {
    const withIcon = compatCarriers.filter((c) => c.icon && iconUrl(c.slug));
    const a = withIcon.filter((c) => c.type === "container_shipping_line" || c.type === "cargo_airline").slice(0, 24);
    const b = withIcon.filter((c) => c.type === "courier" || c.type === "passenger_airline").filter((_, i) => i % 2 === 0).slice(0, 24);
    return [a, b];
  }, []);

  const jsonLd = useMemo(() => {
    return JSON.stringify([
      {
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: "Carrier Compatibility | Suply",
        url: "https://suply.co/carriers",
        description:
          "Suply is compatible with all global couriers, airlines, and ocean container shipping lines. No carrier approval required. Tracking works today.",
        publisher: { "@type": "Organization", name: "Suply Ltd", url: "https://suply.co" },
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: FAQS.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
      {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "Carriers compatible with Suply",
        numberOfItems: compatCarriers.length,
        itemListElement: compatCarriers.map((c, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: c.name,
          url: c.url,
        })),
      },
    ]);
  }, []);

  const searching = query.trim().length > 0;
  const sections = type === "all" ? CATEGORY_ORDER : CATEGORY_ORDER.filter((t) => t === type);
  const fade = reduced ? { duration: 0 } : { duration: 0.45, ease: EASE };

  return (
    <Layout lang="en">
      <Helmet>
        <title>Carrier Compatibility: Suply works with 195+ global carriers</title>
        <meta
          name="description"
          content="Suply is compatible with 195+ global carriers today: 40 ocean container shipping lines, 40 cargo airlines, 71 passenger airlines, and 44 couriers. No carrier approval required. Search the full list."
        />
        <link rel="canonical" href="https://suply.co/carriers" />
        <meta property="og:title" content="Carrier Compatibility | Suply" />
        <meta
          property="og:description"
          content="Compatible with all global couriers, airlines, and ocean shipping lines. Connected to carrier systems. Ready to go today. No approval required."
        />
        <meta property="og:url" content="https://suply.co/carriers" />
        <script type="application/ld+json">{jsonLd}</script>
      </Helmet>

      {/* Hero */}
      <section className="pb-12 pt-14 md:pb-16 md:pt-24">
        <div className="container-x text-center">
          <SplitReveal
            as="h1"
            trigger="mount"
            text="Suply is compatible with all global couriers, airlines, and shipping lines."
            className="type-h1 mx-auto max-w-[58rem]"
            stagger={0.03}
          />
          <Reveal delay={0.25} y={16}>
            <p className="text-xl-body mx-auto mt-7 max-w-[48rem] text-gray-60">
              Suply works with {compatCarriers.length}+ carriers worldwide: {counts.container_shipping_line} ocean
              container shipping lines, {counts.cargo_airline} cargo airlines, {counts.passenger_airline} passenger
              airlines with belly-cargo capacity, and {counts.courier} couriers. Suply is already connected to their
              systems, so tracking works on your shipments, vessels, and aircraft from day one.
            </p>
          </Reveal>
          <Reveal delay={0.32} y={16}>
            <p className="text-body mx-auto mt-5 max-w-[44rem] text-gray-60">
              <strong className="font-medium text-ink">No carrier approval required.</strong> There is nothing to request,
              no integration project, and no waiting. Every carrier on this page is ready to go today. For air freight,
              Suply tracks courier and AWB milestones. For ocean freight, Suply is connected to every major shipping
              line's systems and receives all container milestones and vessel movements.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Carrier strip */}
      <Reveal className="pb-16 md:pb-24" y={16} delay={0.2}>
        <div className="flex flex-col gap-3" aria-hidden>
        <Marquee duration={70}>
          {marqueeRows[0].map((c) => (
            <CarrierChip key={c.slug} carrier={c} />
          ))}
        </Marquee>
        <Marquee duration={80} reverse>
          {marqueeRows[1].map((c) => (
            <CarrierChip key={c.slug} carrier={c} />
          ))}
        </Marquee>
        </div>
      </Reveal>

      {/* Stats band */}
      <section aria-label="Coverage statistics" className="pb-20 md:pb-28">
        <Stagger className="container-x grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
          {CATEGORY_ORDER.map((t) => {
            const Icon = TYPE_ICON[t];
            const label =
              t === "container_shipping_line"
                ? "Ocean shipping lines"
                : t === "cargo_airline"
                  ? "Cargo airlines"
                  : t === "passenger_airline"
                    ? "Passenger airlines"
                    : "Couriers & integrators";
            return (
              <StaggerItem key={t}>
                <div className={`card flex h-full min-h-[11rem] flex-col justify-between md:min-h-[16rem] ${STAT_STYLE[t].card}`}>
                  <span className={`flex h-10 w-10 items-center justify-center rounded-full ${STAT_STYLE[t].icon}`} aria-hidden>
                    <Icon className="h-[1.125rem] w-[1.125rem]" strokeWidth={1.5} />
                  </span>
                  <div className="mt-8">
                    <p className="text-[3rem] leading-none tracking-[-0.04em] md:text-[4.5rem]">
                      <CountUp value={String(counts[t])} />
                    </p>
                    <p className={`mt-2 text-[0.875rem] md:mt-3 md:text-[0.9375rem] ${STAT_STYLE[t].muted}`}>{label}</p>
                  </div>
                </div>
              </StaggerItem>
            );
          })}
        </Stagger>
      </section>

      {/* Directory */}
      <section id="directory" className="pb-20 md:pb-28">
        <div className="container-x mb-4">
          <label htmlFor="carrier-search" className="block text-[1.0625rem] font-medium text-ink">
            Search {compatCarriers.length} carriers
          </label>
        </div>
        {/* Filter bar */}
        <div
          className="sticky z-30 transition-[top] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{ top: headerVisible ? "calc(var(--header-h) + 0.5rem)" : "0.5rem" }}
        >
          <div className="container-x">
            <div className="rounded-[1.5rem] bg-white/85 p-2 shadow-[0_20px_50px_-30px_rgb(7_7_7/0.35)] ring-1 ring-inset ring-gray-20 backdrop-blur-xl md:p-2.5">
              <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-4 top-1/2 h-[1.125rem] w-[1.125rem] -translate-y-1/2 text-gray-50" strokeWidth={1.6} aria-hidden />
                  <input
                    ref={inputRef}
                    id="carrier-search"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search by carrier name, e.g. Maersk, Lufthansa, DHL…"
                    className="h-12 w-full rounded-[1.125rem] bg-gray-5 pl-11 pr-12 text-[1rem] text-ink outline-none transition-shadow duration-300 placeholder:text-gray-50 focus:bg-white focus:shadow-[0_0_0_1px_#070707,0_0_0_4px_rgb(69_237_125/0.35)] md:h-[3.25rem] [&::-webkit-search-cancel-button]:hidden"
                    autoComplete="off"
                  />
                  {searching && (
                    <button
                      type="button"
                      onClick={() => {
                        setQuery("");
                        inputRef.current?.focus();
                      }}
                      className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-gray-60 transition-colors hover:bg-gray-10 hover:text-ink"
                      aria-label="Clear search"
                    >
                      <X className="h-4 w-4" strokeWidth={1.6} />
                    </button>
                  )}
                </div>
                <div className="no-scrollbar -mx-2 flex gap-1.5 overflow-x-auto px-2 lg:mx-0 lg:px-0" role="group" aria-label="Filter by carrier type">
                  {(["all", ...CATEGORY_ORDER] as const).map((t) => {
                    const active = type === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setType(t)}
                        className="chip min-h-11 shrink-0 gap-2 whitespace-nowrap"
                      >
                        {t === "all" ? "All" : TYPE_LABEL[t]}
                        <span className={`tabular-nums text-[0.75rem] ${active ? "text-white/60" : "text-gray-50"}`}>
                          {t === "all" ? matching.length : chipCounts[t]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="container-x mt-10 md:mt-14">
          {searching ? (
            <section aria-label="Search results">
              {filtered.length > 0 ? (
                <>
                  <p className="mb-6 text-[0.9375rem] text-gray-60" role="status">
                    {`${filtered.length} carrier${filtered.length === 1 ? "" : "s"} match "${query}".`}
                  </p>
                  <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {filtered.map((c) => (
                      <CarrierCard key={c.slug} carrier={c} />
                    ))}
                  </ul>
                </>
              ) : (
                <motion.div
                  initial={reduced ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={fade}
                  className="flex flex-col items-center rounded-[1.5rem] bg-gray-5 px-6 py-16 text-center md:py-20"
                >
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-gray-60 ring-1 ring-inset ring-gray-20" aria-hidden>
                    <Search className="h-5 w-5" strokeWidth={1.5} />
                  </span>
                  <p className="type-h4 mt-6 max-w-[32rem]" role="status">
                    No carriers match "{query}". Suply likely still supports it.{" "}
                    <a href="/#contact" className="link-underline">Talk to us.</a>
                  </p>
                  <div className="mt-8 flex flex-wrap justify-center gap-3">
                    <ButtonLink href="/#contact">{stripArrow("Talk to us →")}</ButtonLink>
                    <button
                      type="button"
                      onClick={() => {
                        setQuery("");
                        setType("all");
                        inputRef.current?.focus();
                      }}
                      className="btn btn-outline-lg"
                    >
                      Clear search
                    </button>
                  </div>
                </motion.div>
              )}
            </section>
          ) : (
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={type}
                initial={reduced ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, transition: { duration: 0.18 } }}
                transition={fade}
                className="flex flex-col gap-16 md:gap-24"
              >
                {sections.map((t) => {
                  const Icon = TYPE_ICON[t];
                  return (
                    <section key={t} aria-labelledby={`carriers-${t}`}>
                      <div className="mb-8 grid gap-5 border-t border-gray-20 pt-8 lg:grid-cols-12 lg:gap-8 lg:pt-10">
                        <div className="lg:col-span-5">
                          <div className="flex items-center gap-3">
                            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-5 text-ink" aria-hidden>
                              <Icon className="h-4 w-4" strokeWidth={1.5} />
                            </span>
                            <span className="tag bg-gray-5 tabular-nums text-gray-60">{counts[t]}</span>
                          </div>
                          <h2 id={`carriers-${t}`} className="type-h3 mt-5">
                            {CATEGORY_META[t].title}
                          </h2>
                        </div>
                        <p className="text-body max-w-[40rem] text-gray-60 lg:col-span-7 lg:pt-14">
                          {CATEGORY_META[t].blurb}
                        </p>
                      </div>
                      <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {compatCarriers
                          .filter((c) => c.type === t)
                          .map((c) => (
                            <CarrierCard key={c.slug} carrier={c} />
                          ))}
                      </ul>
                    </section>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </section>

      {/* FAQ */}
      <section className="section bg-gray-5">
        <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <SplitReveal text="Common questions about carrier compatibility" className="type-h2 max-w-[36rem]" />
            <Reveal delay={0.1}>
              <Accordion
                className="mt-10"
                openId={openFaq}
                onToggle={(id) => setOpenFaq((prev) => (prev === id ? null : id))}
                items={FAQS.map((f, i) => ({
                  id: `carrier-faq-${i}`,
                  question: f.q,
                  answer: f.paragraphs ? (
                    <div className="space-y-3">
                      {f.paragraphs.map((p) => (
                        <p key={p.slice(0, 40)}>{p}</p>
                      ))}
                    </div>
                  ) : (
                    f.a
                  ),
                }))}
              />
            </Reveal>
          </div>
          <div className="hidden lg:col-span-4 lg:col-start-9 lg:block">
            <div className="sticky top-[calc(var(--header-h)+2rem)]">
              <MediaFrame innerClassName="aspect-[4/5]">
                <Parallax amount={30} scale={[1.12, 1]} className="h-full">
                  <img src="/aircargol.webp" alt="" loading="lazy" className="h-full w-full object-cover" />
                </Parallax>
              </MediaFrame>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section">
        <div className="container-x mx-auto max-w-[52rem] text-center">
          <SplitReveal text="Your carrier is ready. Are you?" className="type-h1" />
          <Reveal delay={0.1}>
            <p className="text-xl-body mx-auto mt-6 max-w-[36rem] text-gray-60">
              Every carrier above is connected and working today, with no approval and no setup project. Start getting automated
              proof on your next shipment.
            </p>
          </Reveal>
          <Reveal delay={0.18}>
            <div className="mt-9 flex justify-center">
              <ButtonLink href="/#contact">{stripArrow("Talk to us →")}</ButtonLink>
            </div>
          </Reveal>
        </div>
      </section>
    </Layout>
  );
}
