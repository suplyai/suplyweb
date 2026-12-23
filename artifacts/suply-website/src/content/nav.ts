/*
 * Site navigation: header mega-menus, footer columns and language pairs.
 * Descriptions are drawn from each page's own copy and SEO description.
 */
import { chooseLang, counterpart as langCounterpart } from "@/i18n/langPreference";

export type Lang = "en" | "es";
export type L = { en: string; es: string };

export type NavLink = {
  label: L;
  description?: L;
  href: string;
  /** Spanish counterpart, where the page has one. */
  hrefEs?: string;
  /** Shown as the menu's standout item. */
  highlight?: boolean;
  /** Spans both of the menu's columns, on a light sage tint. */
  wide?: boolean;
  /** On a light sage tint, in one column. */
  tint?: boolean;
  /** On ink with white text and a green arrow: for one time-bound item that must stand out. */
  dark?: boolean;
};

/** Which illustration a menu's feature card shows (components/site/MenuArt). */
export type MenuArtKind = "calculator" | "report" | "partners";

export type NavFeature = {
  eyebrow: L;
  title: L;
  cta: L;
  href: string;
  hrefEs?: string;
  art: MenuArtKind;
};

export type NavGroup = {
  id: string;
  label: L;
  /** A line under the group's name in the menu card; the Company card has none. */
  intro?: L;
  /** A link to the group's overview page, shown under the intro. */
  overview?: { label: L; href: string; hrefEs?: string };
  /** A postal address shown at the foot of the intro card, with the contact email. */
  address?: string[];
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
    en: "Others sell you a thermograph and a graph. Put Suply to work in your shipments, and it finds where your margin leaks and helps you get it back.",
    es: "Otros le venden un termógrafo y un gráfico. Ponga a Suply a trabajar en sus envíos, y encontrará dónde se escapa su margen y le ayudará a recuperarlo.",
  },
  overview: { label: { en: "All outcomes", es: "Todos los resultados" }, href: "/outcomes", hrefEs: "/es/outcomes" },
  // The six outcomes are the calculator's lines, in the same order.
  links: [
    {
      label: { en: "Recover more on cargo claims", es: "Recupere más en reclamos de carga" },
      description: {
        en: "Claim packs carriers and insurers act on, ready in minutes.",
        es: "Reclamos que transportistas y aseguradoras toman en serio, listos en minutos.",
      },
      href: "/outcomes#claims",
      hrefEs: "/es/outcomes#claims",
    },
    {
      label: { en: "Reduce buyer deductions", es: "Reduzca los descuentos del comprador" },
      description: {
        en: "Evidence to challenge short payments for arrival condition.",
        es: "Evidencia para rebatir pagos de menos por la condición de llegada.",
      },
      href: "/outcomes#deductions",
      hrefEs: "/es/outcomes#deductions",
    },
    {
      label: { en: "Save staff time", es: "Ahorre tiempo de su equipo" },
      description: {
        en: "No more building claim packs or chasing updates by hand.",
        es: "Sin armar reclamos ni perseguir actualizaciones a mano.",
      },
      href: "/outcomes#time",
      hrefEs: "/es/outcomes#time",
    },
    {
      label: { en: "Cut demurrage & detention fees", es: "Reduzca demoras y detenciones" },
      description: {
        en: "Avoid or dispute port charges with timestamped events.",
        es: "Evite o dispute cargos portuarios con eventos con fecha y hora.",
      },
      href: "/outcomes#demurrage",
      hrefEs: "/es/outcomes#demurrage",
    },
    {
      label: { en: "Recover freight overcharges", es: "Recupere sobrecargos de flete" },
      description: {
        en: "Freight invoices checked against what you agreed and what happened.",
        es: "Facturas de flete comparadas con lo acordado y con lo que pasó.",
      },
      href: "/outcomes#audit",
      hrefEs: "/es/outcomes#audit",
    },
    {
      label: { en: "Negotiate better rates", es: "Negocie mejores tarifas" },
      description: {
        en: "A meeting pack for each carrier, built from your own shipments.",
        es: "Un paquete para reunirse con cada transportista, con sus propios envíos.",
      },
      href: "/outcomes#carriers",
      hrefEs: "/es/outcomes#carriers",
    },
    {
      label: { en: "Our range of devices", es: "Nuestra gama de dispositivos" },
      description: {
        en: "Pulse for ocean, Echo for air, and how each one works.",
        es: "Pulse para marítimo, Echo para aéreo, y cómo funciona cada uno.",
      },
      href: "/devices",
      hrefEs: "/es/devices",
      tint: true,
    },
    {
      label: { en: "Beyond the thermograph", es: "Más allá del termógrafo" },
      description: {
        en: "Data loggers vs cold chain intelligence, compared.",
        es: "Data loggers vs inteligencia de cadena de frío, comparados.",
      },
      href: "/data-loggers-vs-cold-chain-intelligence",
      hrefEs: "/es/data-loggers-vs-cold-chain-intelligence",
      tint: true,
    },
    {
      label: { en: "Collective Intelligence", es: "Inteligencia Colectiva" },
      description: {
        en: "What the whole network sees, brought to each of your shipments.",
        es: "Lo que ve toda la red, aplicado a cada uno de sus envíos.",
      },
      href: "/collective-intelligence",
      hrefEs: "/es/collective-intelligence",
      wide: true,
    },
  ],
  feature: {
    eyebrow: { en: "Savings calculator", es: "Calculadora de ahorros" },
    title: {
      en: "See what your shipments could be giving back.",
      es: "Descubra lo que sus envíos podrían devolverle.",
    },
    cta: { en: "Open the calculator", es: "Abrir la calculadora" },
    href: "/calculator",
    art: "calculator",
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
      label: { en: "El Niño 2026–27", es: "El Niño 2026–27" },
      description: {
        en: "What the strongest El Niño since 1950 means for fruit in the container, and what improves the outcome.",
        es: "Qué significa El Niño más fuerte desde 1950 para la fruta en el contenedor, y qué mejora el resultado.",
      },
      href: "/el-nino",
      hrefEs: "/es/el-nino",
      wide: true,
      dark: true,
    },
    {
      label: { en: "Cold chain assessment", es: "Evaluación de cadena de frío" },
      description: {
        en: "A free diagnostic of your monitoring and financial exposure.",
        es: "Un diagnóstico gratuito de su monitoreo y su exposición financiera.",
      },
      href: "/assessment",
      hrefEs: "/assessment?lang=es",
      highlight: true,
    },
    {
      label: { en: "State of the Cold Chain 2027", es: "Estado de la cadena de frío 2027" },
      description: {
        en: "The temperature was right. The payment was short.",
        es: "La temperatura fue la correcta. El pago llegó incompleto.",
      },
      href: "/cold-chain-2027",
    },
    {
      label: { en: "Field guide", es: "Guía de campo" },
      description: {
        en: "Where perishable shipments lose money: articles on deductions, claims, reefers, air cargo and freight bills.",
        es: "Dónde pierden dinero los envíos perecederos: artículos sobre deducciones, reclamos, contenedores refrigerados, carga aérea y facturas de flete.",
      },
      href: "/field-guide",
      wide: true,
    },
    {
      label: { en: "Savings calculator", es: "Calculadora de ahorros" },
      description: {
        en: "See where Suply finds value in your shipments.",
        es: "Descubra dónde Suply encuentra valor en sus envíos.",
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
      label: { en: "Carrier compatibility", es: "Compatibilidad de transportistas" },
      description: {
        en: "Works with 195+ global carriers. No carrier approval required.",
        es: "Compatible con más de 195 transportistas. Sin aprobación previa.",
      },
      href: "/carriers",
    },
    {
      label: { en: "Get the app", es: "Descargue la app" },
      description: {
        en: "Scan shipments, collect data and send arrival reports.",
        es: "Escanee envíos, recoja datos y envíe informes de llegada.",
      },
      href: "/scan",
    },
  ],
  feature: {
    eyebrow: { en: "Industry report", es: "Informe del sector" },
    title: { en: "The State of the Cold Chain 2027", es: "El estado de la cadena de frío 2027" },
    cta: { en: "Read the report", es: "Leer el informe" },
    href: "/cold-chain-2027",
    art: "report",
  },
};

