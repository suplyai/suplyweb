import React from "react";
import { Helmet } from "react-helmet-async";

const REPORT_JSONLD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Report",
      "@id": "https://suply.co/cold-chain-2026",
      "name": "The State of Cold Chain 2026",
      "headline": "Why the world still cannot say what happened to its most valuable shipments, and what changes when it can.",
      "description": "A Suply industry report on risk, loss, technology and the intelligence opportunity in the global cold chain. Covers the $430-500B market, 526 million tonnes of annual food loss, why passive loggers and real-time trackers stop short, and where the category is heading.",
      "author": {
        "@type": "Organization",
        "name": "Suply",
        "url": "https://suply.co",
        "description": "Suply builds intelligence for condition-critical trade."
      },
      "publisher": {
        "@type": "Organization",
        "name": "Suply Ltd",
        "url": "https://suply.co"
      },
      "datePublished": "2026-01-01",
      "inLanguage": "en",
      "genre": "Industry Report",
      "about": [
        { "@type": "Thing", "name": "Cold chain logistics" },
        { "@type": "Thing", "name": "Temperature monitoring" },
        { "@type": "Thing", "name": "Perishable goods transport" },
        { "@type": "Thing", "name": "Reefer cargo" },
        { "@type": "Thing", "name": "Supply chain intelligence" },
        { "@type": "Thing", "name": "Cold chain technology" }
      ],
      "keywords": "cold chain 2026, cold chain losses, reefer cargo claims, temperature monitoring, cold chain intelligence, perishable logistics, cold chain technology, FSMA 204, cold chain AI, cold chain market size",
      "url": "https://suply.co/cold-chain-2026"
    },
    {
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "How large is the global cold chain logistics market in 2026?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Independent market researchers estimate the global cold chain logistics market at approximately US$430-500 billion in 2025-26, growing at CAGRs of 12.9-15.5% toward US$1.3-1.5 trillion by the mid-2030s. Sources include Precedence Research, GM Insights, Straits Research, and The Business Research Company."
          }
        },
        {
          "@type": "Question",
          "name": "How much food is lost due to cold chain failures each year?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "The FAO attributes around 12% of all global food loss and waste, approximately 526 million tonnes per year, to insufficient refrigeration. In the transport phase specifically, industry estimates put perishable losses as high as 20-25%. In developing regions, up to 30% of perishable produce is reported lost to inadequate temperature control."
          }
        },
        {
          "@type": "Question",
          "name": "What percentage of reefer cargo insurance claims are denied?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Around 22% of reefer cargo insurance claims are denied because of policy exclusions that do not cover temperature deviation, contamination, or delay-related spoilage. When claims do succeed, they succeed on documentation: insurers require continuous temperature logs, custody records, and proof that the excursion happened in transit. Source: FreightWaves via 123Loadboard (2025)."
          }
        },
        {
          "@type": "Question",
          "name": "Why do passive data loggers fail to resolve cold chain claims?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Passive data loggers are reactive by design: they provide information only after a deviation has occurred, and only once downloaded at journey's end. They have no location data, cannot show where on the journey an excursion happened, and provide no custody linkage. As evidence in a dispute, a bare temperature trace with no location and no custody information is weak and frequently contested."
          }
        },
        {
          "@type": "Question",
          "name": "What is the difference between cold chain condition monitoring and cold chain intelligence?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Condition monitoring records what the temperature was. Cold chain intelligence answers five questions: what happened, why it happened, where it happened, who was responsible, and who gets paid. Answering these requires tying sensor data to movement context: the specific leg, vessel or flight, port milestone, and custodian, interpreted through an AI layer that understands both condition and journey together."
          }
        },
        {
          "@type": "Question",
          "name": "What is FSMA 204 and how does it affect cold chain exporters?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "FSMA 204 is the FDA's Food Traceability Rule (Section 204 of the Food Safety Modernization Act). It requires entities handling foods on the Food Traceability List to capture Key Data Elements at Critical Tracking Events and produce records to the FDA within 24 hours of a request. The compliance deadline was extended in 2025 from January 2026 to July 2028, but the requirements themselves are unchanged. Covered entities should not treat the extension as a reprieve."
          }
        },
        {
          "@type": "Question",
          "name": "Where does most air freight cold chain loss occur?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Most air cargo cold chain loss happens not in the air but on the ground: cargo dwelling on hot tarmac or in unrefrigerated terminal areas while paperwork clears. Air freight also faces a dangerous-goods burden because powerful lithium trackers face flight restrictions, approvals, and documentation requirements on every shipment, friction an exporter can least afford when speed is the entire value proposition."
          }
        },
        {
          "@type": "Question",
          "name": "What percentage of vaccines are degraded due to cold chain failures?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "The WHO has reported that around 25% of vaccines are degraded by the time they arrive due to cold chain breakdowns. Over 95% of approved biologics and 90% of vaccines are cold-chain dependent, making this the fastest-growing segment of cold chain logistics. Source: WHO via Roots Analysis (2026)."
          }
        }
      ]
    }
  ]
};

