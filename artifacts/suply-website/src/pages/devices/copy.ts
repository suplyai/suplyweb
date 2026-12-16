/*
 * Words for the Devices page, in English and Spanish (formal usted).
 *
 * Facts come from the user's brief and the two spec sheets (Dec 2026):
 * Pulse: 4G with 2G fallback in every country but North Korea, connects from
 * inside a container, records every 10 minutes and keeps every reading,
 * sends every 15 minutes in coverage, 3.7 V 3,000 mAh lithium, up to 60 days
 * (the sheet's figure; the user also said 63), IP65, 90 × 64 × 27 mm, 128 g.
 * Echo: Bluetooth through 145 million phones and gateways, little or no
 * connection inside a closed container, hundreds of pickups a day on air,
 * not dangerous goods, up to 12 months always on, IP65, 50.5 × 29.6 × 7 mm,
 * keeps only the highest temperature it reaches between pickups and reports
 * it when next picked up (user, Dec 2026: it doesn't store each reading),
 * 10.1 g, temperature with humidity as an option. Both single use, both on
 * Suply's own firmware with lightweight AI on the device (the user's claim;
 * the page says no more about what the AI does until that's specified).
 * No prices: "costs less" is as far as it goes.
 */
import type { Lang } from "../../i18n/translations";

export type DeviceId = "pulse" | "echo";
export type RouteId = "ocean" | "air";

interface Feature {
  title: string;
  body: string;
}
interface Part {
  title: string;
  body: string;
}
interface Alert {
  title: string;
  body: string;
  foot: string;
}
interface Result {
  device: DeviceId;
  why: string[];
  other: string;
}

export interface DevicesCopy {
  hero: { title: string; intro: string; choose: string; talk: string };
  devices: Record<DeviceId, { name: string; how: string; best: string }>;
  chooser: {
    title: string;
    intro: string;
    q1: string;
    sea: string;
    air: string;
    q2: string;
    yes: string;
    no: string;
    send: (name: string) => string;
    results: { seaLive: Result; seaLater: Result; air: Result };
    more: string;
  };
  journey: {
    title: string;
    intro: string;
    routeLabel: string;
    deviceLabel: string;
    routes: Record<RouteId, { name: string; detail: string; stages: string[] }>;
    lanes: { connection: string; temperature: string };
    offline: {
      pulseSea: [string, string];
      pulseFlight: [string, string];
      echoSea: [string, string];
      echoFlight: [string, string];
    };
    sent: (n: string) => string;
    peak: (v: string) => string;
    peakLine: (v: string) => string;
    alerts: Record<RouteId, Record<DeviceId, Alert>>;
    stats: {
      clock: string;
      day: (d: number, hm: string) => string;
      lastHeard: (name: string) => string;
      justNow: string;
      minAgo: (n: number) => string;
      hAgo: (n: number) => string;
      daysAgo: (n: string) => string;
      waiting: string;
      pickups: string;
    };
    replay: string;
    play: string;
    pause: string;
    scrub: string;
    captions: Record<RouteId, Record<DeviceId, string>>;
  };
  pulse: {
    title: string;
    intro: string;
    features: Feature[];
    parts: { button: Part; status: Part; qr: Part; light: Part };
    specsTitle: string;
    specs: [string, string][];
  };
  echo: {
    title: string;
    intro: string;
    features: Feature[];
    limit: { title: string; body: string };
    parts: { qr: Part; button: Part; id: Part };
    specsTitle: string;
    specs: [string, string][];
  };
  partsLabel: (name: string) => string;
  compare: { title: string; rows: [string, string, string][] };
  edge: { title: string; body: string };
  start: { title: string; steps: Feature[] };
  cta: { title: string; sub: string; talk: string; outcomes: string };
}

