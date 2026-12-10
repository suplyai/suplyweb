import type { Lang } from "../i18n/translations";

export interface FaqItem {
  q: string;
  a: string;
  link?: { href: string; label: string };
}

export interface FaqCategory {
  label: string;
  slug: string;
  items: FaqItem[];
}

interface BilingualCategory {
  en: FaqCategory;
  es: FaqCategory;
}

const BILINGUAL: BilingualCategory[] = [
  {
    en: {
      label: "AI agents, MCP & integrations",
      slug: "ai-mcp-integrations",
      items: [
        {
          q: "What is agentic cold chain intelligence?",
          a: "Agentic cold chain intelligence gives AI agents access to shipment visibility, sensor readings and operational context so they can help assess a shipment and support a workflow. Suply combines vessel positions, carrier milestones, cargo conditions and supporting evidence, then makes that intelligence available through MCP, REST APIs or supported enterprise integrations. Access to intelligence is not the same as permission to take autonomous action.",
          link: { href: "/#ai-integration", label: "See the Suply agent experience →" },
        },
        {
          q: "What is MCP, and how does it connect AI agents to Suply?",
          a: "MCP stands for Model Context Protocol, a protocol that lets AI applications access external data and tools. Suply's MCP-compatible access lets a configured AI agent request shipment information and intelligence instead of relying on a manually copied tracking report. REST APIs provide another route for enterprise systems and custom applications. API access is for Suply customers; contact Suply to confirm the supported setup.",
          link: { href: "https://modelcontextprotocol.io/docs/getting-started/intro", label: "Read the Model Context Protocol introduction →" },
        },
        {
          q: "Can I use Suply with ChatGPT, Claude, Microsoft Copilot, SAP or Snowflake?",
          a: "Suply is designed to supply intelligence to the AI agents and enterprise systems your business already uses through MCP, REST APIs or supported enterprise integrations. The connection method depends on the system, its available tools and your configured access; a platform logo does not mean a native, one-click connector is available for every product or edition. Contact Suply to confirm the integration for your stack.",
        },
        {
          q: "What cold chain data can an AI agent retrieve from Suply?",
          a: "Suply intelligence covers shipment locations, vessel positions, carrier milestones and ETAs alongside temperature, cargo condition, transshipments, port dwell and operational risk. It can provide supporting evidence and recommended actions, with the available detail depending on the shipment's records and sensor coverage. A last observed vessel position is not a confirmed current cargo location, and an illustrative agent response is not live shipment data.",
        },
        {
          q: "Does AI-agent integration replace cold chain monitoring or shipment tracking?",
          a: "No. Cold chain visibility remains the foundation: Suply's tracking, carrier milestones and sensor telemetry supply the evidence. MCP and REST APIs make that shipment intelligence accessible to existing AI agents and enterprise systems; they do not replace the devices, create missing readings or remove connectivity gaps. Suply provides the physical-world intelligence layer, while your business keeps its own AI stack.",
        },
      ],
    },
    es: {
      label: "Agentes de IA, MCP e integraciones",
      slug: "ia-mcp-integraciones",
      items: [
        {
          q: "¿Qué es la inteligencia de cadena de frío para agentes de IA?",
          a: "La inteligencia de cadena de frío para agentes de IA permite que estos accedan a la visibilidad de envíos, lecturas de sensores y contexto operativo para ayudar a evaluar un envío y apoyar un flujo de trabajo. Suply combina posiciones de buques, hitos de transportistas, condiciones de la carga y evidencia, y ofrece esa inteligencia mediante MCP, APIs REST o integraciones empresariales compatibles. Acceder a inteligencia no equivale a tener permiso para actuar de forma autónoma.",
          link: { href: "/es#ai-integration", label: "Ver la experiencia de agentes de Suply →" },
        },
        {
          q: "¿Qué es MCP y cómo conecta los agentes de IA con Suply?",
          a: "MCP significa Model Context Protocol, un protocolo que permite a las aplicaciones de IA acceder a datos y herramientas externas. El acceso compatible con MCP de Suply permite que un agente configurado consulte información e inteligencia de envíos sin depender de un reporte de seguimiento copiado manualmente. Las APIs REST ofrecen otra vía para sistemas empresariales y aplicaciones propias. El acceso a las APIs es para clientes de Suply; contacta a Suply para confirmar la configuración compatible.",
          link: { href: "https://modelcontextprotocol.io/docs/getting-started/intro", label: "Leer la introducción a Model Context Protocol →" },
        },
        {
          q: "¿Puedo usar Suply con ChatGPT, Claude, Microsoft Copilot, SAP o Snowflake?",
          a: "Suply está diseñado para aportar inteligencia a los agentes de IA y sistemas empresariales que tu empresa ya utiliza mediante MCP, APIs REST o integraciones empresariales compatibles. La forma de conexión depende del sistema, sus herramientas disponibles y el acceso configurado; un logotipo no significa que exista un conector nativo de un solo clic para cada producto o edición. Contacta a Suply para confirmar la integración con tus sistemas.",
        },
        {
          q: "¿Qué datos de cadena de frío puede consultar un agente de IA en Suply?",
          a: "La inteligencia de Suply incluye ubicaciones de envíos, posiciones de buques, hitos de transportistas y ETAs, junto con temperatura, condiciones de la carga, transbordos, espera en puerto y riesgo operativo. Puede aportar evidencia y acciones recomendadas; el detalle disponible depende de los registros del envío y la cobertura de sensores. La última posición observada de un buque no confirma la ubicación actual de la carga, y una respuesta ilustrativa de un agente no es información en vivo.",
        },
        {
          q: "¿La integración con agentes de IA reemplaza el monitoreo de cadena de frío o el seguimiento?",
          a: "No. La visibilidad de cadena de frío sigue siendo la base: el seguimiento, los hitos de transportistas y los datos de sensores de Suply aportan la evidencia. MCP y las APIs REST permiten que los agentes de IA y sistemas empresariales existentes accedan a esa inteligencia; no reemplazan los dispositivos, crean lecturas faltantes ni eliminan las brechas de conectividad. Suply aporta la capa de inteligencia del mundo físico, mientras tu empresa mantiene sus propias herramientas de IA.",
        },
      ],
    },
  },
  {
    en: {
      label: "How it works",
      slug: "how-it-works",
      items: [
        {
          q: "What exactly is Suply ECHO?",
          a: "A small single-trip sensor, about the size of a stick of gum, that you place with your cargo. It records condition continuously through the journey and sends it to our platform, which tells you what happened in plain language.",
        },
        {
          q: "How is this different from the tracker I use now?",
          a: "Most trackers show you a dot on a map and a temperature line. ECHO is built to explain what that data means: what happened, where, when, and during whose custody. The device is the simple part; the intelligence is the product.",
          link: { href: "/data-loggers-vs-cold-chain-intelligence", label: "Data loggers vs cold chain intelligence →" },
        },
        {
          q: "Do I need to be technical to use it?",
          a: "No. You place the device, ship as normal, and read a clear report at the other end. There's nothing to configure and no app to wrestle with.",
        },
        {
          q: "Does it track location as well as temperature?",
          a: "Yes. ECHO ties condition to the journey, so an excursion isn't just \"the temperature moved,\" it's tied to a leg, a moment, and a custodian.",
        },
        {
          q: "What does \"single-trip\" mean? Do I send it back?",
          a: "No returns and no reverse logistics. The device travels one journey and is safely disposed of at the end. Nothing to collect, recharge, or ship back.",
        },
        {
          q: "Is this hardware or software?",
          a: "Both, but the value is the software. The device gathers the data; our platform turns it into understanding you can act on.",
        },
      ],
    },
    es: {
      label: "Cómo funciona",
      slug: "como-funciona",
      items: [
        {
          q: "¿Qué es exactamente Suply ECHO?",
          a: "Un pequeño sensor de un solo viaje, aproximadamente del tamaño de un chicle, que colocas con tu carga. Registra las condiciones de forma continua a lo largo del trayecto y lo envía a nuestra plataforma, que te dice en lenguaje claro qué ha ocurrido.",
        },
        {
          q: "¿En qué se diferencia del rastreador que uso ahora?",
          a: "La mayoría de los rastreadores te muestran un punto en un mapa y una línea de temperatura. ECHO está diseñado para explicar qué significan esos datos: qué ocurrió, dónde, cuándo y bajo la custodia de quién. El dispositivo es la parte sencilla; la inteligencia es el producto.",
          link: { href: "/es/data-loggers-vs-cold-chain-intelligence", label: "Data loggers vs inteligencia de cadena de frío →" },
        },
        {
          q: "¿Necesito conocimientos técnicos para usarlo?",
          a: "No. Colocas el dispositivo, envías con normalidad y lees un informe claro al final. No hay nada que configurar ni ninguna aplicación con la que lidiar.",
        },
        {
          q: "¿Rastrea la ubicación además de la temperatura?",
          a: "Sí. ECHO vincula las condiciones con el trayecto, de modo que una excursión no es solo «la temperatura cambió», sino que está ligada a un tramo, un momento y un responsable de la custodia.",
        },
        {
          q: "¿Qué significa «un solo viaje»? ¿Tengo que devolverlo?",
          a: "Sin devoluciones ni logística inversa. El dispositivo hace un trayecto y se elimina de forma segura al final. Nada que recoger, recargar ni devolver.",
        },
        {
          q: "¿Es hardware o software?",
          a: "Ambos, pero el valor está en el software. El dispositivo recoge los datos; nuestra plataforma los convierte en conocimiento sobre el que puedes actuar.",
        },
      ],
    },
  },
  {
    en: {
      label: "Coverage & connectivity",
      slug: "coverage-connectivity",
      items: [
        {
          q: "My current tracker goes dark in steel containers and at remote depots. Does ECHO have the same problem?",
          a: "No — and this is a fundamental difference. ECHO records temperature and humidity continuously regardless of connectivity. Every time it reaches a gateway, it uploads the complete log for that leg: you get a full, timestamped assessment of exactly what happened since the last check-in. The Suply gateway network covers port handling, depot dwell, overland legs and airport transfers, so check-ins happen far more frequently than with a cellular tracker. Open ocean is the one leg with no gateways; satellite connectivity in 2027 will close that gap too.",
        },
        {
          q: "So it's not a SIM-based tracker?",
          a: "Correct. A SIM tracker has to find its own cellular signal, which is why it goes dark inside a steel container, at a remote depot, or during overland legs in coverage blackspots. ECHO is detected by the surrounding network of gateways instead, so it keeps reporting across the legs where cellular drops out.",
        },
        {
          q: "How big is the network, and is it growing?",
          a: "Over 100 million gateways worldwide, growing by around a million a month. That density, and its pace, is what turns \"we lost the signal\" into a continuous record across the whole journey.",
        },
        {
          q: "What about the open ocean, where there are no gateways at all?",
          a: "Satellite connectivity is coming in 2027, which will close the remaining open-water gaps and give true end-to-end coverage on even the longest deep-sea legs. Today the gateway network already covers far more of the journey than a cellular tracker; satellite extends that to all of it.",
        },
        {
          q: "Does it need a SIM, Wi-Fi, or my own infrastructure?",
          a: "No. It connects through the Suply network on its own. You set up nothing, and you don't install anything at your sites or your customers'.",
        },
        {
          q: "What happens during stretches with no coverage?",
          a: "It keeps recording continuously and reports as soon as it's back in range, so you get a complete picture rather than a gap at the moment the risk was highest.",
        },
        {
          q: "Does it work across ocean, air, and road?",
          a: "Yes, all three. The device is the same; what changes is how the platform reads the journey for each mode.",
        },
        {
          q: "How often does it record?",
          a: "Continuously through the trip, so slow, small excursions that arrival-only logging would miss are still captured.",
        },
      ],
    },
    es: {
      label: "Cobertura y conectividad",
      slug: "cobertura-conectividad",
      items: [
        {
          q: "Mi rastreador actual se desconecta en contenedores de acero y depósitos remotos. ¿ECHO tiene el mismo problema?",
          a: "No, y esta es una diferencia fundamental. ECHO registra temperatura y humedad de forma continua independientemente de la conectividad. Cada vez que alcanza un gateway, sube el registro completo de ese tramo: obtienes una evaluación completa y con marca de tiempo de exactamente lo que ocurrió desde el último check-in. La red de gateways Suply cubre la manipulación en puertos, la permanencia en depósitos, los tramos terrestres y las transferencias aeroportuarias, por lo que los check-ins se producen con mucha más frecuencia que con un rastreador celular. El océano abierto es el único tramo sin gateways; la conectividad por satélite en 2027 cerrará también esa brecha.",
        },
        {
          q: "¿Entonces no es un rastreador basado en SIM?",
          a: "Correcto. Un rastreador SIM tiene que encontrar su propia señal celular, por eso se desconecta dentro de un contenedor de acero, en un depósito remoto o durante tramos terrestres en zonas sin cobertura. ECHO es detectado por la red circundante de gateways, por lo que sigue informando en los tramos donde la señal celular falla.",
        },
        {
          q: "¿Qué tamaño tiene la red y está creciendo?",
          a: "Más de 100 millones de gateways en todo el mundo, creciendo en torno a un millón al mes. Esa densidad, y su ritmo, es lo que convierte «perdimos la señal» en un registro continuo a lo largo de todo el trayecto.",
        },
        {
          q: "¿Qué pasa en el océano abierto, donde no hay gateways?",
          a: "La conectividad por satélite llegará en 2027, lo que cerrará las brechas restantes en aguas abiertas y ofrecerá cobertura de extremo a extremo incluso en los tramos de alta mar más largos. Hoy la red de gateways ya cubre mucho más del trayecto que un rastreador celular; el satélite lo extenderá a todo.",
        },
        {
          q: "¿Necesita una SIM, Wi-Fi o mi propia infraestructura?",
          a: "No. Se conecta a través de la red Suply por sí solo. No configuras nada y no instalas nada en tus instalaciones ni en las de tus clientes.",
        },
        {
          q: "¿Qué ocurre durante tramos sin cobertura?",
          a: "Sigue registrando de forma continua e informa en cuanto vuelve a tener cobertura, de modo que obtienes una imagen completa en lugar de una laguna en el momento en que el riesgo era mayor.",
        },
        {
          q: "¿Funciona en transporte marítimo, aéreo y por carretera?",
          a: "Sí, los tres. El dispositivo es el mismo; lo que cambia es cómo la plataforma interpreta el trayecto para cada modo.",
        },
        {
          q: "¿Con qué frecuencia registra?",
          a: "De forma continua durante todo el trayecto, de modo que las excursiones lentas y pequeñas que un registro solo en destino pasaría por alto quedan igualmente capturadas.",
        },
      ],
    },
  },
  {
    en: {
      label: "The data you get back",
      slug: "data",
      items: [
        {
          q: "What do I actually receive at the end of a shipment?",
          a: "A clear report: whether there was an excursion, where and when it happened, how serious it was, and whether the cargo was likely affected. A verdict, not a spreadsheet to interpret.",
        },
        {
          q: "Do I have to read charts and work it out myself?",
          a: "No. The platform reads the data for you and explains it in plain language. The raw detail is there if you want it, but you don't need it to know what happened.",
        },
        {
          q: "Can I see a shipment while it's still moving?",
          a: "Yes. You can follow the journey in progress, not just review it after arrival, so you can act while there's still time.",
        },
        {
          q: "Can my buyer or carrier see the same information?",
          a: "Yes. Everyone can be looking at the same neutral account of what happened, which is what keeps a dispute from turning into your word against theirs.",
        },
        {
          q: "Is the report available in other languages?",
          a: "Yes. The same account can be read in different languages, so both sides of a trade understand what happened without anything lost in translation.",
        },
        {
          q: "Can I get the data into my own systems?",
          a: "Yes. The data and reports can be accessed and shared so they fit how your team already works.",
        },
      ],
    },
    es: {
      label: "Los datos que recibes",
      slug: "datos",
      items: [
        {
          q: "¿Qué recibo exactamente al final de un envío?",
          a: "Un informe claro: si hubo una excursión, dónde y cuándo ocurrió, cuán grave fue y si la carga probablemente se vio afectada. Un veredicto, no una hoja de cálculo que interpretar.",
        },
        {
          q: "¿Tengo que leer gráficos y deducirlo yo mismo?",
          a: "No. La plataforma lee los datos por ti y los explica en lenguaje claro. El detalle en bruto está disponible si lo necesitas, pero no hace falta para saber qué ocurrió.",
        },
        {
          q: "¿Puedo ver un envío mientras todavía está en movimiento?",
          a: "Sí. Puedes seguir el trayecto en curso, no solo revisarlo después de la llegada, de modo que puedes actuar mientras todavía hay tiempo.",
        },
        {
          q: "¿Pueden mi comprador o transportista ver la misma información?",
          a: "Sí. Todo el mundo puede ver el mismo relato neutral de lo que ocurrió, lo que evita que una disputa se convierta en tu palabra contra la suya.",
        },
        {
          q: "¿Está disponible el informe en otros idiomas?",
          a: "Sí. El mismo relato puede leerse en diferentes idiomas, de modo que ambas partes de una transacción entienden lo que ocurrió sin que nada se pierda en la traducción.",
        },
        {
          q: "¿Puedo integrar los datos en mis propios sistemas?",
          a: "Sí. Los datos y los informes pueden accederse y compartirse de manera que encajen con la forma en que tu equipo ya trabaja.",
        },
      ],
    },
  },
  {
    en: {
      label: "Using it day to day",
      slug: "day-to-day",
      items: [
        {
          q: "How do I deploy it? Where does it go?",
          a: "You place it with the cargo and ship as normal. It's small and unobtrusive, and there's no setup step.",
        },
        {
          q: "How long does it take to get going on a shipment?",
          a: "Seconds. There's nothing to charge, pair, or program before it ships.",
        },
        {
          q: "Does it slow down packing or loading?",
          a: "No. It adds essentially nothing to your existing process.",
        },
        {
          q: "Can I put one on every shipment, or only the important ones?",
          a: "Every shipment. ECHO is designed to go on all of them, so you're never blind on the one that fails, and you don't have to guess in advance which that'll be.",
        },
        {
          q: "Who handles it through the journey, my team or yours?",
          a: "Your team simply ships as usual. The connectivity and the intelligence are handled by us in the background.",
        },
        {
          q: "What if I ship many different products and lanes?",
          a: "That's the normal case. The platform understands what \"good\" looks like for different commodities and routes, so the reports are relevant to what you're actually shipping.",
        },
      ],
    },
    es: {
      label: "Uso diario",
      slug: "uso-diario",
      items: [
        {
          q: "¿Cómo lo despliego? ¿Dónde va?",
          a: "Lo colocas con la carga y envías con normalidad. Es pequeño y discreto, y no hay ningún paso de configuración.",
        },
        {
          q: "¿Cuánto tarda en estar operativo para un envío?",
          a: "Segundos. No hay nada que cargar, sincronizar ni programar antes de que salga.",
        },
        {
          q: "¿Ralentiza el embalaje o la carga?",
          a: "No. Añade esencialmente nada a tu proceso existente.",
        },
        {
          q: "¿Puedo ponerlo en todos los envíos o solo en los importantes?",
          a: "En todos los envíos. ECHO está diseñado para ir en todos ellos, de modo que nunca estás ciego en el que falla, y no tienes que adivinar de antemano cuál será.",
        },
        {
          q: "¿Quién se encarga durante el trayecto, mi equipo o el vuestro?",
          a: "Tu equipo simplemente envía como de costumbre. La conectividad y la inteligencia las gestionamos nosotros en segundo plano.",
        },
        {
          q: "¿Qué pasa si envío muchos productos y rutas diferentes?",
          a: "Ese es el caso normal. La plataforma entiende cómo es «bueno» para diferentes mercancías y rutas, de modo que los informes son relevantes para lo que realmente envías.",
        },
      ],
    },
  },
  {
    en: {
      label: "Safety & disposal",
      slug: "safety",
      items: [
        {
          q: "Is it safe to fly? Will it trigger dangerous-goods handling?",
          a: "ECHO is non-lithium and non-hazardous, so it avoids the dangerous-goods paperwork, approvals, and friction that lithium trackers carry onto every flight.",
        },
        {
          q: "Does it need any special handling or paperwork?",
          a: "No. You stick it on, ship it, and bin it. No approvals, no extra documentation.",
        },
        {
          q: "How do I dispose of it at the end of a trip?",
          a: "It's safely disposable. No returns, no recharging, no special collection.",
        },
        {
          q: "Is it safe around food and perishable cargo?",
          a: "Yes. It's designed to travel with cargo, including perishable goods, without issue.",
        },
        {
          q: "Why does the non-lithium point matter to me?",
          a: "Because lithium devices restrict what you can fly and add cost and delay to every shipment. ECHO removes that burden entirely, which matters most on air freight.",
        },
        {
          q: "Are there any restrictions on where I can send it?",
          a: "It's built for global trade lanes. If you have unusual destinations we'll confirm, but the default answer is that it goes where your cargo goes.",
        },
      ],
    },
    es: {
      label: "Seguridad y eliminación",
      slug: "seguridad",
      items: [
        {
          q: "¿Es seguro para volar? ¿Generará trámites de mercancías peligrosas?",
          a: "ECHO no tiene litio y no es peligroso, por lo que evita los trámites, aprobaciones y fricciones de mercancías peligrosas que los rastreadores de litio llevan en cada vuelo.",
        },
        {
          q: "¿Requiere algún manejo especial o documentación?",
          a: "No. Lo pegas, lo envías y lo tiras. Sin aprobaciones, sin documentación adicional.",
        },
        {
          q: "¿Cómo lo elimino al final de un viaje?",
          a: "Se puede eliminar de forma segura. Sin devoluciones, sin recarga, sin recogida especial.",
        },
        {
          q: "¿Es seguro junto a alimentos y carga perecedera?",
          a: "Sí. Está diseñado para viajar con la carga, incluidos los productos perecederos, sin ningún problema.",
        },
        {
          q: "¿Por qué es importante para mí el punto de no tener litio?",
          a: "Porque los dispositivos de litio restringen lo que puedes transportar en avión y añaden coste y retrasos a cada envío. ECHO elimina esa carga por completo, lo que importa especialmente en el flete aéreo.",
        },
        {
          q: "¿Hay restricciones sobre adónde puedo enviarlo?",
          a: "Está diseñado para rutas comerciales globales. Si tienes destinos inusuales lo confirmaremos, pero la respuesta por defecto es que va donde va tu carga.",
        },
      ],
    },
  },
  {
    en: {
      label: "Claims & insurance",
      slug: "claims-insurance",
      items: [
        {
          q: "How do I prove a cold chain failure for an insurance claim?",
          a: "Insurers reject claims built on gap-filled tracker feeds or a single arrival reading. What closes a claim is a continuous, timestamped temperature record tied to location and custody. Suply gives you exactly that: a signed digital record showing the excursion, the leg it happened on, and who had custody — packaged as a ready-to-file claim pack.",
        },
        {
          q: "What evidence do insurers actually accept for spoiled cargo?",
          a: "A continuous condition log from an independent device, timestamps that match the shipment's journey, and proof the record wasn't edited. Suply records are cryptographically signed, so the insurer can verify the data is original — it's a neutral account, not your word against the carrier's.",
        },
        {
          q: "Who is liable when cargo spoils in transit — the carrier, the forwarder, or me?",
          a: "It depends on whose custody the excursion happened in. That's why Suply tags every excursion to a journey phase — origin, vessel or flight leg, port or airport dwell — and the custodian responsible for it. With the failure placed on a specific leg, liability stops being a debate.",
        },
        {
          q: "What's the best cold chain monitoring for exporters?",
          a: "For exporters shipping at scale, the practical criteria are: works on every shipment (not just the valuable ones), no returns or charging, no dangerous-goods paperwork on air freight, and reports your buyer and insurer will accept. Suply is built around those four: made to go on every shipment, single-use, non-lithium, and every trip ends in a signed record.",
          link: { href: "/data-loggers-vs-cold-chain-intelligence", label: "Data loggers vs cold chain intelligence →" },
        },
        {
          q: "Can Suply data reduce my insurance premiums?",
          a: "Monitoring every shipment gives you an evidence-backed loss history, and carrier performance data shows insurers where your risk actually sits. Exporters use that record to negotiate terms, dispute unfair rejections, and stop paying for uncertainty twice — once in premiums, once in unrecovered claims.",
        },
      ],
    },
    es: {
      label: "Reclamos y seguros",
      slug: "reclamos-seguros",
      items: [
        {
          q: "¿Cómo demuestro un fallo de cadena de frío para un reclamo de seguro?",
          a: "Las aseguradoras rechazan reclamos basados en feeds de rastreadores con lagunas o en una sola lectura a la llegada. Lo que cierra un reclamo es un registro de temperatura continuo y con marcas de tiempo, vinculado a ubicación y custodia. Suply te da exactamente eso: un registro digital firmado que muestra la excursión, el tramo donde ocurrió y quién tenía la custodia — empaquetado como un expediente de reclamo listo para presentar.",
        },
        {
          q: "¿Qué evidencia aceptan realmente las aseguradoras por carga estropeada?",
          a: "Un registro de condiciones continuo de un dispositivo independiente, marcas de tiempo que coinciden con el trayecto del envío y prueba de que el registro no fue editado. Los registros de Suply están firmados criptográficamente, de modo que la aseguradora puede verificar que los datos son originales — es un relato neutral, no tu palabra contra la del transportista.",
        },
        {
          q: "¿Quién es responsable cuando la carga se estropea en tránsito: el transportista, el transitario o yo?",
          a: "Depende de bajo la custodia de quién ocurrió la excursión. Por eso Suply etiqueta cada excursión con una fase del trayecto — origen, tramo de buque o vuelo, espera en puerto o aeropuerto — y el custodio responsable. Con el fallo ubicado en un tramo específico, la responsabilidad deja de ser un debate.",
        },
        {
          q: "¿Cuál es la mejor monitorización de cadena de frío para exportadores?",
          a: "Para exportadores que envían a escala, los criterios prácticos son: funciona en todos los envíos (no solo en los valiosos), sin devoluciones ni recargas, sin trámites de mercancías peligrosas en el flete aéreo, e informes que tu comprador y tu aseguradora aceptarán. Suply está construido en torno a esos cuatro: pensado para ir en todos los envíos, un solo uso, sin litio, y cada viaje termina en un registro firmado.",
          link: { href: "/es/data-loggers-vs-cold-chain-intelligence", label: "Data loggers vs inteligencia de cadena de frío →" },
        },
        {
          q: "¿Pueden los datos de Suply reducir mis primas de seguro?",
          a: "Monitorizar cada envío te da un historial de pérdidas respaldado por evidencia, y los datos de desempeño de transportistas muestran a las aseguradoras dónde está realmente tu riesgo. Los exportadores usan ese registro para negociar condiciones, disputar rechazos injustos y dejar de pagar dos veces por la incertidumbre — una en primas y otra en reclamos no recuperados.",
        },
      ],
    },
  },
  {
    en: {
      label: "Getting started",
      slug: "getting-started",
      items: [
        {
          q: "I already use a sensor tag. Is switching a hassle?",
          a: "No. The deployment is simpler than what you use now, with no returns, no charging, and no configuration — so switching usually means less work, not more.",
        },
        {
          q: "Can I run it alongside my current solution to compare?",
          a: "Yes, and many people do exactly that. Put ECHO on the same shipments and judge it against what you use today.",
        },
        {
          q: "How do I trial it?",
          a: "The usual starting point is a pilot on a few of your real lanes, so you see the reports on your own shipments before committing.",
        },
        {
          q: "What do you need from me to get started?",
          a: "Your main lanes and the kind of cargo you ship. That's enough for us to set up a pilot and confirm coverage.",
        },
        {
          q: "How quickly can I be up and running?",
          a: "Quickly. Once we have your lanes, getting devices onto your next shipments is straightforward.",
        },
        {
          q: "Who do I talk to?",
          a: "Get in touch through the site and we'll set up a short call to map your lanes and a pilot.",
        },
      ],
    },
    es: {
      label: "Cómo empezar",
      slug: "como-empezar",
      items: [
        {
          q: "Ya uso una etiqueta sensora. ¿Cambiar es complicado?",
          a: "No. El despliegue es más sencillo que lo que usas ahora, sin devoluciones, sin carga y sin configuración, así que cambiar suele significar menos trabajo, no más.",
        },
        {
          q: "¿Puedo usarlo junto con mi solución actual para comparar?",
          a: "Sí, y mucha gente hace exactamente eso. Pon ECHO en los mismos envíos y compáralo con lo que usas hoy.",
        },
        {
          q: "¿Cómo hago una prueba?",
          a: "El punto de partida habitual es un piloto en algunas de tus rutas reales, de modo que ves los informes en tus propios envíos antes de comprometerte.",
        },
        {
          q: "¿Qué necesitáis de mí para empezar?",
          a: "Tus rutas principales y el tipo de carga que envías. Eso es suficiente para que configuremos un piloto y confirmemos la cobertura.",
        },
        {
          q: "¿Con qué rapidez puedo estar operativo?",
          a: "Rápidamente. Una vez que tenemos tus rutas, poner los dispositivos en tus próximos envíos es sencillo.",
        },
        {
          q: "¿Con quién hablo?",
          a: "Ponte en contacto a través del sitio y organizaremos una breve llamada para mapear tus rutas y un piloto.",
        },
      ],
    },
  },
];

export function getFaqCategories(lang: Lang): FaqCategory[] {
  return BILINGUAL.map(b => b[lang]);
}

export const FAQ_CATEGORIES = getFaqCategories("en");
