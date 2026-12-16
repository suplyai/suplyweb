/*
 * The El Niño 2026–27 briefing, in English and Spanish (formal "usted").
 *
 * Every figure is from a dated public source listed at the end of the page, as
 * reported up to 16 December 2026. Nothing here is a Suply statistic: what the
 * page says about Suply is limited to what the product already does. When the
 * forecasts change (ENFEN's next communiqué is due 30 December, NOAA's next
 * discussion 14 January), update the figures, the dates and `updated`.
 *
 * Quotes in Spanish are verbatim only where the source was in Spanish; quotes
 * that were in English appear in Spanish as reported speech.
 */

export type Lang = "en" | "es";

export interface Stat {
  figure: string;
  label: string;
  source: string;
}

/** A paragraph that opens with a bold lead-in. */
export interface Lead {
  lead: string;
  text: string;
}

export interface Country {
  name: string;
  text: string;
}

export interface Step {
  title: string;
  body: string;
}

export interface Question {
  q: string;
  a: string;
}

export interface SourceItem {
  label: string;
  date: string;
  href: string;
}

/** How a bar in the season timeline is drawn: El Niño's strength in greys, other weather in grey, fruit in sage. */
export type Tone = "peak" | "strong" | "easing" | "weather" | "fruit";

export interface TimelineRow {
  label: string;
  /** Read out in place of the bars. */
  spoken: string;
  /** Month columns, 0 = December 2026; `to` is exclusive. */
  bars: { from: number; to: number; tone: Tone; text?: string }[];
}

export interface ElNinoCopy {
  hero: { title: string; intro: string; meta: string; talk: string };
  contentsLabel: string;
  contents: Record<SectionId, string>;
  stats: Stat[];
  statsLabel: string;
  happening: { title: string; paras: string[]; source: string };
  timeline: {
    title: string;
    note: string;
    months: string[];
    /** Read out before the rows. */
    summary: string;
    groups: { label: string; rows: TimelineRow[] }[];
  };
  countries: { title: string; items: Country[]; source: string };
  before: { title: string; intro: string; paras: Lead[]; source: string };
  way: { title: string; paras: Lead[]; source: string };
  disputes: { title: string; paras: string[]; quote: { text: string; by: string }; close: string; source: string };
  improve: { title: string; intro: string; steps: Step[]; source: string };
  suply: { title: string; intro: string; items: Question[]; close: string; talk: string; assess: string; assessHref: string };
  sources: { title: string; note: string; items: SourceItem[] };
  band: { title: string; body: string; cta: string; figure: string; figureLabel: string };
}

export const SECTION_IDS = ["happening", "countries", "before", "way", "disputes", "improve", "suply", "sources"] as const;
export type SectionId = (typeof SECTION_IDS)[number];

const URL = {
  wmo: "https://public.wmo.int/media/press-release/record-breaking-el-nino-set-continue-until-least-march-2027",
  noaa: "https://www.cpc.ncep.noaa.gov/products/analysis_monitoring/enso_advisory/ensodisc.shtml",
  enfen: "https://www.infobae.com/peru/2026/12/15/magnitud-extraordinaria-sin-precedentes-de-el-nino-costero-podria-extenderse-hasta-marzo-del-2027/",
  freshFruit: "https://www.infobae.com/peru/2026/12/10/fenomeno-el-nino-golpea-al-agro-peruano-agroexportaciones-caerian-62-en-2026-y-hasta-172-en-2027/",
  piura: "https://www.infobae.com/peru/2026/12/11/el-nino-inunda-piura-en-perdidas-economicas-y-dana-cultivos-clave-que-alimentan-a-todo-el-peru/",
  chiquita: "https://www.claimsjournal.com/news/national/2026/10/27/340916.htm",
  fusarium: "https://www.primicias.ec/economia/banano-ecuador-fusarium-lluvias-fenomeno-nino-hongo-zonas-riesgo-128415/",
  cherries: "https://www.radioagricultura.cl/programas/agenda-agricola/frutas-de-chile-rebaja-proyeccion-cerezas-2026-2027_20261212/",
  minister: "https://www.pauta.cl/actualidad/2026/12/14/el-clima-amenaza-exportaciones-de-fruta-chilena-gobierno-anticipa-caida-y-apuesta-por-nuevos-mercados",
  cracking: "https://www.meteored.cl/noticias/plantas/las-lluvias-ya-dejan-su-huella-en-las-cerezas-pero-el-frio-podria-contar-otra-parte-de-la-historia.html",
  canal: "https://maritime-executive.com/article/panama-canal-cuts-neopanamax-draft-after-driest-november-on-record",
  blueberryTransit: "https://www.freshplaza.com/north-america/article/9895124/el-nino-cuts-peruvian-blueberry-production-as-chile-pushes-ahead-with-variety-renewal/",
  blueberryHeat: "https://www.freshplaza.com/north-america/article/9856058/higher-temperatures-increase-post-harvest-risks-for-blueberries/",
};