const en: DevicesCopy = {
  hero: {
    title: "Pulse for ocean.\nEcho for air.",
    intro:
      "Suply supplies the device that travels in every shipment. Pulse reaches mobile networks, even from inside a container. Echo is picked up by 145 million phones and Bluetooth gateways, which makes it ideal for air. Both run our own firmware, with lightweight AI on the device.",
    choose: "Which one do I need?",
    talk: "Talk to us",
  },
  devices: {
    pulse: { name: "Pulse", how: "Mobile networks, 4G with 2G fallback", best: "Best for ocean" },
    echo: { name: "Echo", how: "Bluetooth, 145 million gateways", best: "Best for air" },
  },
  chooser: {
    title: "Which device does your shipment need?",
    intro: "Answer two questions and we'll tell you which one we'd send, and why.",
    q1: "How does it travel?",
    sea: "By sea",
    air: "By air",
    q2: "Do you need warnings on the way, in port and near the coast?",
    yes: "Yes, in time to act",
    no: "No, I can wait until it's unloaded",
    send: (name) => `We'd send ${name}.`,
    results: {
      seaLive: {
        device: "pulse",
        why: [
          "It reaches mobile networks from inside a closed container: on the quay, at the transshipment port, near the coast and on land.",
          "At sea it keeps recording every 10 minutes and stores every reading, then sends them all in one go when it's back in range.",
          "4G with 2G fallback, in every country in the world except North Korea.",
        ],
        other:
          "Echo costs less, but inside a closed container it has little or no connection, so it can't warn you on the way.",
      },
      seaLater: {
        device: "echo",
        why: [
          "It costs less than Pulse, and lasts up to 12 months.",
          "Inside a closed container it has little or no connection, so expect no warnings at sea, in port or near the coast.",
          "Once the doors open and a phone or gateway is near, it's picked up again and reports the highest temperature it reached in between.",
        ],
        other:
          "If you'd want to hear about a reefer that stops cooling at the transshipment port while there's still time to act, choose Pulse.",
      },
      air: {
        device: "echo",
        why: [
          "Phones and Bluetooth gateways pick it up hundreds of times a day, at farms, in trucks, across airports and on the tarmac: real time, end to end.",
          "It isn't dangerous goods, and its battery lasts up to 12 months, always on.",
          "Small and light: 10 grams and 7 mm thin.",
        ],
        other: "Pulse flies too: it keeps recording through the flight and sends everything when it lands.",
      },
    },
    more: "See how it works",
  },
  journey: {
    title: "Follow one shipment, with either device.",
    intro: "An illustrative journey. Choose the route and the device, then watch what reaches Suply, and when.",
    routeLabel: "Route",
    deviceLabel: "Device",
    routes: {
      ocean: {
        name: "Ocean",
        detail: "Blueberries, Callao to Rotterdam via Balboa",
        stages: ["Packhouse", "Callao", "At sea", "Balboa", "At sea", "Rotterdam", "Cold store"],
      },
      air: {
        name: "Air",
        detail: "Roses, Nairobi to Amsterdam",
        stages: ["Farm", "By road", "Nairobi", "Tarmac", "In flight", "Amsterdam", "Customer"],
      },
    },
    lanes: { connection: "Connection", temperature: "Temperature reaching Suply" },
    offline: {
      pulseSea: ["Out of range: recording on Pulse", "Recording on Pulse"],
      pulseFlight: ["In flight: recording on Pulse", "In flight"],
      echoSea: ["Closed container: little or no connection", "No connection"],
      echoFlight: ["In flight", "In flight"],
    },
    sent: (n) => `${n} readings sent in one go`,
    peak: (v) => `Highest while out of range: ${v}`,
    peakLine: (v) => `Highest: ${v}`,
    alerts: {
      ocean: {
        pulse: {
          title: "Balboa, 02:15",
          body: "7.8°C and rising. The reefer has stopped cooling on the quay.",
          foot: "Sent while the container is still in port.",
        },
        echo: {
          title: "Balboa, 02:00",
          body: "The reefer stops cooling on the quay.",
          foot: "Inside the closed container, Echo can't reach a phone or gateway, so no warning reaches you. It keeps the highest temperature until it's picked up.",
        },
      },
      air: {
        pulse: {
          title: "Tarmac, Nairobi, 13:35",
          body: "14°C and rising. The roses are waiting in the sun.",
          foot: "Sent over the mobile network.",
        },
        echo: {
          title: "Tarmac, Nairobi, 13:22",
          body: "14°C and rising. The roses are waiting in the sun.",
          foot: "Picked up by a phone nearby, two minutes after it started.",
        },
      },
    },
    stats: {
      clock: "Journey time",
      day: (d, hm) => `Day ${d}, ${hm}`,
      lastHeard: (name) => `Last heard from ${name}`,
      justNow: "Just now",
      minAgo: (n) => `${n} min ago`,
      hAgo: (n) => `${n} h ago`,
      daysAgo: (n) => `${n} days ago`,
      waiting: "Readings waiting on Pulse",
      pickups: "Times Echo was picked up",
    },
    replay: "Replay",
    play: "Play",
    pause: "Pause",
    scrub: "Journey position",
    captions: {
      ocean: {
        pulse:
          "Pulse warned you from Balboa while the container was still on the quay, and each stretch at sea arrived in one go as soon as it neared the coast.",
        echo: "Echo costs less, but inside the closed container it couldn't reach a phone or gateway, so no warning came from Balboa. Picked up again at the cold store, it reported the highest temperature since Callao: Suply knew the goods had got too warm, but not when, or for how long. For ocean, choose it only when you don't need warnings on the way.",
      },
      air: {
        echo: "Echo was picked up hundreds of times a day from the farm to the customer, and warned you from the tarmac within minutes. In flight it kept the highest temperature and reported it on landing. That's why we recommend it for air.",
        pulse:
          "Pulse warned you from the tarmac too, and sent the flight's readings on landing. For air we still recommend Echo: it isn't dangerous goods and its battery lasts up to a year.",
      },
    },
  },
  pulse: {
    title: "Pulse: real time, even inside the container.",
    intro:
      "Pulse talks to the mobile network, so its signal gets out of a closed container: from the quay, the transshipment port and the coast. When there's no network, it keeps recording and catches up the moment it's back.",
    features: [
      { title: "4G, with 2G fallback", body: "Works in every country in the world except North Korea." },
      {
        title: "Connects from inside the container",
        body: "In port, at transshipment hubs, near the coast and on land: where things go wrong, and while there's still time to act.",
      },
      {
        title: "Nothing lost out of range",
        body: "It records every 10 minutes and keeps every reading on the device. Across an ocean or in the air, it all arrives in one go when Pulse reconnects.",
      },
      { title: "Temperature, humidity, light and location", body: "Always monitoring, from packing to delivery." },
      { title: "Up to 60 days", body: "Recording every 10 minutes, on a 3,000 mAh lithium battery." },
    ],
    parts: {
      button: { title: "The on button, on the side", body: "Press and hold it for 3 seconds." },
      status: { title: "The green light", body: "Flashes green when Pulse switches on." },
      qr: { title: "QR code and device ID", body: "Scan it to see the shipment Pulse is travelling with." },
      light: { title: "Light sensor", body: "Notices when the container or box is opened." },
    },
    specsTitle: "Pulse in detail",
    specs: [
      ["Senses", "Temperature, humidity, light and location"],
      ["Temperature accuracy", "±0.3°C"],
      ["Humidity accuracy", "±3% RH"],
      ["Humidity range", "0–85% RH"],
      ["Operating temperature", "−20°C to +60°C"],
      ["Records", "Every 10 minutes"],
      ["Sends", "Every 15 minutes in coverage"],
      ["Network", "4G, with 2G fallback"],
      ["Coverage", "Every country except North Korea"],
      ["Battery", "3.7 V, 3,000 mAh lithium"],
      ["Battery life", "Up to 60 days"],
      ["Waterproofing", "IP65"],
      ["Size", "90 × 64 × 27 mm"],
      ["Weight", "128 g"],
      ["Use", "Single use"],
    ],
  },
  echo: {
    title: "Echo: made for air.",
    intro:
      "Echo speaks Bluetooth. As it travels, the phones and Bluetooth gateways around it pick it up and pass its readings to Suply: hundreds of times a day on an air shipment.",
    features: [
      { title: "145 million gateways", body: "Phones and Bluetooth gateways at farms, in trucks, in warehouses and across airports." },
      { title: "Real time, end to end", body: "On air shipments it's picked up hundreds of times a day, from packing to delivery." },
      {
        title: "Keeps the highest temperature",
        body: "Out of range, Echo remembers the highest temperature it reaches. When it's picked up again, Suply knows how warm the goods got in between, though not when, or for how long.",
      },
      { title: "Not dangerous goods", body: "Small and light: 10 grams and 7 mm thin." },
      { title: "Up to 12 months", body: "Always on, always connecting." },
      { title: "On in 3 seconds", body: "Hold the button between the QR code and the ID until the light flashes. That's it." },
    ],
    limit: {
      title: "Where Pulse is the better choice",
      body: "Inside a closed container Echo has little or no connection, and out of range it keeps the highest temperature, not every reading. It costs less, so it still suits ocean lanes that don't need warnings on the way. If you need to know the goods' condition in port, near the coast or on land, choose Pulse.",
    },
    parts: {
      qr: { title: "QR code", body: "Scan it to see the shipment Echo is travelling with." },
      button: {
        title: "The on button",
        body: "Between the QR code and the ID. Hold it for 3 seconds; the light flashes and Echo is on.",
      },
      id: { title: "Suply ID", body: "Ties Echo to its shipment." },
    },
    specsTitle: "Echo in detail",
    specs: [
      ["Senses", "Temperature, with humidity as an option"],
      ["Connects through", "Bluetooth: 145 million phones and gateways"],
      ["Out of range", "Keeps the highest temperature until it's picked up"],
      ["Battery life", "Up to 12 months, always on"],
      ["Operating temperature", "−20°C to +65°C"],
      ["Operating humidity", "0–99% RH"],
      ["Waterproofing", "IP65"],
      ["Size", "50.5 × 29.6 × 7 mm"],
      ["Weight", "10.1 g"],
      ["Controls", "One button, one light"],
      ["Use", "Single use"],
    ],
  },
  partsLabel: (name) => `Parts of ${name}`,
  compare: {
    title: "Pulse and Echo, side by side.",
    rows: [
      [
        "Best for",
        "Ocean, and any shipment that needs warnings in port or near the coast",
        "Air, and ocean lanes that don't need warnings on the way",
      ],
      ["Connects through", "Mobile networks: 4G, with 2G fallback", "Bluetooth: 145 million phones and gateways"],
      ["Inside a closed container", "Connects", "Little or no connection"],
      [
        "Out of range",
        "Keeps recording every 10 minutes and sends it all on reconnecting",
        "Keeps the highest temperature and reports it when a phone or gateway is near",
      ],
      ["Senses", "Temperature, humidity, light and location", "Temperature, with humidity as an option"],
      ["Battery", "Up to 60 days, lithium", "Up to 12 months, not dangerous goods"],
      ["Waterproofing", "IP65", "IP65"],
      ["Size and weight", "90 × 64 × 27 mm, 128 g", "50.5 × 29.6 × 7 mm, 10.1 g"],
      ["Firmware", "Suply's own, with lightweight AI on the device", "Suply's own, with lightweight AI on the device"],
      ["Use", "Single use", "Single use"],
    ],
  },
  edge: {
    title: "Our own firmware, on every device.",
    body: "Both devices run our own firmware, with lightweight AI that runs on the device's own chip. The firmware decides what each device keeps while it's out of range and sends when it's back: every reading from Pulse, the highest temperature from Echo.",
  },
  start: {
    title: "Ready in three steps.",
    steps: [
      { title: "We send the devices", body: "Suply supplies them, to you or straight to your supplier." },
      { title: "Switch on", body: "Hold the on button for 3 seconds. The light flashes green: it's on." },
      {
        title: "Pack and ship",
        body: "Place it with the goods. Single use, so there's nothing to collect and nothing to send back.",
      },
    ],
  },
  cta: {
    title: "Not sure which one your lanes need?",
    sub: "Tell us how your goods travel. We'll recommend Pulse or Echo for each lane, and supply the devices.",
    talk: "Talk to us",
    outcomes: "See the outcomes",
  },
};

