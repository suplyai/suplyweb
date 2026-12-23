/*
 * Collective Intelligence: the home page section and the page, in English and
 * Spanish (formal "usted").
 *
 * The scenarios are illustrative: the shipments, figures and network findings
 * in them are invented to show how the pieces fit, and the page says so. Keep
 * it that way: no live data, no network statistics, no customer results.
 * Which capabilities are available today and which are in development is set
 * in `together.items[].status`; check it with the team before changing it.
 */

export type Lang = "en" | "es";

export const CI_PATH: Record<Lang, string> = { en: "/collective-intelligence", es: "/es/collective-intelligence" };

/** The section ids, in page order, for in-page links. */
export const CI_SECTION_IDS = ["world", "evidence", "scenarios", "together", "privacy"] as const;

export type LayerKey = "climate" | "geopolitics" | "ports" | "schedules" | "ocean" | "regional";
export type ScenarioKey = "elnino" | "redsea" | "congestion";
export type Status = "now" | "dev";

export interface Item {
  title: string;
  body: string;
}

export interface Layer extends Item {
  key: LayerKey;
  /** Short functional labels drawn on the map for this layer. */
  marks: string[];
}

export interface Scenario {
  key: ScenarioKey;
  tab: string;
  title: string;
  /** One paragraph for each stage: global event, network evidence, personalised impact, recommended action. */
  stages: [string, string, string, string];
  /** An illustrative figure for the personalised impact. */
  figure: { value: string; label: string };
  /** What the recommended action achieves. */
  outcome: string;
  /** Labels drawn on the map: the event, the hub the evidence points to, your shipment, the new plan. */
  marks: { event: string; hub: string; you: string; plan: string };
  link?: { label: string; href: string };
}

export interface CollectiveCopy {
  band: {
    title: string;
    body: string;
    line: string;
    cta: string;
    marks: { weather: string; congestion: string; diversion: string; you: string };
  };
  hero: {
    title: string;
    intro: string;
    demo: string;
    see: string;
    views: { you: string; network: string };
    captions: { you: string; network: string };
    marks: { weather: string; congestion: string; diversion: string; storm: string; you: string };
  };
  world: { title: string; intro: string; caption: string; layers: Layer[] };
  evidence: {
    title: string;
    intro: string;
    caption: string;
    stages: string[];
    setPoint: string;
    pattern: string;
    items: Item[];
  };
  scenarios: {
    title: string;
    intro: string;
    label: string;
    stageNames: [string, string, string, string];
    figureLabel: string;
    next: string;
    again: string;
    items: Scenario[];
  };
  together: {
    title: string;
    intro: string;
    status: Record<Status, string>;
    items: (Item & { status: Status })[];
    note: string;
  };
  privacy: {
    title: string;
    line: string;
    intro: string;
    steps: Item[];
    neverTitle: string;
    never: string[];
  };
  close: { title: string; body: string; cta: string };
}

