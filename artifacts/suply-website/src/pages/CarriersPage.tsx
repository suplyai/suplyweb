import React, { useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { compatCarriers, type CarrierType, type CompatCarrier } from "@/data/compatCarriers";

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

function CarrierCard({ carrier }: { carrier: CompatCarrier }) {
  const url = carrier.icon ? iconUrl(carrier.slug) : undefined;
  return (
    <li className="flex items-center gap-3 border border-suply-black/10 rounded-[10px] px-4 py-3 bg-white hover:border-suply-black/25 transition-colors">
      {url ? (
        <img
          src={url}
          alt={`${carrier.name} logo`}
          loading="lazy"
          width={28}
          height={28}
          className="w-7 h-7 object-contain rounded-[4px] shrink-0"
        />
      ) : (
        <span
          aria-hidden="true"
          className="w-7 h-7 rounded-[4px] bg-suply-black/8 text-suply-black/50 text-[13px] font-display font-semibold flex items-center justify-center shrink-0"
        >
          {carrier.name.charAt(0)}
        </span>
      )}
      <div className="min-w-0">
        <p className="text-[14px] font-medium text-suply-black/85 truncate">{carrier.name}</p>
        <p className="text-[11px] text-suply-black/40 uppercase tracking-[0.08em]">
          {TYPE_LABEL[carrier.type]}
        </p>
      </div>
    </li>
  );
}

export default function CarriersPage() {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return compatCarriers;
    return compatCarriers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        TYPE_LABEL[c.type].toLowerCase().includes(q) ||
        c.slug.replace(/-/g, " ").includes(q),
    );
  }, [query]);

  const counts = useMemo(() => {
    const m = { container_shipping_line: 0, cargo_airline: 0, passenger_airline: 0, courier: 0 } as Record<CarrierType, number>;
    compatCarriers.forEach((c) => m[c.type]++);
    return m;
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

  return (
    <div className="min-h-screen bg-suply-white text-suply-black font-sans">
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

      {/* Header */}
      <header className="border-b border-suply-black/10">
        <div className="max-w-[1200px] mx-auto px-6 py-5 flex items-center justify-between">
          <a href="/">
            <img src="/logo_white (1).png" alt="Suply" className="h-[28px] w-auto" style={{ filter: "invert(1)" }} />
          </a>
          <a
            href="/"
            className="text-[13px] text-suply-black/60 hover:text-suply-black transition-colors"
          >
            ← Back to suply.co
          </a>
        </div>
      </header>

      <main className="max-w-[1200px] mx-auto px-6 pb-24">
        {/* Hero */}
        <section className="pt-16 pb-10 max-w-[820px]">
          <p className="font-display font-medium text-[11px] tracking-[0.16em] uppercase text-suply-black/40 mb-4">
            Carrier Compatibility
          </p>
          <h1 className="font-display font-bold text-[34px] sm:text-[44px] leading-[1.08] tracking-tight mb-6">
            Suply is compatible with all global couriers, airlines, and shipping lines.
          </h1>
          <p className="text-[17px] text-suply-black/70 leading-[1.65] mb-4">
            Suply works with {compatCarriers.length}+ carriers worldwide: {counts.container_shipping_line} ocean
            container shipping lines, {counts.cargo_airline} cargo airlines, {counts.passenger_airline} passenger
            airlines with belly-cargo capacity, and {counts.courier} couriers. Suply is already connected to their
            systems, so tracking works on your shipments, vessels, and aircraft from day one.
          </p>
          <p className="text-[17px] text-suply-black/70 leading-[1.65]">
            <strong className="text-suply-black">No carrier approval required.</strong> There is nothing to request,
            no integration project, and no waiting. Every carrier on this page is ready to go today. For air freight,
            Suply tracks courier and AWB milestones. For ocean freight, Suply is connected to every major shipping
            line's systems and receives all container milestones and vessel movements.
          </p>
        </section>

        {/* Stats band */}
        <section aria-label="Coverage statistics" className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-14">
          {(
            [
              [counts.container_shipping_line, "Ocean shipping lines"],
              [counts.cargo_airline, "Cargo airlines"],
              [counts.passenger_airline, "Passenger airlines"],
              [counts.courier, "Couriers & integrators"],
            ] as [number, string][]
          ).map(([n, label]) => (
            <div key={label} className="border border-suply-black/10 rounded-[12px] p-5">
              <p className="font-display font-bold text-[30px] leading-none mb-1">{n}</p>
              <p className="text-[13px] text-suply-black/55">{label}</p>
            </div>
          ))}
        </section>

        {/* Search */}
        <section className="mb-12">
          <label htmlFor="carrier-search" className="block font-display font-medium text-[13px] tracking-[0.1em] uppercase text-suply-black/50 mb-3">
            Search {compatCarriers.length} carriers
          </label>
          <input
            id="carrier-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by carrier name, e.g. Maersk, Lufthansa, DHL…"
            className="w-full max-w-[560px] border border-suply-black/20 rounded-[12px] px-5 py-4 text-[16px] bg-white focus:outline-none focus:border-suply-black/60 transition-colors placeholder:text-suply-black/30"
            autoComplete="off"
          />
          {query.trim() && (
            <p className="mt-3 text-[14px] text-suply-black/55" role="status">
              {filtered.length === 0
                ? `No carriers match "${query}". Suply likely still supports it. Talk to us.`
                : `${filtered.length} carrier${filtered.length === 1 ? "" : "s"} match "${query}".`}
            </p>
          )}
        </section>

        {/* Carrier sections */}
        {query.trim() ? (
          <section aria-label="Search results">
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filtered.map((c) => (
                <CarrierCard key={c.slug} carrier={c} />
              ))}
            </ul>
          </section>
        ) : (
          CATEGORY_ORDER.map((type) => (
            <section key={type} className="mb-14">
              <h2 className="font-display font-bold text-[24px] sm:text-[28px] tracking-tight mb-3">
                {CATEGORY_META[type].title}
              </h2>
              <p className="text-[15px] text-suply-black/65 leading-[1.65] max-w-[780px] mb-6">
                {CATEGORY_META[type].blurb}
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {compatCarriers
                  .filter((c) => c.type === type)
                  .map((c) => (
                    <CarrierCard key={c.slug} carrier={c} />
                  ))}
              </ul>
            </section>
          ))
        )}

        {/* FAQ */}
        <section className="mt-20 max-w-[820px]">
          <h2 className="font-display font-bold text-[26px] sm:text-[30px] tracking-tight mb-8">
            Common questions about carrier compatibility
          </h2>
          <dl className="space-y-8">
            {FAQS.map((f) => (
              <div key={f.q}>
                <dt className="font-display font-semibold text-[17px] mb-2">{f.q}</dt>
                <dd className="text-[15px] text-suply-black/70 leading-[1.7]">
                  {f.paragraphs ? (
                    <div className="space-y-3">
                      {f.paragraphs.map((p) => (
                        <p key={p.slice(0, 40)}>{p}</p>
                      ))}
                    </div>
                  ) : (
                    f.a
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* CTA */}
        <section className="mt-20 border border-suply-black/10 rounded-[16px] p-8 sm:p-12 text-center">
          <h2 className="font-display font-bold text-[24px] sm:text-[30px] tracking-tight mb-3">
            Your carrier is ready. Are you?
          </h2>
          <p className="text-[15px] text-suply-black/65 max-w-[560px] mx-auto mb-7">
            Every carrier above is connected and working today, with no approval and no setup project. Start getting automated
            proof on your next shipment.
          </p>
          <a
            href="/#contact"
            className="inline-block bg-suply-black text-suply-white rounded-[10px] px-8 py-4 text-[15px] font-medium hover:opacity-85 transition-opacity"
          >
            Talk to us →
          </a>
        </section>
      </main>

      <footer className="border-t border-suply-black/10">
        <div className="max-w-[1200px] mx-auto px-6 py-8 flex flex-wrap items-center justify-between gap-4">
          <p className="text-[13px] text-suply-black/40">© {new Date().getFullYear()} Suply Ltd</p>
          <div className="flex gap-6 text-[13px] text-suply-black/50">
            <a href="/" className="hover:text-suply-black transition-colors">Home</a>
            <a href="/trust" className="hover:text-suply-black transition-colors">Trust</a>
            <a href="/privacy" className="hover:text-suply-black transition-colors">Privacy</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