function StatBox({ stat, label, source }: { stat: string; label: string; source?: string }) {
  return (
    <div className="bg-suply-off-white rounded-[12px] px-5 py-4 flex flex-col gap-1">
      <span className="font-display font-extrabold text-[28px] sm:text-[32px] text-suply-black leading-none uppercase">{stat}</span>
      <span className="font-sans text-[13px] font-semibold text-suply-black/80 leading-[1.4]">{label}</span>
      {source && <span className="font-sans text-[11px] text-suply-black/35 leading-[1.4] mt-0.5">{source}</span>}
    </div>
  );
}

function Callout({ children }: { children: React.ReactNode }) {
  return (
    <blockquote className="border-l-4 border-suply-black bg-suply-off-white rounded-r-[10px] px-6 py-5 my-6">
      <p className="font-sans text-[15px] text-suply-black/80 leading-[1.75] italic">{children}</p>
    </blockquote>
  );
}

function SectionAnchor({ id }: { id: string }) {
  return <div id={id} className="-mt-20 pt-20 pointer-events-none" aria-hidden />;
}

function H2({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <h2 id={id} className="font-display font-extrabold text-[22px] sm:text-[28px] uppercase text-suply-black leading-[1.05] mt-14 mb-5">
      {children}
    </h2>
  );
}

function H3({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <h3 id={id} className="font-sans font-bold text-[17px] text-suply-black leading-[1.4] mt-10 mb-3">
      {children}
    </h3>
  );
}

function Body({ children }: { children: React.ReactNode }) {
  return <p className="font-sans text-[15px] text-suply-black/70 leading-[1.8] mb-5">{children}</p>;
}

