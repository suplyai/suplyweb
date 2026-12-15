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
          a: "Agentic cold chain intelligence gives AI agents access to shipment visibility, readings from inside the shipment and operational context so they can help assess a shipment and support a workflow. Suply combines vessel positions, carrier milestones, cargo conditions and supporting evidence, then makes that intelligence available through MCP, REST APIs or supported enterprise integrations. Access to intelligence is not the same as permission to take autonomous action.",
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
          a: "Suply intelligence covers shipment locations, vessel positions, carrier milestones and ETAs alongside temperature, cargo condition, transshipments, port dwell and operational risk. It can provide supporting evidence and recommended actions, with the available detail depending on the shipment's records and monitoring coverage. A last observed vessel position is not a confirmed current cargo location, and an illustrative agent response is not live shipment data.",
        },
        {
          q: "Does AI-agent integration replace cold chain monitoring or shipment tracking?",
          a: "No. Cold chain visibility remains the foundation: Suply's tracking, carrier milestones and readings from inside the shipment supply the evidence. MCP and REST APIs make that shipment intelligence accessible to existing AI agents and enterprise systems; they do not replace the monitoring itself, create missing readings or remove connectivity gaps. Suply provides the physical-world intelligence layer, while your business keeps its own AI stack.",
        },
      ],
    },
    es: {
      label: "Agentes de IA, MCP e integraciones",
      slug: "ia-mcp-integraciones",
      items: [
        {
          q: "¿Qué es la inteligencia de cadena de frío para agentes de IA?",
          a: "La inteligencia de cadena de frío para agentes de IA permite que estos accedan a la visibilidad de envíos, lecturas desde dentro del envío y contexto operativo para ayudar a evaluar un envío y apoyar un flujo de trabajo. Suply combina posiciones de buques, hitos de transportistas, condiciones de la carga y evidencia, y ofrece esa inteligencia mediante MCP, APIs REST o integraciones empresariales compatibles. Acceder a inteligencia no equivale a tener permiso para actuar de forma autónoma.",
        },
        {
          q: "¿Qué es MCP y cómo conecta los agentes de IA con Suply?",
          a: "MCP significa Model Context Protocol, un protocolo que permite a las aplicaciones de IA acceder a datos y herramientas externas. El acceso compatible con MCP de Suply permite que un agente configurado consulte información e inteligencia de envíos sin depender de un reporte de seguimiento copiado manualmente. Las APIs REST ofrecen otra vía para sistemas empresariales y aplicaciones propias. El acceso a las APIs es para clientes de Suply; contacte a Suply para confirmar la configuración compatible.",
          link: { href: "https://modelcontextprotocol.io/docs/getting-started/intro", label: "Leer la introducción a Model Context Protocol →" },
        },
        {
          q: "¿Puedo usar Suply con ChatGPT, Claude, Microsoft Copilot, SAP o Snowflake?",
          a: "Suply está diseñado para aportar inteligencia a los agentes de IA y sistemas empresariales que su empresa ya utiliza mediante MCP, APIs REST o integraciones empresariales compatibles. La forma de conexión depende del sistema, sus herramientas disponibles y el acceso configurado; un logotipo no significa que exista un conector nativo de un solo clic para cada producto o edición. Contacte a Suply para confirmar la integración con sus sistemas.",
        },
        {
          q: "¿Qué datos de cadena de frío puede consultar un agente de IA en Suply?",
          a: "La inteligencia de Suply incluye ubicaciones de envíos, posiciones de buques, hitos de transportistas y ETAs, junto con temperatura, condiciones de la carga, transbordos, espera en puerto y riesgo operativo. Puede aportar evidencia y acciones recomendadas; el detalle disponible depende de los registros del envío y la cobertura del monitoreo. La última posición observada de un buque no confirma la ubicación actual de la carga, y una respuesta ilustrativa de un agente no es información en vivo.",
        },
        {
          q: "¿La integración con agentes de IA reemplaza el monitoreo de cadena de frío o el seguimiento?",
          a: "No. La visibilidad de cadena de frío sigue siendo la base: el seguimiento, los hitos de transportistas y las lecturas desde dentro del envío de Suply aportan la evidencia. MCP y las APIs REST permiten que los agentes de IA y sistemas empresariales existentes accedan a esa inteligencia; no reemplazan el monitoreo en sí, crean lecturas faltantes ni eliminan las brechas de conectividad. Suply aporta la capa de inteligencia del mundo físico, mientras su empresa mantiene sus propias herramientas de IA.",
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
          q: "How does Suply work?",
          a: "Suply travels with your cargo and records temperature and humidity from inside the shipment, through the whole journey. Our platform turns that record into answers in plain language: what happened, where, how, and who's responsible.",
        },
        {
          q: "How is this different from the tracker I use now?",
          a: "Your tracker gives you readings: where the cargo was and what the temperature did. Suply turns readings into answers: what happened, where, when, and in whose custody, and the evidence to act on it with a carrier, buyer or insurer. Recording the data is the simple part; the intelligence is the product.",
          link: { href: "/data-loggers-vs-cold-chain-intelligence", label: "Data loggers vs cold chain intelligence →" },
        },
        {
          q: "Do I need to be technical to use it?",
          a: "No. Suply goes in with the cargo, the shipment moves as normal, and you read a clear report at the other end. There's nothing to configure and no app to wrestle with.",
        },
        {
          q: "Does it track location as well as temperature?",
          a: "Yes. Suply ties condition to the journey, so an excursion isn't just \"the temperature moved\": it's tied to a leg, a moment, and a custodian.",
        },
        {
          q: "Do I have to manage anything?",
          a: "No. We look after the connectivity. Suply goes in with the cargo and the shipment moves as normal.",
        },
      ],
    },
    es: {
      label: "Cómo funciona",
      slug: "como-funciona",
      items: [
        {
          q: "¿Cómo funciona Suply?",
          a: "Suply viaja con su carga y registra la temperatura y la humedad desde el interior del envío, durante todo el trayecto. Nuestra plataforma convierte ese registro en respuestas en lenguaje claro: qué ocurrió, dónde, cómo y quién es responsable.",
        },
        {
          q: "¿En qué se diferencia del rastreador que uso ahora?",
          a: "Su rastreador le da lecturas: dónde estaba la carga y qué hizo la temperatura. Suply convierte las lecturas en respuestas: qué ocurrió, dónde, cuándo y bajo la custodia de quién, y la evidencia para actuar ante un transportista, un comprador o una aseguradora. Registrar los datos es la parte sencilla; la inteligencia es el producto.",
          link: { href: "/es/data-loggers-vs-cold-chain-intelligence", label: "Data loggers vs inteligencia de cadena de frío →" },
        },
        {
          q: "¿Necesito conocimientos técnicos para usarlo?",
          a: "No. Suply va con la carga, el envío sigue con normalidad y usted lee un informe claro al final. No hay nada que configurar ni ninguna aplicación con la que lidiar.",
        },
        {
          q: "¿Rastrea la ubicación además de la temperatura?",
          a: "Sí. Suply vincula las condiciones con el trayecto, de modo que una excursión no es solo «la temperatura cambió», sino que está ligada a un tramo, un momento y un responsable de la custodia.",
        },
        {
          q: "¿Tengo que gestionar algo?",
          a: "No. Nosotros nos ocupamos de la conectividad. Suply va con la carga y el envío sigue con normalidad.",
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
          q: "Does it report in real time?",
          a: "Yes. Suply reports in real time through the parts of the journey where your cargo is handled: load-out, port or airport, warehouse and final delivery.",
        },
        {
          q: "What about mid-ocean or mid-flight?",
          a: "No cold chain monitoring connects mid-ocean on a container ship, and none connects mid-flight: that's true across the industry. It's also not where damage usually happens. Damage happens at the milestones: load-out, departure, arrival, warehouse handling, final delivery. That's where Suply reports.",
        },
        {
          q: "What happens during stretches with no coverage?",
          a: "Pulse, our device for ocean, keeps recording and sends every reading as soon as it's back in range, so you get a complete picture rather than a gap at the moment the risk was highest. Echo, our device for air, keeps the highest temperature it reaches and reports it the next time it's picked up.",
        },
        {
          q: "Is there anything to set up?",
          a: "No. Suply connects on its own, in any country. There's nothing to set up at your sites or your customers'.",
        },
        {
          q: "Does it work across ocean, air, and road?",
          a: "Yes, all three. The platform reads the journey the right way for each mode and lane.",
        },
        {
          q: "How often does it record?",
          a: "Often enough to catch slow, small excursions that arrival-only logging would miss, through the whole trip.",
        },
      ],
    },
    es: {
      label: "Cobertura y conectividad",
      slug: "cobertura-conectividad",
      items: [
        {
          q: "¿Reporta en tiempo real?",
          a: "Sí. Suply reporta en tiempo real en los tramos donde se manipula su carga: la carga en origen, el puerto o aeropuerto, el almacén y la entrega final.",
        },
        {
          q: "¿Y en alta mar o en pleno vuelo?",
          a: "Ningún monitoreo de cadena de frío se conecta en alta mar en un buque portacontenedores, ni en pleno vuelo: eso vale para toda la industria. Tampoco es donde suele ocurrir el daño. El daño ocurre en los hitos: la carga en origen, la salida, la llegada, la manipulación en almacén y la entrega final. Ahí es donde reporta Suply.",
        },
        {
          q: "¿Qué ocurre durante tramos sin cobertura?",
          a: "Pulse, nuestro dispositivo para marítimo, sigue registrando y envía cada lectura en cuanto vuelve a tener cobertura, de modo que obtiene una imagen completa en lugar de una laguna en el momento en que el riesgo era mayor. Echo, nuestro dispositivo para aéreo, guarda la temperatura más alta que alcanza y la envía la próxima vez que se detecta.",
        },
        {
          q: "¿Hay algo que configurar?",
          a: "No. Suply se conecta por sí solo, en cualquier país. No hay nada que configurar ni en sus sedes ni en las de sus clientes.",
        },
        {
          q: "¿Funciona en transporte marítimo, aéreo y por carretera?",
          a: "Sí, los tres. La plataforma interpreta el trayecto de la forma adecuada para cada modo y cada ruta.",
        },
        {
          q: "¿Con qué frecuencia registra?",
          a: "Con la frecuencia suficiente para captar las excursiones lentas y pequeñas que un registro solo en destino pasaría por alto, durante todo el trayecto.",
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
          q: "Can my customers, suppliers or carriers see the same information?",
          a: "Yes, if you choose. You decide who follows each shipment and what they see, so everyone can be looking at the same neutral account of what happened, which is what keeps a dispute from turning into your word against theirs.",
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
      label: "Los datos que recibe",
      slug: "datos",
      items: [
        {
          q: "¿Qué recibo exactamente al final de un envío?",
          a: "Un informe claro: si hubo una excursión, dónde y cuándo ocurrió, cuán grave fue y si la carga probablemente se vio afectada. Un veredicto, no una hoja de cálculo que interpretar.",
        },
        {
          q: "¿Tengo que leer gráficos y deducirlo yo mismo?",
          a: "No. La plataforma lee los datos por usted y los explica en lenguaje claro. El detalle en bruto está disponible si lo necesita, pero no hace falta para saber qué ocurrió.",
        },
        {
          q: "¿Puedo ver un envío mientras todavía está en movimiento?",
          a: "Sí. Puede seguir el trayecto en curso, no solo revisarlo después de la llegada, de modo que puede actuar mientras todavía hay tiempo.",
        },
        {
          q: "¿Pueden mis clientes, proveedores o transportistas ver la misma información?",
          a: "Sí, si usted lo decide. Usted elige quién sigue cada envío y qué ve, así que todos pueden ver el mismo relato neutral de lo que ocurrió, lo que evita que una disputa se convierta en su palabra contra la de ellos.",
        },
        {
          q: "¿Está disponible el informe en otros idiomas?",
          a: "Sí. El mismo relato puede leerse en diferentes idiomas, de modo que ambas partes de una transacción entienden lo que ocurrió sin que nada se pierda en la traducción.",
        },
        {
          q: "¿Puedo integrar los datos en mis propios sistemas?",
          a: "Sí. Los datos y los informes pueden accederse y compartirse de manera que encajen con la forma en que su equipo ya trabaja.",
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
          q: "How do I add Suply to a shipment?",
          a: "Suply goes in with the cargo at origin, and the shipment moves as normal. There's no setup step on your side.",
        },
        {
          q: "How long does it take to get going on a shipment?",
          a: "Seconds. Suply goes in with the cargo and the shipment moves as normal; there's nothing to configure.",
        },
        {
          q: "Does it slow down packing or loading?",
          a: "No. It adds essentially nothing to your existing process.",
        },
        {
          q: "Can I use it on every shipment, or only the important ones?",
          a: "Every shipment. Because we keep monitoring at the lowest cost that does the job for each use case, it can go on all of them, so you're never blind on the one that fails, and you don't have to guess in advance which that'll be.",
        },
        {
          q: "Who handles it through the journey, my team or yours?",
          a: "Your team carries on as usual. The connectivity and the intelligence are handled by us in the background.",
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
          q: "¿Cómo añado Suply a un envío?",
          a: "Suply va con la carga desde el origen, y el envío sigue con normalidad. No hay ningún paso de configuración por su parte.",
        },
        {
          q: "¿Cuánto tarda en estar operativo para un envío?",
          a: "Segundos. Suply va con la carga y el envío sigue con normalidad; no hay nada que configurar.",
        },
        {
          q: "¿Ralentiza el embalaje o la carga?",
          a: "No. Prácticamente no añade nada a su proceso existente.",
        },
        {
          q: "¿Puedo usarlo en todos los envíos o solo en los importantes?",
          a: "En todos los envíos. Como mantenemos el monitoreo al menor costo que cumple con cada caso de uso, puede ir en todos, de modo que nunca está a ciegas en el que falla, y no tiene que adivinar de antemano cuál será.",
        },
        {
          q: "¿Quién se encarga durante el trayecto, mi equipo o el de ustedes?",
          a: "Su equipo sigue trabajando como de costumbre. La conectividad y la inteligencia las gestionamos nosotros en segundo plano.",
        },
        {
          q: "¿Qué pasa si envío muchos productos y rutas diferentes?",
          a: "Ese es el caso normal. La plataforma entiende cómo es «bueno» para diferentes mercancías y rutas, de modo que los informes son relevantes para lo que realmente envía.",
        },
      ],
    },
  },
  {
    en: {
      label: "Handling & coverage",
      slug: "safety",
      items: [
        {
          q: "Does it need any special handling or paperwork from my team?",
          a: "No. We take care of what Suply needs. It goes in with the cargo and the shipment moves as normal.",
        },
        {
          q: "Are there any restrictions on where I can send it?",
          a: "It's built for global trade lanes. If you have unusual destinations we'll confirm, but the default answer is that it goes where your cargo goes.",
        },
      ],
    },
    es: {
      label: "Manejo y cobertura",
      slug: "seguridad",
      items: [
        {
          q: "¿Requiere algún manejo especial o documentación por parte de mi equipo?",
          a: "No. Nosotros nos ocupamos de lo que Suply necesite. Va con la carga y el envío sigue con normalidad.",
        },
        {
          q: "¿Hay restricciones sobre adónde puedo enviarlo?",
          a: "Está diseñado para rutas comerciales globales. Si tiene destinos inusuales lo confirmaremos, pero la respuesta por defecto es que va donde va su carga.",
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
          a: "Claims are often rejected when the record has gaps or is a single arrival reading. What closes a claim is a continuous, timestamped temperature record tied to location and custody. Suply gives you exactly that: a signed digital record showing the excursion, the leg it happened on, and who had custody — packaged as a ready-to-file claim pack.",
        },
        {
          q: "What evidence do insurers actually accept for spoiled cargo?",
          a: "A continuous condition log from an independent source, timestamps that match the shipment's journey, and proof the record wasn't edited. Suply records are cryptographically signed, so the insurer can verify the data is original — it's a neutral account, not your word against the carrier's.",
        },
        {
          q: "Who is liable when cargo spoils in transit — the carrier, the forwarder, or me?",
          a: "It depends on whose custody the excursion happened in. That's why Suply tags every excursion to a journey phase — origin, vessel or flight leg, port or airport dwell — and the custodian responsible for it. With the failure placed on a specific leg, liability stops being a debate.",
        },
        {
          q: "What's the best cold chain monitoring for exporters?",
          a: "For exporters shipping at scale, the practical criteria are: it can go on every shipment (not just the valuable ones), it reports in real time, it ties condition to the journey and custody, and it produces reports your buyer and insurer will accept. Suply is built around those four: real-time monitoring at the lowest cost for each use case, an intelligence layer that explains what happened and on whose watch, and a signed record at the end of every trip.",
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
          a: "Los reclamos suelen rechazarse cuando el registro tiene lagunas o es una sola lectura a la llegada. Lo que cierra un reclamo es un registro de temperatura continuo y con marcas de tiempo, vinculado a ubicación y custodia. Suply le da exactamente eso: un registro digital firmado que muestra la excursión, el tramo donde ocurrió y quién tenía la custodia — empaquetado como un expediente de reclamo listo para presentar.",
        },
        {
          q: "¿Qué evidencia aceptan realmente las aseguradoras por carga estropeada?",
          a: "Un registro de condiciones continuo de una fuente independiente, marcas de tiempo que coinciden con el trayecto del envío y prueba de que el registro no fue editado. Los registros de Suply están firmados criptográficamente, de modo que la aseguradora puede verificar que los datos son originales — es un relato neutral, no su palabra contra la del transportista.",
        },
        {
          q: "¿Quién es responsable cuando la carga se estropea en tránsito: el transportista, el agente de carga o yo?",
          a: "Depende de bajo la custodia de quién ocurrió la excursión. Por eso Suply etiqueta cada excursión con una fase del trayecto — origen, tramo de buque o vuelo, espera en puerto o aeropuerto — y el custodio responsable. Con el fallo ubicado en un tramo específico, la responsabilidad deja de ser un debate.",
        },
        {
          q: "¿Cuál es el mejor monitoreo de cadena de frío para exportadores?",
          a: "Para exportadores que envían a escala, los criterios prácticos son: puede ir en todos los envíos (no solo en los valiosos), reporta en tiempo real, vincula las condiciones con el trayecto y la custodia, y produce informes que su comprador y su aseguradora aceptarán. Suply está construido en torno a esos cuatro: monitoreo en tiempo real al menor costo para cada caso de uso, una capa de inteligencia que explica qué ocurrió y bajo la custodia de quién, y un registro firmado al final de cada viaje.",
          link: { href: "/es/data-loggers-vs-cold-chain-intelligence", label: "Data loggers vs inteligencia de cadena de frío →" },
        },
        {
          q: "¿Pueden los datos de Suply reducir mis primas de seguro?",
          a: "Monitorear cada envío le da un historial de pérdidas respaldado por evidencia, y los datos de desempeño de transportistas muestran a las aseguradoras dónde está realmente su riesgo. Los exportadores usan ese registro para negociar condiciones, disputar rechazos injustos y dejar de pagar dos veces por la incertidumbre — una en primas y otra en reclamos no recuperados.",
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
          a: "No. You can start alongside what you use now: Suply goes in with the cargo and the shipment moves as normal. There's no configuration on your side.",
        },
        {
          q: "I'm comparing loggers from Sensitech, Tive, DeltaTrak or Xsense. Why look at Suply?",
          a: "Those providers sell temperature loggers and trackers, which give you a thermograph or live readings for each shipment. Suply gives you the readings too, from inside every shipment, and then works out what they mean for your margin: it warns you while there's still time to act, ties each problem to the leg and to whoever had the cargo, builds the claim pack, checks port charges and freight bills against what really happened, and gives you and your buyer one record to settle disputes on. You can run Suply alongside what you use today, on the same shipments, and compare what each gives back.",
          link: { href: "/data-loggers-vs-cold-chain-intelligence", label: "Thermographs, data loggers and trackers compared →" },
        },
        {
          q: "Can we use our existing hardware?",
          a: "No. To answer these questions with confidence, we need a source of truth we can guarantee, both its calibration and its connectivity anywhere in the world. So we recommend our own device, running our own firmware, and it costs less than comparable connected devices on the market. We're not a device company. We make our money from the outcomes: the money that lands back in your bank once we've found the margin that keeps eroding in the darkest parts of your supply chain. Others make their money selling devices, so with us you pay less for the hardware.",
        },
        {
          q: "Can I run it alongside my current solution to compare?",
          a: "Yes, and many people do exactly that. Run Suply on the same shipments and see what the reports add to what you have today.",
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
          a: "Quickly. Once we have your lanes, adding Suply to your next shipments is straightforward.",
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
          a: "No. Puede empezar junto a lo que usa ahora: Suply va con la carga y el envío sigue con normalidad. No hay nada que configurar por su parte.",
        },
        {
          q: "Estoy comparando registradores de Sensitech, Tive, DeltaTrak o Xsense. ¿Por qué considerar Suply?",
          a: "Esos proveedores venden registradores y rastreadores de temperatura, que le dan un termógrafo o lecturas en vivo de cada envío. Suply también le da las lecturas, desde dentro de cada envío, y además calcula lo que significan para su margen: le avisa mientras aún hay tiempo para actuar, vincula cada problema con el tramo y con quien tenía la carga, prepara el expediente de reclamo, coteja los cargos portuarios y las facturas de flete con lo que realmente ocurrió, y les da a usted y a su comprador un único registro para resolver disputas. Puede usar Suply junto a lo que usa hoy, en los mismos envíos, y comparar lo que cada uno le devuelve.",
          link: { href: "/es/data-loggers-vs-cold-chain-intelligence", label: "Termógrafos, registradores y rastreadores comparados →" },
        },
        {
          q: "¿Podemos usar nuestro hardware actual?",
          a: "No. Para responder a estas preguntas con certeza necesitamos una fuente de verdad que podamos garantizar, tanto en su calibración como en su conectividad en cualquier parte del mundo. Por eso recomendamos nuestro propio dispositivo, con nuestro propio firmware, y cuesta menos que los dispositivos conectados comparables del mercado. No somos una empresa de dispositivos. Ganamos dinero con los resultados: el dinero que vuelve a su cuenta bancaria una vez que encontramos el margen que se sigue erosionando en los puntos más oscuros de su cadena de suministro. Otras empresas ganan dinero vendiendo dispositivos, así que con nosotros paga menos por el hardware.",
        },
        {
          q: "¿Puedo usarlo junto con mi solución actual para comparar?",
          a: "Sí, y mucha gente hace exactamente eso. Use Suply en los mismos envíos y compruebe qué añaden los informes a lo que tiene hoy.",
        },
        {
          q: "¿Cómo hago una prueba?",
          a: "El punto de partida habitual es un piloto en algunas de sus rutas reales, de modo que ve los informes en sus propios envíos antes de comprometerse.",
        },
        {
          q: "¿Qué necesitan de mí para empezar?",
          a: "Sus rutas principales y el tipo de carga que envía. Eso es suficiente para que configuremos un piloto y confirmemos la cobertura.",
        },
        {
          q: "¿Con qué rapidez puedo estar operativo?",
          a: "Rápidamente. Una vez que tenemos sus rutas, añadir Suply a sus próximos envíos es sencillo.",
        },
        {
          q: "¿Con quién hablo?",
          a: "Póngase en contacto a través del sitio y organizaremos una breve llamada para mapear sus rutas y un piloto.",
        },
      ],
    },
  },
];

export function getFaqCategories(lang: Lang): FaqCategory[] {
  return BILINGUAL.map(b => b[lang]);
}

export const FAQ_CATEGORIES = getFaqCategories("en");
