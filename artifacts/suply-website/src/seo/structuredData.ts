import { routeMeta, type RouteMeta } from "../routeMeta";
import { productGroup } from "../content/nav";
import { assetUrl, ORG_ID, pageUrl, SITE, TAGLINE, WEBSITE_ID } from "./site";

/**
 * The structured data the prerender writes into every public page: who Suply
 * is, the site, the page and where it sits. Search engines use it for the
 * knowledge panel and breadcrumbs; answer engines and agents use it to describe
 * Suply accurately. Pages add their own on top (FAQs, the carrier list, the
 * report), linked back to the organization by its @id.
 *
 * Everything here describes what the visible pages say. No prices.
 */

const LOGO_ID = `${SITE}/#logo`;

const DESCRIPTION =
  "Suply protects cargo and recovers margin for importers and exporters of perishable and high-value goods. " +
  "Its own device travels inside each shipment, recording temperature and humidity, and Suply follows the journey with carrier, vessel and flight data, " +
  "then turns that evidence into early warnings, cargo claims, answers to buyer deductions, demurrage and detention disputes, " +
  "freight-invoice audits and better carrier rates. More than a thermograph or data logger: the readings, and what they mean for your margin.";

const organization = {
  "@type": "Organization",
  "@id": ORG_ID,
  name: "Suply",
  legalName: "Suply Ltd",
  url: `${SITE}/`,
  logo: {
    "@type": "ImageObject",
    "@id": LOGO_ID,
    url: assetUrl("/suply-logo.png"),
    contentUrl: assetUrl("/suply-logo.png"),
    width: 512,
    height: 512,
    caption: "Suply",
  },
  image: { "@id": LOGO_ID },
  slogan: TAGLINE.en,
  description: DESCRIPTION,
  foundingDate: "2023",
  founders: [
    { "@type": "Person", name: "Barry Rollins", sameAs: ["https://www.linkedin.com/in/barryrollinssuply/"] },
    { "@type": "Person", name: "Simon Porter", sameAs: ["https://www.linkedin.com/in/simon-porter-7876351/"] },
  ],
  address: [
    {
      "@type": "PostalAddress",
      streetAddress: "20 Wenlock Road",
      addressLocality: "London",
      postalCode: "N1 7GU",
      addressCountry: "GB",
    },
    { "@type": "PostalAddress", addressLocality: "Copenhagen", addressCountry: "DK" },
    { "@type": "PostalAddress", addressLocality: "Nairobi", addressCountry: "KE" },
    { "@type": "PostalAddress", addressLocality: "Santiago", addressCountry: "CL" },
  ],
  email: "hello@suply.ai",
  contactPoint: {
    "@type": "ContactPoint",
    email: "hello@suply.ai",
    contactType: "sales",
    availableLanguage: ["English", "Spanish"],
  },
  areaServed: "Worldwide",
  knowsAbout: [
    "Cold chain monitoring",
    "Thermographs",
    "Temperature data loggers",
    "Real-time shipment trackers",
    "Temperature and humidity monitoring",
    "Reefer containers",
    "Perishable cargo",
    "Cargo claims",
    "Buyer deductions",
    "Demurrage and detention",
    "Freight audit",
    "Carrier performance",
    "Incoterms",
  ],
};

const website = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: `${SITE}/`,
  name: "Suply",
  description: TAGLINE.en,
  publisher: { "@id": ORG_ID },
  inLanguage: ["en", "es"],
};

/** What Suply does, as the outcomes the site sells, in the page's language. */
function service(lang: "en" | "es") {
  const outcomes = productGroup.links.filter((l) => l.href.startsWith("/outcomes#"));
  return {
    "@type": "Service",
    "@id": `${pageUrl(lang === "es" ? "/es" : "/")}#service`,
    name: lang === "es" ? "Suply: inteligencia de envíos" : "Suply shipment intelligence",
    serviceType:
      lang === "es"
        ? "Monitoreo de la cadena de frío y recuperación de reclamos de carga"
        : "Cold chain monitoring and cargo claims recovery",
    slogan: TAGLINE[lang],
    description:
      lang === "es"
        ? "Más que un termógrafo: lecturas de temperatura y humedad desde dentro de cada envío, y lo que significan para su margen. Suply protege su carga y recupera su margen."
        : "More than a thermograph: temperature and humidity readings from inside each shipment, and what they mean for your margin. Suply protects your cargo and recovers your margin.",
    provider: { "@id": ORG_ID },
    areaServed: "Worldwide",
    audience: {
      "@type": "BusinessAudience",
      audienceType:
        lang === "es"
          ? "Importadores y exportadores de productos perecederos y de alto valor"
          : "Importers and exporters of perishable and high-value goods",
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: lang === "es" ? "Resultados" : "Outcomes",
      url: pageUrl(lang === "es" ? "/es/outcomes" : "/outcomes"),
      itemListElement: outcomes.map((o) => ({
        "@type": "Service",
        name: o.label[lang],
        description: o.description?.[lang],
        url: `${pageUrl(lang === "es" && o.hrefEs ? o.hrefEs.split("#")[0] : o.href.split("#")[0])}#${o.href.split("#")[1]}`,
      })),
    },
  };
}

/** The trail from the home page down to this one. */
function trail(path: string): string[] {
  const chain: string[] = [];
  let at: string | undefined = path;
  while (at !== undefined && routeMeta[at] && !chain.includes(at)) {
    chain.unshift(at);
    at = routeMeta[at].parent;
  }
  return chain;
}

const PAGE_TYPE: Record<RouteMeta["type"], string> = {
  WebPage: "WebPage",
  // The page's own FAQPage, Report and Article entries carry those types; this one is the page.
  FAQPage: "WebPage",
  Report: "WebPage",
  Article: "WebPage",
  AboutPage: "AboutPage",
  CollectionPage: "CollectionPage",
};

/** The @graph for one route, or null for routes kept out of search. */
export function structuredDataFor(path: string): object | null {
  const m = routeMeta[path];
  if (!m || m.noIndex) return null;
  const url = m.canonical;
  const isHome = path === "/" || path === "/es";
  const crumbs = trail(path);

  const webPage: Record<string, unknown> = {
    "@type": PAGE_TYPE[m.type],
    "@id": `${url}#webpage`,
    url,
    name: m.title,
    description: m.description,
    inLanguage: m.lang,
    isPartOf: { "@id": WEBSITE_ID },
    publisher: { "@id": ORG_ID },
    primaryImageOfPage: { "@type": "ImageObject", url: m.ogImage, width: 1200, height: 630, caption: m.ogImageAlt },
  };
  if (isHome) webPage.about = { "@id": ORG_ID };
  if (isHome) webPage.mainEntity = { "@id": `${url}#service` };
  if (m.type === "Report" || m.type === "Article") webPage.mainEntity = { "@id": url };
  if (crumbs.length > 1) webPage.breadcrumb = { "@id": `${url}#breadcrumb` };

  const graph: object[] = [organization, website, webPage];
  if (crumbs.length > 1) {
    graph.push({
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: crumbs.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: routeMeta[p].name,
        item: routeMeta[p].canonical,
      })),
    });
  }
  if (isHome) graph.push(service(m.lang));

  return { "@context": "https://schema.org", "@graph": graph };
}
