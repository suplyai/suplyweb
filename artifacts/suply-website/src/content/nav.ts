/*
 * Site navigation: header mega-menus, footer columns and language pairs.
 * Descriptions are drawn from each page's own copy and SEO description.
 */
export type Lang = "en" | "es";
export type L = { en: string; es: string };

export type NavLink = {
  label: L;
  description?: L;
  href: string;
  /** Spanish counterpart, where the page has one. */
  hrefEs?: string;
};

export type NavFeature = {
  eyebrow: L;
  title: L;
  cta: L;
  href: string;
  hrefEs?: string;
  image: string;
};

export type NavGroup = {
  id: string;
  label: L;
  intro: L;
  links: NavLink[];
  feature?: NavFeature;
};

export type NavItem = NavGroup | (NavLink & { id: string });

export const isGroup = (item: NavItem): item is NavGroup => "links" in item;

export const LOGIN_URL = "https://suply.app/login";
export const CONTACT_EMAIL = "hello@suply.ai";

export const productGroup: NavGroup = {
  id: "product",
  label: { en: "Product", es: "Producto" },
  intro: {
    en: "Single-use devices, a global gateway network and intelligence that tells you what to do next.",
    es: "Dispositivos de un solo uso, una red global de gateways e inteligencia que te dice qué hacer después.",
  },
  links: [
    {
      label: { en: "How Suply works", es: "Cómo funciona Suply" },
      description: {
        en: "From a matchbox-sized device to an evidence-grade verdict.",
        es: "De un dispositivo del tamaño de una caja de fósforos a un veredicto con calidad de evidencia.",
      },
      href: "/how-it-works",
      hrefEs: "/es/how-it-works",
    },
    {
      label: { en: "Stay connected to every shipment", es: "Mantente conectado a cada envío" },
      description: {
        en: "Gateway coverage and app collection. No shipment data is lost.",
        es: "Cobertura de gateways y recogida por app. No se pierde ningún dato.",
      },
      href: "/stay-connected",
      hrefEs: "/es/stay-connected",
    },
    {
      label: { en: "Carrier compatibility", es: "Compatibilidad de transportistas" },
      description: {
        en: "Works with 195+ global carriers. No carrier approval required.",
        es: "Compatible con más de 195 transportistas. Sin aprobación previa.",
      },
      href: "/carriers",
    },
    {
      label: { en: "Route connectivity", es: "Conectividad de rutas" },
      description: {
        en: "Transmission coverage on your sea, air and road lanes.",
        es: "Cobertura de transmisión en tus rutas marítimas, aéreas y terrestres.",
      },
      href: "/connectivity",
    },
    {
      label: { en: "Data loggers vs cold chain intelligence", es: "Data loggers vs inteligencia de cadena de frío" },
      description: {
        en: "Cost, coverage and claims evidence, compared.",
        es: "Coste, cobertura y evidencia para reclamaciones, comparados.",
      },
      href: "/data-loggers-vs-cold-chain-intelligence",
      hrefEs: "/es/data-loggers-vs-cold-chain-intelligence",
    },
    {
      label: { en: "Get the app", es: "Descarga la app" },
      description: {
        en: "Scan shipments, collect data and send arrival reports.",
        es: "Escanea envíos, recoge datos y envía informes de llegada.",
      },
      href: "/scan",
    },
  ],
  feature: {
    eyebrow: { en: "The device", es: "El dispositivo" },
    title: { en: "Smaller than a matchbox. Built for the journey.", es: "Más pequeño que una caja de fósforos. Hecho para el viaje." },
    cta: { en: "See the device", es: "Ver el dispositivo" },
    href: "/#device",
    hrefEs: "/es#device",
    image: "/handecho.webp",
  },
};

export const resourcesGroup: NavGroup = {
  id: "resources",
  label: { en: "Resources", es: "Recursos" },
  intro: {
    en: "Reports, tools and answers for exporters, importers and their partners.",
    es: "Informes, herramientas y respuestas para exportadores, importadores y sus socios.",
  },
  links: [
    {
      label: { en: "State of Cold Chain 2026", es: "Estado de la cadena de frío 2026" },
      description: {
        en: "Why the next decade belongs to intelligence, not hardware.",
        es: "Por qué la próxima década pertenece a la inteligencia, no al hardware.",
      },
      href: "/cold-chain-2026",
    },
    {
      label: { en: "Cold chain assessment", es: "Evaluación de cadena de frío" },
      description: {
        en: "A free diagnostic of your monitoring and financial exposure.",
        es: "Un diagnóstico gratuito de tu monitorización y exposición financiera.",
      },
      href: "/assessment",
      hrefEs: "/assessment?lang=es",
    },
    {
      label: { en: "Savings calculator", es: "Calculadora de ahorros" },
      description: {
        en: "See where Suply finds value in your shipments.",
        es: "Descubre dónde Suply encuentra valor en tus envíos.",
      },
      href: "/calculator",
    },
    {
      label: { en: "FAQ", es: "Preguntas frecuentes" },
      description: {
        en: "Coverage, pricing, data ownership and AI-agent access.",
        es: "Cobertura, precios, propiedad de los datos y acceso para agentes de IA.",
      },
      href: "/faq",
      hrefEs: "/es/faq",
    },
    {
      label: { en: "App support", es: "Soporte de la app" },
      description: {
        en: "Getting started with the Suply Echo app.",
        es: "Primeros pasos con la app Suply Echo.",
      },
      href: "/echo-support",
    },
    {
      label: { en: "Gateway installation", es: "Instalación del gateway" },
      description: {
        en: "Set up a Suply Gateway at your facility.",
        es: "Instala un Suply Gateway en tus instalaciones.",
      },
      href: "https://suply.app/gateway-setup",
    },
  ],
  feature: {
    eyebrow: { en: "Industry report", es: "Informe del sector" },
    title: { en: "The State of Cold Chain 2026", es: "El estado de la cadena de frío 2026" },
    cta: { en: "Read the report", es: "Leer el informe" },
    href: "/cold-chain-2026",
    image: "/og-cold-chain-2026.jpg",
  },
};

