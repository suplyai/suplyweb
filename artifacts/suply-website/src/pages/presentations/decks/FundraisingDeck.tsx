import React from "react";
import { motion } from "framer-motion";
import SiteDeckShell, { useDeckStatic, type SiteSlide } from "../SiteDeckShell";
import { ButtonLink } from "@/components/site/primitives";
import { EASE_EXPO } from "@/components/site/motion";
import { cn } from "@/lib/utils";
import {
  Coverage,
  LoggerSheet,
  MarketCircles,
  SplitBar,
  StakeBar,
  TemperatureTrace,
  type Part,
  type Stake,
  type Tier,
} from "./FundraisingVisuals";

/*
 * The investor deck at /investors, in the redesigned site's style.
 *
 * One idea per slide. The figures on the traction and raise slides are
 * management figures; the shipment on the example slide is illustrative and
 * matches the one on the How it works page. The market slide's workings are
 * beside MARKET below.
 *
 * Breakpoints are container queries (@min-[768px]: and so on, the site's sm,
 * md and lg widths) against the slide area, not the window: the PDF copy is
 * laid out on 1280px pages while the browser's print media queries still see
 * the paper's width, so window breakpoints would collapse it to the tablet
 * layout.
 */

function Slide({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("container-x flex flex-1 flex-col justify-center pb-12 pt-2 @min-[768px]:pb-14", className)}>
      {children}
    </div>
  );
}

function In({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  // The PDF copy of the deck is printed as it stands, so nothing animates in.
  if (useDeckStatic()) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.6, ease: EASE_EXPO }}
    >
      {children}
    </motion.div>
  );
}

function Title({ children, className }: { children: React.ReactNode; className?: string }) {
  return <h2 className={cn("type-h1 max-w-[20ch]", className)}>{children}</h2>;
}

function Lead({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn("text-xl-body mt-5 max-w-[46rem] text-gray-60 text-pretty", className)}>{children}</p>;
}

/* ── Content ─────────────────────────────────────────────────────────────── */

const LEAKS = [
  "Cargo claims rejected, or settled low, for lack of evidence",
  "Buyers deducting for arrival condition",
  "Demurrage and detention, often billed for days not used",
  "Freight invoices that don’t match what was agreed",
  "Days of staff time chasing carriers, ports and paperwork",
];

/** What Suply does, as three steps in order: the record, what it means for the goods, the money. */
const STEPS = [
  {
    verb: "Record",
    body: "We put our own device in every shipment. It records temperature, humidity and location from packing to delivery.",
  },
  {
    verb: "Understand",
    body: "We work out what happened to the goods, how it went wrong and on whose watch, combining the readings with vessel and aircraft tracking, carrier and port events, and the biology and physics of the cargo.",
  },
  {
    verb: "Recover",
    body: "We find who owes the customer money and prepare the claim, dispute or invoice challenge, ready to send.",
  },
] as const;

const OUTCOMES = [
  ["Recover more on cargo claims", "Claim packs carriers and insurers act on, ready in minutes."],
  ["Reduce buyer deductions", "Evidence to challenge short payments for arrival condition."],
  ["Cut demurrage & detention fees", "Avoid or dispute port charges with timestamped events."],
  ["Recover freight overcharges", "Freight invoices checked against what was agreed and what happened."],
  ["Negotiate better rates", "A meeting pack for each carrier, built from the customer’s own shipments."],
  ["Save staff time", "No more building claim packs or chasing updates by hand."],
] as const;

/** The example shipment as Suply reads it: the condition of the goods first, then who had them. */
const DIAGNOSIS = [
  ["What happened", "Temperature inside the cargo rose from 1°C to 7.8°C and humidity fell to 78%, for under two hours."],
  ["Where", "At Balboa, the transshipment port, from 02:00, while the container waited for its next vessel."],
  ["How", "A sudden rise, not the fruit’s own slow warming: the reefer stopped cooling on the quay until the terminal checked it."],
  ["The fruit", "About a day of shelf life lost. Still sound, so this lot should be sold first."],
  ["On whose watch", "The terminal’s. That decides who pays."],
] as const;