const es: DevicesCopy = {
  hero: {
    title: "Pulse para el mar.\nEcho para el aire.",
    intro:
      "Suply suministra el dispositivo que viaja en cada envío. Pulse se conecta a las redes móviles, incluso desde dentro de un contenedor. A Echo lo detectan 145 millones de teléfonos y gateways Bluetooth, por eso es ideal para carga aérea. Los dos funcionan con nuestro propio firmware, con IA ligera en el propio dispositivo.",
    choose: "¿Cuál necesito?",
    talk: "Hable con nosotros",
  },
  devices: {
    pulse: { name: "Pulse", how: "Redes móviles, 4G con respaldo 2G", best: "Ideal para marítimo" },
    echo: { name: "Echo", how: "Bluetooth, 145 millones de gateways", best: "Ideal para aéreo" },
  },
  chooser: {
    title: "¿Qué dispositivo necesita su envío?",
    intro: "Responda dos preguntas y le diremos cuál le enviaríamos, y por qué.",
    q1: "¿Cómo viaja?",
    sea: "Por mar",
    air: "Por aire",
    q2: "¿Necesita alertas durante el trayecto, en puerto y cerca de la costa?",
    yes: "Sí, a tiempo para actuar",
    no: "No, puedo esperar a la descarga",
    send: (name) => `Le enviaríamos ${name}.`,
    results: {
      seaLive: {
        device: "pulse",
        why: [
          "Se conecta a las redes móviles desde dentro de un contenedor cerrado: en el muelle, en el puerto de transbordo, cerca de la costa y en tierra.",
          "En el mar sigue registrando cada 10 minutos y guarda cada lectura; cuando vuelve a tener cobertura, lo envía todo de una vez.",
          "4G con respaldo 2G, en todos los países del mundo salvo Corea del Norte.",
        ],
        other:
          "Echo cuesta menos, pero dentro de un contenedor cerrado tiene poca o ninguna conexión, así que no puede avisarle durante el trayecto.",
      },
      seaLater: {
        device: "echo",
        why: [
          "Cuesta menos que Pulse y dura hasta 12 meses.",
          "Dentro de un contenedor cerrado tiene poca o ninguna conexión, así que no espere alertas en el mar, en puerto ni cerca de la costa.",
          "Cuando se abren las puertas y hay un teléfono o un gateway cerca, vuelve a detectarse e informa de la temperatura más alta que alcanzó entretanto.",
        ],
        other:
          "Si quiere enterarse a tiempo de que un contenedor refrigerado deja de enfriar en el puerto de transbordo, elija Pulse.",
      },
      air: {
        device: "echo",
        why: [
          "Los teléfonos y gateways Bluetooth lo detectan cientos de veces al día, en fincas, camiones, aeropuertos y en la plataforma: en tiempo real, de principio a fin.",
          "No es mercancía peligrosa y su batería dura hasta 12 meses, siempre encendido.",
          "Pequeño y ligero: 10 gramos y 7 mm de grosor.",
        ],
        other: "Pulse también vuela: sigue registrando durante el vuelo y lo envía todo al aterrizar.",
      },
    },
    more: "Vea cómo funciona",
  },
  journey: {
    title: "Siga un envío, con cualquiera de los dos.",
    intro: "Un trayecto ilustrativo. Elija la ruta y el dispositivo, y vea qué llega a Suply, y cuándo.",
    routeLabel: "Ruta",
    deviceLabel: "Dispositivo",
    routes: {
      ocean: {
        name: "Marítimo",
        detail: "Arándanos, de Callao a Róterdam vía Balboa",
        stages: ["Empacadora", "Callao", "En el mar", "Balboa", "En el mar", "Róterdam", "Cámara fría"],
      },
      air: {
        name: "Aéreo",
        detail: "Rosas, de Nairobi a Ámsterdam",
        stages: ["Finca", "Por carretera", "Nairobi", "Plataforma", "En vuelo", "Ámsterdam", "Cliente"],
      },
    },
    lanes: { connection: "Conexión", temperature: "Temperatura que llega a Suply" },
    offline: {
      pulseSea: ["Sin cobertura: Pulse sigue registrando", "Registrando en Pulse"],
      pulseFlight: ["En vuelo: Pulse sigue registrando", "En vuelo"],
      echoSea: ["Contenedor cerrado: poca o ninguna conexión", "Sin conexión"],
      echoFlight: ["En vuelo", "En vuelo"],
    },
    sent: (n) => `${n} lecturas enviadas de una vez`,
    peak: (v) => `Máxima sin cobertura: ${v}`,
    peakLine: (v) => `Máxima: ${v}`,
    alerts: {
      ocean: {
        pulse: {
          title: "Balboa, 02:15",
          body: "7,8 °C y subiendo. El contenedor refrigerado dejó de enfriar en el muelle.",
          foot: "Enviado mientras el contenedor sigue en el puerto.",
        },
        echo: {
          title: "Balboa, 02:00",
          body: "El contenedor refrigerado deja de enfriar en el muelle.",
          foot: "Dentro del contenedor cerrado, Echo no alcanza ningún teléfono ni gateway, así que no le llega ninguna alerta. Guarda la temperatura más alta hasta que vuelve a detectarse.",
        },
      },
      air: {
        pulse: {
          title: "Plataforma, Nairobi, 13:35",
          body: "14 °C y subiendo. Las rosas esperan al sol.",
          foot: "Enviado por la red móvil.",
        },
        echo: {
          title: "Plataforma, Nairobi, 13:22",
          body: "14 °C y subiendo. Las rosas esperan al sol.",
          foot: "Lo detectó un teléfono cercano, dos minutos después de empezar.",
        },
      },
    },
    stats: {
      clock: "Tiempo de viaje",
      day: (d, hm) => `Día ${d}, ${hm}`,
      lastHeard: (name) => `Última señal de ${name}`,
      justNow: "Ahora mismo",
      minAgo: (n) => `hace ${n} min`,
      hAgo: (n) => `hace ${n} h`,
      daysAgo: (n) => `hace ${n} días`,
      waiting: "Lecturas guardadas en Pulse",
      pickups: "Veces que se detectó Echo",
    },
    replay: "Repetir",
    play: "Reproducir",
    pause: "Pausa",
    scrub: "Posición en el trayecto",
    captions: {
      ocean: {
        pulse:
          "Pulse le avisó desde Balboa con el contenedor todavía en el muelle, y cada tramo en el mar llegó de una vez en cuanto se acercó a la costa.",
        echo: "Echo cuesta menos, pero dentro del contenedor cerrado no alcanzó ningún teléfono ni gateway, así que no llegó ninguna alerta desde Balboa. Al detectarse de nuevo en la cámara fría, informó de la temperatura más alta desde Callao: Suply supo que la mercancía se había calentado demasiado, pero no cuándo ni durante cuánto tiempo. Para marítimo, elíjalo solo si no necesita alertas durante el trayecto.",
      },
      air: {
        echo: "Echo se detectó cientos de veces al día, de la finca al cliente, y le avisó desde la plataforma en cuestión de minutos. En vuelo guardó la temperatura más alta y la envió al aterrizar. Por eso lo recomendamos para aéreo.",
        pulse:
          "Pulse también le avisó desde la plataforma y envió las lecturas del vuelo al aterrizar. Aun así, para aéreo recomendamos Echo: no es mercancía peligrosa y su batería dura hasta un año.",
      },
    },
  },
  pulse: {
    title: "Pulse: en tiempo real, incluso dentro del contenedor.",
    intro:
      "Pulse se comunica por la red móvil, así que su señal sale de un contenedor cerrado: desde el muelle, el puerto de transbordo y la costa. Cuando no hay red, sigue registrando y se pone al día en cuanto vuelve a tenerla.",
    features: [
      { title: "4G, con respaldo 2G", body: "Funciona en todos los países del mundo salvo Corea del Norte." },
      {
        title: "Se conecta desde dentro del contenedor",
        body: "En puerto, en puertos de transbordo, cerca de la costa y en tierra: donde las cosas salen mal, y mientras aún hay tiempo para actuar.",
      },
      {
        title: "No pierde nada sin cobertura",
        body: "Registra cada 10 minutos y guarda cada lectura en el dispositivo. Al cruzar un océano o en el aire, todo llega de una vez cuando Pulse vuelve a conectarse.",
      },
      { title: "Temperatura, humedad, luz y ubicación", body: "Siempre vigilando, del empaque a la entrega." },
      { title: "Hasta 60 días", body: "Registrando cada 10 minutos, con una batería de litio de 3.000 mAh." },
    ],
    parts: {
      button: { title: "El botón de encendido, en el lateral", body: "Manténgalo pulsado 3 segundos." },
      status: { title: "La luz verde", body: "Parpadea en verde cuando Pulse se enciende." },
      qr: { title: "Código QR e ID del dispositivo", body: "Escanéelo para ver el envío con el que viaja Pulse." },
      light: { title: "Sensor de luz", body: "Detecta cuándo se abre el contenedor o la caja." },
    },
    specsTitle: "Pulse en detalle",
    specs: [
      ["Mide", "Temperatura, humedad, luz y ubicación"],
      ["Precisión de temperatura", "±0,3 °C"],
      ["Precisión de humedad", "±3 % HR"],
      ["Rango de humedad", "0–85 % HR"],
      ["Temperatura de funcionamiento", "−20 °C a +60 °C"],
      ["Registra", "Cada 10 minutos"],
      ["Envía", "Cada 15 minutos con cobertura"],
      ["Red", "4G, con respaldo 2G"],
      ["Cobertura", "Todos los países salvo Corea del Norte"],
      ["Batería", "Litio, 3,7 V y 3.000 mAh"],
      ["Autonomía", "Hasta 60 días"],
      ["Estanqueidad", "IP65"],
      ["Tamaño", "90 × 64 × 27 mm"],
      ["Peso", "128 g"],
      ["Uso", "Un solo uso"],
    ],
  },
  echo: {
    title: "Echo: hecho para carga aérea.",
    intro:
      "Echo habla Bluetooth. Mientras viaja, los teléfonos y gateways Bluetooth que tiene cerca lo detectan y pasan sus lecturas a Suply: cientos de veces al día en un envío aéreo.",
    features: [
      { title: "145 millones de gateways", body: "Teléfonos y gateways Bluetooth en fincas, camiones, almacenes y aeropuertos." },
      { title: "En tiempo real, de principio a fin", body: "En los envíos aéreos se detecta cientos de veces al día, del empaque a la entrega." },
      {
        title: "Guarda la temperatura más alta",
        body: "Sin cobertura, Echo recuerda la temperatura más alta que alcanza. Cuando vuelve a detectarse, Suply sabe cuánto se calentó la mercancía entretanto, aunque no cuándo ni durante cuánto tiempo.",
      },
      { title: "No es mercancía peligrosa", body: "Pequeño y ligero: 10 gramos y 7 mm de grosor." },
      { title: "Hasta 12 meses", body: "Siempre encendido, siempre conectándose." },
      {
        title: "Encendido en 3 segundos",
        body: "Mantenga pulsado el botón entre el código QR y el ID hasta que la luz parpadee. Eso es todo.",
      },
    ],
    limit: {
      title: "Cuándo conviene más Pulse",
      body: "Dentro de un contenedor cerrado, Echo tiene poca o ninguna conexión, y sin cobertura guarda la temperatura más alta, no cada lectura. Cuesta menos, así que sigue siendo una opción para rutas marítimas que no necesitan alertas durante el trayecto. Si necesita conocer el estado de la mercancía en puerto, cerca de la costa o en tierra, elija Pulse.",
    },
    parts: {
      qr: { title: "Código QR", body: "Escanéelo para ver el envío con el que viaja Echo." },
      button: {
        title: "El botón de encendido",
        body: "Entre el código QR y el ID. Manténgalo pulsado 3 segundos; la luz parpadea y Echo queda encendido.",
      },
      id: { title: "ID de Suply", body: "Vincula Echo a su envío." },
    },
    specsTitle: "Echo en detalle",
    specs: [
      ["Mide", "Temperatura, con humedad como opción"],
      ["Se conecta por", "Bluetooth: 145 millones de teléfonos y gateways"],
      ["Sin cobertura", "Guarda la temperatura más alta hasta que vuelve a detectarse"],
      ["Autonomía", "Hasta 12 meses, siempre encendido"],
      ["Temperatura de funcionamiento", "−20 °C a +65 °C"],
      ["Humedad de funcionamiento", "0–99 % HR"],
      ["Estanqueidad", "IP65"],
      ["Tamaño", "50,5 × 29,6 × 7 mm"],
      ["Peso", "10,1 g"],
      ["Controles", "Un botón y una luz"],
      ["Uso", "Un solo uso"],
    ],
  },
  partsLabel: (name) => `Partes de ${name}`,
  compare: {
    title: "Pulse y Echo, frente a frente.",
    rows: [
      [
        "Ideal para",
        "Marítimo, y cualquier envío que necesite alertas en puerto o cerca de la costa",
        "Aéreo, y rutas marítimas que no necesitan alertas durante el trayecto",
      ],
      ["Se conecta por", "Redes móviles: 4G, con respaldo 2G", "Bluetooth: 145 millones de teléfonos y gateways"],
      ["Dentro de un contenedor cerrado", "Se conecta", "Poca o ninguna conexión"],
      [
        "Sin cobertura",
        "Sigue registrando cada 10 minutos y lo envía todo al reconectarse",
        "Guarda la temperatura más alta y la envía cuando hay un teléfono o gateway cerca",
      ],
      ["Mide", "Temperatura, humedad, luz y ubicación", "Temperatura, con humedad como opción"],
      ["Batería", "Hasta 60 días, de litio", "Hasta 12 meses, no es mercancía peligrosa"],
      ["Estanqueidad", "IP65", "IP65"],
      ["Tamaño y peso", "90 × 64 × 27 mm, 128 g", "50,5 × 29,6 × 7 mm, 10,1 g"],
      ["Firmware", "Propio de Suply, con IA ligera en el dispositivo", "Propio de Suply, con IA ligera en el dispositivo"],
      ["Uso", "Un solo uso", "Un solo uso"],
    ],
  },
  edge: {
    title: "Nuestro propio firmware, en cada dispositivo.",
    body: "Los dos dispositivos funcionan con nuestro propio firmware, con IA ligera que se ejecuta en el propio chip del dispositivo. El firmware decide qué guarda cada uno mientras no tiene cobertura y qué envía cuando la recupera: cada lectura de Pulse y la temperatura más alta de Echo.",
  },
  start: {
    title: "Listo en tres pasos.",
    steps: [
      { title: "Le enviamos los dispositivos", body: "Suply los suministra, a usted o directamente a su proveedor." },
      { title: "Enciéndalo", body: "Mantenga pulsado el botón de encendido 3 segundos. La luz parpadea en verde: está encendido." },
      {
        title: "Empáquelo y envíelo",
        body: "Colóquelo con la mercancía. Es de un solo uso: no hay nada que recoger ni que devolver.",
      },
    ],
  },
  cta: {
    title: "¿No sabe cuál necesitan sus rutas?",
    sub: "Cuéntenos cómo viaja su mercancía. Le recomendaremos Pulse o Echo para cada ruta y le suministraremos los dispositivos.",
    talk: "Hable con nosotros",
    outcomes: "Vea los resultados",
  },
};

export const DEVICES_COPY: Record<Lang, DevicesCopy> = { en, es };