export const companyGroup: NavGroup = {
  id: "company",
  label: { en: "Company", es: "Empresa" },
  intro: {
    en: "Cold chain, understood. Offices in London, Copenhagen, Nairobi and Santiago.",
    es: "Cadena de frío, comprendida. Oficinas en Londres, Copenhague, Nairobi y Santiago.",
  },
  links: [
    {
      label: { en: "Why we built Suply", es: "Por qué creamos Suply" },
      description: {
        en: "A note from our founders, Barry Rollins and Simon Porter.",
        es: "Una nota de nuestros fundadores, Barry Rollins y Simon Porter.",
      },
      href: "/#founders",
      hrefEs: "/es#founders",
    },
    {
      label: { en: "Partner Programme", es: "Programa de Socios" },
      description: {
        en: "Introduce exporters to Suply and earn recurring income.",
        es: "Presenta Suply a exportadores y obtén ingresos recurrentes.",
      },
      href: "/partners",
    },
    {
      label: { en: "Trust & security", es: "Confianza y seguridad" },
      description: {
        en: "Security practices, compliance and data ownership.",
        es: "Prácticas de seguridad, cumplimiento y propiedad de los datos.",
      },
      href: "/trust",
    },
    {
      label: { en: "Sustainability", es: "Sostenibilidad" },
      description: {
        en: "The greenest shipment is the one that doesn’t spoil.",
        es: "El envío más sostenible es el que no se echa a perder.",
      },
      href: "/sustainability",
    },
  ],
  feature: {
    eyebrow: { en: "Partner Programme", es: "Programa de Socios" },
    title: {
      en: "Help exporters reduce shipment losses and earn recurring income.",
      es: "Ayuda a los exportadores a reducir pérdidas y obtén ingresos recurrentes.",
    },
    cta: { en: "Become a partner", es: "Hazte socio" },
    href: "/partners",
    image: "/kenyafem.webp",
  },
};

export const mainNav: NavItem[] = [
  productGroup,
  resourcesGroup,
  companyGroup,
  {
    id: "ai",
    label: { en: "AI integration", es: "Integración con IA" },
    href: "/#ai-integration",
    hrefEs: "/es#ai-integration",
  },
  {
    id: "pricing",
    label: { en: "Pricing", es: "Precios" },
    href: "/#pricing",
    hrefEs: "/es#pricing",
  },
];

export const ui = {
  login: { en: "Log in", es: "Iniciar sesión" },
  talk: { en: "Talk to us", es: "Habla con nosotros" },
  menu: { en: "Menu", es: "Menú" },
  close: { en: "Close", es: "Cerrar" },
  skip: { en: "Skip to content", es: "Saltar al contenido" },
  language: { en: "Language", es: "Idioma" },
} as const;

/** English and Spanish versions of the same page. */
const LANG_PAIRS: [string, string][] = [
  ["/", "/es"],
  ["/how-it-works", "/es/how-it-works"],
  ["/faq", "/es/faq"],
  ["/stay-connected", "/es/stay-connected"],
  ["/data-loggers-vs-cold-chain-intelligence", "/es/data-loggers-vs-cold-chain-intelligence"],
  ["/pilot/2", "/es/pilot/2"],
  ["/pilot/5", "/es/pilot/5"],
  ["/pilot/10", "/es/pilot/10"],
];

/** The other-language version of a path, or null when there is none. */
export function counterpart(path: string, lang: Lang): string | null {
  const clean = path.replace(/\/+$/, "") || "/";
  if (clean === "/assessment") return lang === "en" ? "/assessment?lang=es" : "/assessment";
  for (const [en, es] of LANG_PAIRS) {
    if (lang === "en" && clean === en) return es;
    if (lang === "es" && clean === es) return en;
  }
  return null;
}

/** Remember an explicit language choice so the auto-redirect respects it. */
export function rememberLang(lang: Lang) {
  try {
    localStorage.setItem("suply-lang-v1", JSON.stringify({ lang, by: "user" }));
    localStorage.setItem("suply-lang-banner-v1", lang === "es" ? "accepted" : "dismissed");
  } catch {
    /* storage unavailable */
  }
}

export function href(link: { href: string; hrefEs?: string }, lang: Lang) {
  return lang === "es" && link.hrefEs ? link.hrefEs : link.href;
}

export const footerColumns: { title: L; links: NavLink[] }[] = [
  {
    title: { en: "Product", es: "Producto" },
    links: productGroup.links,
  },
  {
    title: { en: "Resources", es: "Recursos" },
    links: resourcesGroup.links,
  },
  {
    title: { en: "Company", es: "Empresa" },
    links: [
      ...companyGroup.links,
      { label: { en: "Sub-processors", es: "Subencargados" }, href: "/sub-processors" },
    ],
  },
];

export const legalLinks: NavLink[] = [
  { label: { en: "Terms & Conditions", es: "Términos y condiciones" }, href: "/terms" },
  { label: { en: "Privacy Policy", es: "Política de privacidad" }, href: "/privacy" },
  { label: { en: "Cookie Policy", es: "Política de cookies" }, href: "/cookies" },
];

export const appLinks = {
  googlePlay: "https://play.google.com/store/apps/details?id=app.suply.echoair",
  appStore: "https://apps.apple.com/app/id6768947069",
  apk: "/install/android",
};