const en: ElNinoCopy = {
  hero: {
    title: "El Niño doesn’t stop\nat the farm gate",
    intro:
      "The strongest El Niño since modern records began in 1950 is hitting growers across Latin America. It’s also changing how fruit holds up between the packhouse and the market. Here’s what’s happening, what it does to fruit in the container, and what improves the outcome.",
    meta: "8-minute read · Updated 16 December 2026",
    talk: "Talk to us about this season",
  },
  contentsLabel: "Briefing contents",
  contents: {
    happening: "What’s happening",
    countries: "Country by country",
    before: "Before the doors close",
    way: "On the way",
    disputes: "Why disputes rise",
    improve: "What improves the outcome",
    suply: "What our intelligence shows",
    sources: "Sources",
  },
  statsLabel: "El Niño 2026–27 in four figures",
  stats: [
    {
      figure: "+3.6°C",
      label: "Forecast average sea temperature above normal in the central and eastern Pacific, December to February. A record.",
      source: "WMO, 3 Dec 2026",
    },
    {
      figure: "−36.9%",
      label: "Peru’s blueberry exports in November, against a year earlier.",
      source: "Fresh Fruit, via Infobae, 9 Dec 2026",
    },
    {
      figure: "90–92",
      label: "Million boxes of cherries Chile now expects this season, down from the 130 million projected.",
      source: "Frutas de Chile, 12 Dec 2026",
    },
    {
      figure: "49 ft",
      label: "The Panama Canal’s maximum draft for the largest ships from 27 December, cut after the driest November on record.",
      source: "Maritime Executive, 3 Dec 2026",
    },
  ],
  happening: {
    title: "What’s happening",
    paras: [
      "El Niño is a periodic warming of the tropical Pacific that shifts rain and heat around the world. This one is the strongest since modern records began in 1950, according to the World Meteorological Organization (WMO). The US agency NOAA says it “already rivals the strongest events”.",
      "It’s peaking now, in December and January. The WMO puts the odds of El Niño conditions lasting through March 2027 at near 100%, and at 80% for March to May. On Peru’s coast, the national El Niño commission, ENFEN, rates the coastal El Niño as extraordinary, its highest category, and expects it to last until March, ease to strong in April and May, and end around July or August.",
      "In practice, that’s a whole season. Most of the fruit harvested and shipped from the region between now and mid-2027 will be grown, packed and moved under El Niño conditions.",
    ],
    source: "Sources: WMO, 3 Dec 2026; NOAA, 10 Dec 2026; ENFEN communiqué of 14 Dec 2026, via Infobae.",
  },
  timeline: {
    title: "The season at a glance, December 2026 to August 2027",
    note: "Export seasons are typical windows and vary by region and variety. El Niño’s phases are as ENFEN forecast them on 14 December 2026.",
    months: ["Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"],
    summary:
      "The peak of El Niño, from December to March, overlaps the export seasons for Chilean cherries, Peruvian mangoes and grapes, and most of Chile’s grapes.",
    groups: [
      {
        label: "Weather",
        rows: [
          {
            label: "El Niño on Peru’s coast",
            spoken: "Extraordinary from December to March, strong in April and May, then easing, ending in July or August.",
            bars: [
              { from: 0, to: 4, tone: "peak", text: "Extraordinary" },
              { from: 4, to: 6, tone: "strong", text: "Strong" },
              { from: 6, to: 9, tone: "easing", text: "Easing" },
            ],
          },
          {
            label: "Heavy rain on Peru’s coast",
            spoken: "Rain far above normal from December to March.",
            bars: [{ from: 0, to: 4, tone: "weather" }],
          },
          {
            label: "Panama’s dry season",
            spoken: "December to April.",
            bars: [{ from: 0, to: 5, tone: "weather" }],
          },
        ],
      },
      {
        label: "Typical export seasons",
        rows: [
          { label: "Peru blueberries", spoken: "Ending in December.", bars: [{ from: 0, to: 1, tone: "fruit" }] },
          { label: "Chile cherries", spoken: "December to January.", bars: [{ from: 0, to: 2, tone: "fruit" }] },
          { label: "Peru mangoes", spoken: "December to March.", bars: [{ from: 0, to: 4, tone: "fruit" }] },
          { label: "Peru grapes", spoken: "December to March.", bars: [{ from: 0, to: 4, tone: "fruit" }] },
          { label: "Chile grapes", spoken: "December to April.", bars: [{ from: 0, to: 5, tone: "fruit" }] },
          { label: "Peru avocados", spoken: "April to August.", bars: [{ from: 4, to: 9, tone: "fruit" }] },
          { label: "Ecuador bananas", spoken: "All year.", bars: [{ from: 0, to: 9, tone: "fruit" }] },
        ],
      },
    ],
  },
  countries: {
    title: "Country by country",
    items: [
      {
        name: "Peru",
        text: "Hundreds of districts are under a state of emergency for rain and floods. Fresh Fruit expects agricultural exports to close 2026 down 6.2%, and up to 17.2% lower in 2027 if the weather stays adverse, with avocados, blueberries, coffee, mangoes and grapes behind more than two-thirds of the loss. In parts of Piura, some blueberry, mango and grape areas show 50–60% damage. ENFEN expects rain far above normal on the coast this summer, with rivers from Tumbes to Lambayeque running far above normal until March, and in Lima and Ica from January.",
      },
      {
        name: "Ecuador",
        text: "Under a state of emergency for heavy rain and floods. Chiquita’s chief executive expects “a very challenging end of 2026 and a very challenging start of next year” for bananas. Heavy rain in Ecuador, the largest supplier, can worsen plant disease, spoil crops and wash out roads. With Fusarium TR4 confirmed in El Oro, the banana sector warns that floods can spread it in contaminated soil.",
      },
      {
        name: "Chile",
        text: "Numerous rainfall records, and an estimated US$500 million needed to rebuild in Coquimbo. After rain and hail, Frutas de Chile now expects 90–92 million boxes of cherries, against the 130 million it had projected, and may cut again. Rain has left cracking and microfissures in some cherry orchards, and the agriculture minister has warned that it could cut volumes, harm fruit quality and encourage pests and disease. Extreme heat is forecast as summer arrives.",
      },
      {
        name: "Colombia and Central America",
        text: "Drought rather than flood. Colombia, El Salvador, Honduras and Panama have taken emergency measures, and less rain than normal is likely across southern Central America and northern South America through February. In southeastern South America it’s the reverse: more rain than normal.",
      },
      {
        name: "The Panama Canal",
        text: "After the driest November on record, the canal cuts the maximum draft for the largest ships to 49 feet from 27 December, and warns of “potentially more significant restrictions in the new year”. Much of the fruit shipped from the west coast of South America to Europe and the US East Coast passes through it.",
      },
    ],
    source:
      "Sources: WMO; ENFEN, Fresh Fruit and CultiVida, via Infobae; Bloomberg; Primicias; Frutas de Chile, via Radio Agricultura; Pauta; Meteored; Maritime Executive. Dates below.",
  },
  before: {
    title: "What it does to fruit before the doors close",
    intro: "Most of what decides how fruit arrives is settled before the container is sealed. This season pushes on all of it.",
    paras: [
      {
        lead: "Heat.",
        text: "Fruit picked in hot weather carries more field heat into the packhouse, and warm nights stop it cooling on its own. At this year’s International Blueberry Seminar in Trujillo, post-harvest adviser Jessica Rodríguez showed berries in direct sun reaching 30.6°C when the air was around 24°C. Firmness drops quickly in those conditions, and every hour between picking and cooling costs water.",
      },
      {
        lead: "Rain.",
        text: "Wet fruit and humid packhouses favour rot and disease. In cherries, rain causes cracking and microfissures; the smallest are easy to miss at packing and let rot in on the way.",
      },
      {
        lead: "Less shelf life.",
        text: "The result is fruit that can look fine at packing but has less time in it. “The fruit is no longer holding up for the number of transit days it used to,” says Simón Andrés Muñoz of CASM Blueberries. Several growers have moved from sea freight to air.",
      },
      {
        lead: "Warm loading.",
        text: "A reefer container is built to hold fruit at temperature, not to pull field heat out of it. Fruit that goes in warm takes far longer to come down than it would in a forced-air cooler, and the centre of each pallet cools last.",
      },
    ],
    source: "Sources: FreshPlaza, 10 Jul and 23 Nov 2026; Meteored, 9 Oct 2026.",
  },
  way: {
    title: "What happens on the way",
    paras: [
      {
        lead: "Roads.",
        text: "Floods cut the roads between farms, packhouses and ports. In Piura, the overflowing Yapatera river has cut access around Chulucanas and Morropón. When trucks wait, so does the fruit.",
      },
      {
        lead: "Ports.",
        text: "Peru’s navy expects strong swells through January. When swells close a port, loaded containers wait at the terminal and vessels miss their windows. Every extra day uses shelf life, even at the right temperature, and every move on and off power is a chance for the temperature to rise.",
      },
      {
        lead: "The canal.",
        text: "Tighter draft limits mean ships load lighter, and the canal authority warns of more significant restrictions in the new year. When schedules slip, containers can roll to later sailings and wait longer at transshipment hubs.",
      },
      {
        lead: "The result.",
        text: "Fruit with less shelf life in it, on journeys that are taking longer. The gap between what the fruit can take and what the trip asks of it is narrower than in a normal year.",
      },
    ],
    source: "Sources: ENFEN, via Infobae, 15 Dec 2026; Maritime Executive, 3 Dec 2026.",
  },
  disputes: {
    title: "Why disputes rise",
    paras: [
      "This season, more fruit is likely to arrive soft, decayed or short of shelf life, and someone will pay for it. Buyers deduct for arrival condition. Carriers and insurers ask whether the damage came from the journey or from the fruit itself.",
      "Under the Hague-Visby Rules, a carrier isn’t liable for loss arising from the goods’ own “inherent defect, quality or vice”. Fruit weakened by the weather is exactly where that argument gets made. Without a record of the fruit’s condition when it was loaded, and of what happened on the way, an exporter has little to answer with.",
    ],
    quote: {
      text: "Cherries are selling very well if they’re good quality. If they’re poor quality, they sell very badly.",
      by: "Iván Marambio, president of Frutas de Chile",
    },
    close: "The price gap between good and poor fruit is wide this season, and so is the value of showing where the difference came from.",
    source: "Source: Radio Agricultura, 12 Dec 2026 (translated).",
  },
  improve: {
    title: "What improves the outcome",
    intro: "The basics matter more than ever this season, because there’s less room for error. Seven things make the biggest difference.",
    steps: [
      {
        title: "Pick cool, and cool fast.",
        body: "Harvest in the cooler hours, shade picked fruit, and cut the time from harvest to cooling. Keep precooling and cold-store conditions tight.",
      },
      {
        title: "Load at temperature, and record it.",
        body: "Bring the fruit down to its target pulp temperature before stuffing, check it at the door and keep the readings. The reefer won’t finish the job for you.",
      },
      {
        title: "Grade for the journey.",
        body: "Rain-marked, cracked or soft fruit won’t hold up through a 40-day voyage. Send it on the shortest route or to nearer markets, and keep the long voyages for the firmest fruit.",
      },
      {
        title: "Choose the route for the fruit.",
        body: "Where you can, choose direct services over transshipment, book early around canal restrictions, and keep air freight for fruit that can’t take the time at sea.",
      },
      {
        title: "Plan for closures.",
        body: "Know your alternative road and port before you need them, and who checks that a container held at a terminal is plugged in and holding temperature.",
      },
      {
        title: "Agree the terms before you ship.",
        body: "Put quality standards, arrival inspection and who carries which risk in writing for this season’s conditions, so a dispute is settled on facts both sides already agreed.",
      },
      {
        title: "Keep evidence from inside the container.",
        body: "A record of temperature and humidity from packing to arrival, tied to where the container was and who had it, is what answers a deduction and wins a claim. Share it with your buyer as you go, not after a problem.",
      },
    ],
    source: "Sources: FreshPlaza, 10 Jul and 23 Nov 2026.",
  },
  suply: {
    title: "What our intelligence shows",
    intro:
      "We’re following this El Niño shipment by shipment. Suply combines every source: readings from our device inside each shipment, vessel positions from our own satellite tracking, carrier and port events, the physics of the reefer and the biology of the fruit. For every container, that answers the questions this season raises.",
    items: [
      {
        q: "Did the fruit go in warm?",
        a: "The first hours of readings show how fast the load came down to temperature, and whether a problem started before the doors closed.",
      },
      {
        q: "Where was time lost?",
        a: "Hours held at a terminal during a closure, the wait for the canal, each transshipment, and what the temperature did while the container waited.",
      },
      {
        q: "What did the journey cost the fruit?",
        a: "Read against the biology of what you ship, so you know which loads to sell first.",
      },
      {
        q: "Who was responsible?",
        a: "With the record tied to who had the container and when, a deduction or an “inherent vice” argument is answered with evidence, and the claim pack is ready in minutes.",
      },
      {
        q: "Do the charges match what happened?",
        a: "Demurrage and detention from closures and delays, checked against where the container actually was.",
      },
      {
        q: "Which routes held up?",
        a: "Across the season, which carriers, services and ports kept temperature and which didn’t, so the next load goes the better way.",
      },
    ],
    close: "Shipping through this season? Talk to us about your next loads.",
    talk: "Talk to us",
    assess: "Free cold chain assessment",
    assessHref: "/assessment",
  },
  sources: {
    title: "Sources",
    note: "This briefing reflects reports published up to 16 December 2026.",
    items: [
      { label: "WMO: record-breaking El Niño set to continue until at least March 2027", date: "3 Dec 2026", href: URL.wmo },
      { label: "NOAA Climate Prediction Center: ENSO diagnostic discussion", date: "10 Dec 2026", href: URL.noaa },
      { label: "Infobae: ENFEN’s communiqué on an extraordinary coastal El Niño", date: "15 Dec 2026", href: URL.enfen },
      { label: "Infobae: Fresh Fruit’s forecast for Peru’s agricultural exports", date: "9 Dec 2026", href: URL.freshFruit },
      { label: "Infobae: rain damage to crops in Piura", date: "12 Dec 2026", href: URL.piura },
      { label: "Bloomberg, via Claims Journal: Chiquita on banana supply", date: "27 Oct 2026", href: URL.chiquita },
      { label: "Primicias: Fusarium TR4 and the rains in Ecuador", date: "21 Jul 2026", href: URL.fusarium },
      { label: "Radio Agricultura: Frutas de Chile cuts its cherry forecast", date: "12 Dec 2026", href: URL.cherries },
      { label: "Pauta: Chile’s agriculture minister on fruit exports", date: "14 Dec 2026", href: URL.minister },
      { label: "Meteored: rain damage in Chile’s cherry orchards", date: "9 Oct 2026", href: URL.cracking },
      { label: "Maritime Executive: Panama Canal cuts Neopanamax draft", date: "3 Dec 2026", href: URL.canal },
      { label: "FreshPlaza: El Niño and blueberry shelf life", date: "23 Nov 2026", href: URL.blueberryTransit },
      { label: "FreshPlaza: heat and post-harvest risk in blueberries", date: "10 Jul 2026", href: URL.blueberryHeat },
    ],
  },
  band: {
    title: "El Niño doesn’t stop at the farm gate.",
    body: "The strongest El Niño since modern records began in 1950 is changing how fruit holds up between the packhouse and the market. We’re following it shipment by shipment. Our briefing covers what’s happening and what improves the outcome.",
    cta: "Read the briefing",
    figure: "+3.6°C",
    figureLabel: "Pacific sea temperature above normal, forecast for December to February\u00a0(WMO)",
  },
};