const EXAMPLE = [
  ["Early warning", "Up from 1°C to 7.8°C at the transshipment port, flagged in time for the terminal to check the unit.", "US$46,000 at stake"],
  ["Cargo claim", "It happened on the terminal’s watch. Claim pack sent inside the notice window.", "US$18,400"],
  ["Port charges", "Billed for 9 days at the terminal. The container left on day 6.", "US$2,150"],
  ["Buyer deduction", "The buyer saw the same record, so the loss goes to the claim, not to a dispute.", "No dispute"],
  ["Carrier review", "4 days late against the date promised at loading, the third time on this lane.", "In the meeting pack"],
] as const;

const CUSTOMERS = [
  {
    logo: "/fundraising-camposol.png",
    photo: "/commodity-blueberries.webp",
    name: "Camposol",
    line: "The world’s largest blueberry exporter, based in Peru.",
  },
  {
    logo: "/fundraising-palmar.png",
    photo: "/fundraising-palmar-box.webp",
    name: "Palmar",
    line: "One of Latin America’s leading banana exporters.",
  },
];

const TRACTION = [
  ["$218k", "signed business"],
  ["$1.2m", "expansion commitments"],
  ["$10.7m", "potential revenue in late-stage discussions"],
  ["50+", "companies in early conversations"],
] as const;

const PRICING: Array<{ figure: string; text: string; parts: Part[]; label: string }> = [
  {
    figure: "$35",
    text: "per device, one in every shipment, priced to undercut any competitor’s connected device and replace a cost shippers already carry.",
    parts: [
      { value: 20, figure: "$20", name: "Device cost" },
      { value: 15, figure: "$15", name: "Suply’s margin", ours: true },
    ],
    label: "Of each $35 device, $20 is the device’s cost and $15 is Suply’s margin.",
  },
  {
    figure: "10%",
    text: "of each outcome Suply delivers: claims settled, deductions avoided, fees and overcharges recovered.",
    parts: [
      { value: 90, figure: "90%", name: "Kept by the customer" },
      { value: 10, figure: "10%", name: "Suply’s fee", ours: true },
    ],
    label: "Of each dollar recovered, the customer keeps 90 cents and Suply’s fee is 10 cents.",
  },
];

/** Largest first, so the bar steps from dark to light. */
const AT_STAKE: Stake[] = [
  { value: 2, figure: "$2m", label: "in cargo claims settled" },
  { value: 1.5, figure: "Up to $1.5m", label: "in buyer disputes over arrival quality" },
  { value: 1, figure: "$1m+", label: "in extra fees and charges: double invoicing, delays, out-of-contract and new fees" },
];

/*
 * The market, as revenue to Suply a year. Each shipment is worth $50: the $35
 * device plus 10% of $150 at stake, the low end of our customers' $150–450 a
 * shipment ($4.5m a year over 10,000–30,000 shipments, AT_STAKE above).
 * - TAM: 20m+ shipments a year already carry a temperature logger, a floor:
 *   Sensitech alone says it monitors more than 16m a year.
 * - SAM: 9m perishable shipments a year. About 6.5m refrigerated containers by
 *   sea (Drewry: just under 141m tonnes of containerised reefer cargo in 2024,
 *   at about 21 tonnes a container) and about 2.5m air shipments (Aevean at
 *   IATA's World Cargo Symposium, 2026: about 5m tonnes of perishables flown in
 *   2025, Latin America's 1.3m being 26%; at an assumed 2 tonnes a shipment).
 * - SOM: 5% of the SAM within five years.
 * Left out: pharma, road and the top of the customer range (at $450 at stake
 * the three become $1.6bn, $720m and $36m).
 */
const MARKET: Array<Tier & { figure: string; label: string }> = [
  { name: "TAM", value: 1000, figure: "$1bn+", label: "TAM: 20m+ shipments a year already carry a temperature logger." },
  { name: "SAM", value: 450, figure: "$450m", label: "SAM: 9m perishable shipments a year, by sea and air." },
  { name: "SOM", value: 22.5, figure: "$22.5m", label: "SOM: 5% of the SAM within five years." },
];

const TEAM = [
  ["Barry Rollins", "Founder & CEO", "Built and sold a supply chain visibility business to private equity. Leads Suply’s strategy and growth."],
  ["Simon Porter", "Co-founder", "A decade building commercial teams across freight and export markets. Leads customer acquisition and expansion."],
  ["Ivan Marfei", "CTO", "Built logistics technology and machine learning platforms, including AI solutions for cold chain operations."],
] as const;

