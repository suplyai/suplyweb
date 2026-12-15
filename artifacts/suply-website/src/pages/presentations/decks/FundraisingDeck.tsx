import React from "react";
import { motion } from "framer-motion";
import SiteDeckShell, { useDeckStatic, type SiteSlide } from "../SiteDeckShell";
import { ButtonLink, CheckIcon } from "@/components/site/primitives";
import { EASE_EXPO } from "@/components/site/motion";
import { cn } from "@/lib/utils";

/*
 * The investor deck at /investors, in the redesigned site's style.
 *
 * One idea per slide. The figures on the traction and raise slides are
 * management figures; the shipment on the example slide is illustrative and
 * matches the one on the How it works page.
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

const HOW = [
  {
    title: "Our device in every shipment",
    body: "We supply it. It records temperature, humidity and location from inside the cargo, from packing to delivery.",
  },
  {
    title: "Every move, from every source",
    body: "We track all 7,705 container vessels by satellite and match each shipment to carrier milestones, port events and invoices.",
  },
  {
    title: "Money back, done for them",
    body: "Claim packs, deduction evidence, fee disputes, invoice checks and carrier reviews, ready to send.",
  },
];

const OUTCOMES = [
  ["Recover more on cargo claims", "Claim packs carriers and insurers act on, ready in minutes."],
  ["Reduce buyer deductions", "Evidence to challenge short payments for arrival condition."],
  ["Cut demurrage & detention fees", "Avoid or dispute port charges with timestamped events."],
  ["Recover freight overcharges", "Freight invoices checked against what was agreed and what happened."],
  ["Negotiate better rates", "A meeting pack for each carrier, built from the customer’s own shipments."],
  ["Save staff time", "No more building claim packs or chasing updates by hand."],
] as const;

const EXAMPLE = [
  ["Early warning", "Up from 1°C to 7.8°C at the transshipment port, flagged in time for the terminal to check the unit.", "US$46,000 at stake"],
  ["Cargo claim", "It happened on the terminal’s watch. Claim pack sent inside the notice window.", "US$18,400"],
  ["Port charges", "Billed for 9 days at the terminal. The container left on day 6.", "US$2,150"],
  ["Buyer deduction", "The buyer saw the same record, so the loss goes to the claim, not to a dispute.", "No dispute"],
  ["Carrier review", "4 days late against the date promised at loading, the third time on this lane.", "In the meeting pack"],
] as const;

const CUSTOMERS = [
  { logo: "/fundraising-camposol.png", name: "Camposol", line: "The world’s largest blueberry exporter, based in Peru." },
  { logo: "/fundraising-palmar.png", name: "Palmar", line: "One of Latin America’s leading banana exporters." },
];

const TRACTION = [
  ["$152k", "signed business"],
  ["$1.2m", "expansion commitments"],
  ["$10.7m", "potential revenue in late-stage discussions"],
  ["50+", "companies in early conversations"],
] as const;

const COMPARE = [
  ["Make their margin on hardware", "A low hardware margin, priced to undercut them"],
  ["Built around the next, fancier device", "Built around outcomes; the device is the way in"],
  ["A graph or a map", "Money back on claims, deductions, port fees and freight bills"],
  ["Paid whether or not money comes back", "Paid a share of the money it recovers"],
] as const;

const AT_STAKE = [
  ["$2m", "in cargo claims settled"],
  ["$1m+", "in extra fees and charges: double invoicing, delays, out-of-contract and new fees"],
  ["Up to $1.5m", "in buyer disputes over arrival quality"],
] as const;

const TEAM = [
  ["Barry Rollins", "Founder & CEO", "Built and sold a supply chain visibility business to private equity. Leads Suply’s strategy and growth."],
  ["Simon Porter", "Co-founder", "A decade building commercial teams across freight and export markets. Leads customer acquisition and expansion."],
  ["Ivan Marfei", "CTO", "Built logistics technology and machine learning platforms, including AI solutions for cold chain operations."],
] as const;

const USE_OF_FUNDS = [
  "Commercial leads across Latin America, Europe, the Middle East and Africa, and Asia-Pacific.",
  "Product for larger shipment volumes and more outcomes per shipment.",
];

/* ── Slides ──────────────────────────────────────────────────────────────── */