export default function ColdChainReport2026Page() {
  return (
    <div className="min-h-screen bg-white">
      <Helmet>
        <title>The State of Cold Chain 2026 | Suply Industry Report</title>
        <meta name="description" content="Why the world still cannot say what happened to its most valuable shipments. A Suply industry report on the $430-500B cold chain market, 526Mt annual food loss, and why the next decade belongs to intelligence, not hardware." />
        <link rel="canonical" href="https://suply.co/cold-chain-2026" />
        <meta property="og:title" content="The State of Cold Chain 2026 | Suply" />
        <meta property="og:description" content="Industry report: risk, loss, technology and the intelligence opportunity in the global cold chain. Covers market size, reefer claims, FSMA 204, AI in logistics, and what exporters can do now." />
        <meta property="og:url" content="https://suply.co/cold-chain-2026" />
        <meta property="og:type" content="article" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="The State of Cold Chain 2026 | Suply" />
        <meta name="twitter:description" content="The cold chain does not have a tracking problem. It has a judgment problem. A Suply industry report." />
        <script type="application/ld+json">{JSON.stringify(REPORT_JSONLD)}</script>
      </Helmet>

      {/* Nav */}
      <nav className="px-6 py-4 border-b border-black/[0.07] flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur-sm z-40">
        <a href="/">
          <img src="/logo_white (1).png" alt="Suply" className="h-[26px] w-auto" style={{ filter: "invert(1)" }} />
        </a>
        <a href="/assessment" className="font-sans text-[13px] font-semibold text-suply-black/60 hover:text-suply-black transition-colors">
          Free cold chain assessment →
        </a>
      </nav>

      {/* Cover */}
      <header className="bg-suply-black text-suply-white px-6 py-20 md:py-28">
        <div className="max-w-[780px] mx-auto">
          <p className="font-sans text-[11px] uppercase tracking-[0.18em] text-suply-white/40 mb-6">Suply · Industry Report · First Edition 2026</p>
          <h1 className="font-display font-extrabold text-[40px] sm:text-[56px] md:text-[64px] uppercase leading-[0.95] text-suply-white mb-8">
            The State of<br />Cold Chain<br />2026
          </h1>
          <p className="font-sans text-[17px] text-suply-white/65 leading-[1.75] max-w-[560px] mb-10">
            Why the world still cannot say what happened to its most valuable shipments, and what changes when it can.
          </p>
          <p className="font-sans text-[13px] text-suply-white/35">
            Risk, loss, technology and the intelligence opportunity in global cold chain logistics.
          </p>
        </div>
      </header>

      {/* Table of contents */}
      <div className="bg-suply-off-white border-b border-black/[0.07]">
        <div className="max-w-[780px] mx-auto px-6 py-8">
          <p className="font-sans text-[11px] uppercase tracking-[0.14em] text-suply-black/40 mb-4">Contents</p>
          <nav aria-label="Report contents" className="grid sm:grid-cols-2 gap-x-8 gap-y-2">
            {[
              ["#about", "About this report"],
              ["#executive-summary", "Executive summary"],
              ["#category", "1. A category under pressure"],
              ["#scale-of-loss", "2. The scale of loss"],
              ["#tools", "3. Why today's tools stop short"],
              ["#three-modes", "4. Three modes, three failures"],
              ["#movement", "5. Movement, not just condition"],
              ["#intelligence", "6. The intelligence opportunity"],
              ["#regulation", "7. The regulatory current"],
              ["#relationship", "8. The relationship dividend"],
              ["#action", "9. What exporters can do now"],
              ["#about-suply", "About Suply"],
            ].map(([href, label]) => (
              <a key={href} href={href} className="font-sans text-[13px] text-suply-black/60 hover:text-suply-black transition-colors py-0.5">
                {label}
              </a>
            ))}
          </nav>
        </div>
      </div>

      {/* Body */}
      <main className="max-w-[780px] mx-auto px-6 py-16">

        {/* About */}
        <SectionAnchor id="about" />
        <H2>About this report</H2>
        <Body>
          This is not a sales document. It is the view from inside the cold chain, written by a team that has spent the better part of a decade watching temperature-sensitive cargo move across oceans, through airports, and down roads, and watching what happens to the people who own it when something goes wrong.
        </Body>
        <Body>
          At Suply, we build intelligence for condition-critical trade. Our work puts us in daily contact with exporters of produce, seafood, flowers, proteins and other perishable goods, primarily across Latin America and Africa, shipping into Europe, North America, China and the Middle East. The patterns we describe here come from that vantage point. Where we cite published figures from the FAO, market researchers, regulators, insurers or academic literature, we attribute them precisely so readers can verify them.
        </Body>
        <Body>
          Our aim is simple: to give a leadership team, whether or not they ever talk to us, a clearer and more honest picture of the risks in their cold chain, where those risks are concentrating, why the tools most companies rely on stop short of solving them, and where the genuine opportunity now lies. That opportunity, in our firm view, is no longer about better hardware. It is about intelligence: understanding not just the condition of a shipment, but its <em>movement</em>. What happened, where, when, and on whose watch, and being able to explain it plainly to every party in the trade.
        </Body>
        <Callout>
          Our central argument, in one line: the cold chain does not have a tracking problem. It has a <strong>judgment</strong> problem, and judgment is what the next decade of technology will be built to provide.
        </Callout>

        {/* Executive summary */}
        <SectionAnchor id="executive-summary" />
        <H2>Executive summary</H2>
        <p className="font-sans text-[13px] uppercase tracking-[0.12em] text-suply-black/35 mb-6">Seven things every cold-chain leadership team should take from 2026</p>

        <ol className="space-y-6 mb-10">
          {[
            ["The cold chain is large, growing fast, and increasingly mission-critical.", "Independent estimates put the global cold chain logistics market between roughly US$430-500 billion in 2025-26, growing at double-digit rates toward US$1.3-1.5 trillion by the mid-2030s. More of the world's most valuable, most fragile goods are moving further than ever before."],
            ["The losses are enormous and largely accepted.", "The FAO attributes around 12% of all food lost or wasted, some 526 million tonnes a year, to insufficient refrigeration. In the transport phase specifically, industry estimates put perishable losses as high as 20-25%. Most of this is treated as an unavoidable cost of doing business. We do not believe it is."],
            ["The damage that hurts most is the damage no one can explain.", "When a container arrives compromised, the financial loss is only half the problem. The other half is that no one can say what happened, where, or whose fault it was. That ambiguity is what turns a recoverable loss into an absorbed one, and a trading relationship into a dispute."],
            ["The tools most exporters use stop exactly where the pain begins.", "Passive data loggers are, by the academic literature's own description, reactive. They reveal a problem only after the journey ends. Real-time trackers add a live location and a temperature line, but go dark precisely where risk is highest, and still answer only what, never why or who."],
            ["The three modes fail in three different ways.", "Ocean is a problem of long, dark dwell and transhipment. Air is a problem of ground handling and dwell despite speed, and of the dangerous-goods burden that conventional trackers carry onto every flight. Road is a problem of custody and human handling. A serious cold-chain strategy treats them distinctly."],
            ["The frontier has moved from condition to intelligence.", "Across logistics, the decisive shift of 2025-26 is from descriptive data (what happened) to predictive and now agentic systems (what will happen, and what to do about it). In cold chain specifically, this means reading dense sensor data through an intelligence layer that understands movement and condition together, and delivers a verdict, not a chart."],
            ["The winners will treat evidence as infrastructure.", "As traceability regulation tightens and parametric insurance matures, a neutral, evidenced, multilingual account of what happened to each shipment becomes a strategic asset, reducing claims friction, protecting relationships, and turning the cold chain from a cost centre into a source of trust."],
          ].map(([title, body], i) => (
            <li key={i} className="flex gap-5">
              <span className="font-display font-extrabold text-[22px] text-suply-black/15 leading-none mt-0.5 shrink-0 w-6">{i + 1}</span>
              <div>
                <p className="font-sans font-semibold text-[15px] text-suply-black leading-[1.5] mb-1">{title}</p>
                <p className="font-sans text-[14px] text-suply-black/60 leading-[1.75]">{body}</p>
              </div>
            </li>
          ))}
        </ol>

        {/* Section 1 */}
        <SectionAnchor id="category" />
        <H2>1. A category under pressure</H2>

        <H3 id="cold-chain-market-size">1.1 The cold chain has never carried more, or mattered more</H3>
        <Body>
          The cold chain is the set of temperature-controlled steps that keep perishable and sensitive goods within a safe range from origin to destination. It is also one of the fastest-growing arteries of global trade.
        </Body>

        <div className="grid sm:grid-cols-3 gap-4 my-8">
          <StatBox stat="~US$430-500B" label="Global cold chain logistics market, 2025-26" source="Precedence Research, GM Insights, Straits Research, TBRC" />
          <StatBox stat="12.9-15.5%" label="Range of CAGRs forecast to the mid-2030s" />
          <StatBox stat="~US$1.3-1.5T" label="Projected market by 2035" />
        </div>

        <Body>
          Several forces are driving this. The growth of e-commerce grocery and online pharmacy is pulling more chilled and frozen goods through more handoffs. Rising incomes and urbanisation in emerging economies are extending perishable supply chains across greater distances. And the pharmaceutical and biologics segment, where a single excursion can void an entire consignment, is the fastest-growing of all. Over 95% of approved biologics and 90% of vaccines are cold-chain dependent.
        </Body>
        <p className="font-sans text-[12px] text-suply-black/35 mb-8 italic">Source: Roots Analysis (2026); segment growth per Precedence Research and GM Insights.</p>

        <H3>1.2 Where the value concentrates</H3>
        <Body>
          The headline market figure obscures a more useful truth for exporters: value and risk are not evenly spread. They concentrate at specific points and in specific commodities. In our work, the shipments that generate the most anxiety, and the largest claims, are the high-value, highly perishable categories moving on the longest, most complex lanes: berries and table grapes on multi-week ocean voyages; fresh seafood and shellfish where a single break is catastrophic; flowers on tight air-freight windows; and pharma where a single excursion can void a consignment worth millions.
        </Body>
        <Callout>
          Our field assessment: the 80/20 of cold-chain loss is real. A minority of lanes and commodities, long ocean transits of premium perishables and time-critical air freight of flowers and pharma, account for a disproportionate share of the value destroyed. These are precisely the shipments where conventional monitoring is least adequate.
        </Callout>

        {/* Section 2 */}
        <SectionAnchor id="scale-of-loss" />
        <H2>2. The scale of loss</H2>

        <H3>2.1 The numbers behind the waste</H3>
        <Body>
          Cold-chain failure is not a marginal inefficiency. It is one of the largest sources of value destruction in global trade, and a significant contributor to food insecurity and emissions.
        </Body>

        <div className="grid sm:grid-cols-3 gap-4 my-8">
          <StatBox stat="526 Mt" label="Food lost/wasted yearly from insufficient refrigeration" source="FAO (2026)" />
          <StatBox stat="~12%" label="Share of all global food loss attributable to that gap" />
          <StatBox stat="20-25%" label="Estimated perishable loss in the transport phase" source="Melform, tempk (2024-25)" />
        </div>

        <Body>
          The transport phase is where our work concentrates, and where the published estimates are most alarming: losses of 20-25% are attributed primarily to temperature fluctuations and distribution delays. In developing regions, up to 30% of perishable produce is reported lost to inadequate temperature control. On the pharmaceutical side, the picture is just as stark: the WHO has reported that around 25% of vaccines are degraded by the time they arrive, due to cold-chain breakdowns.
        </Body>
        <p className="font-sans text-[12px] text-suply-black/35 mb-8 italic">Source: Melform (2024); tempk (2025); WHO via Roots Analysis (2026).</p>

        <H3>2.2 The hidden loss: ambiguity</H3>
        <Body>
          These figures capture the cargo that is visibly spoiled. They do not capture what we consider the more expensive problem: the loss that cannot be explained. When a reefer of fruit arrives soft, or a consignment of shrimp arrives thawed, the spoiled goods are only the first cost. The second, often larger, is the dispute that follows.
        </Body>
        <Body>
          Reefer cargo is unusually exposed here. Unlike a dry container that typically needs a collision to cause damage, a reefer can be ruined by small temperature fluctuations over a period of time that render the entire contents unusable, with no dramatic or obvious cause to point to. The damage is real; the explanation is missing.
        </Body>

        <div className="border border-black/[0.09] rounded-[12px] overflow-hidden my-8">
          <div className="bg-suply-off-white px-5 py-3 border-b border-black/[0.07]">
            <p className="font-sans text-[11px] uppercase tracking-[0.12em] text-suply-black/40 font-semibold">Reported reefer claims: actual case values</p>
          </div>
          <table className="w-full">
            <tbody>
              {[
                ["Cargo damage due to delay for mechanical repairs", "$550,000"],
                ["Unintentional thawing of 12 containers of tuna", "$500,000"],
                ["Temperature abuse of 27 containers of fruit", "$335,000"],
                ["Temperature abuse of 3 containers of frozen shrimp", "$228,000"],
                ["Temperature abuse of a consignment of cherries", "$92,000"],
              ].map(([desc, value], i) => (
                <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-suply-off-white/50"}>
                  <td className="px-5 py-3 font-sans text-[13px] text-suply-black/70">{desc}</td>
                  <td className="px-5 py-3 font-sans text-[13px] font-semibold text-suply-black text-right whitespace-nowrap">{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="px-5 py-2.5 font-sans text-[11px] text-suply-black/35 italic border-t border-black/[0.07]">Source: Actual case values compiled by Identec Solutions (2025).</p>
        </div>

        <Body>
          And here is the part that should concern every exporter: even when the loss is covered, payment is not assured. <strong>Around 22% of reefer claims are denied</strong> because of policy exclusions that don't cover temperature deviation, contamination or delay-related spoilage. When claims do succeed, they succeed on documentation. Insurers want to see continuous temperature logs, custody records, and proof that the excursion happened in transit rather than before loading.
        </Body>
        <p className="font-sans text-[12px] text-suply-black/35 mb-5 italic">Source: FreightWaves via 123Loadboard (2025); documentation requirements per multiple marine-cargo insurers (2025-26).</p>
        <Callout>
          The difference between a paid claim and an absorbed loss is rarely the temperature data itself. It is whether that data can be tied to a place, a moment, and a custodian: a neutral account of what happened that an insurer, carrier or buyer accepts. Most monitoring stops at the temperature line. <strong>The money is lost in the gap between the line and the account.</strong>
        </Callout>

        {/* Section 3 */}
        <SectionAnchor id="tools" />
        <H2>3. Why today's tools stop short</H2>
        <Body>
          Exporters are not flying blind by choice. A whole industry of monitoring technology exists. The problem is that the dominant tools were designed to answer a narrower question than the one exporters actually need answered.
        </Body>

        <H3>3.1 Passive data loggers: a record with no detective</H3>
        <Body>
          The most widespread tool remains the passive logger, a device placed in the box that records temperature, and sometimes humidity, against time. It is cheap and simple. It is also, in the words of the peer-reviewed literature, fundamentally <em>reactive</em>: it provides information only after a deviation has occurred, and only once someone downloads it at journey's end. By then the cargo has arrived, the buyer has seen it, and the moment to act has passed.
        </Body>
        <Body>
          A logger answers one question (did the temperature move?) and even then only as a chart or CSV to be interpreted. It has no location. It cannot tell you where on the journey the excursion happened, which leg the cargo was on, or who was holding it. As evidence in a dispute, a bare temperature trace with no location and no custody linkage is weak, and frequently contested.
        </Body>
        <p className="font-sans text-[12px] text-suply-black/35 mb-5 italic">Source: Eyo et al., British Journal of Earth Sciences Research (2026).</p>

        <H3>3.2 Real-time trackers: a live dot that goes dark</H3>
        <Body>
          The more advanced answer is the real-time tracker, typically a cellular or GPS device that reports location and condition to a live dashboard. This is a genuine improvement: alerts can fire mid-journey, and teams can connect a deviation to a route stage.
        </Body>
        <Body>
          But two structural limits remain. First, coverage. These devices depend on signal, and the highest-risk stretches, the mid-ocean leg, the interior of a vessel, parts of the air journey, are exactly where signal disappears. The 'real-time' map is real-time only when there is a network. Second, and more fundamental: even with a perfect signal, a tracker still answers only <em>what</em> and <em>where the device is</em>, not why the excursion happened, which custodian held the cargo, or who should pay.
        </Body>
        <p className="font-sans text-[12px] text-suply-black/35 mb-5 italic">Source: Future Market Insights (2026).</p>

        <H3>3.3 The deeper limitation: the intelligence lives in the wrong place</H3>
        <Body>
          Step back and a pattern emerges. The conventional model puts cost and capability into the <em>device</em>, a complex, expensive, often lithium-powered unit. Because each device is costly and, in the case of powerful trackers, classed as dangerous goods, exporters ration them onto only the 'important' loads. And all that expense still yields, at best, a dot on a map and a line on a graph.
        </Body>
        <Callout>
          This is precisely backwards. The device should be trivial: cheap enough to go on every shipment, safe enough to carry no hazard burden, simple enough to need no thought. The intelligence belongs not in the device but in the layer above it, a system that reads dense data from everywhere and turns it into understanding. <strong>The hardware records the event. Something else must explain it.</strong>
        </Callout>

        {/* Section 4 */}
        <SectionAnchor id="three-modes" />
        <H2>4. Three modes, three different failures</H2>
        <Body>
          "Cold chain" is often discussed as if it were one thing. In practice it is three quite different operating environments, and the risks, and the right responses, differ sharply between them.
        </Body>

        <H3>4.1 Ocean: the long, dark dwell</H3>
        <Body>
          Ocean reefer is the backbone of perishable export. A container of produce or seafood may spend three to four weeks in transit, much of it mid-ocean and out of cellular range, going dark for days at a time. The damage rarely happens uniformly across the voyage; in our experience it concentrates at a handful of points: set-point drift compounding over a long leg, the transhipment where a box can sit unplugged on a hot quay, and the plug-in and discharge moments at port. The claims are container-scale, frequently into six figures. This is the mode where the signal disappears exactly when the risk is highest.
        </Body>

        <H3>4.2 Air: fast, but undone on the ground</H3>
        <Body>
          Air freight carries the most time-critical and highest-value-per-kilo perishables: flowers, premium seafood, pharma. The counter-intuitive truth is that most air-cargo loss happens not in the air but on the ground, cargo dwelling on hot tarmac or in unrefrigerated terminal areas while paperwork clears. Air is also the mode where the dangerous-goods burden bites hardest. Powerful lithium trackers face flight restrictions, approvals and documentation on every shipment, friction an exporter can least afford when speed is the entire value proposition.
        </Body>

        <H3>4.3 Road: the custody problem</H3>
        <Body>
          Refrigerated road transport has better connectivity than ocean or air, so the failures are subtler and more human: a door left open at a multi-drop stop, a set-point quietly nudged to save fuel, a long dwell at a border crossing. Custody changes hands often, which makes the question 'who was holding the cargo when it went wrong?' the hardest to answer of all three modes. A dot on a map shows the truck moving; it does not show the open door.
        </Body>

        <div className="border border-black/[0.09] rounded-[12px] overflow-x-auto my-8">
          <table className="w-full min-w-[600px]">
            <thead>
              <tr className="bg-suply-off-white border-b border-black/[0.07]">
                <th className="px-4 py-3 text-left font-sans text-[11px] uppercase tracking-[0.1em] text-suply-black/40 font-semibold">Dimension</th>
                <th className="px-4 py-3 text-left font-sans text-[11px] uppercase tracking-[0.1em] text-suply-black/40 font-semibold">Ocean</th>
                <th className="px-4 py-3 text-left font-sans text-[11px] uppercase tracking-[0.1em] text-suply-black/40 font-semibold">Air</th>
                <th className="px-4 py-3 text-left font-sans text-[11px] uppercase tracking-[0.1em] text-suply-black/40 font-semibold">Road</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["Typical transit", "18-30 days", "1-4 days", "1-5 days"],
                ["Where loss concentrates", "Mid-ocean drift; transhipment; port plug-in", "Tarmac & terminal dwell; handoffs", "Door-opens; set-point tampering; border dwell"],
                ["Connectivity reality", "Dark for days mid-ocean", "Patchy; restricted in-hold", "Mostly covered"],
                ["Typical claim scale", "Container-scale; often six figures", "High value per kg; time-critical", "Load-scale; multi-drop exposure"],
                ["Hardest question", "Which leg did it happen on?", "Did it survive the ground dwell?", "Whose custody was it in?"],
                ["Acute constraint", "Signal blackout", "Dangerous-goods / lithium burden", "Human handling & tampering"],
              ].map(([dim, ocean, air, road], i) => (
                <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-suply-off-white/40"}>
                  <td className="px-4 py-3 font-sans text-[12px] font-semibold text-suply-black">{dim}</td>
                  <td className="px-4 py-3 font-sans text-[12px] text-suply-black/65">{ocean}</td>
                  <td className="px-4 py-3 font-sans text-[12px] text-suply-black/65">{air}</td>
                  <td className="px-4 py-3 font-sans text-[12px] text-suply-black/65">{road}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="px-4 py-2.5 font-sans text-[11px] text-suply-black/35 italic border-t border-black/[0.07]">Source: Suply field assessment, synthesising deployment observation with published mode-specific risk literature (2024-26).</p>
        </div>

        {/* Section 5 */}
        <SectionAnchor id="movement" />
        <H2>5. Beyond temperature: movement, not just condition</H2>
        <Body>
          If there is a single idea we would want a leadership team to take from this report, it is this: monitoring the <em>condition</em> of a shipment is necessary but not sufficient. The future of cold-chain intelligence lies in understanding its <em>movement</em>, and the two are not the same thing.
        </Body>

        <H3>5.1 The air temperature is not the cargo</H3>
        <Body>
          Most monitoring measures the temperature of the air inside a container. But the air is a proxy, and an imperfect one. What matters is the condition of the cargo: its core, its surface, the moisture around it, the way a cold spot in one pallet or a ripening climacteric fruit can affect everything around it. A single average air reading flattens all of this. Reading depth, the gradient and distribution of condition through a load rather than one number, is where genuine understanding begins.
        </Body>

        <H3>5.2 Condition only means something in the context of movement</H3>
        <Body>
          A temperature excursion is just a number until you know where and when it happened. The same two-hour deviation means something entirely different depending on whether it occurred during pre-cooling at origin (recoverable, low consequence) or during the final approach to a discerning buyer (potentially the whole load). Tie condition to the journey, to the leg, the milestone, the custodian, and a meaningless data point becomes actionable, attributable evidence.
        </Body>
        <Callout>
          The five questions that matter. Every exporter facing a damaged load needs five answers, and no temperature chart provides them: <strong>what</strong> happened, <strong>why</strong> it happened, <strong>where</strong> it happened, <strong>who</strong> was responsible, and <strong>who gets paid</strong>. Answering these is an intelligence task, not a sensing task.
        </Callout>

        {/* Section 6 */}
        <SectionAnchor id="intelligence" />
        <H2>6. The intelligence opportunity</H2>
        <Body>
          The broader logistics industry is in the middle of a decisive shift, and cold chain will be reshaped by it. Understanding that shift is the key to understanding where the opportunity now lies.
        </Body>

        <H3>6.1 From descriptive to predictive to agentic</H3>
        <Body>
          For years, supply-chain technology was descriptive: it told you what had already happened. The move underway in 2025-26 is twofold: first to predictive systems that anticipate disruption before it occurs, and now to <em>agentic</em> systems that decide and act on the best response automatically. The shift is from AI as a reporting tool to AI as an autonomous operational partner.
        </Body>
        <Body>
          Adoption remains uneven. Most organisations have AI in only isolated pockets of their workflows, and fewer than one in six report extensive integration, which means the opportunity is open rather than closed. And demand is concentrated exactly where our customers are: in Latin America, over 70% of supply-chain professionals name predictive and prescriptive analytics their top technology priority for 2026.
        </Body>
        <p className="font-sans text-[12px] text-suply-black/35 mb-5 italic">Source: nuVizz (2026); Supply & Demand Chain Executive (2026); Datup (2026) on Latin America.</p>

        <H3>6.2 What AI changes in the cold chain specifically</H3>
        <Body>
          Applied to cold chain, this shift has a precise meaning. The bottleneck has never been collecting temperature data, which loggers have done for decades. The bottleneck is interpretation: turning dense, continuous, multi-point data from across an entire fleet of shipments into an understanding of what is normal, what is dangerous, what happened and what to do. That is an AI problem, and it is the problem worth solving.
        </Body>
        <Body>Concretely, an intelligence layer can:</Body>
        <ul className="space-y-3 mb-8 ml-4">
          {[
            ["Detect and explain excursions in plain language", ": not 'temperature reached 9°C' but 'a set-point drift during the transhipment leg likely compromised the upper pallets'."],
            ["Predict failure before it completes", ": flagging a drift trajectory while there is still time to intervene, rather than confirming spoilage on arrival."],
            ["Attribute responsibility", ": tying an event to a leg, a milestone and a custodian, which is the foundation of every successful claim."],
            ["Learn across shipments", ": understanding what 'good' looks like for a given commodity on a given lane, because it has seen thousands of journeys, not one."],
            ["Generate the account automatically", ": producing for every shipment a clear record of what happened that both sides of a trade can act on."],
          ].map(([title, body], i) => (
            <li key={i} className="flex gap-3">
              <span className="text-suply-black/20 mt-1 shrink-0">→</span>
              <p className="font-sans text-[14px] text-suply-black/70 leading-[1.75]"><strong className="text-suply-black">{title}</strong>{body}</p>
            </li>
          ))}
        </ul>
        <Callout>
          Where this is heading: we believe the cold chain is moving toward a model where a cheap, safe, dense sensing layer feeds an intelligence layer that does the heavy lifting, understanding movement and condition together, predicting problems, explaining failures, and assigning responsibility. <strong>The device becomes a commodity. The intelligence becomes the product.</strong> Exporters who position for this now will spend the next decade recovering losses their competitors continue to absorb.
        </Callout>

        {/* Section 7 */}
        <SectionAnchor id="regulation" />
        <H2>7. The regulatory current is one-way</H2>
        <Body>
          The direction of cold-chain regulation is unambiguous, even when timelines slip: toward more traceability, more documentation, and more accountability for the condition of goods in transit. Exporters who build the capability early will find compliance a by-product rather than a scramble.
        </Body>

        <H3>7.1 FSMA 204 in the United States</H3>
        <Body>
          The FDA's Food Traceability Rule (Section 204 of FSMA) requires entities handling foods on the Food Traceability List to capture Key Data Elements at Critical Tracking Events and to produce records to the FDA within 24 hours of a request. The compliance deadline was extended in 2025, from January 2026 to July 2028, with Congress directing non-enforcement before that date. But, crucially, the requirements themselves are unchanged. As one legal summary put it bluntly: covered entities should not treat the extension as a reprieve.
        </Body>
        <p className="font-sans text-[12px] text-suply-black/35 mb-5 italic">Source: FDA / Federal Register (2025); Global Cold Chain Alliance (2025); Reliamag and Barley Snyder legal analyses (2025-26).</p>

        <H3>7.2 EU GDP and the global pattern</H3>
        <Body>
          In pharma, EU Good Distribution Practice already mandates validated, documented temperature control end to end. Across food and biologics alike, the pattern repeats in every major market: China and India are expanding temperature-validation requirements across export and immunisation supply chains; buyers in the EU and China impose appearance and residue standards that amount to private regulation. The common thread is documented proof of condition and custody, exactly the evidence most monitoring fails to produce.
        </Body>
        <Callout>
          The strategic read: regulation is converging on the same thing claims and trading relationships already demand, a continuous, attributable, shareable record of what happened to each shipment. <strong>Build that capability for commercial reasons and compliance comes largely for free.</strong> Build it for compliance alone and you miss most of its value.
        </Callout>

        {/* Section 8 */}
        <SectionAnchor id="relationship" />
        <H2>8. The relationship dividend</H2>
        <Body>
          There is a benefit to getting this right that rarely appears in a market-sizing report, because it does not show up neatly in a loss tally. It is, in our experience, often the largest benefit of all: the protection of the trading relationship.
        </Body>
        <Body>
          When a load arrives compromised, the exporter has their account, the carrier has theirs, and the buyer has theirs. Across a language barrier, say a Peruvian exporter and a buyer in China, or a Kenyan grower and a European importer, those competing accounts harden into suspicion, even when no one is acting in bad faith. The cargo loss is recoverable. The trust, once lost, often is not.
        </Body>
        <Body>
          This is where a neutral, shared source of truth changes the game. When both parties look at the same evidenced account of what happened, where, when and why, and each can read it in their own language, there is nothing to dispute. The conversation shifts from 'whose fault is this' to 'here is what happened, let us deal with it.' A loss stays a loss instead of becoming the end of a relationship.
        </Body>
        <Callout>
          Our position: the next generation of cold-chain technology will be judged not only on how much spoilage it prevents, but on how many trading relationships it preserves. A shared, neutral, multilingual record of the truth is <strong>infrastructure for trust</strong>, and trust is the scarcest resource in cross-border perishable trade.
        </Callout>

        {/* Section 9 */}
        <SectionAnchor id="action" />
        <H2>9. What exporters can do now</H2>
        <Body>
          This report is diagnostic, not promotional, so we close with action rather than a pitch. Regardless of which technologies a company adopts, the following moves, in our considered view, separate the exporters who will reduce losses over the next few years from those who will keep absorbing them.
        </Body>

        <ol className="space-y-5 mb-10">
          {[
            ["Assess honestly where you are.", "Map your current monitoring against the five questions: what, why, where, who's responsible, who pays. Most exporters discover they can answer one, partially."],
            ["Stop rationing coverage.", "If monitoring goes only on 'important' loads, you are blind on the one that fails, and you never know in advance which that is. Density beats selectivity."],
            ["Measure movement, not just condition.", "Insist on the ability to tie any excursion to a leg, a milestone and a custodian. Condition without location is a number without meaning."],
            ["Treat evidence as a commercial asset.", "Build the habit of capturing a continuous, attributable record on every shipment, because it is what gets claims paid, satisfies regulators, and protects relationships."],
            ["Invest in intelligence, not just sensors.", "The competitive edge of the next decade is interpretation: systems that understand and explain, not just devices that record. Plan for the device to become a commodity."],
            ["Make the truth shareable, and multilingual.", "Ensure the record of what happened can be read and trusted by every party to the trade, in their own language. It is the cheapest relationship insurance available."],
          ].map(([title, body], i) => (
            <li key={i} className="flex gap-5">
              <span className="font-display font-extrabold text-[22px] text-suply-black/15 leading-none mt-0.5 shrink-0 w-6">{i + 1}</span>
              <div>
                <p className="font-sans font-semibold text-[15px] text-suply-black leading-[1.5] mb-1">{title}</p>
                <p className="font-sans text-[14px] text-suply-black/60 leading-[1.75]">{body}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="font-sans text-[15px] text-suply-black/70 leading-[1.8] mb-5 italic">
          None of this requires waiting for a perfect future technology. The data exists; the gap is in turning it into understanding. That gap is closing fast, and the exporters who lean into it will define the next era of condition-critical trade.
        </p>

        {/* About Suply */}
        <SectionAnchor id="about-suply" />
        <div className="bg-suply-black rounded-[16px] px-8 py-10 mt-16 mb-8">
          <p className="font-sans text-[11px] uppercase tracking-[0.14em] text-suply-white/35 mb-4">About Suply</p>
          <p className="font-sans text-[15px] text-suply-white/75 leading-[1.8] mb-6">
            Suply builds intelligence for condition-critical trade. We started where the pain is sharpest, with perishable exporters watching loads arrive damaged and no way to say what happened, and built a system designed to answer the five questions on every shipment: what, why, where, who is responsible, and who gets paid. Our approach inverts the conventional model: instead of an expensive, rationed device, we put a trivial, safe, globally connected sensing layer on every shipment, and concentrate the intelligence in the layer above, where movement and condition are understood together.
          </p>
          <p className="font-sans text-[15px] text-suply-white/75 leading-[1.8] mb-8">
            Today that means cold-chain monitoring exporters can act on. Where it is going is larger: the evidence layer that lets condition-critical goods move on trust, with claims and settlement built in. Every shipment is a mission. We make sure you know how it went, and can prove it.
          </p>
          <a href="/assessment" className="inline-flex items-center gap-2 bg-suply-white text-suply-black font-sans font-semibold text-[14px] px-6 py-3 rounded-[10px] hover:bg-suply-white/90 transition-colors">
            Take the free cold chain assessment →
          </a>
        </div>

        {/* Method note */}
        <div className="border-t border-black/[0.08] pt-8 mt-4">
          <p className="font-sans text-[12px] font-semibold text-suply-black/40 uppercase tracking-[0.1em] mb-3">A note on method and sources</p>
          <p className="font-sans text-[13px] text-suply-black/40 leading-[1.75]">
            This report combines published data with Suply's own field assessment. Published figures covering market sizes, loss statistics, claim data, regulatory detail and technology-adoption trends are drawn from the FAO, the WHO, the FDA and Federal Register, peer-reviewed literature, market researchers (including Precedence Research, GM Insights, Straits Research, Future Market Insights and The Business Research Company), insurers and specialist claims handlers, and logistics-industry analysts, published across 2024-2026 and attributed at the point of use. Where market estimates differ, we present ranges rather than a single figure.
          </p>
          <p className="font-sans text-[13px] text-suply-black/40 leading-[1.75] mt-3">
            Statements identified as Suply's assessment, view or field observation reflect patterns we see in our work with exporters and are offered as informed judgment, not as audited measurements. We have kept the two categories distinct throughout so that readers can weigh each appropriately.
          </p>
        </div>

      </main>

      {/* Footer */}
      <footer className="bg-suply-off-white border-t border-black/[0.07] px-6 py-10">
        <div className="max-w-[780px] mx-auto flex flex-wrap gap-6 items-center justify-between">
          <p className="font-sans text-[13px] text-suply-black/40">© {new Date().getFullYear()} Suply Ltd · London / New York</p>
          <div className="flex flex-wrap gap-6">
            <a href="/" className="font-sans text-[13px] text-suply-black/50 hover:text-suply-black transition-colors">Home</a>
            <a href="/assessment" className="font-sans text-[13px] text-suply-black/50 hover:text-suply-black transition-colors">Free assessment</a>
            <a href="/calculator" className="font-sans text-[13px] text-suply-black/50 hover:text-suply-black transition-colors">Savings calculator</a>
            <a href="mailto:hello@suply.ai" className="font-sans text-[13px] text-suply-black/50 hover:text-suply-black transition-colors">hello@suply.ai</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