const USE_OF_FUNDS = [
  "Commercial leads across Latin America, Europe, the Middle East and Africa, and Asia-Pacific.",
  "Product for larger shipment volumes and more outcomes per shipment.",
];

/** A figure over a line of text, under a rule: the deck's way of setting a number. */
function Figure({ figure, label, size = "type-h2", rule = "border-ink" }: { figure: string; label: string; size?: string; rule?: string }) {
  return (
    <div className={cn("border-t pt-4", rule)}>
      <p className={size}>{figure}</p>
      <p className="text-body mt-2 text-gray-60">{label}</p>
    </div>
  );
}

/* ── Slides ──────────────────────────────────────────────────────────────── */

const slides: SiteSlide[] = [
  {
    id: "cover",
    label: "Protect your cargo. Recover your margin.",
    tone: "dark",
    render: () => (
      <div className="relative flex flex-1 flex-col">
        <img
          src="/fundraising-device-hand.webp"
          alt=""
          className="pointer-events-none absolute bottom-0 right-[-7%] hidden h-[84%] w-auto max-w-none @min-[768px]:block"
        />
        <Slide className="relative">
          <In>
            <h1 className="type-display max-w-[14ch]">Protect your cargo. Recover your margin.</h1>
          </In>
          <In delay={0.12}>
            <p className="text-xl-body mt-8 max-w-[34rem] text-white/70 text-pretty">
              Suply puts its own device in every perishable shipment and turns what happens on the way into
              money back for the exporters and importers who own the cargo.
            </p>
          </In>
        </Slide>
      </div>
    ),
  },
  {
    id: "problem",
    label: "The problem",
    render: () => (
      <Slide>
        <div className="grid gap-10 @min-[992px]:grid-cols-2 @min-[992px]:gap-16">
          <div>
            <In>
              <Title className="max-w-[16ch]">Perishable shippers lose margin on the way, and can’t prove where.</Title>
            </In>
            <In delay={0.4}>
              <p className="type-h4 mt-8 max-w-[26rem] text-gray-60">
                Logistics charges have always been a black box, and new fees appear all the time.
              </p>
            </In>
          </div>
          <ul className="self-end">
            {LEAKS.map((leak, i) => (
              <In key={leak} delay={0.08 + i * 0.05}>
                <li className="text-l-body border-t border-gray-20 py-4">{leak}</li>
              </In>
            ))}
          </ul>
        </div>
      </Slide>
    ),
  },
  {
    id: "devices",
    label: "Devices have only ever been a cost",
    tone: "dark",
    render: () => (
      <Slide>
        <In>
          <Title className="max-w-[22ch]">Shippers already pay for devices. They have never paid back.</Title>
        </In>
        <div className="mt-10 grid items-start gap-10 @min-[992px]:grid-cols-2 @min-[992px]:gap-16">
          <div>
            <In delay={0.12}>
              <p className="text-xl-body max-w-[36rem] text-white/70 text-pretty">
                Every year the industry spends hundreds of millions of dollars on tens of millions of devices. Like
                printer ink, they are bought, deployed and, with luck, leave a graph at the end. Not a dollar comes
                back, and nothing is learned from one shipment to the next.
              </p>
            </In>
            <In delay={0.24}>
              <p className="type-h4 mt-8 max-w-[32rem]">Each of those devices could tell the real story of the shipment. Ours does.</p>
            </In>
          </div>
          <In delay={0.18}>
            <LoggerSheet />
            <p className="text-l-body mt-4 text-white/70">2,880 readings from one shipment. Which ones matter?</p>
          </In>
        </div>
      </Slide>
    ),
  },
  {
    id: "solution",
    label: "What Suply does",
    tone: "soft",
    render: () => (
      <Slide>
        <In>
          <Title>Suply finds the money and gets it back.</Title>
        </In>
        <ol className="mt-10 grid gap-8 @min-[768px]:mt-16 @min-[768px]:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.verb}>
              <In delay={0.12 + i * 0.12}>
                <div className="flex items-center">
                  <span
                    className={cn(
                      "type-h5 grid h-11 w-11 shrink-0 place-items-center rounded-full border",
                      i === STEPS.length - 1 ? "border-ink bg-ink text-white" : "border-ink",
                    )}
                  >
                    {i + 1}
                  </span>
                  {/* The line on to the next step, ending in an arrowhead just short of its number. */}
                  {i < STEPS.length - 1 && (
                    <span aria-hidden className="relative ml-3 hidden h-px flex-1 bg-gray-40 @min-[768px]:-mr-5 @min-[768px]:block">
                      <span className="absolute -top-[3.5px] right-0 h-2 w-2 rotate-45 border-r border-t border-gray-40" />
                    </span>
                  )}
                </div>
                <h3 className="type-h2 mt-4 @min-[768px]:mt-6">{step.verb}</h3>
                <p className="text-l-body mt-3 max-w-[22rem] text-gray-60 text-pretty">{step.body}</p>
              </In>
            </li>
          ))}
        </ol>
      </Slide>
    ),
  },
  {
    id: "condition",
    label: "What happened to the goods",
    render: () => (
      <Slide>
        <div className="grid items-center gap-10 @min-[992px]:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] @min-[992px]:gap-16">
          <div>
            <In>
              <Title className="max-w-[16ch]">Suply knows what happened to the goods, and why.</Title>
              <Lead>Blueberries from Callao to Rotterdam, via Balboa, as Suply reads them. An illustrative example.</Lead>
            </In>
            <In delay={0.2} className="mt-8">
              <p className="text-body text-gray-60">Inside the container at Balboa, overnight</p>
              <TemperatureTrace surface="#ffffff" className="mt-3 max-w-[30rem]" />
            </In>
          </div>
          <In delay={0.12} className="rounded-2xl bg-gray-5 p-6 @min-[768px]:px-8 @min-[768px]:py-7">
            <dl>
              {DIAGNOSIS.map(([question, answer]) => (
                <div
                  key={question}
                  className="border-b border-gray-20 py-3.5 first:pt-0 last:border-0 last:pb-0 @min-[640px]:grid @min-[640px]:grid-cols-[10rem_minmax(0,1fr)] @min-[640px]:gap-6"
                >
                  <dt className="type-h5">{question}</dt>
                  <dd className="text-body mt-1 text-gray-60 @min-[640px]:mt-0">{answer}</dd>
                </div>
              ))}
            </dl>
          </In>
        </div>
      </Slide>
    ),
  },
  {
    id: "outcomes",
    label: "Six outcomes",
    render: () => (
      <Slide>
        <In>
          <Title>One record per shipment. Six ways it returns margin.</Title>
        </In>
        <div className="mt-10 grid gap-3 @min-[640px]:grid-cols-2 @min-[992px]:grid-cols-3">
          {OUTCOMES.map(([title, line], i) => (
            <In key={title} delay={0.08 + i * 0.05} className="rounded-2xl bg-gray-5 p-6">
              <h3 className="type-h5">{title}</h3>
              <p className="text-body mt-2 text-gray-60">{line}</p>
            </In>
          ))}
        </div>
      </Slide>
    ),
  },
  {
    id: "example",
    label: "One shipment",
    tone: "soft",
    render: () => (
      <Slide>
        <div className="grid items-center gap-10 @min-[992px]:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] @min-[992px]:gap-16">
          <div>
            <In>
              <Title className="max-w-[14ch]">One shipment, US$20,550 to recover.</Title>
              <Lead>The same blueberry shipment, outcome by outcome.</Lead>
            </In>
          </div>
          <In delay={0.12} className="rounded-2xl bg-white p-6 @min-[768px]:px-8 @min-[768px]:py-7">
            <ul>
              {EXAMPLE.map(([title, detail, value]) => (
                <li key={title} className="border-b border-gray-20 py-3.5 first:pt-0 @min-[640px]:flex @min-[640px]:items-start @min-[640px]:justify-between @min-[640px]:gap-6">
                  <div>
                    <p className="type-h5">{title}</p>
                    <p className="text-body mt-1 text-gray-60">{detail}</p>
                  </div>
                  <p className="type-h5 mt-1.5 tabular-nums @min-[640px]:mt-0 @min-[640px]:shrink-0 @min-[640px]:text-right">{value}</p>
                </li>
              ))}
            </ul>
            <div className="flex items-baseline justify-between gap-6 pt-5">
              <p className="type-h5">To recover on this shipment</p>
              <p className="type-h3 tabular-nums">US$20,550</p>
            </div>
          </In>
        </div>
      </Slide>
    ),
  },
  {
    id: "traction",
    label: "Traction",
    render: () => (
      <Slide>
        <In>
          <Title>Live since September 2026, with category leaders.</Title>
        </In>
        <div className="mt-10 grid gap-3 @min-[768px]:grid-cols-2">
          {CUSTOMERS.map((c, i) => (
            <In key={c.name} delay={0.08 + i * 0.06} className="flex items-center gap-5 rounded-2xl bg-gray-5 p-3 pr-6">
              <img src={c.photo} alt="" className="h-24 w-32 shrink-0 rounded-xl object-cover" />
              <div>
                <div className="flex items-center gap-3">
                  <img src={c.logo} alt="" className="h-9 w-9 shrink-0 rounded-lg object-contain" />
                  <p className="type-h4">{c.name}</p>
                </div>
                <p className="text-body mt-2 text-gray-60">{c.line}</p>
              </div>
            </In>
          ))}
        </div>
        <In delay={0.2}>
          <p className="text-l-body mt-4 text-gray-60">Both chose Suply after two-month trials.</p>
        </In>
        <div className="mt-10 grid grid-cols-2 gap-x-8 gap-y-8 @min-[992px]:grid-cols-4">
          {TRACTION.map(([figure, label], i) => (
            <In key={label} delay={0.26 + i * 0.05}>
              <Figure figure={figure} label={label} />
            </In>
          ))}
        </div>
        <In delay={0.5}>
          <p className="text-body mt-8 text-gray-50">
            Management figures. Commitments and pipeline are separate from recognised revenue.
          </p>
        </In>
      </Slide>
    ),
  },
  {
    id: "pricing",
    label: "Pricing",
    tone: "soft",
    render: () => (
      <Slide>
        <In>
          <Title>The device gets us in. Outcomes are the business.</Title>
        </In>
        <div className="mt-10 grid gap-3 @min-[768px]:grid-cols-2">
          {PRICING.map((p, i) => (
            <In key={p.figure} delay={0.1 + i * 0.08} className="flex flex-col rounded-2xl bg-white p-6 @min-[768px]:p-8">
              <p className="type-h1">{p.figure}</p>
              <p className="text-l-body mt-3 max-w-[32rem] text-gray-60">{p.text}</p>
              <SplitBar className="mt-auto pt-7" parts={p.parts} label={p.label} />
            </In>
          ))}
        </div>
        <In delay={0.28}>
          <p className="text-l-body mt-8 max-w-[46rem] text-gray-60">
            Every case runs through its own email address, copied in from first contact to settlement, so each
            outcome, and the fee on it, is on record.
          </p>
        </In>
      </Slide>
    ),
  },
  {
    id: "customer-value",
    label: "A typical customer",
    render: () => (
      <Slide>
        <In>
          <Title>A typical customer has about $4.5m a year at stake.</Title>
          <Lead>Our customers move 10,000 to 30,000 shipments a year. In a typical year:</Lead>
        </In>
        <In delay={0.12} className="mt-10">
          <StakeBar parts={AT_STAKE} />
        </In>
        <In delay={0.32} className="mt-10 rounded-2xl bg-sage-5 p-6 @min-[768px]:p-8">
          <p className="type-h4 max-w-[48rem]">
            For Suply: $350k to $1.05m a year in devices, $150k to $450k of it margin, plus 10% of everything it helps recover.
          </p>
        </In>
      </Slide>
    ),
  },
  {
    id: "market",
    label: "The market",
    tone: "soft",
    render: () => (
      <Slide>
        <div className="grid items-center gap-10 @min-[992px]:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] @min-[992px]:gap-16">
          <In>
            <Title className="max-w-[16ch]">A $1bn+ market that already pays for devices.</Title>
            <Lead>
              Each shipment is worth about $50 to Suply: the $35 device plus 10% of $150 at stake, the low end of our
              customers’ range.
            </Lead>
          </In>
          <In delay={0.14} className="grid items-center gap-8 @min-[640px]:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
            <MarketCircles
              tiers={MARKET}
              label="TAM $1bn+, SAM $450m and SOM $22.5m a year, drawn to scale."
              className="max-w-[16rem] @min-[640px]:max-w-none"
            />
            <div className="grid gap-6">
              {MARKET.map((m) => (
                <Figure key={m.name} figure={m.figure} label={m.label} />
              ))}
            </div>
          </In>
        </div>
        <In delay={0.3}>
          <p className="text-body mt-10 text-gray-50">
            Sources: Drewry, Aevean at IATA’s World Cargo Symposium, Sensitech. Value at stake: management figures.
          </p>
        </In>
      </Slide>
    ),
  },
  {
    id: "competition",
    label: "Competition",
    render: () => (
      <Slide>
        <In>
          <Title>Competitors sell devices. Suply sells outcomes.</Title>
          <Lead className="max-w-[52rem]">
            Logger and tracker makers make their margin on hardware and build around the next, fancier device. They are
            paid whether or not money comes back. Suply is paid a share of what it recovers.
          </Lead>
        </In>
        <In delay={0.14} className="mt-10">
          <Coverage />
        </In>
      </Slide>
    ),
  },
  {
    id: "team",
    label: "Team",
    render: () => (
      <Slide>
        <In>
          <Title className="max-w-[26ch]">Operators from supply chain, freight and cold chain technology.</Title>
        </In>
        <div className="mt-10 grid gap-10 @min-[992px]:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] @min-[992px]:gap-16">
          <In delay={0.08}>
            <img
              src="/simonbarry.webp"
              alt="Barry Rollins and Simon Porter"
              className="aspect-[5/4] w-full rounded-2xl object-cover object-[50%_30%]"
            />
          </In>
          <div>
            {TEAM.map(([name, role, bio], i) => (
              <In key={name} delay={0.12 + i * 0.06} className="border-t border-ink py-4">
                <div className="flex flex-wrap items-baseline gap-x-3">
                  <h3 className="type-h4">{name}</h3>
                  <p className="text-body text-gray-50">{role}</p>
                </div>
                <p className="text-body mt-2 max-w-[36rem] text-gray-60">{bio}</p>
              </In>
            ))}
          </div>
        </div>
      </Slide>
    ),
  },
  {
    id: "raise",
    label: "The raise",
    tone: "soft",
    render: () => (
      <Slide>
        <In>
          <Title>Raising $2m to scale what already works.</Title>
        </In>
        <In delay={0.1} className="mt-12 grid grid-cols-2 gap-x-8">
          <div className="flex items-center" aria-hidden>
            <span className="h-3 w-3 shrink-0 rounded-full bg-ink" />
            <span className="h-px flex-1 bg-ink" />
          </div>
          <div className="flex items-center" aria-hidden>
            <span className="-ml-8 h-px w-8 bg-ink" />
            <span className="h-3 w-3 shrink-0 rounded-full border-2 border-ink" />
          </div>
          <div className="pr-8 pt-5">
            <p className="type-h5">Today</p>
            <div className="mt-5 grid gap-6 @min-[768px]:grid-cols-2">
              <Figure figure="$218k" label="signed, with Camposol and Palmar live" size="type-h3" />
              <Figure figure="$1.2m" label="in expansion commitments" size="type-h3" />
            </div>
          </div>
          <div className="pt-5">
            <p className="type-h5">In 12 months</p>
            <div className="mt-5 grid gap-6 @min-[768px]:grid-cols-2">
              <Figure figure="$4–6m" label="revenue" size="type-h1" />
              <Figure figure="80–120" label="paying customers" size="type-h1" />
            </div>
          </div>
        </In>
        <In delay={0.2} className="mt-12">
          <h3 className="type-h5">Where the money goes</h3>
          <ul className="mt-4 grid gap-x-8 @min-[768px]:grid-cols-2">
            {USE_OF_FUNDS.map((item) => (
              <li key={item} className="text-l-body border-t border-gray-30 py-4">
                {item}
              </li>
            ))}
          </ul>
        </In>
      </Slide>
    ),
  },
  {
    id: "close",
    label: "Contact",
    tone: "dark",
    render: () => (
      <Slide>
        <In>
          <h2 className="type-display max-w-[14ch]">Protect your cargo. Recover your margin.</h2>
        </In>
        <In delay={0.12}>
          <p className="text-xl-body mt-8 text-white/70">Barry Rollins, Founder & CEO</p>
        </In>
        <In delay={0.2} className="mt-8 flex flex-wrap items-center gap-3">
          <ButtonLink href="mailto:Barry@suply.ai" variant="light-lg" data-testid="link-contact">
            Barry@suply.ai
          </ButtonLink>
        </In>
      </Slide>
    ),
  },
];

export default function FundraisingDeck() {
  return <SiteDeckShell slides={slides} title="Suply investor presentation" />;
}