const slides: SiteSlide[] = [
  {
    id: "cover",
    label: "Protect your cargo. Recover your margin.",
    tone: "dark",
    render: () => (
      <Slide>
        <In>
          <h1 className="type-display max-w-[14ch]">Protect your cargo. Recover your margin.</h1>
        </In>
        <In delay={0.12}>
          <p className="text-xl-body mt-8 max-w-[40rem] text-white/70 text-pretty">
            Suply puts its own device in every perishable shipment and turns what happens on the way into
            money back for the exporters and importers who own the cargo.
          </p>
        </In>
      </Slide>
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
          <Title className="max-w-[18ch]">Shippers already pay for devices. They have never paid back.</Title>
        </In>
        <In delay={0.12}>
          <p className="text-xl-body mt-8 max-w-[44rem] text-white/70 text-pretty">
            Every year the industry spends hundreds of millions of dollars on tens of millions of devices. Like
            printer ink, they are bought, deployed and, with luck, leave a graph at the end. Not a dollar comes back,
            and nothing is learned from one shipment to the next.
          </p>
        </In>
        <In delay={0.24}>
          <p className="type-h4 mt-8 max-w-[40rem]">Each of those devices could tell the real story of the shipment. Ours does.</p>
        </In>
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
          <Lead>
            It shows what happened to the cargo, where, why, who’s to blame and who owes the customer money.
          </Lead>
        </In>
        <div className="mt-10 grid gap-4 @min-[768px]:grid-cols-3">
          {HOW.map((step, i) => (
            <In key={step.title} delay={0.1 + i * 0.08} className="rounded-2xl bg-white p-6 @min-[768px]:p-8">
              <h3 className="type-h4">{step.title}</h3>
              <p className="text-body mt-3 text-gray-60">{step.body}</p>
            </In>
          ))}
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
          <In>
            <Title className="max-w-[14ch]">One shipment, US$20,550 to recover.</Title>
            <Lead>Blueberries from Callao to Rotterdam, via Balboa. An illustrative example.</Lead>
          </In>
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
            <In key={c.name} delay={0.08 + i * 0.06} className="flex items-center gap-5 rounded-2xl bg-gray-5 p-5 @min-[768px]:p-6">
              <img src={c.logo} alt="" className="h-16 w-16 shrink-0 rounded-xl object-contain" />
              <div>
                <p className="type-h4">{c.name}</p>
                <p className="text-body mt-1 text-gray-60">{c.line}</p>
              </div>
            </In>
          ))}
        </div>
        <In delay={0.2}>
          <p className="text-l-body mt-4 text-gray-60">Both chose Suply after two-month trials.</p>
        </In>
        <div className="mt-10 grid grid-cols-2 gap-x-8 gap-y-8 @min-[992px]:grid-cols-4">
          {TRACTION.map(([figure, label], i) => (
            <In key={label} delay={0.26 + i * 0.05} className="border-t border-ink pt-4">
              <p className="type-h2 tabular-nums">{figure}</p>
              <p className="text-body mt-2 text-gray-60">{label}</p>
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
          {[
            [
              "$35",
              "per device, one in every shipment. Suply makes $15 on each, so it undercuts any competitor’s connected device and replaces a cost shippers already carry.",
            ],
            ["10%", "of each outcome Suply delivers: claims settled, deductions avoided, fees and overcharges recovered."],
          ].map(([figure, label], i) => (
            <In key={figure} delay={0.1 + i * 0.08} className="rounded-2xl bg-white p-6 @min-[768px]:p-8">
              <p className="type-h1 tabular-nums">{figure}</p>
              <p className="text-l-body mt-3 max-w-[32rem] text-gray-60">{label}</p>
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
        <div className="mt-10 grid gap-8 @min-[768px]:grid-cols-3">
          {AT_STAKE.map(([figure, label], i) => (
            <In key={figure} delay={0.1 + i * 0.06} className="border-t border-ink pt-4">
              <p className="type-h2 tabular-nums">{figure}</p>
              <p className="text-body mt-2 max-w-[22rem] text-gray-60">{label}</p>
            </In>
          ))}
        </div>
        <In delay={0.32} className="mt-10 rounded-2xl bg-sage-5 p-6 @min-[768px]:p-8">
          <p className="type-h4 max-w-[48rem]">
            For Suply: $350k to $1.05m a year in devices, $150k to $450k of it margin, plus 10% of everything it helps recover.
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
        </In>
        <div className="mt-10 grid gap-3 @min-[768px]:grid-cols-2">
          <In delay={0.08} className="rounded-2xl bg-gray-5 p-6 @min-[768px]:p-8">
            <h3 className="type-h4">Logger and tracker makers</h3>
            <ul className="mt-5">
              {COMPARE.map(([them]) => (
                <li key={them} className="text-l-body border-t border-gray-20 py-3.5 text-gray-60">
                  {them}
                </li>
              ))}
            </ul>
          </In>
          <In delay={0.16} className="rounded-2xl bg-ink p-6 text-white @min-[768px]:p-8">
            <h3 className="type-h4">Suply</h3>
            <ul className="mt-5">
              {COMPARE.map(([, us]) => (
                <li key={us} className="text-l-body flex gap-3 border-t border-white/15 py-3.5">
                  <CheckIcon className="mt-[0.3em] h-4 w-4 shrink-0 text-signal" />
                  <span>{us}</span>
                </li>
              ))}
            </ul>
          </In>
        </div>
      </Slide>
    ),
  },
  {
    id: "team",
    label: "Team",
    render: () => (
      <Slide>
        <In>
          <Title>Operators from supply chain, freight and cold chain technology.</Title>
        </In>
        <div className="mt-12 grid gap-10 @min-[768px]:grid-cols-3 @min-[768px]:gap-8">
          {TEAM.map(([name, role, bio], i) => (
            <In key={name} delay={0.08 + i * 0.06} className="border-t border-ink pt-5">
              <h3 className="type-h4">{name}</h3>
              <p className="text-body text-gray-50">{role}</p>
              <p className="text-l-body mt-4 text-gray-60">{bio}</p>
            </In>
          ))}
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
        <div className="mt-12 grid gap-12 @min-[992px]:grid-cols-2 @min-[992px]:gap-16">
          <In delay={0.1} className="grid grid-cols-2 gap-8 self-start">
            {[
              ["$4–6m", "revenue in 12 months"],
              ["80–120", "paying customers in 12 months"],
            ].map(([figure, label]) => (
              <div key={label} className="border-t border-ink pt-4">
                <p className="type-h1 tabular-nums">{figure}</p>
                <p className="text-body mt-2 text-gray-60">{label}</p>
              </div>
            ))}
          </In>
          <In delay={0.18}>
            <h3 className="type-h5">Where the money goes</h3>
            <ul className="mt-4">
              {USE_OF_FUNDS.map((item) => (
                <li key={item} className="text-l-body border-t border-gray-30 py-4">
                  {item}
                </li>
              ))}
            </ul>
          </In>
        </div>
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
