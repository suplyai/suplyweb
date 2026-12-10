/**
 * Copy for the personalised experience. Same tone and length as the main
 * site; product language follows translations.ts. Spanish uses "usted".
 */
const en = {
  entry: {
    placeholder: "Your company website",
    hint: "Enter your company website. Within 10 seconds you'll see what we know about your shipments, and what they could give back.",
    hintStrong: "You're not signing up to anything.",
    button: "Tailor this page",
    working: "Personalising…",
    invalid: "Enter a website address, like yourcompany.com.",
    chooseInstead: "Or choose what you ship",
    noWebsite: "No website to hand? Choose what you ship:",
    more: "More…",
    back: "Back",
  },
  progress: {
    reading_site: (domain: string) => `Reading ${domain}`,
    reading_pages: "Reading product and export pages",
    identifying: "Identifying what you ship and where",
    applied: "Page tailored",
    trade_research: "Checking public trade records for lanes and carriers",
    trade_done: "Trade records checked",
    trade_none: "No public trade records found",
    trade_unavailable: "Trade records unavailable",
    site_unreachable: (domain: string) => `Couldn't open ${domain}`,
    cached: "Loaded your recent view",
  },
  summary: {
    ships: "What you ship",
    mode: "Mode",
    other: "Other…",
    from: "Leaves from",
    to: "Arrives at",
    by: "by",
    byMode: { ocean: "Ocean", air: "Air", road: "Road" },
    otherCountries: "Other countries",
    seeStake: "See what's at stake",
    addWebsite: "Add your website for the full brief",
    tailoredFor: "Tailored for",
    change: "Change",
    done: "Done",
    reset: "Reset",
    checking: "Checking public trade records for lanes and carriers…",
    seeFound: (name: string) => `See where ${name} can save`,
  },
  failure: {
    invalid_url: "That doesn't look like a website address. Try yourcompany.com.",
    site_unreachable: "We couldn't open that website. Tell us what you ship and we'll tailor the page.",
    not_configured: "Personalisation is unavailable right now. Tell us what you ship instead.",
    research_failed: "We couldn't finish the lookup. Tell us what you ship instead.",
    network: "The connection dropped. Tell us what you ship, or try again.",
    noCargo: (name: string) =>
      `We couldn't find perishable or temperature-sensitive cargo on ${name}'s website. Suply is built for companies that ship it. If you do, choose what you ship below.`,
    plainCargo: (name: string, goods: string) =>
      `We found ${goods} on ${name}'s website. Suply is built for perishable and temperature-sensitive cargo. If you ship some too, choose it below.`,
  },
  manual: {
    title: "What do you ship?",
    from: "Ships from",
    anyCountry: "Choose country",
    how: "How",
    apply: "Show my view",
    cancel: "Cancel",
  },
  cta: {
    headline: (shipments: string) => `Try Suply on one of your ${shipments}.`,
    body: "We'll bring what you've set up here to the conversation, so you don't have to repeat it.",
    talk: "Talk to us →",
    message: "Send us a message",
    notes: (ctx: string) => `From the personalised page: ${ctx}`,
  },
};

export type PersonaliseCopy = typeof en;

const es: PersonaliseCopy = {
  entry: {
    placeholder: "La web de su empresa",
    hint: "Escriba la web de su empresa. En menos de 10 segundos verá lo que sabemos de sus envíos y lo que podrían devolverle.",
    hintStrong: "No se registra en nada.",
    button: "Adaptar esta página",
    working: "Personalizando…",
    invalid: "Escriba una dirección web, como suempresa.com.",
    chooseInstead: "O elija lo que envía",
    noWebsite: "¿No tiene la web a mano? Elija lo que envía:",
    more: "Más…",
    back: "Volver",
  },
  progress: {
    reading_site: (domain: string) => `Leyendo ${domain}`,
    reading_pages: "Leyendo páginas de productos y exportación",
    identifying: "Identificando qué envía y adónde",
    applied: "Página adaptada",
    trade_research: "Consultando registros comerciales públicos de rutas y navieras",
    trade_done: "Registros comerciales consultados",
    trade_none: "No hay registros comerciales públicos",
    trade_unavailable: "Registros comerciales no disponibles",
    site_unreachable: (domain: string) => `No pudimos abrir ${domain}`,
    cached: "Cargamos su vista reciente",
  },
  summary: {
    ships: "Lo que envía",
    mode: "Modo",
    other: "Otro…",
    from: "Sale de",
    to: "Llega a",
    by: "por",
    byMode: { ocean: "Mar", air: "Aire", road: "Carretera" },
    otherCountries: "Otros países",
    seeStake: "Vea lo que está en juego",
    addWebsite: "Añada su web para el informe completo",
    tailoredFor: "Adaptado para",
    change: "Cambiar",
    done: "Listo",
    reset: "Restablecer",
    checking: "Consultando registros públicos de comercio: rutas y navieras…",
    seeFound: (name: string) => `Vea dónde puede ahorrar ${name}`,
  },
  failure: {
    invalid_url: "Eso no parece una dirección web. Pruebe con suempresa.com.",
    site_unreachable: "No pudimos abrir esa web. Díganos qué envía y adaptamos la página.",
    not_configured: "La personalización no está disponible ahora. Díganos qué envía.",
    research_failed: "No pudimos completar la búsqueda. Díganos qué envía.",
    network: "Se cortó la conexión. Díganos qué envía o inténtelo de nuevo.",
    noCargo: (name: string) =>
      `No encontramos carga perecedera o sensible a la temperatura en la web de ${name}. Suply está pensado para empresas que la envían. Si es su caso, elija abajo lo que envía.`,
    plainCargo: (name: string, goods: string) =>
      `En la web de ${name} encontramos ${goods}. Suply está pensado para carga perecedera o sensible a la temperatura. Si también envía carga de ese tipo, elíjala abajo.`,
  },
  manual: {
    title: "¿Qué envía?",
    from: "Desde",
    anyCountry: "Elija país",
    how: "Cómo",
    apply: "Ver mi vista",
    cancel: "Cancelar",
  },
  cta: {
    headline: (shipments: string) => `Pruebe Suply en uno de sus ${shipments}.`,
    body: "Llevaremos lo que configuró aquí a la conversación, para que no tenga que repetirlo.",
    talk: "Hable con nosotros →",
    message: "Envíenos un mensaje",
    notes: (ctx: string) => `Desde la página personalizada: ${ctx}`,
  },
};

export const PERSONALISE_COPY = { en, es };