const es: ElNinoCopy = {
  hero: {
    title: "El Niño no se queda\nen el campo",
    intro:
      "El Niño más fuerte desde que comenzaron los registros modernos en 1950 está golpeando a los productores de toda América Latina. También está cambiando cómo resiste la fruta entre el empaque y el mercado. Aquí verá qué está pasando, qué le hace a la fruta en el contenedor y qué mejora el resultado.",
    meta: "Lectura de 8 minutos · Actualizado el 16 de diciembre de 2026",
    talk: "Hablemos de esta temporada",
  },
  contentsLabel: "Contenido del informe",
  contents: {
    happening: "Qué está pasando",
    countries: "País por país",
    before: "Antes de cerrar las puertas",
    way: "En el camino",
    disputes: "Por qué aumentan las disputas",
    improve: "Qué mejora el resultado",
    suply: "Lo que muestra nuestra inteligencia",
    sources: "Fuentes",
  },
  statsLabel: "El Niño 2026–27 en cuatro cifras",
  stats: [
    {
      figure: "+3,6 °C",
      label: "Temperatura media del mar prevista por encima de lo normal en el Pacífico central y oriental, de diciembre a febrero. Un récord.",
      source: "OMM, 3 dic. 2026",
    },
    {
      figure: "−36,9 %",
      label: "Exportaciones de arándanos del Perú en noviembre, frente al mismo mes del año anterior.",
      source: "Fresh Fruit, vía Infobae, 9 dic. 2026",
    },
    {
      figure: "90–92",
      label: "Millones de cajas de cerezas que Chile espera ahora esta temporada, frente a los 130 millones proyectados.",
      source: "Frutas de Chile, 12 dic. 2026",
    },
    {
      figure: "49 pies",
      label: "Calado máximo de los buques más grandes en el Canal de Panamá desde el 27 de diciembre, reducido tras el noviembre más seco registrado.",
      source: "Maritime Executive, 3 dic. 2026",
    },
  ],
  happening: {
    title: "Qué está pasando",
    paras: [
      "El Niño es un calentamiento periódico del Pacífico tropical que desplaza la lluvia y el calor en todo el mundo. Este es el más fuerte desde que comenzaron los registros modernos en 1950, según la Organización Meteorológica Mundial (OMM). La agencia estadounidense NOAA afirma que ya rivaliza con los eventos más fuertes.",
      "Está en su punto máximo ahora, en diciembre y enero. La OMM estima en casi un 100 % la probabilidad de que las condiciones de El Niño se mantengan hasta marzo de 2027, y en un 80 % para marzo a mayo. En la costa peruana, el ENFEN califica el Niño costero como de magnitud extraordinaria, su categoría más alta, y prevé que dure hasta marzo, baje a fuerte en abril y mayo, y termine hacia julio o agosto.",
      "En la práctica, es una temporada completa. La mayor parte de la fruta que se coseche y embarque en la región desde ahora hasta mediados de 2027 se cultivará, empacará y transportará en condiciones de El Niño.",
    ],
    source: "Fuentes: OMM, 3 dic. 2026; NOAA, 10 dic. 2026; comunicado del ENFEN del 14 dic. 2026, vía Infobae.",
  },
  timeline: {
    title: "La temporada de un vistazo, de diciembre de 2026 a agosto de 2027",
    note: "Las temporadas de exportación son ventanas habituales y varían según la región y la variedad. Las fases de El Niño son las que pronosticó el ENFEN el 14 de diciembre de 2026.",
    months: ["Dic", "Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago"],
    summary:
      "El punto máximo de El Niño, de diciembre a marzo, coincide con las temporadas de exportación de la cereza chilena, el mango y la uva peruanos, y la mayor parte de la uva chilena.",
    groups: [
      {
        label: "Clima",
        rows: [
          {
            label: "El Niño en la costa peruana",
            spoken: "Extraordinario de diciembre a marzo, fuerte en abril y mayo, luego en descenso, hasta terminar en julio o agosto.",
            bars: [
              { from: 0, to: 4, tone: "peak", text: "Extraordinario" },
              { from: 4, to: 6, tone: "strong", text: "Fuerte" },
              { from: 6, to: 9, tone: "easing", text: "En descenso" },
            ],
          },
          {
            label: "Lluvia intensa, costa de Perú",
            spoken: "Lluvias muy por encima de lo normal de diciembre a marzo.",
            bars: [{ from: 0, to: 4, tone: "weather" }],
          },
          {
            label: "Estación seca en Panamá",
            spoken: "De diciembre a abril.",
            bars: [{ from: 0, to: 5, tone: "weather" }],
          },
        ],
      },
      {
        label: "Temporadas de exportación habituales",
        rows: [
          { label: "Arándano, Perú", spoken: "Termina en diciembre.", bars: [{ from: 0, to: 1, tone: "fruit" }] },
          { label: "Cereza, Chile", spoken: "De diciembre a enero.", bars: [{ from: 0, to: 2, tone: "fruit" }] },
          { label: "Mango, Perú", spoken: "De diciembre a marzo.", bars: [{ from: 0, to: 4, tone: "fruit" }] },
          { label: "Uva, Perú", spoken: "De diciembre a marzo.", bars: [{ from: 0, to: 4, tone: "fruit" }] },
          { label: "Uva, Chile", spoken: "De diciembre a abril.", bars: [{ from: 0, to: 5, tone: "fruit" }] },
          { label: "Palta, Perú", spoken: "De abril a agosto.", bars: [{ from: 4, to: 9, tone: "fruit" }] },
          { label: "Banano, Ecuador", spoken: "Todo el año.", bars: [{ from: 0, to: 9, tone: "fruit" }] },
        ],
      },
    ],
  },
  countries: {
    title: "País por país",
    items: [
      {
        name: "Perú",
        text: "Cientos de distritos están en estado de emergencia por lluvias e inundaciones. Fresh Fruit prevé que las agroexportaciones cierren 2026 con una caída del 6,2 %, y de hasta un 17,2 % en 2027 si el clima sigue adverso; palta, arándano, café, mango y uva explican más de dos tercios de la pérdida. En partes de Piura, algunas áreas de arándano, mango y uva muestran daños del 50 al 60 %. El ENFEN prevé lluvias muy por encima de lo normal en la costa este verano, con los ríos de Tumbes a Lambayeque muy por encima de lo normal hasta marzo, y en Lima e Ica desde enero.",
      },
      {
        name: "Ecuador",
        text: "En estado de emergencia por lluvias intensas e inundaciones. El director ejecutivo de Chiquita prevé un final de 2026 y un inicio de 2027 muy difíciles para el banano. Las lluvias intensas en Ecuador, el mayor proveedor, pueden agravar las enfermedades de las plantas, dañar los cultivos y cortar carreteras. Con el Fusarium R4T confirmado en El Oro, el sector bananero advierte que las inundaciones pueden propagarlo con suelo contaminado.",
      },
      {
        name: "Chile",
        text: "Numerosos récords de lluvia y unos US$ 500 millones necesarios para la reconstrucción en Coquimbo. Tras las lluvias y granizadas, Frutas de Chile espera ahora 90–92 millones de cajas de cerezas, frente a los 130 millones que había proyectado, y no descarta nuevos recortes. Las lluvias han dejado partiduras y microfisuras en algunos huertos de cerezos, y el ministro de Agricultura advirtió que podrían “reducir los volúmenes de producción, perjudicar la calidad de la fruta y favorecer la aparición de plagas y enfermedades”. Se pronostica calor extremo con la llegada del verano.",
      },
      {
        name: "Colombia y Centroamérica",
        text: "Sequía en lugar de inundaciones. Colombia, El Salvador, Honduras y Panamá han tomado medidas de emergencia, y es probable que llueva menos de lo normal en el sur de Centroamérica y el norte de Sudamérica hasta febrero. En el sureste de Sudamérica ocurre lo contrario: más lluvia de lo normal.",
      },
      {
        name: "El Canal de Panamá",
        text: "Tras el noviembre más seco registrado, el canal reduce a 49 pies el calado máximo de los buques más grandes desde el 27 de diciembre, y advierte de restricciones potencialmente más significativas en el nuevo año. Buena parte de la fruta que va de la costa oeste de Sudamérica a Europa y a la costa este de Estados Unidos pasa por él.",
      },
    ],
    source:
      "Fuentes: OMM; ENFEN, Fresh Fruit y CultiVida, vía Infobae; Bloomberg; Primicias; Frutas de Chile, vía Radio Agricultura; Pauta; Meteored; Maritime Executive. Fechas más abajo.",
  },
  before: {
    title: "Lo que le hace a la fruta antes de cerrar las puertas",
    intro: "Casi todo lo que decide cómo llega la fruta se define antes de sellar el contenedor. Esta temporada presiona sobre todo ello.",
    paras: [
      {
        lead: "Calor.",
        text: "La fruta cosechada con calor lleva más calor de campo al empaque, y las noches cálidas impiden que se enfríe sola. En el Seminario Internacional de Arándanos de Trujillo de este año, la asesora de poscosecha Jessica Rodríguez mostró arándanos al sol directo que alcanzaban 30,6 °C con el aire a unos 24 °C. En esas condiciones la firmeza cae rápido, y cada hora entre la cosecha y el enfriamiento cuesta agua.",
      },
      {
        lead: "Lluvia.",
        text: "La fruta mojada y los empaques húmedos favorecen la pudrición y las enfermedades. En las cerezas, la lluvia causa partiduras y microfisuras; las más pequeñas pasan fácilmente inadvertidas en el empaque y dejan entrar la pudrición en el camino.",
      },
      {
        lead: "Menos vida útil.",
        text: "El resultado es fruta que puede verse bien en el empaque pero que tiene menos tiempo por delante. Según Simón Andrés Muñoz, de CASM Blueberries, la fruta ya no aguanta los días de tránsito que aguantaba antes. Varios productores han pasado del transporte marítimo al aéreo.",
      },
      {
        lead: "Carga en caliente.",
        text: "Un contenedor refrigerado está hecho para mantener la fruta a temperatura, no para sacarle el calor de campo. La fruta que entra caliente tarda mucho más en bajar que en un túnel de preenfriamiento, y el centro de cada pallet es lo último en enfriarse.",
      },
    ],
    source: "Fuentes: FreshPlaza, 10 jul. y 23 nov. 2026; Meteored, 9 oct. 2026.",
  },
  way: {
    title: "Lo que pasa en el camino",
    paras: [
      {
        lead: "Carreteras.",
        text: "Las inundaciones cortan las carreteras entre campos, empaques y puertos. En Piura, el desborde del río Yapatera ha cortado el paso en Chulucanas y afectado la comunicación terrestre en Morropón. Cuando los camiones esperan, la fruta también.",
      },
      {
        lead: "Puertos.",
        text: "La Marina de Guerra del Perú prevé oleajes fuertes hasta enero. Cuando el oleaje cierra un puerto, los contenedores cargados esperan en el terminal y los buques pierden sus ventanas. Cada día de más consume vida útil, incluso a la temperatura correcta, y cada desconexión de la energía es una oportunidad para que la temperatura suba.",
      },
      {
        lead: "El canal.",
        text: "Los límites de calado más estrictos obligan a los buques a cargar menos, y la autoridad del canal advierte de restricciones más significativas en el nuevo año. Cuando los itinerarios se retrasan, los contenedores pueden pasar a zarpes posteriores y esperar más en los puertos de transbordo.",
      },
      {
        lead: "El resultado.",
        text: "Fruta con menos vida útil, en viajes que duran más. El margen entre lo que la fruta aguanta y lo que el viaje le exige es más estrecho que en un año normal.",
      },
    ],
    source: "Fuentes: ENFEN, vía Infobae, 15 dic. 2026; Maritime Executive, 3 dic. 2026.",
  },
  disputes: {
    title: "Por qué aumentan las disputas",
    paras: [
      "Esta temporada es probable que más fruta llegue blanda, con pudrición o con poca vida útil, y alguien lo pagará. Los compradores descuentan por la condición de llegada. Transportistas y aseguradoras preguntan si el daño vino del viaje o de la propia fruta.",
      "Según las Reglas de La Haya-Visby, el transportista no responde por la pérdida que resulte del “vicio oculto, naturaleza especial o vicio propio de la mercancía”. La fruta debilitada por el clima es justo donde se plantea ese argumento. Sin un registro de la condición de la fruta al cargarla, y de lo que pasó en el camino, el exportador tiene poco con qué responder.",
    ],
    quote: {
      text: "Las cerezas se están vendiendo muy bien si es que la cereza es de buena calidad. Y si la cereza es de mala calidad, se vende muy mal.",
      by: "Iván Marambio, presidente de Frutas de Chile",
    },
    close: "La diferencia de precio entre la fruta buena y la mala es grande esta temporada, y también lo es el valor de mostrar de dónde viene esa diferencia.",
    source: "Fuente: Radio Agricultura, 12 dic. 2026.",
  },
  improve: {
    title: "Qué mejora el resultado",
    intro: "Lo básico importa más que nunca esta temporada, porque hay menos margen de error. Siete cosas marcan la mayor diferencia.",
    steps: [
      {
        title: "Coseche en fresco y enfríe rápido.",
        body: "Coseche en las horas más frescas, dé sombra a la fruta cosechada y acorte el tiempo entre la cosecha y el enfriamiento. Mantenga estrictas las condiciones de preenfriamiento y de cámara.",
      },
      {
        title: "Cargue a temperatura y regístrelo.",
        body: "Baje la fruta a su temperatura de pulpa objetivo antes de llenar el contenedor, verifíquela en la puerta y guarde las lecturas. El contenedor refrigerado no terminará el trabajo por usted.",
      },
      {
        title: "Seleccione para el viaje.",
        body: "La fruta marcada por la lluvia, partida o blanda no aguantará un viaje de 40 días. Envíela por la ruta más corta o a mercados más cercanos, y reserve los viajes largos para la fruta más firme.",
      },
      {
        title: "Elija la ruta según la fruta.",
        body: "Cuando pueda, prefiera servicios directos a los transbordos, reserve con anticipación ante las restricciones del canal y deje el transporte aéreo para la fruta que no aguanta el tiempo en el mar.",
      },
      {
        title: "Prepárese para los cierres.",
        body: "Tenga definidos una carretera y un puerto alternativos antes de necesitarlos, y sepa quién verifica que un contenedor retenido en el terminal esté conectado y manteniendo la temperatura.",
      },
      {
        title: "Acuerde las condiciones antes de embarcar.",
        body: "Ponga por escrito los estándares de calidad, la inspección de llegada y quién asume cada riesgo para las condiciones de esta temporada, para que una disputa se resuelva con hechos que ambas partes ya acordaron.",
      },
      {
        title: "Guarde evidencia desde dentro del contenedor.",
        body: "Un registro de temperatura y humedad del empaque a la llegada, vinculado a dónde estaba el contenedor y quién lo tenía, es lo que responde a un descuento y gana un reclamo. Compártalo con su comprador sobre la marcha, no después de un problema.",
      },
    ],
    source: "Fuentes: FreshPlaza, 10 jul. y 23 nov. 2026.",
  },
  suply: {
    title: "Lo que muestra nuestra inteligencia",
    intro:
      "Seguimos este Niño envío por envío. Suply combina todas las fuentes: las lecturas de nuestro dispositivo dentro de cada envío, la posición de los buques con nuestro propio seguimiento satelital, los eventos de transportistas y puertos, la física del contenedor refrigerado y la biología de la fruta. Para cada contenedor, eso responde las preguntas que plantea esta temporada.",
    items: [
      {
        q: "¿La fruta entró caliente?",
        a: "Las primeras horas de lecturas muestran qué tan rápido bajó la carga a su temperatura, y si el problema empezó antes de cerrar las puertas.",
      },
      {
        q: "¿Dónde se perdió tiempo?",
        a: "Las horas retenido en el terminal durante un cierre, la espera para cruzar el canal, cada transbordo, y lo que hizo la temperatura mientras el contenedor esperaba.",
      },
      {
        q: "¿Cuánto le costó el viaje a la fruta?",
        a: "Leído según la biología de lo que usted envía, para que sepa qué cargas vender primero.",
      },
      {
        q: "¿Quién fue responsable?",
        a: "Con el registro vinculado a quién tenía el contenedor y cuándo, un descuento o un argumento de “vicio propio” se responde con evidencia, y el paquete de reclamo está listo en minutos.",
      },
      {
        q: "¿Los cargos coinciden con lo que pasó?",
        a: "Demoras y detenciones por cierres y retrasos, contrastadas con dónde estaba realmente el contenedor.",
      },
      {
        q: "¿Qué rutas resistieron?",
        a: "A lo largo de la temporada, qué transportistas, servicios y puertos mantuvieron la temperatura y cuáles no, para que la próxima carga vaya por el mejor camino.",
      },
    ],
    close: "¿Envía fruta esta temporada? Hable con nosotros sobre sus próximas cargas.",
    talk: "Hable con nosotros",
    assess: "Evaluación gratuita",
    assessHref: "/assessment?lang=es",
  },
  sources: {
    title: "Fuentes",
    note: "Este informe refleja lo publicado hasta el 16 de diciembre de 2026.",
    items: [
      { label: "OMM: El Niño récord continuará al menos hasta marzo de 2027", date: "3 dic. 2026", href: URL.wmo },
      { label: "NOAA, Centro de Predicción Climática: discusión diagnóstica ENSO", date: "10 dic. 2026", href: URL.noaa },
      { label: "Infobae: comunicado del ENFEN sobre un Niño costero extraordinario", date: "15 dic. 2026", href: URL.enfen },
      { label: "Infobae: pronóstico de Fresh Fruit para las agroexportaciones del Perú", date: "9 dic. 2026", href: URL.freshFruit },
      { label: "Infobae: daños por lluvias en los cultivos de Piura", date: "12 dic. 2026", href: URL.piura },
      { label: "Bloomberg, vía Claims Journal: Chiquita sobre la oferta de banano", date: "27 oct. 2026", href: URL.chiquita },
      { label: "Primicias: el Fusarium R4T y las lluvias en Ecuador", date: "21 jul. 2026", href: URL.fusarium },
      { label: "Radio Agricultura: Frutas de Chile rebaja su proyección de cerezas", date: "12 dic. 2026", href: URL.cherries },
      { label: "Pauta: el ministro de Agricultura sobre las exportaciones de fruta", date: "14 dic. 2026", href: URL.minister },
      { label: "Meteored: daños por lluvia en los huertos de cerezos de Chile", date: "9 oct. 2026", href: URL.cracking },
      { label: "Maritime Executive: el Canal de Panamá reduce el calado Neopanamax", date: "3 dic. 2026", href: URL.canal },
      { label: "FreshPlaza: El Niño y la vida útil del arándano", date: "23 nov. 2026", href: URL.blueberryTransit },
      { label: "FreshPlaza: el calor y el riesgo poscosecha en arándanos", date: "10 jul. 2026", href: URL.blueberryHeat },
    ],
  },
  band: {
    title: "El Niño no se queda en el campo.",
    body: "El Niño más fuerte desde que comenzaron los registros modernos en 1950 está cambiando cómo resiste la fruta entre el empaque y el mercado. Lo seguimos envío por envío. Nuestro informe explica qué está pasando y qué mejora el resultado.",
    cta: "Leer el informe",
    figure: "+3,6 °C",
    figureLabel: "Temperatura del Pacífico por encima de lo normal, pronóstico de diciembre a febrero\u00a0(OMM)",
  },
};

export const EL_NINO_COPY: Record<Lang, ElNinoCopy> = { en, es };

/** Where the briefing lives in each language. */
export const EL_NINO_PATH: Record<Lang, string> = { en: "/el-nino", es: "/es/el-nino" };