const en: CollectiveCopy = {
  band: {
    title: "A world of intelligence behind every shipment.",
    body: "Suply combines global events, environmental conditions and real-world intelligence from across its growing shipment network to identify emerging risks, anticipate disruption and protect your business.",
    line: "Every shipment makes the next one smarter.",
    cta: "Explore Collective Intelligence",
    marks: { weather: "El Niño", congestion: "Port congestion", diversion: "Route diversion", you: "Your shipment" },
  },
  hero: {
    title: "Individually informed.\nCollectively stronger.",
    intro:
      "What if you could learn from thousands of shipments beyond your own? Anticipate disruption before it reaches your supply chain and benefit from intelligence gathered around the world.",
    demo: "Book a demo",
    see: "See it in action",
    views: { you: "Your shipments", network: "The whole network" },
    captions: {
      you: "On your own: your lanes, your carriers, your history.",
      network: "Together: what shipments across the network are learning, wherever they travel.",
    },
    marks: { weather: "El Niño", congestion: "Port congestion", diversion: "Red Sea diversion", storm: "Typhoon", you: "Your shipment" },
  },
  world: {
    title: "The world is constantly changing",
    intro:
      "Weather, conflict, congestion and schedules shift every day, often far from your shipment and long before they reach it. Suply watches the forces that decide how your goods arrive.",
    caption: "Examples of what Suply watches, drawn for illustration.",
    layers: [
      {
        key: "climate",
        title: "Climate and extreme weather",
        body: "El Niño, heatwaves, floods and storms that change harvests, roads to port and conditions on board.",
        marks: ["El Niño warming", "Heavy rain"],
      },
      {
        key: "geopolitics",
        title: "Conflict and trade disruption",
        body: "Closures, sanctions and tariffs that shut routes or send fleets the long way round overnight.",
        marks: ["Red Sea closed", "Diverted via the Cape"],
      },
      {
        key: "ports",
        title: "Port congestion and industrial action",
        body: "Queues, crowded yards and strikes that strand containers and break onward connections.",
        marks: ["Congestion", "Strike"],
      },
      {
        key: "schedules",
        title: "Schedules and route diversions",
        body: "Blank sailings, omitted ports and canal restrictions that move your arrival date.",
        marks: ["Draft limit, Panama Canal", "Port omitted"],
      },
      {
        key: "ocean",
        title: "Ocean and atmospheric conditions",
        body: "Storms, swell, wind and air temperature that test the container and the cargo inside it.",
        marks: ["Typhoon", "Heavy swell"],
      },
      {
        key: "regional",
        title: "Regional and commodity risks",
        body: "Plant disease, harvest quality and local events that matter to one product on one lane.",
        marks: ["Plant disease", "Frost risk"],
      },
    ],
  },
  evidence: {
    title: "Learning from the real world",
    intro:
      "Forecasts say what might happen. Shipments show what does. Every journey on Suply adds evidence of how goods really travel, and where they come to harm.",
    caption:
      "Illustration: the temperature inside many shipments on one lane. The same rise appears at the same transshipment port.",
    stages: ["Packhouse", "Port of loading", "At sea", "Transshipment", "At sea", "Arrival"],
    setPoint: "Set temperature",
    pattern: "The pattern: a rise during transshipment",
    items: [
      { title: "Temperature and environmental patterns", body: "How heat, humidity and gases build up, lane by lane and season by season." },
      { title: "Carrier and vessel performance", body: "Which services keep to schedule and look after reefers, measured rather than promised." },
      { title: "Transit times and transshipment delays", body: "Where containers wait, for how long, and what the waiting costs." },
      { title: "Product deterioration and premature ripening", body: "How each product responds to what it went through on the way." },
      { title: "Quality inspections and delivery outcomes", body: "What inspections found on arrival, joined to the journey that led there." },
      { title: "Claims, losses and interventions that worked", body: "What was lost, what was recovered, and which actions made the difference." },
    ],
  },
  scenarios: {
    title: "From global complexity to individual clarity",
    intro:
      "Many signals become one recommendation about your shipment: what is happening, what it means for you, and what to do about it.",
    label: "Illustrative scenarios",
    stageNames: ["Global event", "Network evidence", "Personalised impact", "Recommended action"],
    figureLabel: "Illustrative figures, not customer results",
    next: "Next",
    again: "Start again",
    items: [
      {
        key: "elnino",
        tab: "El Niño and bananas",
        title: "El Niño reaches Ecuador’s banana farms",
        stages: [
          "A strong El Niño brings heavy rain and heat to coastal Ecuador. Roads to the port flood, packing slows and fruit waits longer in the heat before it is loaded.",
          "Across the network, bananas loaded after heavy rain show the same signs: warmer fruit at gate-in, longer waits at the port of loading and more early ripening on arrival, worst after transshipment at Balboa.",
          "Your 12 containers loading in Posorja next week are booked on a service that transships at Balboa, and three are packed at farms where the roads are already flooding.",
          "Pre-cool the three exposed loads before stuffing, move them to the direct service to Rotterdam, and tell your buyer now so the ripening rooms are ready. Suply keeps the record in case a claim follows.",
        ],
        figure: { value: "US$330,000", label: "cargo value at stake in 12 containers" },
        outcome: "Fewer ripe arrivals, no wait at Balboa, and a buyer who isn’t surprised.",
        marks: { event: "El Niño rain", hub: "Balboa", you: "Your containers", plan: "Direct service" },
        link: { label: "Read the El Niño briefing", href: "/el-nino" },
      },
      {
        key: "redsea",
        tab: "Red Sea diversion",
        title: "Conflict closes the Red Sea",
        stages: [
          "Conflict near the Bab el-Mandeb strait makes the Red Sea unsafe. Carriers divert Asia–Europe services around the Cape of Good Hope, adding 10 to 14 days.",
          "Suply’s own satellite tracking shows vessels turning south before schedules change, and past diversions show which products, lanes and ports suffer most from the extra days.",
          "Your grapes from Nhava Sheva to Rotterdam are on a vessel that changed course this morning. Twelve more days would take them past the shelf life your buyer agreed to.",
          "Agree a new delivery window with your buyer today, and move next week’s loads to the fastest service still sailing. Suply keeps the temperature and position record for any dispute.",
        ],
        figure: { value: "US$240,000", label: "cargo value at stake in 8 containers" },
        outcome: "A delay your buyer planned for, not a rejection on arrival.",
        marks: { event: "Red Sea closed", hub: "Cape of Good Hope", you: "Your vessel", plan: "New delivery window" },
      },
      {
        key: "congestion",
        tab: "Port congestion in Europe",
        title: "Congestion builds in Rotterdam and Antwerp",
        stages: [
          "Strikes and crowded yards push waiting times up in Rotterdam and Antwerp. Feeder services to the UK, Scandinavia and the Baltic start sailing without their connections.",
          "In past congestion, containers waited days longer for feeders, ran up demurrage and detention, and some reefers sat unplugged in the yard.",
          "Two of your reefers discharge in Rotterdam on Thursday for a feeder to Gothenburg. The feeder is likely to sail without them, and free time ends on Monday.",
          "Move them to the next feeder with space or onto a truck, ask the terminal to keep them plugged in, and challenge charges the congestion caused, with Suply’s record as evidence.",
        ],
        figure: { value: "US$4,800", label: "in demurrage and detention at stake, before any damage to the cargo" },
        outcome: "Cargo that keeps moving, and charges you don’t pay.",
        marks: { event: "Strike and congestion", hub: "Feeder missed", you: "Your reefers", plan: "Truck to Gothenburg" },
      },
    ],
  },
  together: {
    title: "Stronger together",
    intro:
      "Every shipment adds to what the network knows. The more journeys Suply sees, the earlier it can warn, the sharper its comparisons and the better its advice.",
    status: { now: "Available now", dev: "In development" },
    items: [
      {
        title: "Early warnings",
        body: "Alerts about a shipment while there is still time to act, from its own readings, its position and the events around it.",
        status: "now",
      },
      {
        title: "Continuous improvement",
        body: "Each of your journeys teaches Suply your lanes, carriers and seasons, so the next one is better planned.",
        status: "now",
      },
      {
        title: "Predictive insights",
        body: "Risks forecast from patterns across the network, before they show up in your own shipments.",
        status: "dev",
      },
      {
        title: "Industry benchmarking",
        body: "How your lanes, carriers and outcomes compare with anonymised peers.",
        status: "dev",
      },
      {
        title: "Shared learning",
        body: "Interventions that worked for one shipment, suggested for the next one in the same situation.",
        status: "dev",
      },
    ],
    note: "Capabilities marked in development are not available yet.",
  },
  privacy: {
    title: "Private by design",
    line: "Your data stays yours. The intelligence benefits everyone.",
    intro:
      "Collective intelligence only works if every member can trust it. Your commercial information is never shared. What the network learns from is anonymised and aggregated, so everyone benefits without anyone being exposed.",
    steps: [
      {
        title: "Your shipments",
        body: "Your readings, routes, documents and results belong to you, visible only to your team and the people you choose to share them with.",
      },
      {
        title: "Anonymised and aggregated",
        body: "The network learns only from what your agreement permits, with names, prices and parties removed and results combined with many others.",
      },
      {
        title: "Shared as intelligence",
        body: "What comes back is a pattern, a warning or a benchmark, never another company’s shipment.",
      },
    ],
    neverTitle: "Never shared across the network",
    never: [
      "Prices, invoices and freight rates",
      "Customer and supplier names",
      "Volumes and order details",
      "Claim amounts and settlements",
      "Documents and correspondence",
    ],
  },
  close: {
    title: "The more we see together, the more we can prevent.",
    body: "Join a growing intelligence network dedicated to protecting the world’s most valuable shipments.",
    cta: "Book a demo",
  },
};

