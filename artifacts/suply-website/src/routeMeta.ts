export interface RouteMeta {
  title: string;
  description: string;
  canonical: string;
  lang: string;
  ogTitle: string;
  ogDescription: string;
  ogUrl: string;
  ogLocale: string;
  /** Absolute URL of the page-specific OG image (1200×630). Falls back to /opengraph.jpg. */
  ogImage?: string;
  noIndex?: boolean;
  hreflang?: { lang: string; href: string }[];
}

const BASE = "https://suply.co";

export const routeMeta: Record<string, RouteMeta> = {
  ...Object.fromEntries(([2, 5, 10] as const).map((count) => [
    `/pilot/${count}`,
    {
      title: `${count}-device Echo air-freight pilot | Suply`,
      description: `Confirm delivery of your ${count}-device Suply Echo air-freight pilot. Two complete shipments with end-to-end visibility and excursion intelligence.`,
      canonical: `${BASE}/pilot/${count}`,
      lang: "en",
      ogTitle: `Your ${count}-device Echo air-freight pilot | Suply`,
      ogDescription: `Pre-activated Echo devices, two complete air-freight shipments and a ready-to-use platform.`,
      ogUrl: `${BASE}/pilot/${count}`,
      ogLocale: "en_GB",
      hreflang: [
        { lang: "en", href: `${BASE}/pilot/${count}` },
        { lang: "es", href: `${BASE}/es/pilot/${count}` },
        { lang: "x-default", href: `${BASE}/pilot/${count}` },
      ],
    },
  ])),
  ...Object.fromEntries(([2, 5, 10] as const).map((count) => [
    `/es/pilot/${count}`,
    {
      title: `Piloto Echo de carga aérea con ${count} dispositivos | Suply`,
      description: `Confirme la entrega de su piloto Echo con ${count} dispositivos. Dos envíos completos de carga aérea con visibilidad de principio a fin e información sobre excursiones de temperatura.`,
      canonical: `${BASE}/es/pilot/${count}`,
      lang: "es",
      ogTitle: `Su piloto Echo de carga aérea con ${count} dispositivos | Suply`,
      ogDescription: "Dispositivos Echo preactivados, dos envíos completos de carga aérea y una plataforma lista para usar.",
      ogUrl: `${BASE}/es/pilot/${count}`,
      ogLocale: "es_419",
      hreflang: [
        { lang: "en", href: `${BASE}/pilot/${count}` },
        { lang: "es", href: `${BASE}/es/pilot/${count}` },
        { lang: "x-default", href: `${BASE}/pilot/${count}` },
      ],
    },
  ])),
  "/": {
    title: "Suply — Protecting cargo. Recovering margin.",
    description: "Protecting cargo. Recovering margin.",
    canonical: `${BASE}/`,
    lang: "en",
    ogTitle: "Suply — Protecting cargo. Recovering margin.",
    ogDescription: "Protecting cargo. Recovering margin.",
    ogUrl: `${BASE}/`,
    ogLocale: "en_GB",
    hreflang: [
      { lang: "en", href: `${BASE}/` },
      { lang: "es", href: `${BASE}/es` },
      { lang: "x-default", href: `${BASE}/` },
    ],
  },
  "/es": {
    title: "Suply — Protegemos su carga. Recuperamos su margen.",
    description: "Protegemos su carga. Recuperamos su margen.",
    canonical: `${BASE}/es`,
    lang: "es",
    ogTitle: "Suply — Protegemos su carga. Recuperamos su margen.",
    ogDescription: "Protegemos su carga. Recuperamos su margen.",
    ogUrl: `${BASE}/es`,
    ogLocale: "es_ES",
    hreflang: [
      { lang: "en", href: `${BASE}/` },
      { lang: "es", href: `${BASE}/es` },
      { lang: "x-default", href: `${BASE}/` },
    ],
  },
  "/partners": {
    title: "Founding Partners — Suply",
    description:
      "Help exporters and importers reduce shipment losses. Introduce them to Suply’s shipment intelligence, and earn recurring income on eligible paid shipments.",
    canonical: `${BASE}/partners`,
    lang: "en",
    ogTitle: "Suply Founding Partners",
    ogDescription:
      "Help exporters and importers reduce shipment losses. Earn recurring income on their shipments.",
    ogUrl: `${BASE}/partners`,
    ogLocale: "en_GB",
  },
  "/trust": {
    title: "Trust & Security — Suply",
    description:
      "Suply's security practices, compliance status, and data ownership policy. SOC 2 Type 2 in progress. GDPR compliant. Your data is always yours.",
    canonical: `${BASE}/trust`,
    lang: "en",
    ogTitle: "Trust & Security at Suply",
    ogDescription:
      "SOC 2 Type 2 in progress. GDPR compliant. End-to-end encryption. No third-party AI training on your data. Your shipment data is always yours.",
    ogUrl: `${BASE}/trust`,
    ogLocale: "en_GB",
  },
  "/terms": {
    title: "Terms & Conditions — Suply",
    description:
      "Terms and conditions governing use of the Suply platform, device ownership, and limitation of liability. Effective 9 May 2026.",
    canonical: `${BASE}/terms`,
    lang: "en",
    ogTitle: "Terms & Conditions — Suply",
    ogDescription: "Terms and conditions for the Suply cold chain monitoring platform.",
    ogUrl: `${BASE}/terms`,
    ogLocale: "en_GB",
    noIndex: false,
  },
  "/privacy": {
    title: "Privacy Policy — Suply",
    description:
      "How Suply collects, uses, and protects your personal data. Your rights under UK GDPR. Effective 9 May 2026.",
    canonical: `${BASE}/privacy`,
    lang: "en",
    ogTitle: "Privacy Policy — Suply",
    ogDescription: "How Suply handles your personal data and your rights under UK GDPR.",
    ogUrl: `${BASE}/privacy`,
    ogLocale: "en_GB",
  },
  "/cookies": {
    title: "Cookie Policy — Suply",
    description:
      "How Suply uses cookies, including strictly necessary, functional, and analytics cookies. Manage your preferences.",
    canonical: `${BASE}/cookies`,
    lang: "en",
    ogTitle: "Cookie Policy — Suply",
    ogDescription: "How Suply uses cookies and how to manage your preferences.",
    ogUrl: `${BASE}/cookies`,
    ogLocale: "en_GB",
  },
  "/carriers": {
    title: "Carrier Compatibility: Suply works with 195+ global carriers",
    description:
      "Suply is compatible with 195+ global carriers today: 40 ocean container shipping lines, 40 cargo airlines, 71 passenger airlines, and 44 couriers. No carrier approval required. Search the full list.",
    canonical: `${BASE}/carriers`,
    lang: "en",
    ogTitle: "Carrier Compatibility | Suply",
    ogDescription:
      "Compatible with all global couriers, airlines, and ocean shipping lines. Connected to carrier systems. Ready to go today. No approval required.",
    ogUrl: `${BASE}/carriers`,
    ogLocale: "en_GB",
    ogImage: `${BASE}/og-carriers.jpg`,
  },
  "/connectivity": {
    title: "Route Connectivity Simulator — Suply",
    description:
      "Explore Suply Echo tracker connectivity across global sea, air, and road lanes. See live transmission coverage on your specific trade routes.",
    canonical: `${BASE}/connectivity`,
    lang: "en",
    ogTitle: "Route Connectivity Simulator — Suply",
    ogDescription:
      "Check Echo tracker connectivity on your sea, air, or road freight lanes. 100 M+ gateways worldwide.",
    ogUrl: `${BASE}/connectivity`,
    ogLocale: "en_GB",
  },
  "/scan": {
    title: "Download Suply Echo — Cold Chain Intelligence App",
    description:
      "Download the Suply Echo app for Android or iOS. Scan shipment QR codes, collect cold chain data over Bluetooth, and send instant arrival reports.",
    canonical: `${BASE}/scan`,
    lang: "en",
    ogTitle: "Suply Echo — Cold Chain Intelligence App",
    ogDescription:
      "Scan QR codes, collect temperature data over Bluetooth, and send arrival reports. Available on Android and iOS.",
    ogUrl: `${BASE}/scan`,
    ogLocale: "en_GB",
  },
  "/install/android": {
    title: "Install Suply Echo on Android — Direct APK Download",
    description:
      "Step-by-step guide to installing the Suply Echo Android app via direct APK download. Official app signed by Suply Ltd.",
    canonical: `${BASE}/install/android`,
    lang: "en",
    ogTitle: "Install Suply Echo on Android",
    ogDescription:
      "Download and install the official Suply Echo APK. Step-by-step instructions for Android devices.",
    ogUrl: `${BASE}/install/android`,
    ogLocale: "en_GB",
  },
  "/stay-connected": {
    title: "Stay Connected to Every Shipment — Suply",
    description:
      "How shipment data reaches Suply: automatic gateway coverage and mobile app collection. Every device records continuously — no shipment data is lost.",
    canonical: `${BASE}/stay-connected`,
    lang: "en",
    ogTitle: "Stay Connected to Every Shipment — Suply",
    ogDescription:
      "How shipment data reaches Suply: automatic gateway coverage and mobile app collection.",
    ogUrl: `${BASE}/stay-connected`,
    ogLocale: "en_GB",
    hreflang: [
      { lang: "en", href: `${BASE}/stay-connected` },
      { lang: "es", href: `${BASE}/es/stay-connected` },
      { lang: "x-default", href: `${BASE}/stay-connected` },
    ],
  },
  "/es/stay-connected": {
    title: "Manténgase conectado a cada envío — Suply",
    description:
      "Cómo llegan los datos de envío a Suply: cobertura automática con gateway y recolección con la app móvil. Cada dispositivo registra continuamente — no se pierde ningún dato.",
    canonical: `${BASE}/es/stay-connected`,
    lang: "es",
    ogTitle: "Manténgase conectado a cada envío — Suply",
    ogDescription:
      "Cómo llegan los datos de envío a Suply: cobertura automática con gateway y recolección con la app móvil.",
    ogUrl: `${BASE}/es/stay-connected`,
    ogLocale: "es_ES",
    hreflang: [
      { lang: "en", href: `${BASE}/stay-connected` },
      { lang: "es", href: `${BASE}/es/stay-connected` },
      { lang: "x-default", href: `${BASE}/stay-connected` },
    ],
  },
  "/outcomes": {
    title: "Outcomes: recover claims, deductions, fees and overcharges | Suply",
    description:
      "Others sell you a thermograph and a graph. Suply finds where your margin leaks in real time, on cargo claims, buyer deductions, demurrage and detention, freight bills, carrier rates and staff time, and helps you get it back.",
    canonical: `${BASE}/outcomes`,
    lang: "en",
    ogTitle: "Others give you a graph. We get your margin back. | Suply",
    ogDescription:
      "Cargo claims, buyer deductions, demurrage and detention, freight overcharges, carrier rates and staff time: Suply finds where your margin leaks and helps you get it back.",
    ogUrl: `${BASE}/outcomes`,
    ogLocale: "en_GB",
    ogImage: `${BASE}/og-calculator.jpg`,
    hreflang: [
      { lang: "en", href: `${BASE}/outcomes` },
      { lang: "es", href: `${BASE}/es/outcomes` },
      { lang: "x-default", href: `${BASE}/outcomes` },
    ],
  },
  "/es/outcomes": {
    title: "Resultados: recupere reclamos, descuentos, cargos y sobrecargos | Suply",
    description:
      "Otros le venden un termógrafo y un gráfico. Suply encuentra en tiempo real dónde se escapa su margen, en reclamos de carga, descuentos del comprador, demoras y detenciones, facturas de flete, tarifas de transporte y tiempo de su equipo, y le ayuda a recuperarlo.",
    canonical: `${BASE}/es/outcomes`,
    lang: "es",
    ogTitle: "Otros le dan un gráfico. Nosotros recuperamos su margen. | Suply",
    ogDescription:
      "Reclamos de carga, descuentos del comprador, demoras y detenciones, sobrecargos de flete, tarifas de transporte y tiempo de su equipo: Suply encuentra dónde se escapa su margen y le ayuda a recuperarlo.",
    ogUrl: `${BASE}/es/outcomes`,
    ogLocale: "es_ES",
    ogImage: `${BASE}/og-calculator.jpg`,
    hreflang: [
      { lang: "en", href: `${BASE}/outcomes` },
      { lang: "es", href: `${BASE}/es/outcomes` },
      { lang: "x-default", href: `${BASE}/outcomes` },
    ],
  },
  "/data-loggers-vs-cold-chain-intelligence": {
    title: "Data Loggers vs Real-Time Trackers vs Cold Chain Intelligence | Suply",
    description:
      "USB data loggers, real-time trackers, and cold chain intelligence compared: timing, journey context, claims evidence and coverage. Which cold chain monitoring is right for exporters and importers?",
    canonical: `${BASE}/data-loggers-vs-cold-chain-intelligence`,
    lang: "en",
    ogTitle: "Data Loggers vs Cold Chain Intelligence — Suply",
    ogDescription:
      "A logger gives you a graph. A tracker, a map if you're lucky. Suply finds where your margin leaks, in real time, and gives you the evidence to get it back.",
    ogUrl: `${BASE}/data-loggers-vs-cold-chain-intelligence`,
    ogLocale: "en_GB",
    hreflang: [
      { lang: "en", href: `${BASE}/data-loggers-vs-cold-chain-intelligence` },
      { lang: "es", href: `${BASE}/es/data-loggers-vs-cold-chain-intelligence` },
      { lang: "x-default", href: `${BASE}/data-loggers-vs-cold-chain-intelligence` },
    ],
  },
  "/es/data-loggers-vs-cold-chain-intelligence": {
    title: "Registradores de datos vs inteligencia de cadena de frío | Suply",
    description:
      "Registradores USB, rastreadores en tiempo real e inteligencia de cadena de frío comparados: oportunidad, contexto del trayecto, evidencia para reclamos y cobertura. ¿Qué monitoreo conviene a exportadores e importadores?",
    canonical: `${BASE}/es/data-loggers-vs-cold-chain-intelligence`,
    lang: "es",
    ogTitle: "Registradores de datos vs inteligencia de cadena de frío — Suply",
    ogDescription:
      "Un registrador le da un gráfico. Un rastreador, un mapa si tiene suerte. Suply encuentra en tiempo real dónde se escapa su margen y le da la evidencia para recuperarlo.",
    ogUrl: `${BASE}/es/data-loggers-vs-cold-chain-intelligence`,
    ogLocale: "es_ES",
    hreflang: [
      { lang: "en", href: `${BASE}/data-loggers-vs-cold-chain-intelligence` },
      { lang: "es", href: `${BASE}/es/data-loggers-vs-cold-chain-intelligence` },
      { lang: "x-default", href: `${BASE}/data-loggers-vs-cold-chain-intelligence` },
    ],
  },
  "/assessment": {
    title: "Cold Chain Maturity Assessment — Suply",
    description:
      "Evaluate your current cold chain monitoring performance and calculate your financial exposure. A free diagnostic tool for exporters and importers.",
    canonical: `${BASE}/assessment`,
    lang: "en",
    ogTitle: "Cold Chain Maturity Assessment — Suply",
    ogDescription:
      "A free diagnostic for exporters and importers. Measure your cold chain maturity and calculate your financial exposure from unmonitored shipments.",
    ogUrl: `${BASE}/assessment`,
    ogLocale: "en_GB",
  },
  "/sub-processors": {
    title: "Sub-processors — Suply",
    description:
      "List of Suply's approved data sub-processors including cloud infrastructure, database hosting, email delivery, and analytics providers.",
    canonical: `${BASE}/sub-processors`,
    lang: "en",
    ogTitle: "Sub-processors — Suply",
    ogDescription: "Suply's list of approved third-party data processors.",
    ogUrl: `${BASE}/sub-processors`,
    ogLocale: "en_GB",
  },
  "/faq": {
    title: "Suply FAQ — Cold Chain Visibility, AI Agents & MCP",
    description:
      "How Suply combines cold chain monitoring, shipment visibility and evidence with AI-agent access through MCP and REST APIs. Pricing, coverage and data ownership.",
    canonical: `${BASE}/faq`,
    lang: "en",
    ogTitle: "Suply FAQ — Cold Chain Intelligence for Your AI Stack",
    ogDescription:
      "Cold chain visibility, sensor evidence, AI agents, Model Context Protocol (MCP) and REST APIs: answers to common Suply questions.",
    ogUrl: `${BASE}/faq`,
    ogLocale: "en_GB",
    ogImage: `${BASE}/og-faq.jpg`,
    hreflang: [
      { lang: "en", href: `${BASE}/faq` },
      { lang: "es", href: `${BASE}/es/faq` },
      { lang: "x-default", href: `${BASE}/faq` },
    ],
  },
  "/es/faq": {
    title: "Suply FAQ — Cadena de Frío, Agentes de IA y MCP",
    description:
      "Cómo Suply combina monitoreo de cadena de frío, visibilidad y evidencia con acceso para agentes de IA mediante MCP y APIs REST. Precios, cobertura y datos.",
    canonical: `${BASE}/es/faq`,
    lang: "es",
    ogTitle: "Suply FAQ — Inteligencia de Cadena de Frío para su IA",
    ogDescription:
      "Visibilidad de cadena de frío, evidencia de sensores, agentes de IA, Model Context Protocol (MCP) y APIs REST: respuestas sobre Suply.",
    ogUrl: `${BASE}/es/faq`,
    ogLocale: "es_ES",
    ogImage: `${BASE}/og-faq.jpg`,
    hreflang: [
      { lang: "en", href: `${BASE}/faq` },
      { lang: "es", href: `${BASE}/es/faq` },
      { lang: "x-default", href: `${BASE}/faq` },
    ],
  },
  "/calculator": {
    title: "Savings Calculator — Where the Savings Are in Your Shipments | Suply",
    description:
      "See where Suply protects margin in your shipments: recover more on cargo claims, reduce buyer deductions, save staff time, cut demurrage and detention fees, recover freight overcharges and negotiate better rates. Start from conservative assumptions and put in your own numbers.",
    canonical: `${BASE}/calculator`,
    lang: "en",
    ogTitle: "Where the savings are in your shipments \u2014 Suply",
    ogDescription:
      "Cargo claims, buyer deductions, staff time, demurrage, freight overcharges and carrier rates: see the value Suply could find in your shipments.",
    ogUrl: `${BASE}/calculator`,
    ogLocale: "en_GB",
    ogImage: `${BASE}/og-calculator.jpg`,
  },
  "/cold-chain-2026": {
    title: "The State of Cold Chain 2026 | Suply Industry Report",
    description:
      "Why the world still cannot say what happened to its most valuable shipments. A Suply industry report on the $430-500B cold chain market, 526Mt annual food loss, and why the next decade belongs to intelligence, not hardware.",
    canonical: `${BASE}/cold-chain-2026`,
    lang: "en",
    ogTitle: "The State of Cold Chain 2026 \u2014 Suply Industry Report",
    ogDescription:
      "The $430-500B cold chain market, 526Mt of annual food loss, and why the next decade belongs to intelligence, not hardware.",
    ogUrl: `${BASE}/cold-chain-2026`,
    ogLocale: "en_GB",
    ogImage: `${BASE}/og-cold-chain-2026-report.jpg`,
  },
  "/sustainability": {
    title: "Sustainability — Suply",
    description:
      "The greenest shipment is the one that doesn't spoil. How Suply prevents cold chain waste and why spoilage prevention is the largest sustainability lever in global trade.",
    canonical: `${BASE}/sustainability`,
    lang: "en",
    ogTitle: "Sustainability at Suply \u2014 Preventing Cold Chain Waste",
    ogDescription:
      "Spoilage prevention is the largest sustainability lever in global trade. How Suply reduces cold chain waste.",
    ogUrl: `${BASE}/sustainability`,
    ogLocale: "en_GB",
  },
  "/how-it-works": {
    title: "How Suply Works — Cold Chain Intelligence",
    description: "From readings at the edge to an evidence-grade verdict. See how Suply turns cold chain data into actionable outcomes.",
    canonical: `${BASE}/how-it-works`,
    lang: "en",
    ogTitle: "How Suply Works",
    ogDescription: "From the first reading on a shipment to the verdict you share with a carrier, customer or insurer.",
    ogUrl: `${BASE}/how-it-works`,
    ogLocale: "en_GB",
    hreflang: [
      { lang: "en", href: `${BASE}/how-it-works` },
      { lang: "es", href: `${BASE}/es/how-it-works` },
      { lang: "x-default", href: `${BASE}/how-it-works` },
    ],
  },
  "/es/how-it-works": {
    title: "Cómo funciona Suply — Inteligencia de Cadena de Frío",
    description: "De lecturas junto a la carga a un veredicto con calidad de evidencia. Descubra cómo Suply convierte los datos de la cadena de frío en resultados accionables.",
    canonical: `${BASE}/es/how-it-works`,
    lang: "es",
    ogTitle: "Cómo funciona Suply",
    ogDescription: "De la primera lectura de un envío al veredicto que comparte con un transportista, un cliente o una aseguradora.",
    ogUrl: `${BASE}/es/how-it-works`,
    ogLocale: "es_ES",
    hreflang: [
      { lang: "en", href: `${BASE}/how-it-works` },
      { lang: "es", href: `${BASE}/es/how-it-works` },
      { lang: "x-default", href: `${BASE}/how-it-works` },
    ],
  },
};

export function getRouteMeta(path: string): RouteMeta {
  return routeMeta[path] ?? routeMeta["/"];
}