export const companyGroup: NavGroup = {
  id: "company",
  label: { en: "Company", es: "Empresa" },
  address: ["20 Wenlock Road", "London N1 7GU"],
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
        en: "Introduce exporters and importers to Suply and earn recurring income.",
        es: "Presente Suply a exportadores e importadores y obtenga ingresos recurrentes.",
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
      en: "Help exporters and importers reduce shipment losses and earn recurring income.",
      es: "Ayude a exportadores e importadores a reducir pérdidas y obtenga ingresos recurrentes.",
    },
    cta: { en: "Become a partner", es: "Hágase socio" },
    href: "/partners",
    art: "partners",
  },
};

export const mainNav: NavItem[] = [
  productGroup,
  resourcesGroup,
  companyGroup,
  // "AI integration" and "Pricing" are hidden on the live homepage, so the menu links to pages that exist.
  {
    id: "how",
    label: { en: "How it works", es: "Cómo funciona" },
    href: "/how-it-works",
    hrefEs: "/es/how-it-works",
  },
  {
    id: "partners",
    label: { en: "Partners", es: "Socios" },
    href: "/partners",
  },
];

export const ui = {
  login: { en: "Log in", es: "Iniciar sesión" },
  talk: { en: "Talk to us", es: "Hable con nosotros" },
  menu: { en: "Menu", es: "Menú" },
  close: { en: "Close", es: "Cerrar" },
  skip: { en: "Skip to content", es: "Saltar al contenido" },
  language: { en: "Language", es: "Idioma" },
} as const;

/** The other-language version of a path, or null when there is none. */
export function counterpart(path: string, lang: Lang): string | null {
  return langCounterpart(path, "", lang === "en" ? "es" : "en");
}

/** The visitor switched language in the header: the same saved choice the language notice makes. */
export function rememberLang(lang: Lang) {
  chooseLang(lang);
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
    links: companyGroup.links,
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
