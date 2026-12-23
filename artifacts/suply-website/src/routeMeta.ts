import { assetUrl, pageUrl, TAGLINE } from "./seo/site";
import { FIELD_GUIDE_PATH, GUIDE_ARTICLES } from "./content/field-guide/catalog";

/**
 * Every public page's metadata, in one place: the prerender writes it into each
 * page's <head>, RouteHead keeps it in step as visitors move around, and the
 * sitemap, llms.txt and structured data are built from it.
 *
 * Each page carries the site's message, "Protect your cargo. Recover your
 * margin.": on its share card always, and in the title or description where it
 * reads naturally. Titles and descriptions are written for the people who search
 * for thermographs, temperature data loggers and trackers, and show them what
 * Suply does beyond the readings.
 */

export type PageType = "WebPage" | "FAQPage" | "AboutPage" | "CollectionPage" | "Report" | "Article";

export interface RouteMeta {
  /** The page's short name, for breadcrumbs and llms.txt. */
  name: string;
  title: string;
  description: string;
  canonical: string;
  lang: "en" | "es";
  ogTitle: string;
  ogDescription: string;
  ogUrl: string;
  ogLocale: string;
  /** Absolute URL of the page's share card (1200×630). */
  ogImage: string;
  /** What alt text the share card needs: it always carries the site's message. */
  ogImageAlt: string;
  ogType: "website" | "article";
  noIndex?: boolean;
  /** The page's main purpose, for its structured data. */
  type: PageType;
  /** Where it sits in the site, for breadcrumbs: the parent's path. Home pages have none. */
  parent?: string;
  hreflang?: { lang: string; href: string }[];
}

type Lang = "en" | "es";

interface PageDef {
  name: string;
  title: string;
  description: string;
  /** Defaults to the title. */
  ogTitle?: string;
  /** Defaults to the description. */
  ogDescription?: string;
  /** A share card under /og/, without its extension. Defaults to the site card for the language. */
  card?: string;
  noIndex?: boolean;
  type?: PageType;
  ogType?: "website" | "article";
  parent?: string;
}

const LOCALE: Record<Lang, string> = { en: "en_GB", es: "es_ES" };

/** A page, and its version in the other language where there is one. */
function page(path: string, lang: Lang, d: PageDef, alt?: string): [string, RouteMeta] {
  const url = pageUrl(path);
  const en = lang === "en" ? path : alt;
  const es = lang === "es" ? path : alt;
  return [
    path,
    {
      name: d.name,
      title: d.title,
      description: d.description,
      canonical: url,
      lang,
      ogTitle: d.ogTitle ?? d.title,
      ogDescription: d.ogDescription ?? d.description,
      ogUrl: url,
      ogLocale: LOCALE[lang],
      ogImage: assetUrl(`/og/${d.card ?? (lang === "es" ? "site-es" : "site")}.jpg`),
      ogImageAlt: `Suply: ${TAGLINE[lang]}`,
      ogType: d.ogType ?? "website",
      noIndex: d.noIndex,
      type: d.type ?? "WebPage",
      parent: d.parent ?? (path === "/" || path === "/es" ? undefined : lang === "es" ? "/es" : "/"),
      ...(en && es
        ? {
            hreflang: [
              { lang: "en", href: pageUrl(en) },
              { lang: "es", href: pageUrl(es) },
              { lang: "x-default", href: pageUrl(en) },
            ],
          }
        : {}),
    },
  ];
}

/** The same page in English and Spanish. */
function pair(enPath: string, esPath: string, en: PageDef, es: PageDef): [string, RouteMeta][] {
  return [page(enPath, "en", en, esPath), page(esPath, "es", es, enPath)];
}

const pilot = (n: 2 | 5 | 10) =>
  pair(
    `/pilot/${n}`,
    `/es/pilot/${n}`,
    {
      name: `${n}-shipment pilot`,
      title: `Your ${n}-device air-freight pilot | Suply`,
      description: `Confirm delivery of your ${n}-device Suply air-freight pilot: two complete shipments with end-to-end visibility and excursion intelligence.`,
      noIndex: true,
    },
    {
      name: `Piloto de ${n} envíos`,
      title: `Su piloto de carga aérea con ${n} dispositivos | Suply`,
      description: `Confirme la entrega de su piloto de carga aérea con ${n} dispositivos: dos envíos completos con visibilidad de principio a fin.`,
      noIndex: true,
    },
  );