const es: CollectiveCopy = {
  band: {
    title: "Un mundo de inteligencia detrás de cada envío.",
    body: "Suply combina eventos globales, condiciones ambientales e inteligencia del mundo real de toda su creciente red de envíos para identificar riesgos emergentes, anticipar disrupciones y proteger su negocio.",
    line: "Cada envío hace más inteligente al siguiente.",
    cta: "Explore la Inteligencia Colectiva",
    marks: { weather: "El Niño", congestion: "Congestión portuaria", diversion: "Desvío de ruta", you: "Su envío" },
  },
  hero: {
    title: "Información individual.\nFuerza colectiva.",
    intro:
      "¿Y si pudiera aprender de miles de envíos además de los suyos? Anticípese a las disrupciones antes de que lleguen a su cadena de suministro y benefíciese de la inteligencia reunida en todo el mundo.",
    demo: "Reserve una demostración",
    see: "Véalo en acción",
    views: { you: "Sus envíos", network: "Toda la red" },
    captions: {
      you: "Por su cuenta: sus rutas, sus navieras, su historial.",
      network: "En conjunto: lo que aprenden los envíos de toda la red, viajen por donde viajen.",
    },
    marks: { weather: "El Niño", congestion: "Congestión portuaria", diversion: "Desvío del mar Rojo", storm: "Tifón", you: "Su envío" },
  },
  world: {
    title: "El mundo cambia constantemente",
    intro:
      "El clima, los conflictos, la congestión y los itinerarios cambian cada día, a menudo lejos de su envío y mucho antes de que lo alcancen. Suply vigila las fuerzas que deciden cómo llega su mercancía.",
    caption: "Ejemplos de lo que vigila Suply, dibujados como ilustración.",
    layers: [
      {
        key: "climate",
        title: "Clima y fenómenos extremos",
        body: "El Niño, olas de calor, inundaciones y tormentas que cambian las cosechas, los caminos al puerto y las condiciones a bordo.",
        marks: ["Calentamiento de El Niño", "Lluvias intensas"],
      },
      {
        key: "geopolitics",
        title: "Conflictos y disrupciones comerciales",
        body: "Cierres, sanciones y aranceles que cierran rutas o desvían flotas por el camino largo de un día para otro.",
        marks: ["Mar Rojo cerrado", "Desvío por el Cabo"],
      },
      {
        key: "ports",
        title: "Congestión portuaria y huelgas",
        body: "Colas, patios saturados y huelgas que dejan contenedores varados y rompen las conexiones siguientes.",
        marks: ["Congestión", "Huelga"],
      },
      {
        key: "schedules",
        title: "Itinerarios y desvíos de ruta",
        body: "Salidas canceladas, puertos omitidos y restricciones en los canales que cambian su fecha de llegada.",
        marks: ["Calado limitado, canal de Panamá", "Escala omitida"],
      },
      {
        key: "ocean",
        title: "Condiciones oceánicas y atmosféricas",
        body: "Tormentas, oleaje, viento y temperatura del aire que ponen a prueba el contenedor y la carga que lleva.",
        marks: ["Tifón", "Oleaje fuerte"],
      },
      {
        key: "regional",
        title: "Riesgos regionales y por producto",
        body: "Enfermedades de cultivos, calidad de cosecha y sucesos locales que afectan a un producto en una ruta.",
        marks: ["Enfermedad de cultivos", "Riesgo de heladas"],
      },
    ],
  },
  evidence: {
    title: "Aprender del mundo real",
    intro:
      "Los pronósticos dicen lo que podría pasar. Los envíos muestran lo que pasa. Cada viaje en Suply suma evidencia de cómo viaja realmente la mercancía y de dónde sufre daños.",
    caption:
      "Ilustración: la temperatura dentro de muchos envíos en una misma ruta. La misma subida aparece en el mismo puerto de transbordo.",
    stages: ["Empacadora", "Puerto de carga", "En el mar", "Transbordo", "En el mar", "Llegada"],
    setPoint: "Temperatura programada",
    pattern: "El patrón: una subida durante el transbordo",
    items: [
      { title: "Patrones de temperatura y del ambiente", body: "Cómo se acumulan el calor, la humedad y los gases, ruta por ruta y temporada por temporada." },
      { title: "Desempeño de navieras y buques", body: "Qué servicios cumplen sus itinerarios y cuidan los contenedores refrigerados, medido y no prometido." },
      { title: "Tiempos de tránsito y demoras en transbordo", body: "Dónde esperan los contenedores, cuánto tiempo y cuánto cuesta esa espera." },
      { title: "Deterioro del producto y maduración prematura", body: "Cómo responde cada producto a lo que vivió en el camino." },
      { title: "Inspecciones de calidad y resultados de entrega", body: "Lo que encontraron las inspecciones a la llegada, unido al viaje que llevó hasta ahí." },
      { title: "Reclamos, pérdidas e intervenciones que funcionaron", body: "Lo que se perdió, lo que se recuperó y qué acciones marcaron la diferencia." },
    ],
  },
  scenarios: {
    title: "De la complejidad global a la claridad individual",
    intro:
      "Muchas señales se convierten en una recomendación sobre su envío: qué está pasando, qué significa para usted y qué hacer al respecto.",
    label: "Escenarios ilustrativos",
    stageNames: ["Evento global", "Evidencia de la red", "Impacto en su envío", "Acción recomendada"],
    figureLabel: "Cifras ilustrativas, no resultados de clientes",
    next: "Siguiente",
    again: "Empezar de nuevo",
    items: [
      {
        key: "elnino",
        tab: "El Niño y el banano",
        title: "El Niño llega a las fincas bananeras de Ecuador",
        stages: [
          "Un El Niño fuerte trae lluvias intensas y calor a la costa de Ecuador. Los caminos al puerto se inundan, el empaque se retrasa y la fruta espera más tiempo al calor antes de cargarse.",
          "En toda la red, el banano cargado tras lluvias intensas muestra las mismas señales: fruta más caliente al ingresar a puerto, esperas más largas en el puerto de carga y más maduración temprana a la llegada, sobre todo tras el transbordo en Balboa.",
          "Sus 12 contenedores que cargan en Posorja la próxima semana van en un servicio con transbordo en Balboa, y tres se empacan en fincas donde los caminos ya se están inundando.",
          "Preenfríe las tres cargas expuestas antes de llenar los contenedores, páselas al servicio directo a Róterdam y avise ahora a su comprador para que tenga listas las cámaras de maduración. Suply guarda el registro por si surge un reclamo.",
        ],
        figure: { value: "US$330.000", label: "en carga en juego en 12 contenedores" },
        outcome: "Menos fruta madura a la llegada, sin espera en Balboa y un comprador sin sorpresas.",
        marks: { event: "Lluvias de El Niño", hub: "Balboa", you: "Sus contenedores", plan: "Servicio directo" },
        link: { label: "Lea el informe sobre El Niño", href: "/es/el-nino" },
      },
      {
        key: "redsea",
        tab: "Desvío del mar Rojo",
        title: "Un conflicto cierra el mar Rojo",
        stages: [
          "Un conflicto cerca del estrecho de Bab el-Mandeb vuelve inseguro el mar Rojo. Las navieras desvían los servicios entre Asia y Europa por el cabo de Buena Esperanza, lo que suma de 10 a 14 días.",
          "El rastreo satelital propio de Suply muestra los buques girando al sur antes de que cambien los itinerarios, y los desvíos anteriores muestran qué productos, rutas y puertos sufren más con los días extra.",
          "Su uva de Nhava Sheva a Róterdam va en un buque que cambió de rumbo esta mañana. Doce días más la llevarían más allá de la vida útil que acordó con su comprador.",
          "Acuerde hoy una nueva ventana de entrega con su comprador y pase las cargas de la próxima semana al servicio más rápido que siga operando. Suply guarda el registro de temperatura y posición para cualquier disputa.",
        ],
        figure: { value: "US$240.000", label: "en carga en juego en 8 contenedores" },
        outcome: "Un retraso que su comprador pudo prever, no un rechazo a la llegada.",
        marks: { event: "Mar Rojo cerrado", hub: "Cabo de Buena Esperanza", you: "Su buque", plan: "Nueva ventana de entrega" },
      },
      {
        key: "congestion",
        tab: "Congestión en puertos europeos",
        title: "La congestión crece en Róterdam y Amberes",
        stages: [
          "Las huelgas y los patios saturados alargan las esperas en Róterdam y Amberes. Los servicios feeder hacia el Reino Unido, Escandinavia y el Báltico empiezan a zarpar sin sus conexiones.",
          "En congestiones anteriores, los contenedores esperaron días más por los feeders, acumularon demoras y detenciones, y algunos refrigerados quedaron desconectados en el patio.",
          "Dos de sus contenedores refrigerados descargan en Róterdam el jueves para un feeder a Gotemburgo. Es probable que el feeder zarpe sin ellos, y el tiempo libre termina el lunes.",
          "Páselos al siguiente feeder con espacio o a un camión, pida a la terminal que los mantenga conectados e impugne los cargos que causó la congestión, con el registro de Suply como evidencia.",
        ],
        figure: { value: "US$4.800", label: "en demoras y detenciones en juego, antes de cualquier daño a la carga" },
        outcome: "Carga que sigue en movimiento y cargos que no paga.",
        marks: { event: "Huelga y congestión", hub: "Feeder perdido", you: "Sus refrigerados", plan: "Camión a Gotemburgo" },
      },
    ],
  },
  together: {
    title: "Más fuertes juntos",
    intro:
      "Cada envío suma a lo que sabe la red. Cuantos más viajes ve Suply, antes puede avisar, más precisas son sus comparaciones y mejores sus recomendaciones.",
    status: { now: "Disponible hoy", dev: "En desarrollo" },
    items: [
      {
        title: "Alertas tempranas",
        body: "Avisos sobre un envío mientras aún hay tiempo para actuar, a partir de sus lecturas, su posición y los eventos a su alrededor.",
        status: "now",
      },
      {
        title: "Mejora continua",
        body: "Cada uno de sus viajes le enseña a Suply sus rutas, navieras y temporadas, para planificar mejor el siguiente.",
        status: "now",
      },
      {
        title: "Predicciones",
        body: "Riesgos anticipados a partir de patrones de toda la red, antes de que aparezcan en sus propios envíos.",
        status: "dev",
      },
      {
        title: "Comparación con la industria",
        body: "Cómo se comparan sus rutas, navieras y resultados con los de pares anónimos.",
        status: "dev",
      },
      {
        title: "Aprendizaje compartido",
        body: "Las intervenciones que funcionaron en un envío, sugeridas para el siguiente en la misma situación.",
        status: "dev",
      },
    ],
    note: "Las capacidades marcadas en desarrollo aún no están disponibles.",
  },
  privacy: {
    title: "Privacidad desde el diseño",
    line: "Sus datos siguen siendo suyos. La inteligencia beneficia a todos.",
    intro:
      "La inteligencia colectiva solo funciona si todos pueden confiar en ella. Su información comercial nunca se comparte. Lo que aprende la red está anonimizado y agregado, para que todos se beneficien sin que nadie quede expuesto.",
    steps: [
      {
        title: "Sus envíos",
        body: "Sus lecturas, rutas, documentos y resultados le pertenecen, visibles solo para su equipo y para las personas con quienes usted decida compartirlos.",
      },
      {
        title: "Anonimizados y agregados",
        body: "La red aprende solo de lo que su acuerdo permite, sin nombres, precios ni partes, y con resultados combinados con muchos otros.",
      },
      {
        title: "Compartidos como inteligencia",
        body: "Lo que vuelve es un patrón, una alerta o una comparación, nunca el envío de otra empresa.",
      },
    ],
    neverTitle: "Nunca se comparte en la red",
    never: [
      "Precios, facturas y tarifas de flete",
      "Nombres de clientes y proveedores",
      "Volúmenes y detalles de pedidos",
      "Montos de reclamos y acuerdos",
      "Documentos y correspondencia",
    ],
  },
  close: {
    title: "Cuanto más vemos juntos, más podemos prevenir.",
    body: "Únase a una red de inteligencia en crecimiento dedicada a proteger los envíos más valiosos del mundo.",
    cta: "Reserve una demostración",
  },
};

export const CI_COPY: Record<Lang, CollectiveCopy> = { en, es };
