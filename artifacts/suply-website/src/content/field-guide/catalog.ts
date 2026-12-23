/**
 * The Field guide: Suply's articles for importers, exporters and the people who
 * move perishable goods, at /field-guide. The articles are undated and arranged
 * by topic, in the order given here. Nothing is sorted by date.
 *
 * Each article's text lives in ./articles/<slug>.md, exactly as written, with its
 * subsections as `##` headings. This file holds what the rest of the site needs
 * without reading those files: where each article sits, its title and the short
 * description used in search results, link previews and the guide's index. It is
 * plain TypeScript because the prerender reads it, through routeMeta, outside Vite.
 *
 * To add a batch: put each article's text in ./articles/<slug>.md, then add the
 * article to the topic it belongs to below, or add a topic. The build stops if an
 * article is listed here without a text file, or the other way round.
 */

export const FIELD_GUIDE_PATH = "/field-guide";

export interface GuideArticle {
  slug: string;
  title: string;
  /** About 150 characters, in the article's own words: search results, link previews and the index. */
  description: string;
}

export interface GuideTopic {
  /** The topic's anchor on the index page. */
  id: string;
  title: string;
  articles: GuideArticle[];
}

/** The guide's introduction, from the first batch's preface. */
export const FIELD_GUIDE_INTRO = {
  title: "Where perishable shipments lose money",
  lead: "A buyer can be right about damaged fruit and wrong about the size of a deduction. A ship can arrive early and leave an importer with a storage bill. A few missing stems can cost a flower supplier an entire retail order.",
  body: "Each article starts with a commercial decision. The question running through the collection is what the people involved could have known in time to change the result.",
  audience: "articles from Suply for importers, exporters and the people who move perishable goods.",
  note: "The scenarios and calculations are illustrative. Links in each article lead to industry reporting, technical guidance or descriptions of specific services.",
};