export const routeMeta: Record<string, RouteMeta> = Object.fromEntries([
  ...pair(
    "/",
    "/es",
    {
      name: "Home",
      title: `Suply | ${TAGLINE.en}`,
      description: `${TAGLINE.en} More than a thermograph: real-time temperature evidence from inside every shipment to stop losses, win claims and cut fees.`,
      ogDescription:
        "Every shipment makes you smarter. Our device inside each one gives you the evidence your carriers hoped you'd never have, so you can settle disputes, catch hidden charges and negotiate rates on your terms.",
      card: "home",
    },
    {
      name: "Inicio",
      title: `Suply | ${TAGLINE.es}`,
      description: `${TAGLINE.es} Más que un termógrafo: evidencia en tiempo real desde cada envío para evitar pérdidas, ganar reclamos y reducir cargos.`,
      ogDescription:
        "Cada envío lo hace más inteligente. Nuestro dispositivo dentro de cada uno le da la evidencia que sus transportistas esperaban que nunca tuviera, para que resuelva disputas, detecte cargos ocultos y negocie tarifas en sus propios términos.",
      card: "home-es",
    },
  ),
  ...pair(
    "/outcomes",
    "/es/outcomes",
    {
      name: "Outcomes",
      title: "Recover cargo claims, deductions and freight fees | Suply",
      description:
        "Others sell a thermograph and a graph. Suply protects your cargo and recovers your margin: claims, buyer deductions, demurrage, freight overcharges and more.",
      ogTitle: "Others give you a graph. We get your margin back. | Suply",
      card: "outcomes",
    },
    {
      name: "Resultados",
      title: "Recupere reclamos, descuentos y cargos de flete | Suply",
      description:
        "Otros venden un termógrafo y un gráfico. Suply protege su carga y recupera su margen: reclamos, descuentos del comprador, demoras, sobrecargos de flete y más.",
      ogTitle: "Otros le dan un gráfico. Nosotros recuperamos su margen. | Suply",
      card: "outcomes-es",
    },
  ),
  ...pair(
    "/devices",
    "/es/devices",
    {
      name: "Devices",
      title: "Pulse and Echo: Suply's shipment monitoring devices | Suply",
      description:
        "Pulse connects over 4G with 2G fallback, even inside a container, for ocean. Echo is picked up by 145 million Bluetooth gateways, for air. Protect your cargo. Recover your margin.",
    },
    {
      name: "Dispositivos",
      title: "Pulse y Echo: los dispositivos de monitoreo de Suply | Suply",
      description:
        "Pulse se conecta por 4G con respaldo 2G, incluso dentro de un contenedor, para marítimo. Echo lo detectan 145 millones de gateways Bluetooth, para aéreo. Proteja su carga. Recupere su margen.",
    },
  ),
  ...pair(
    "/how-it-works",
    "/es/how-it-works",
    {
      name: "How it works",
      title: "How it works: from readings to recovered margin | Suply",
      description:
        "How Suply turns temperature and humidity readings from inside each shipment into warnings, claim packs and money back. Protect your cargo. Recover your margin.",
      card: "how-it-works",
    },
    {
      name: "Cómo funciona",
      title: "Cómo funciona: de las lecturas al margen recuperado | Suply",
      description:
        "Cómo Suply convierte las lecturas de temperatura y humedad de cada envío en alertas, reclamos y dinero recuperado. Proteja su carga. Recupere su margen.",
      card: "how-it-works-es",
    },
  ),
  ...pair(
    "/data-loggers-vs-cold-chain-intelligence",
    "/es/data-loggers-vs-cold-chain-intelligence",
    {
      name: "Thermographs and data loggers compared",
      title: "Thermographs, data loggers and trackers compared | Suply",
      description:
        "Comparing loggers from Sensitech, Tive, DeltaTrak or Xsense? See what a thermograph gives you, what a tracker adds, and how Suply also recovers your margin.",
      ogTitle: "A logger gives you a graph. Suply gets your margin back.",
      ogDescription:
        "A logger gives you a graph. A tracker, a map if you're lucky. Suply finds where your margin leaks, in real time, and gives you the evidence to get it back.",
      card: "compare",
    },
    {
      name: "Termógrafos y registradores comparados",
      title: "Termógrafos, registradores y rastreadores comparados | Suply",
      description:
        "¿Compara registradores de Sensitech, Tive, DeltaTrak o Xsense? Vea qué le da un termógrafo, qué agrega un rastreador y cómo Suply además recupera su margen.",
      ogTitle: "Un registrador le da un gráfico. Suply recupera su margen.",
      ogDescription:
        "Un registrador le da un gráfico. Un rastreador, un mapa si tiene suerte. Suply encuentra en tiempo real dónde se escapa su margen y le da la evidencia para recuperarlo.",
      card: "compare-es",
    },
  ),
  ...pair(
    "/faq",
    "/es/faq",
    {
      name: "FAQ",
      title: "FAQ: cold chain monitoring, claims and evidence | Suply",
      description:
        "How Suply differs from a thermograph or tracker, coverage at sea and in the air, the evidence you get back, pricing, data ownership and API access.",
      type: "FAQPage",
      card: "faq",
    },
    {
      name: "Preguntas frecuentes",
      title: "Preguntas frecuentes: monitoreo, reclamos y evidencia | Suply",
      description:
        "En qué se diferencia Suply de un termógrafo o rastreador, la cobertura en mar y aire, la evidencia que recibe, precios, propiedad de los datos y acceso por API.",
      type: "FAQPage",
      card: "faq-es",
    },
  ),
  ...pair(
    "/el-nino",
    "/es/el-nino",
    {
      name: "El Niño 2026–27 briefing",
      title: "El Niño 2026–27: what it means for fruit exports | Suply",
      description:
        "What the strongest El Niño since 1950 does to fruit before and after loading, country by country, and what improves the outcome. Protect your cargo. Recover your margin.",
      ogTitle: "El Niño doesn’t stop at the farm gate | Suply",
      type: "Report",
      ogType: "article",
      card: "el-nino",
    },
    {
      name: "Informe El Niño 2026–27",
      title: "El Niño 2026–27 y la fruta de exportación | Suply",
      description:
        "Qué le hace El Niño más fuerte desde 1950 a la fruta antes y después de la carga, país por país, y qué mejora el resultado. Proteja su carga. Recupere su margen.",
      ogTitle: "El Niño no se queda en el campo | Suply",
      type: "Report",
      ogType: "article",
      card: "el-nino-es",
    },
  ),
  ...pair(
    "/collective-intelligence",
    "/es/collective-intelligence",
    {
      name: "Collective Intelligence",
      title: "Collective Intelligence: learn from every shipment | Suply",
      description:
        "Suply combines global events, environmental conditions and what its shipment network learns, to spot risk early and recommend what to do for each shipment. Protect your cargo. Recover your margin.",
      ogTitle: "Individually informed. Collectively stronger. | Suply",
      card: "collective-intelligence",
    },
    {
      name: "Inteligencia Colectiva",
      title: "Inteligencia Colectiva: aprenda de cada envío | Suply",
      description:
        "Suply combina eventos globales, condiciones ambientales y lo que aprende su red de envíos para detectar riesgos a tiempo y recomendar qué hacer con cada envío. Proteja su carga. Recupere su margen.",
      ogTitle: "Información individual. Fuerza colectiva. | Suply",
      card: "collective-intelligence-es",
    },
  ),
  ...pair(
    "/stay-connected",
    "/es/stay-connected",
    {
      name: "Stay connected",
      title: "Stay connected to every shipment | Suply",
      description:
        "How shipment data reaches Suply: automatic coverage along the route, collection with the mobile app, and what each device keeps while out of range.",
    },
    {
      name: "Manténgase conectado",
      title: "Manténgase conectado a cada envío | Suply",
      description:
        "Cómo llegan los datos de envío a Suply: cobertura automática en la ruta, recolección con la app móvil y lo que guarda cada dispositivo sin cobertura.",
    },
  ),
  page("/calculator", "en", {
    name: "Savings calculator",
    title: "Cold chain savings calculator: where your margin leaks | Suply",
    description:
      "See where Suply protects margin in your shipments: claims, buyer deductions, staff time, demurrage, freight overcharges and carrier rates. Use your own numbers.",
    ogTitle: "Where the savings are in your shipments | Suply",
    card: "calculator",
  }),
  page("/carriers", "en", {
    name: "Carriers",
    title: "Works with 195+ ocean lines, airlines and couriers | Suply",
    description:
      "Suply works with 195+ carriers: 40 ocean lines, 40 cargo airlines, 71 passenger airlines and 44 couriers. No carrier approval needed. Search the full list.",
    type: "CollectionPage",
    card: "carriers",
  }),
  // The Field guide: its index, then each article in the guide's order (content/field-guide/catalog.ts).
  page(FIELD_GUIDE_PATH, "en", {
    name: "Field guide",
    title: "Field guide: where perishable shipments lose money | Suply",
    description:
      "Articles for importers, exporters and the people who move perishable goods, from buyer deductions to reefer bills. Protect your cargo. Recover your margin.",
    type: "CollectionPage",
    card: "field-guide",
  }),
  ...GUIDE_ARTICLES.map((a) =>
    page(a.path, "en", {
      name: a.title,
      title: `${a.title} | Suply`,
      description: a.description,
      type: "Article",
      ogType: "article",
      card: "field-guide",
      parent: FIELD_GUIDE_PATH,
    }),
  ),
  page("/cold-chain-2027", "en", {
    name: "The State of the Cold Chain 2027",
    title: "The State of the Cold Chain 2027: outlook for exporters | Suply",
    description:
      "The temperature was right. The payment was short. Suply's 2027 outlook for exporters: El Niño, African trade, earlier arrivals and what to pay for.",
    type: "Report",
    ogType: "article",
    card: "report-2027",
  }),
  page("/cold-chain-2026", "en", {
    name: "The State of Cold Chain 2026",
    title: "The State of Cold Chain 2026: industry report | Suply",
    description:
      "Why the world still can't say what happened to its most valuable shipments. Suply's report on risk, loss, technology and intelligence in the global cold chain.",
    type: "Report",
    ogType: "article",
    card: "report",
  }),
  page("/partners", "en", {
    name: "Partners",
    title: "Founding partners: help shippers recover their margin | Suply",
    description:
      "Help exporters and importers protect their cargo and recover their margin. Introduce them to Suply and earn recurring income on eligible paid shipments.",
    card: "partners",
  }),
  page("/assessment", "en", {
    name: "Cold chain assessment",
    title: "Cold chain maturity assessment: free diagnostic | Suply",
    description:
      "A free diagnostic for exporters and importers: see how your cold chain monitoring performs, and where losses get absorbed instead of recovered.",
  }),
  page("/sustainability", "en", {
    name: "Sustainability",
    title: "Sustainability: the greenest shipment doesn't spoil | Suply",
    description:
      "The greenest shipment is the one that doesn't spoil. How Suply helps prevent cold chain waste, the largest sustainability lever in global trade.",
  }),
  page("/trust", "en", {
    name: "Trust and security",
    title: "Trust and security | Suply",
    description:
      "Suply's security practices, compliance status and data ownership policy. SOC 2 Type 2 in progress. GDPR compliant. Your shipment data is always yours.",
    type: "AboutPage",
  }),
  page("/terms", "en", {
    name: "Terms and conditions",
    title: "Terms and conditions | Suply",
    description: "The terms and conditions governing use of the Suply platform, device ownership and limitation of liability.",
  }),
  page("/privacy", "en", {
    name: "Privacy policy",
    title: "Privacy policy | Suply",
    description: "How Suply collects, uses and protects your personal data, and your rights under UK GDPR.",
  }),
  page("/cookies", "en", {
    name: "Cookie policy",
    title: "Cookie policy | Suply",
    description: "How Suply uses cookies, including strictly necessary, functional and analytics cookies, and how to manage your preferences.",
  }),
  page("/connectivity", "en", {
    name: "Route connectivity",
    title: "Route connectivity simulator | Suply",
    description: "See how readings reach Suply along global sea, air and road lanes, and the coverage on your own trade routes.",
  }),
  page("/scan", "en", {
    name: "Suply Echo app",
    title: "Download the Suply Echo app | Suply",
    description:
      "Download the Suply Echo app for Android or iOS. Scan shipment QR codes, collect readings over Bluetooth and send arrival reports.",
  }),
  page("/install/android", "en", {
    name: "Install on Android",
    title: "Install Suply Echo on Android | Suply",
    description: "Step-by-step guide to installing the official Suply Echo Android app, signed by Suply Ltd, by direct download.",
    parent: "/scan",
  }),
  ...pilot(2),
  ...pilot(5),
  ...pilot(10),
]);

/** The pages search engines should index, in a stable order. */
export const indexedRoutes = (): string[] => Object.keys(routeMeta).filter((r) => !routeMeta[r].noIndex);

/** A path's metadata, whether or not it ends in a slash. */
export function metaFor(path: string): RouteMeta | undefined {
  return routeMeta[path.replace(/\/+$/, "") || "/"];
}