export const FIELD_GUIDE_TOPICS: GuideTopic[] = [
  {
    id: "deductions-and-claims",
    title: "Buyer deductions, quality disputes and claims",
    articles: [
      {
        slug: "was-the-deduction-fair",
        title: "The fruit was damaged. Was the deduction fair?",
        description:
          "A photograph can show that the peaches went wrong. It takes different records to explain why the buyer paid €4,800 less. Follow the cartons through the sale.",
      },
      {
        slug: "first-ten-minutes-at-the-loading-bay",
        title: "How the first ten minutes at the loading bay can change a claim",
        description:
          "Wet cartons on the nearest pallet of grapes. Clear the floor too fast and you keep the fruit but lose the pattern. Give one person the job of preserving it.",
      },
      {
        slug: "we-sold-it-fob",
        title: "We sold it FOB. Why are we still getting the phone call?",
        description:
          "The buyer booked the vessel. Three weeks later it asks for a credit on yellow bananas. Why the exporter’s records still matter after an FOB sale.",
      },
      {
        slug: "weak-market-or-quality-problem",
        title: "A weak market can look remarkably like a quality problem",
        description:
          "The account of sales shows €10 a carton against €14 expected, and one word: condition. How to separate a weak market from a quality problem before settling.",
      },
      {
        slug: "when-the-cargo-claim-clock-starts",
        title: "How the clock starts on a cargo claim before you know the loss",
        description:
          "Soft fruit reported on Friday, documents opened on Monday. Notice of damage may be needed long before the loss is known. Protect the position while you count.",
      },
    ],
  },
  {
    id: "fresh-produce",
    title: "Fresh produce from harvest to sale",
    articles: [
      {
        slug: "bananas-longest-voyage-el-nino",
        title: "Which bananas can handle the longest voyage during El Niño?",
        description:
          "Two buyers for the same week’s cut in Ecuador, one at the end of a longer voyage. After difficult weather, which lots have the green life to make it?",
      },
      {
        slug: "blueberry-complaint-picking-day",
        title: "A blueberry complaint that follows the picking day",
        description:
          "Leaking punnets in three containers of Peruvian blueberries, on two vessels. Put the packing lists side by side and the complaint follows one picking day.",
      },
      {
        slug: "ready-to-eat-avocado-cost",
        title: "What does a ready-to-eat avocado really cost?",
        description:
          "£8.60 a carton beats £9.10, until you count the avocados ready for Thursday’s order. How to cost the cartons that actually make the programme.",
      },
      {
        slug: "mangoes-to-europe-first",
        title: "The longer drive that gets mangoes to Europe first",
        description:
          "Nine hours to one port, twelve to the other. For mangoes from Côte d’Ivoire, price the extra road time against the cost of missing the earlier ship.",
      },
      {
        slug: "cherries-reach-the-same-market",
        title: "When three ships’ worth of cherries reach the same market together",
        description:
          "Three sailings of Chilean cherries, booked to spread deliveries into China, arrive in the same few days. Count the cartons competing for each sale.",
      },
    ],
  },
  {
    id: "cut-flowers",
    title: "Cut flowers and retail bouquets",
    articles: [
      {
        slug: "roses-landed-on-time",
        title: "The roses landed on time. The florist bought from someone else.",
        description:
          "The aircraft landed at 4.40 am. The florist placed a replacement order at 9. Put the order book beside the flight schedule and measure the value of a call.",
      },
      {
        slug: "orchids-looked-fine-at-the-airport",
        title: "The orchids looked fine at the airport",
        description:
          "Pristine boxes at the airport, dropped blooms at the wedding. With cut orchids, the investigation starts with the name on the stem and on the booking.",
      },
      {
        slug: "roses-by-sea",
        title: "Which roses can afford to go by sea?",
        description:
          "Ocean freight saves money per stem, but the roses still have to last in someone’s home. Test variety by variety and cost the route per stem that passes.",
      },
      {
        slug: "one-missing-flower-4000-bouquets",
        title: "How one missing flower can hold up an order for 4,000 bouquets",
        description:
          "Roses ready, foliage ready, half the chrysanthemums waiting for a flight. The smallest number decides how many of the 4,000 bouquets can ship.",
      },
      {
        slug: "last-space-on-tonights-flight",
        title: "Which flower order gets the last space on tonight’s flight?",
        description:
          "Room for one more pallet out of Nairobi, three flower orders and twenty minutes to decide. Compare what waiting would cost each order, not the invoice size.",
      },
    ],
  },
  {
    id: "reefers-and-ocean-freight",
    title: "Refrigerated containers and ocean freight",
    articles: [
      {
        slug: "did-your-container-sail",
        title: "The ship has sailed. Did your container go with it?",
        description:
          "The connecting vessel left on time, and nobody can find the load confirmation for your container. A ship’s departure and a box’s loading are separate facts.",
      },
      {
        slug: "three-temperatures-one-reefer",
        title: "Why three temperatures can all be right inside one reefer",
        description:
          "Supply air, a carton sensor and a pulp check disagree. Before choosing which to believe, establish what each instrument measured, when and where.",
      },
      {
        slug: "same-corner-of-every-container",
        title: "When the same corner of every container loses money",
        description:
          "Soft fruit near the doors of several reefers, two months after a carton change. Map the pallet positions at unloading, then test the packaging theory fairly.",
      },
      {
        slug: "did-the-frozen-shrimp-thaw",
        title: "Did the frozen shrimp actually thaw?",
        description:
          "A device near the doors recorded a sharp rise during a transfer. The buyer wants a yes or no. Preserve the distinction between an alarm and a finding.",
      },
      {
        slug: "early-ship-storage-bill",
        title: "How an early ship can leave an importer with a storage bill",
        description:
          "The vessel is five days early and the cold store has no space. Put four calendars together and price the alternatives at the time of the decision.",
      },
    ],
  },
  {
    id: "air-cargo-and-charges",
    title: "Air cargo, freight bills and port charges",
    articles: [
      {
        slug: "one-air-waybill-two-flights",
        title: "One air waybill, two flights and a missing delivery",
        description:
          "Four of six pallets of herbs reach Miami on the booked flight. Before the driver leaves, find out which four landed and which orders they can complete.",
      },
      {
        slug: "direct-flight-salmon-exporter",
        title: "What is a direct flight worth to a salmon exporter?",
        description:
          "A direct flight costs US$0.45 more per kilogram, so on a 2,000 kg salmon order it must protect US$900 a shipment. How to find the break-even point.",
      },
      {
        slug: "air-freight-on-empty-space",
        title: "Are you paying air freight on empty space?",
        description:
          "The asparagus weighs what the exporter declared, yet the airline invoice is 200 kg higher. Rebuild the chargeable weight from the outside of the box.",
      },
      {
        slug: "one-bill-of-lading-seven-charges",
        title: "One bill of lading, eight containers and seven charges to question",
        description:
          "A €65 documentation fee on each of eight containers, when the agreement says €65 per bill of lading. The rate was right. The unit was wrong.",
      },
      {
        slug: "empty-container-back-on-tuesday",
        title: "The empty container was back on Tuesday. Why are we paying until Friday?",
        description:
          "The haulier says the empty reefer went back on Tuesday. The carrier counts equipment time through Friday. Read the agreement, then find the depot’s record.",
      },
    ],
  },
  {
    id: "carrier-performance",
    title: "Carrier performance, AI agents and financial returns",
    articles: [
      {
        slug: "paying-extra-for-a-reliable-sailing",
        title: "How much extra would you pay for a reliable sailing?",
        description:
          "Wind interrupts operations at Cape Town and services arrive late. Separate the disruption from each carrier’s response, then take a price into the meeting.",
      },
      {
        slug: "temperature-alert-arrived-on-friday",
        title: "A temperature alert arrived on Friday. The heat happened on Tuesday.",
        description:
          "A warm reading arrives as the container nears port, but the heat happened days earlier. Keep three times on the record: measured, received and acted on.",
      },
      {
        slug: "ai-agent-reefer-power-bill",
        title: "What should an AI agent do about a suspicious reefer power bill?",
        description:
          "The container left on Thursday. The power bill runs through Saturday. Give an AI agent a job it can finish and show the reviewer the €170 in question.",
      },
      {
        slug: "is-everybody-missing-the-connection",
        title: "Is everybody missing the connection, or just us?",
        description:
          "A mango exporter misses a weekly connection twice in a month. The service, the trucks or the whole port? Choose a comparison that could change your mind.",
      },
      {
        slug: "would-you-renew-the-service",
        title: "Would you renew the service if you had to show the money?",
        description:
          "600 shipments monitored, 43 problems investigated, 12 claims prepared. Then the finance director asks which amounts appear in the accounts.",
      },
    ],
  },
];

export interface GuideEntry extends GuideArticle {
  path: string;
  topic: GuideTopic;
}

export const guidePath = (slug: string) => `${FIELD_GUIDE_PATH}/${slug}`;

/** Every article in the guide's order, each with its topic. */
export const GUIDE_ARTICLES: GuideEntry[] = FIELD_GUIDE_TOPICS.flatMap((topic) =>
  topic.articles.map((a) => ({ ...a, path: guidePath(a.slug), topic })),
);

export const guideArticle = (slug: string): GuideEntry | undefined => GUIDE_ARTICLES.find((a) => a.slug === slug);
