export type CategoryKey = 'produce'|'berries'|'flowers'|'seafood'|'shellfish'|'proteins'|'dairy'|'pharma'|'coffee'|'wine';
export type ModeKey = 'ocean'|'air'|'road'|'multimodal';
export type MaturityKey = 'none'|'loggers'|'mixed'|'realtime';
export type Lang = 'en'|'es';
export type Score = 'pass'|'partial'|'fail';

export interface Category {
  key: CategoryKey;
  icon: string;
  label: Record<Lang,string>;
  description: Record<Lang,string>;
  failurePhrase: Record<Lang,string>;
  driver: Record<Lang,string>;
  failurePoints: Record<Lang,string[]>;
  defaultUnit: Record<Lang,string>;
  valueLow: number; valueHigh: number;
  lossRateLow: number; lossRateHigh: number;
  defaultVolume: number;
}

export interface Mode {
  key: ModeKey;
  icon: string;
  label: Record<Lang,string>;
  description: Record<Lang,string>;
  defaultTransit: number;
  transitUnit: Record<Lang,string>;
  dangerWindow: Record<Lang,string>;
  connectivityGap: Record<Lang,string>;
  legs: Record<Lang,string[]>;
  unit: Record<Lang,string>;
}

export interface Dimension {
  key: string;
  label: Record<Lang,string>;
  description: Record<Lang,string>;
  scores: Record<MaturityKey, Score>;
  failExplain: Record<MaturityKey, Record<Lang,string>>;
}

export interface Selections {
  category: CategoryKey|null;
  mode: ModeKey|null;
  maturity: MaturityKey|null;
  originRegion: string;
  destMarket: string;
  annualVolume: number|null;
  name: string;
  companyName: string;
  email: string;
}

// ─── Categories ──────────────────────────────────────────────────────────────

export const CATEGORIES: Category[] = [
  {
    key: 'produce', icon: '🥬',
    label: { en: 'Produce', es: 'Frutas y Verduras' },
    description: { en: 'Fresh fruit & vegetables', es: 'Frutas y verduras frescas' },
    failurePhrase: { en: 'soft, bruised, over-ripe, or downgraded on appearance', es: 'blanda, magullada, sobremadurada o degradada en apariencia' },
    driver: { en: 'Temperature- and time-sensitive; cosmetic standards mean buyers reject on look, not just safety.', es: 'Sensible a temperatura y tiempo; los estándares cosméticos hacen que los compradores rechacen por apariencia.' },
    failurePoints: { en: ['Set-point drift','Delayed pre-cooling','Transhipment dwell','Condensation','Door-open at dock'], es: ['Deriva del punto de ajuste','Preenfriamiento tardío','Dwell en transbordo','Condensación','Puerta abierta en muelle'] },
    defaultUnit: { en: 'pallet', es: 'palé' },
    valueLow: 2500, valueHigh: 7000, lossRateLow: 6, lossRateHigh: 15, defaultVolume: 500,
  },
  {
    key: 'berries', icon: '🫐',
    label: { en: 'Berries', es: 'Berries' },
    description: { en: 'Blueberries, raspberries, strawberries, cherries', es: 'Arándanos, frambuesas, fresas, cerezas' },
    failurePhrase: { en: 'soft, leaking, bruised, with visible mould setting in', es: 'blanda, con fugas, magullada y moho visible' },
    driver: { en: 'The most fragile, most claim-prone produce, extremely sensitive to temperature swings and condensation.', es: 'Los más frágiles y propensos a reclamaciones, extremadamente sensibles a variaciones de temperatura.' },
    failurePoints: { en: ['Reefer set-point drift','Pre-cooling shortfall','Condensation','Transhipment dwell','Short window delay'], es: ['Deriva del reefer','Falta de preenfriamiento','Condensación','Dwell en transbordo','Demora fuera de ventana'] },
    defaultUnit: { en: 'pallet', es: 'palé' },
    valueLow: 4000, valueHigh: 8000, lossRateLow: 8, lossRateHigh: 16, defaultVolume: 300,
  },
  {
    key: 'flowers', icon: '🌸',
    label: { en: 'Flowers', es: 'Flores' },
    description: { en: 'Cut flowers & ornamentals', es: 'Flores cortadas y ornamentales' },
    failurePhrase: { en: 'bent necks, botrytis spotting, and open blooms that should have arrived tight', es: 'tallos curvados, manchas de botrytis y flores abiertas que debían llegar cerradas' },
    driver: { en: 'Extraordinarily time- and temperature-critical; every hour out of chain shortens vase life.', es: 'Extraordinariamente crítico en tiempo y temperatura; cada hora fuera de la cadena acorta la vida en florero.' },
    failurePoints: { en: ['Tarmac/hold dwell','Broken chain at transhipment','Customs delays','Door-open at dock'], es: ['Dwell en pista/bodega','Cadena rota en transbordo','Demoras en aduana','Puerta abierta en muelle'] },
    defaultUnit: { en: 'box', es: 'caja' },
    valueLow: 150, valueHigh: 400, lossRateLow: 10, lossRateHigh: 20, defaultVolume: 5000,
  },
  {
    key: 'seafood', icon: '🐟',
    label: { en: 'Seafood', es: 'Mariscos y Pescados' },
    description: { en: 'Fresh & frozen fish', es: 'Pescado fresco y congelado' },
    failurePhrase: { en: 'soft-fleshed, off-smell, graded down or condemned', es: 'textura blanda, mal olor, degradado o decomisado' },
    driver: { en: 'Cold-chain breaks are fast and catastrophic; food-safety stakes high; thaw/refreeze ruins quality.', es: 'Las interrupciones son rápidas y catastróficas; altas exigencias de inocuidad alimentaria.' },
    failurePoints: { en: ['Any cold-chain break','Tarmac/terminal dwell','Reefer drift','Handling delays','Door-open'], es: ['Cualquier ruptura de cadena fría','Dwell en terminal','Deriva del reefer','Demoras en manipulación','Puerta abierta'] },
    defaultUnit: { en: 'shipment', es: 'envío' },
    valueLow: 15000, valueHigh: 60000, lossRateLow: 5, lossRateHigh: 12, defaultVolume: 50,
  },
  {
    key: 'shellfish', icon: '🦞',
    label: { en: 'Shellfish', es: 'Crustáceos' },
    description: { en: 'Live & fresh shellfish', es: 'Mariscos vivos y frescos' },
    failurePhrase: { en: 'mortality, weight loss, and rejected live-arrival counts', es: 'mortalidad, pérdida de peso y rechazo por llegada sin vida' },
    driver: { en: 'Live product, extraordinarily sensitive to temperature, oxygen, and time; mortality is total loss.', es: 'Producto vivo, sensible a temperatura, oxígeno y tiempo; la mortalidad es pérdida total.' },
    failurePoints: { en: ['Temperature excursion','Delay past live-window','Handling/oxygen issues','Transhipment dwell'], es: ['Excursión de temperatura','Demora fuera de ventana','Problemas de manipulación/oxígeno','Dwell en transbordo'] },
    defaultUnit: { en: 'shipment', es: 'envío' },
    valueLow: 10000, valueHigh: 40000, lossRateLow: 8, lossRateHigh: 18, defaultVolume: 40,
  },
  {
    key: 'proteins', icon: '🥩',
    label: { en: 'Proteins', es: 'Proteínas' },
    description: { en: 'Meat & poultry', es: 'Carne y aves de corral' },
    failurePhrase: { en: 'temperature abuse, shortened shelf-life, and spoilage or rejection', es: 'abuso de temperatura, vida útil reducida y deterioro o rechazo' },
    driver: { en: 'Temperature-controlled; cold-chain breaks cut shelf life and trigger food-safety failures.', es: 'Controlado por temperatura; las interrupciones acortan vida útil y provocan fallos de inocuidad.' },
    failurePoints: { en: ['Set-point drift','Door-open at multi-drop','Dwell at borders','Broken chain at handoff'], es: ['Deriva del punto de ajuste','Puerta abierta en repartos','Espera en fronteras','Cadena rota en entrega'] },
    defaultUnit: { en: 'container', es: 'contenedor' },
    valueLow: 20000, valueHigh: 50000, lossRateLow: 4, lossRateHigh: 10, defaultVolume: 60,
  },
  {
    key: 'dairy', icon: '🧀',
    label: { en: 'Dairy', es: 'Lácteos' },
    description: { en: 'Milk, cheese & chilled dairy', es: 'Leche, queso y lácteos refrigerados' },
    failurePhrase: { en: 'spoilage, shortened shelf-life, and rejection on temperature breach', es: 'deterioro, vida útil reducida y rechazo por incumplimiento de temperatura' },
    driver: { en: 'Short shelf-life and food-safety-critical; narrow chilled band; small breaks compound quickly.', es: 'Corta vida útil y crítico para la inocuidad; banda refrigerada estrecha; las pequeñas rupturas se acumulan.' },
    failurePoints: { en: ['Set-point drift','Door-open at multi-drop','Dwell at borders/ports','Broken chain at handoff'], es: ['Deriva del punto de ajuste','Puerta abierta en repartos','Espera en fronteras','Cadena rota en entrega'] },
    defaultUnit: { en: 'container', es: 'contenedor' },
    valueLow: 15000, valueHigh: 40000, lossRateLow: 4, lossRateHigh: 10, defaultVolume: 50,
  },
  {
    key: 'pharma', icon: '💊',
    label: { en: 'Pharma & Healthcare', es: 'Farmacia y Salud' },
    description: { en: 'Pharmaceuticals, vaccines, biologics, life sciences', es: 'Medicamentos, vacunas, biológicos, ciencias de la vida' },
    failurePhrase: { en: 'excursion-driven loss of efficacy, quarantine, or total write-off', es: 'pérdida de eficacia por excursión, cuarentena o baja total' },
    driver: { en: 'Narrow temperature bands; a single excursion can void an entire high-value consignment; regulated to the minute.', es: 'Bandas de temperatura estrechas; una sola excursión puede invalidar un envío de alto valor.' },
    failurePoints: { en: ['Any excursion outside band','Tarmac dwell','Handling delays','Documentation gaps'], es: ['Excursión fuera de banda','Dwell en pista','Demoras en manipulación','Brechas de documentación'] },
    defaultUnit: { en: 'shipment', es: 'envío' },
    valueLow: 30000, valueHigh: 250000, lossRateLow: 2, lossRateHigh: 8, defaultVolume: 30,
  },
  {
    key: 'coffee', icon: '☕',
    label: { en: 'Coffee', es: 'Café' },
    description: { en: 'Green & roasted coffee', es: 'Café verde y tostado' },
    failurePhrase: { en: 'moisture damage, mould, condensation staining, and lost cup quality', es: 'daño por humedad, moho, manchas de condensación y pérdida de calidad en taza' },
    driver: { en: 'Hygroscopic; condensation and humidity in containers degrade green coffee on long ocean lanes.', es: 'Higroscópico; la condensación y humedad en contenedores degradan el café verde en rutas largas.' },
    failurePoints: { en: ['Condensation on long ocean lanes','Humidity swings','Poor ventilation','Port dwell in heat'], es: ['Condensación en rutas largas','Variaciones de humedad','Mala ventilación','Espera en puerto con calor'] },
    defaultUnit: { en: 'container', es: 'contenedor' },
    valueLow: 20000, valueHigh: 60000, lossRateLow: 3, lossRateHigh: 10, defaultVolume: 40,
  },
  {
    key: 'wine', icon: '🍷',
    label: { en: 'Wine', es: 'Vino' },
    description: { en: 'Wine & premium beverages', es: 'Vino y bebidas premium' },
    failurePhrase: { en: 'heat damage, cork failure, leakage, and oxidation that ruins the bottle', es: 'daño por calor, fallo del corcho, fugas y oxidación que arruina la botella' },
    driver: { en: 'Heat- and temperature-swing sensitive; high value per container; damage often invisible until opened.', es: 'Sensible al calor y variaciones de temperatura; daño frecuentemente invisible hasta que se abre.' },
    failurePoints: { en: ['Heat exposure in containers/ports','Temperature swings','Long dwell in sun','Handling'], es: ['Exposición al calor en contenedores','Variaciones de temperatura','Espera prolongada al sol','Manipulación'] },
    defaultUnit: { en: 'container', es: 'contenedor' },
    valueLow: 25000, valueHigh: 80000, lossRateLow: 3, lossRateHigh: 9, defaultVolume: 45,
  },
];

// ─── Modes ───────────────────────────────────────────────────────────────────

export const MODES: Mode[] = [
  {
    key: 'ocean', icon: '🚢',
    label: { en: 'Ocean', es: 'Marítimo' },
    description: { en: 'Reefer containers', es: 'Contenedores refrigerados' },
    defaultTransit: 24, transitUnit: { en: 'days', es: 'días' },
    dangerWindow: { en: 'the long mid-ocean stretch and the transhipment, where the box can sit unplugged on a hot quay for hours', es: 'el largo tramo en alta mar y el transbordo, donde el contenedor puede estar desenchufado en un muelle caliente durante horas' },
    connectivityGap: { en: 'A "real-time" map is only as good as its signal, and on the open sea, that signal is intermittent at best. What looks like live tracking is often a last-known position, updated whenever the device can reach a cell tower.', es: 'Un mapa "en tiempo real" es tan bueno como su señal, y en alta mar, esa señal es intermitente en el mejor de los casos. Lo que parece seguimiento en vivo es a menudo la última posición conocida, actualizada cuando el dispositivo puede llegar a una torre celular.' },
    legs: { en: ['Packed & pre-cooled','Gated out','Origin port','Loaded to vessel','Transhipment(s)','Discharged','Plugged in at port','Delivered'], es: ['Empacado y preenfriado','Salida de instalaciones','Puerto de origen','Cargado en buque','Transbordo(s)','Descargado','Enchufado en puerto','Entregado'] },
    unit: { en: 'container', es: 'contenedor' },
  },
  {
    key: 'air', icon: '✈️',
    label: { en: 'Air', es: 'Aéreo' },
    description: { en: 'Air freight', es: 'Carga aérea' },
    defaultTransit: 2, transitUnit: { en: 'days', es: 'días' },
    dangerWindow: { en: 'the tarmac and terminal dwell, cargo out of chain on hot asphalt or in unrefrigerated hold areas while paperwork clears', es: 'el tiempo en pista y terminal, carga fuera de cadena en asfalto caliente o en zonas sin refrigeración mientras se tramita la documentación' },
    connectivityGap: { en: 'Air is fast but unforgiving, most loss happens on the ground, in dwell you never see. And lithium trackers either can\'t fly without dangerous-goods paperwork or go quiet exactly during the dwell where damage happens.', es: 'El aéreo es rápido pero implacable, la mayor parte de las pérdidas ocurren en tierra, en esperas que nunca se ven. Los rastreadores de litio no pueden volar sin documentación de mercancías peligrosas.' },
    legs: { en: ['Packed & pre-cooled','Trucked to airport','Accepted at terminal','Tarmac/hold dwell','In flight','Transhipment hub','Destination terminal','Customs','Delivered'], es: ['Empacado y preenfriado','Transporte al aeropuerto','Aceptado en terminal','Espera en pista/bodega','En vuelo','Hub de transbordo','Terminal de destino','Aduana','Entregado'] },
    unit: { en: 'pallet', es: 'palé' },
  },
  {
    key: 'road', icon: '🚛',
    label: { en: 'Road', es: 'Por Carretera' },
    description: { en: 'Refrigerated truck', es: 'Camión refrigerado' },
    defaultTransit: 2, transitUnit: { en: 'days', es: 'días' },
    dangerWindow: { en: 'door-open events at multi-drop stops, set-point tampering to save fuel, and dwell at borders', es: 'aperturas de puerta en paradas de múltiples destinos, manipulación del punto de ajuste para ahorrar combustible y esperas en fronteras' },
    connectivityGap: { en: 'Road has better signal, but the failures are sneakier, a door left open at a drop, a set-point nudged down, a long border wait. A dot shows the truck moving; it doesn\'t show the open door.', es: 'La carretera tiene mejor señal, pero los fallos son más sutiles, una puerta abierta en una parada, un punto de ajuste ajustado a la baja, una larga espera en frontera. Un punto muestra el camión en movimiento; no muestra la puerta abierta.' },
    legs: { en: ['Loaded','Departed','In transit','Border/customs','Rest/dwell/multi-drop','Arrived','Unloaded'], es: ['Cargado','Salida','En tránsito','Frontera/aduana','Descanso/espera/repartos','Llegada','Descargado'] },
    unit: { en: 'pallet', es: 'palé' },
  },
  {
    key: 'multimodal', icon: '🔄',
    label: { en: 'Multimodal', es: 'Multimodal' },
    description: { en: 'A combination, with handoffs between modes', es: 'Una combinación, con entregas entre modos' },
    defaultTransit: 20, transitUnit: { en: 'days', es: 'días' },
    dangerWindow: { en: 'the handoffs, truck to port, port to vessel, vessel to truck, where custody changes hands and no one owns the cargo for a few critical hours', es: 'los traspasos, camión a puerto, puerto a buque, buque a camión, donde la custodia cambia de manos y nadie es responsable del cargamento durante horas críticas' },
    connectivityGap: { en: 'Every time cargo changes mode it changes hands, exactly where both the damage and the blame-shifting happen. Multimodal is where "who\'s responsible?" is hardest to answer, and where a continuous record matters most.', es: 'Cada vez que la carga cambia de modo, cambia de manos, exactamente donde ocurren tanto el daño como el traslado de responsabilidad.' },
    legs: { en: ['Origin facility','Road leg to port/airport','Customs & documentation','Primary leg (ocean/air)','Transhipment/handoff','Secondary transport','Destination customs','Final delivery'], es: ['Instalación de origen','Tramo terrestre a puerto/aeropuerto','Aduana y documentación','Tramo principal (marítimo/aéreo)','Transbordo/traspaso','Transporte secundario','Aduana de destino','Entrega final'] },
    unit: { en: 'container', es: 'contenedor' },
  },
];

// ─── Maturity ─────────────────────────────────────────────────────────────────

export const MATURITY: Record<MaturityKey, { label: Record<Lang,string>; description: Record<Lang,string>; detail: Record<Lang,string> }> = {
  none: {
    label: { en: 'We don\'t really monitor condition', es: 'No monitoreamos realmente la condición' },
    description: { en: 'We rely on the carrier and find out about problems when the load arrives.', es: 'Dependemos del transportista y nos enteramos de los problemas cuando llega la carga.' },
    detail: { en: 'No monitoring', es: 'Sin monitoreo' },
  },
  loggers: {
    label: { en: 'We use temperature loggers', es: 'Usamos registradores de temperatura' },
    description: { en: 'We put a logger in the box and read it on arrival, or pull data after the fact.', es: 'Colocamos un registrador en la caja y lo leemos a la llegada, o descargamos los datos después.' },
    detail: { en: 'Passive loggers', es: 'Registradores pasivos' },
  },
  mixed: {
    label: { en: 'We use both — real-time on some, loggers on the rest', es: 'Usamos ambos — tiempo real en algunos, registradores en el resto' },
    description: { en: 'We track priority or high-value shipments live and use standard loggers on everything else.', es: 'Rastreamos en tiempo real los envíos prioritarios o de alto valor y usamos registradores estándar en el resto.' },
    detail: { en: 'Mixed: real-time + loggers', es: 'Mixto: tiempo real + registradores' },
  },
  realtime: {
    label: { en: 'We use real-time tracking', es: 'Usamos seguimiento en tiempo real' },
    description: { en: 'We have a real-time tracker that shows location and condition on a live map.', es: 'Tenemos un rastreador en tiempo real que muestra ubicación y condición en un mapa.' },
    detail: { en: 'Real-time visibility', es: 'Visibilidad en tiempo real' },
  },
};

// ─── Assessment dimensions ────────────────────────────────────────────────────

export const DIMENSIONS: Dimension[] = [
  {
    key: 'density',
    label: { en: 'Coverage density', es: 'Densidad de cobertura' },
    description: { en: 'Are all your shipments monitored, or only the important ones?', es: '¿Se monitorean todos sus envíos o solo los importantes?' },
    scores: { none: 'fail', loggers: 'fail', mixed: 'fail', realtime: 'partial' },
    failExplain: {
      none: { en: 'No shipments monitored at all.', es: 'Ningún envío se monitorea.' },
      loggers: { en: 'Loggers are rationed onto selected loads — you\'re blind on the rest.', es: 'Los registradores se asignan a cargas seleccionadas — está ciego en el resto.' },
      mixed: { en: 'You decide which loads get real-time and which get a logger. The ones you chose not to prioritise are still blind.', es: 'Decide qué cargas tienen tiempo real y cuáles registrador. Las que decidió no priorizar siguen estando a ciegas.' },
      realtime: { en: 'Covers tracked loads, but devices are expensive and hazardous so they\'re still rationed by cost.', es: 'Cubre las cargas rastreadas, pero los dispositivos son costosos y peligrosos, por lo que aún se racionan.' },
    },
  },
  {
    key: 'continuity',
    label: { en: 'Data density & frequency', es: 'Densidad y frecuencia de datos' },
    description: { en: 'Are readings frequent enough to catch the events that actually cause damage, or do slow, small excursions slip between them?', es: '¿Son las lecturas suficientemente frecuentes para detectar los eventos que realmente causan daño, o las excursiones lentas y pequeñas pasan desapercibidas?' },
    scores: { none: 'fail', loggers: 'partial', mixed: 'partial', realtime: 'partial' },
    failExplain: {
      none: { en: 'No data at all — no readings to analyse.', es: 'Sin datos en absoluto — sin lecturas que analizar.' },
      loggers: { en: 'Captures readings, but fixed interval and only available at journey\'s end — too late to act.', es: 'Captura lecturas, pero a intervalos fijos y solo disponibles al final del trayecto — demasiado tarde para actuar.' },
      mixed: { en: 'Your real-time loads have live data with gaps where signal drops; your logger loads have end-of-journey interval records. Neither delivers the density to catch what actually matters.', es: 'Las cargas en tiempo real tienen datos en vivo con lagunas donde falla la señal; las cargas con registrador tienen registros de intervalos al final del trayecto. Ninguno ofrece la densidad para detectar lo que realmente importa.' },
      realtime: { en: 'Live feed, but goes dark where signal drops — gaps at exactly the moments that matter most.', es: 'Datos en vivo, pero se interrumpen donde la señal falla — justo en los momentos más críticos.' },
    },
  },
  {
    key: 'timeliness',
    label: { en: 'Timeliness', es: 'Oportunidad' },
    description: { en: 'Do you learn about a problem in time to act, or after the buyer already has?', es: '¿Se entera de un problema a tiempo para actuar, o después de que el comprador ya lo sabe?' },
    scores: { none: 'fail', loggers: 'fail', mixed: 'partial', realtime: 'partial' },
    failExplain: {
      none: { en: 'You find out when the load arrives — the same moment as your buyer.', es: 'Se entera cuando llega la carga — al mismo tiempo que su comprador.' },
      loggers: { en: 'Read on arrival. You learn when the buyer does, not before.', es: 'Se lee a la llegada. Se entera cuando el comprador lo hace, no antes.' },
      mixed: { en: 'You get alerts on the loads you tracked live. On the logger loads — which are most of your volume — you find out when the buyer does.', es: 'Recibe alertas en las cargas rastreadas en vivo. En las cargas con registrador, que son la mayor parte de su volumen, se entera cuando lo hace el comprador.' },
      realtime: { en: 'Real-time location helps, but condition alerts go patchy wherever signal drops.', es: 'La ubicación en tiempo real ayuda, pero las alertas de condición fallan donde la señal se interrumpe.' },
    },
  },
  {
    key: 'explanation',
    label: { en: 'Explanation', es: 'Explicación' },
    description: { en: 'Do you find out what happened and why, or just that a number moved?', es: '¿Descubre qué ocurrió y por qué, o solo que un número cambió?' },
    scores: { none: 'fail', loggers: 'fail', mixed: 'fail', realtime: 'fail' },
    failExplain: {
      none: { en: 'No data, no explanation.', es: 'Sin datos, sin explicación.' },
      loggers: { en: 'A chart of a number moving explains nothing — no cause, no location, no context.', es: 'Un gráfico de un número que cambia no explica nada — sin causa, sin ubicación, sin contexto.' },
      mixed: { en: 'Neither your trackers nor your loggers answer the question that costs money: what caused this, where in the journey, and who was responsible.', es: 'Ni sus rastreadores ni sus registradores responden la pregunta que cuesta dinero: qué causó esto, dónde en el trayecto y quién era responsable.' },
      realtime: { en: 'Shows that something happened, not what or why. The data is your homework.', es: 'Muestra que algo ocurrió, no qué ni por qué. Los datos son su tarea.' },
    },
  },
  {
    key: 'location',
    label: { en: 'Location of fault', es: 'Localización del fallo' },
    description: { en: 'Can you pin a problem to a leg and a moment in the journey?', es: '¿Puede ubicar un problema en un tramo y momento del trayecto?' },
    scores: { none: 'fail', loggers: 'fail', mixed: 'partial', realtime: 'partial' },
    failExplain: {
      none: { en: 'No data, no location.', es: 'Sin datos, sin localización.' },
      loggers: { en: 'A logger has no location at all — a timestamp without a place tells you nothing about which leg or custodian.', es: 'Un registrador no tiene ubicación — una marca de tiempo sin lugar no dice nada sobre qué tramo ni custodio.' },
      mixed: { en: 'Your real-time loads have location data; your logger loads have none. Half-coverage means half your shipments can\'t be placed in the journey when something goes wrong.', es: 'Sus cargas en tiempo real tienen datos de ubicación; las cargas con registrador no tienen ninguno. Media cobertura significa que la mitad de sus envíos no pueden localizarse en el trayecto cuando algo sale mal.' },
      realtime: { en: 'Has location, but no link to leg or custodian — "the device was here" is not the same as "this party was responsible."', es: 'Tiene ubicación, pero sin vínculo con el tramo ni el custodio — "el dispositivo estaba aquí" no equivale a "esta parte era responsable".' },
    },
  },
  {
    key: 'responsibility',
    label: { en: 'Responsibility', es: 'Responsabilidad' },
    description: { en: 'Can you show whose custody the cargo was in when it went wrong?', es: '¿Puede demostrar bajo qué custodia estaba la carga cuando falló?' },
    scores: { none: 'fail', loggers: 'fail', mixed: 'fail', realtime: 'fail' },
    failExplain: {
      none: { en: 'No record, no accountability. Everyone points at the carrier.', es: 'Sin registro, sin rendición de cuentas. Todos señalan al transportista.' },
      loggers: { en: 'No custody linkage whatsoever — a timestamp on an excursion doesn\'t name the party holding the cargo.', es: 'Sin vínculo de custodia en absoluto — una marca de tiempo en una excursión no nombra a la parte que tenía la carga.' },
      mixed: { en: 'Even on your real-time loads, location is not custody. Showing where the device was is not the same as showing which party was holding the cargo.', es: 'Incluso en sus cargas en tiempo real, la ubicación no es custodia. Mostrar dónde estaba el dispositivo no equivale a mostrar qué parte tenía la carga.' },
      realtime: { en: 'Location ≠ custody. You can show where the device was, not whose watch it was on.', es: 'Ubicación ≠ custodia. Se puede mostrar dónde estaba el dispositivo, no bajo qué vigilancia estaba.' },
    },
  },
  {
    key: 'settlement',
    label: { en: 'Evidence & settlement', es: 'Evidencia y liquidación' },
    description: { en: 'Can you actually recover the cost, or do you absorb it?', es: '¿Puede recuperar el coste realmente, o lo absorbe?' },
    scores: { none: 'fail', loggers: 'fail', mixed: 'fail', realtime: 'fail' },
    failExplain: {
      none: { en: 'You absorb every loss. There\'s nothing to put in front of a carrier or insurer.', es: 'Absorbe cada pérdida. No hay nada que presentar ante un transportista o aseguradora.' },
      loggers: { en: 'Bare temp trace — no location, no custody, no cause. Disputed and usually lost.', es: 'Solo traza de temperatura — sin ubicación, sin custodia, sin causa. Disputada y habitualmente perdida.' },
      mixed: { en: 'You\'re managing two systems and still absorbing losses on both — the logger loads that couldn\'t be diagnosed and the tracker loads that couldn\'t be explained.', es: 'Gestiona dos sistemas y sigue absorbiendo pérdidas en ambos: las cargas con registrador que no pudieron diagnosticarse y las cargas con rastreador que no pudieron explicarse.' },
      realtime: { en: 'The data isn\'t a neutral, custody-linked account. Claims are still disputed.', es: 'Los datos no son una cuenta neutral vinculada a la custodia. Las reclamaciones siguen siendo disputadas.' },
    },
  },
  {
    key: 'truth',
    label: { en: 'Shared truth across parties', es: 'Verdad compartida entre partes' },
    description: { en: 'Are all parties looking at one neutral account they each accept, in their own language?', es: '¿Todas las partes ven una cuenta neutral que aceptan, en su propio idioma?' },
    scores: { none: 'fail', loggers: 'fail', mixed: 'fail', realtime: 'fail' },
    failExplain: {
      none: { en: 'No shared account exists. Every party has their own version, or none at all.', es: 'No existe una cuenta compartida. Cada parte tiene su propia versión, o ninguna.' },
      loggers: { en: 'One party holds a CSV. Not neutral, not shared, not multilingual.', es: 'Una parte tiene un CSV. No neutral, no compartido, no multilingüe.' },
      mixed: { en: 'Two monitoring systems, two data formats — still no single neutral account that all parties accept in their own language.', es: 'Dos sistemas de monitoreo, dos formatos de datos — todavía ninguna cuenta neutral única que todas las partes acepten en su propio idioma.' },
      realtime: { en: 'At best a shared link to one party\'s raw dot — not neutral, not multilingual, not a joint record.', es: 'En el mejor caso, un enlace a los datos brutos de una parte — no neutral, no multilingüe, no un registro conjunto.' },
    },
  },
  {
    key: 'burden',
    label: { en: 'Operational burden', es: 'Carga operativa' },
    description: { en: 'Does monitoring add paperwork, hazard handling, and cost, or none of that?', es: '¿El monitoreo añade papeleo, gestión de peligros y coste, o nada de eso?' },
    scores: { none: 'fail', loggers: 'partial', mixed: 'fail', realtime: 'fail' },
    failExplain: {
      none: { en: 'No devices to manage — but disputes and manual checks still consume time and relationships.', es: 'Sin dispositivos que gestionar — pero las disputas y comprobaciones manuales siguen consumiendo tiempo y relaciones.' },
      loggers: { en: 'Simple and cheap per unit, but there\'s still a per-shipment cost and a manual download step.', es: 'Simple y económico por unidad, pero aún hay un coste por envío y un paso de descarga manual.' },
      mixed: { en: 'You\'re running two systems simultaneously: dangerous-goods paperwork and cost for the real-time devices, plus manual download for the loggers. Maximum complexity, same gaps.', es: 'Gestiona dos sistemas a la vez: papeleo de mercancías peligrosas y coste para los dispositivos en tiempo real, más descarga manual para los registradores. Máxima complejidad, mismas brechas.' },
      realtime: { en: 'Lithium/dangerous-goods paperwork, costly, and rationed because of it.', es: 'Papeleo de mercancías peligrosas con litio, costoso y racionado por ello.' },
    },
  },
];

// ─── Static copy ──────────────────────────────────────────────────────────────

export const COPY = {
  en: {
    progressLabels: ['What you move','How it moves','Where you are today','What goes wrong','What good looks like','Your assessment','Your report'],
    stage0: {
      eyebrow: 'A straight assessment, not a sales pitch.',
      headline: 'How much do you really know about what happens to your shipments?',
      sub: 'Most cold-chain "buyer\'s guides" hand you a checklist and a vendor scoring sheet. This is different. It\'s an honest assessment of where you are today, whether you monitor nothing, log temperatures, or already run real-time tracking, and an honest look at the gap between watching your cargo and being able to prove what happened to it.',
      cta: 'Start the assessment',
      quiet: 'About three minutes. You\'ll leave with a full report you can share with your leadership team.',
    },
    stage1: {
      headline: 'First, what do you move?',
      prompt: 'Choose your category',
      cta: 'Continue',
    },
    stage2: {
      headline: 'How does most of it move?',
      prompt: 'Choose your primary mode',
      helper: 'Pick the one most of your volume moves on. We\'ll tailor the assessment to it.',
      cta: 'Continue',
    },
    stage3: {
      headline: 'Where are you today?',
      prompt: 'How do you monitor your shipments right now?',
      helper: 'Be honest, the assessment is more useful the more accurate this is. There\'s no wrong answer.',
      optionalLabel: 'Add a little context to sharpen your report (optional)',
      originLabel: 'Origin region',
      destLabel: 'Destination market',
      volumeLabel: 'Roughly how much do you ship a year?',
      cta: 'See what your assessment shows',
      reassurance: 'No sign-up to see your assessment. We\'ll only ask for an email if you want the full report.',
    },
    stage4: {
      sectionLabel: 'What actually goes wrong',
      close: 'That\'s the part the industry has quietly accepted, not that things go wrong (they always will in cold chain), but that when they do, no one can say what, when, where, or whose fault it was. The rest of this assessment is about closing exactly that gap.',
    },
    stage5: {
      sectionLabel: 'What "good" actually looks like',
      intro: 'Before you can assess where you are, it helps to be clear about what good looks like, because the industry has been quietly measuring the wrong things. For years, "better" meant a fancier device: a longer battery, more sensors, a slicker map. But a better tracker still only tells you where the box is. Good isn\'t a better device. Good is being able to answer five questions on every shipment:',
      fiveQ: ['What happened','Why it happened','Where it happened','Who\'s responsible','Who gets paid'],
      whatItRequires: 'Answering those five questions doesn\'t come from a smarter device. It comes from doing the opposite of what the industry has done.\n\nThe current model puts all the cost and cleverness into the tracker, an expensive, lithium-powered, screenless smartphone that\'s effectively a dangerous good. Because it\'s costly and hazardous, it gets rationed onto only the "important" loads. And all that expense still only produces a dot on a map.\n\nGood looks like the inversion. A device so simple, safe, and cheap it can go on everything, the size of a stick of gum, non-lithium, non-hazardous, safely disposable, measuring every minute. It isn\'t trying to be smart. Its job is to collect clean, dense data and feed it upward. The intelligence lives in the layer above, and that\'s what does the real work: reading the data, knowing what good looks like for your cargo, spotting where the harm happened, explaining it, and bringing you the answer in plain language.',
      spineLine: 'They put the intelligence in the device, and ration it. We put intelligence in the network, and put the device on everything.',
      connectivityHeading: 'The network behind that model',
      connectivityStat: '110M+',
      connectivityStatLabel: 'gateways and growing',
      connectivityBody: 'The network is a global mesh of 110 million+ Bluetooth access points — covering ports, warehouses, airports, distribution centres, and the road and rail corridors between them, on every continent. When a Suply device passes any of those points, it uploads automatically. No SIM card. No data plan. No roaming contract. That is how we deliver connectivity comparable to a 4G tracker at a fraction of the cost — and why the device can be disposable.\n\nWe\'ll be honest about the limits: nothing connects mid-ocean on a container ship, and nothing connects mid-flight. But that is true of every monitoring device in the world, and it is not where damage happens. Damage happens at the milestones — load-out, port departure, port arrival, warehouse handling, final delivery. Those are exactly the nodes the gateway network covers. You are never blind where it matters.',
      sharedTruth: 'There\'s one more thing good has to do, and almost nothing in the market does it. When a load goes wrong, the damage to the cargo is rarely the worst part, the damage to the relationship is. The exporter has their version, the carrier has theirs, the buyer has theirs, and across a language barrier those versions harden into suspicion.\n\nA good outcome isn\'t just "you got paid." It\'s that you and your buyer came through the loss still trusting each other. That only happens when both sides are looking at the same facts, a single, neutral, evidenced account of what happened, where, when, and why, and when each can read it in their own language.',
      cta: 'See your assessment',
    },
    stage6: {
      sectionLabel: 'Your assessment',
      scoreLabels: { pass: 'Meets good', partial: 'Partially', fail: 'Gap' } as Record<Score,string>,
      gapTransition: 'The next section is what closes that gap.',
      cta: 'See what closes the gap',
    },
    stage7: {
      sectionLabel: 'What closes the gap',
      intro: 'Suply was built from the opposite end of the problem, not "here\'s a better tracker," but "here\'s what happened, why, and who pays." Here\'s how it closes each gap the assessment just found.',
      close: 'That\'s the shift the assessment points to: from a tool that watches your cargo to a system that explains it. From visibility to truth. From absorbing losses to recovering them.',
      cta: 'Your report is ready',
    },
    stage8: {
      sectionLabel: 'Your report is ready',
      body: 'We\'ve built your full assessment into a report you can share with your leadership team, the complete picture of where you are today, what it\'s costing you, and what closes the gap.',
      emailLabel: 'Email me the full report (PDF)',
      emailPlaceholder: 'your@email.com',
      downloadLabel: 'Download PDF',
      emailMicro: 'We\'ll send the full report as a PDF you can forward to your C-suite. No drip campaign unless you ask for one.',
      talkLabel: 'Talk to us about a pilot',
      or: 'or',
      sending: 'Sending…',
      sent: 'Report sent, check your inbox.',
    },
    origins: ['Latin America','Africa','Europe','Asia','Oceania','Middle East','Other'],
    destinations: ['EU','UK','USA','China','Oceania','Middle East','Other'],
    capabilities: [
      { id: 'A', title: 'Put one on everything', subtitle: 'Coverage density', gap: 'you can only monitor the loads you choose, because devices are expensive.', how: 'Suply\'s device costs a fraction of a conventional tracker, so it goes on every shipment, you\'re never blind on the one that fails.', benefit: 'Complete coverage, not rationed protection.' },
      { id: 'B', title: 'Real-time everywhere, without the cellular bill', subtitle: 'Global network connectivity', gap: 'real-time visibility has always meant a cellular device: an expensive 4G or 5G tracker with a SIM card, roaming charges, and a telecom contract. That cost is why live monitoring gets rationed to high-value loads only.', how: 'Suply\'s device transmits over a global Bluetooth network of 110M+ access points, covering ports, warehouses, airports, urban centres, and routes in transit across continents. The signal finds the network automatically, no SIM card, no data plan, no telecom contract. That is how an inexpensive, disposable device delivers the same real-time connectivity that 4G and 5G trackers charge a premium for.', benefit: 'Live data on every shipment at the economics of a device you throw away at the destination.' },
      { id: 'C', title: 'Dense data, measured every minute', subtitle: 'Data density & frequency', gap: 'most trackers report at intervals designed to preserve battery life, not at the frequency damage actually happens. Slow excursions and brief events slip between readings.', how: 'Suply measures every minute for years on a single low-cost device. More readings mean more signal for the intelligence layer to work with, and less chance that the event that mattered went unrecorded.', benefit: 'The resolution to catch what actually caused the damage, not just the result of it.' },
      { id: 'D', title: 'Know in time to act', subtitle: 'Timeliness', gap: 'loggers tell you after arrival; even live maps go quiet when you need them.', how: 'Suply surfaces problems as they\'re detected, in plain language.', benefit: 'Act before the buyer finds out, not after.' },
      { id: 'E', title: 'Intelligence, not data', subtitle: 'Explanation', gap: 'a graph is homework.', how: 'Suply\'s intelligence layer reads the data and tells you what it means for your cargo, whether there was an excursion, how bad, whether the cargo is affected, and what to do.', benefit: 'A verdict, not a chart to decode at 11pm.' },
      { id: 'F', title: 'Track the vessel, the flight, the container', subtitle: 'Journey context', gap: 'a condition device measures what\'s happening inside the box, but not which vessel it was on, which port milestone preceded the event, or which bill of lading or airway bill covers the load at that moment. Without that context, a spike on a sensor graph is still a guessing game.', how: 'Suply tracks vessels and aircraft, captures container milestones, and links every shipment to its bill of lading or airway bill, so every condition reading is placed in the exact context of where the cargo was, which leg it was on, and under whose custody. Competitors see the sensor. We see the sensor in the journey.', benefit: 'Every excursion pinned to the exact vessel, flight, container milestone, and shipping document, not just a timestamp.' },
      { id: 'G', title: 'Pin the fault', subtitle: 'Location & responsibility', gap: '"somewhere in transit" recovers nothing.', how: 'Suply ties an event to the specific leg and custodian holding the cargo when it happened, backed by vessel, flight, and milestone data, not just device coordinates.', benefit: 'Responsibility you can show, not just assert.' },
      { id: 'H', title: 'Evidence that gets you paid', subtitle: 'Settlement', gap: 'today you absorb undiagnosed losses.', how: 'Suply produces an evidenced account of what happened, where, and on whose watch, the thing you put in front of a carrier, buyer, or insurer.', benefit: 'Recover the cost instead of eating it.' },
      { id: 'I', title: 'One truth, in everyone\'s language', subtitle: 'Shared truth & relationships', gap: 'when a load goes wrong, every party has their own version, and across a language barrier those versions curdle into suspicion.', how: 'Suply gives every party the same neutral, evidenced account, and delivers it in each party\'s own language.', benefit: 'Losses resolved on shared facts, not competing stories.' },
      { id: 'J', title: 'No hazard, no paperwork, safe to bin', subtitle: 'Operational burden', gap: 'lithium trackers are dangerous goods, approvals, documentation, friction on every shipment.', how: 'Suply\'s device is non-lithium, non-hazardous, gum-stick sized, and safely disposable.', benefit: 'Stick it on, ship it, bin it, no new burden.' },
      { id: 'K', title: 'Years of data, measured every minute', subtitle: 'Data depth', gap: 'sparse or arrival-only data hides slow, small excursions.', how: 'Suply measures every minute for years on a single device.', benefit: 'Nothing slips between readings.' },
    ],
  },
  es: {
    progressLabels: ['Qué mueve','Cómo se mueve','Dónde está hoy','Qué sale mal','Qué es "bueno"','Su evaluación','Su informe'],
    stage0: {
      eyebrow: 'Una evaluación directa, no una presentación de ventas.',
      headline: '¿Cuánto sabe realmente sobre lo que ocurre con sus envíos?',
      sub: 'La mayoría de las "guías de compra" de cadena de frío le dan una lista de verificación y una hoja de puntuación. Esto es diferente. Es una evaluación honesta de dónde está hoy, ya sea que no monitoree nada, registre temperaturas o ya use rastreo en tiempo real.',
      cta: 'Comenzar la evaluación',
      quiet: 'Unos tres minutos. Recibirá un informe completo para compartir con su equipo directivo.',
    },
    stage1: {
      headline: 'Primero, ¿qué mueve?',
      prompt: 'Elija su categoría',
      cta: 'Continuar',
    },
    stage2: {
      headline: '¿Cómo se mueve la mayor parte?',
      prompt: 'Elija su modo principal',
      helper: 'Elija el que mueve la mayor parte de su volumen. Adaptaremos la evaluación a él.',
      cta: 'Continuar',
    },
    stage3: {
      headline: '¿Dónde está hoy?',
      prompt: '¿Cómo monitorea sus envíos actualmente?',
      helper: 'Sea honesto, la evaluación es más útil cuanto más precisa sea esta respuesta. No hay respuesta incorrecta.',
      optionalLabel: 'Añada contexto para afinar su informe (opcional)',
      originLabel: 'Región de origen',
      destLabel: 'Mercado de destino',
      volumeLabel: '¿Cuánto envía aproximadamente al año?',
      cta: 'Ver qué muestra su evaluación',
      reassurance: 'No necesita registrarse para ver su evaluación. Solo pediremos un email si quiere el informe completo.',
    },
    stage4: {
      sectionLabel: 'Lo que realmente sale mal',
      close: 'Esa es la parte que la industria ha aceptado en silencio, no que las cosas salgan mal (siempre lo harán en la cadena de frío), sino que cuando ocurren, nadie puede decir qué, cuándo, dónde o de quién fue la culpa.',
    },
    stage5: {
      sectionLabel: 'Qué significa realmente "bueno"',
      intro: 'Antes de evaluar dónde está, ayuda tener claro qué significa bueno, porque la industria ha estado midiendo las cosas equivocadas. "Mejor" significaba un dispositivo más sofisticado. Pero un rastreador mejor sigue diciéndole solo dónde está la caja. Bueno no es un mejor dispositivo. Bueno es poder responder cinco preguntas en cada envío:',
      fiveQ: ['Qué ocurrió','Por qué ocurrió','Dónde ocurrió','Quién es responsable','Quién cobra'],
      whatItRequires: 'Responder esas cinco preguntas no viene de un dispositivo más inteligente. Viene de hacer lo contrario de lo que ha hecho la industria.\n\nEl modelo actual pone todo el coste e ingenio en el rastreador, un smartphone caro, con litio, sin pantalla, que es efectivamente mercancía peligrosa. Por ser costoso y peligroso, se raciona solo para las cargas "importantes". Y todo ese gasto solo produce un punto en un mapa.\n\nLo bueno es la inversión. Un dispositivo tan simple, seguro y barato que puede ir en todo, del tamaño de un chicle, sin litio, no peligroso, desechable con seguridad, midiendo cada minuto. Su trabajo es recopilar datos limpios y densos y enviarlos hacia arriba. La inteligencia vive en la capa superior, y es ella quien hace el trabajo real.',
      spineLine: 'Ellos ponen la inteligencia en el dispositivo y lo racionan. Nosotros ponemos la inteligencia en la red y el dispositivo en todo.',
      connectivityHeading: 'La red detrás de ese modelo',
      connectivityStat: '110M+',
      connectivityStatLabel: 'puntos de acceso y creciendo',
      connectivityBody: 'La red es una malla global de más de 110 millones de puntos de acceso Bluetooth, que cubren puertos, almacenes, aeropuertos, centros de distribución y los corredores de carretera y ferroviarios entre ellos, en todos los continentes. Cuando un dispositivo Suply pasa por cualquiera de esos puntos, sube automáticamente. Sin tarjeta SIM. Sin plan de datos. Sin contrato de roaming. Así es como ofrecemos conectividad comparable a un rastreador 4G a una fracción del coste, y por qué el dispositivo puede ser desechable.\n\nSeamos honestos sobre los límites: nada se conecta en medio del océano en un buque portacontenedores, y nada se conecta en pleno vuelo. Pero eso es cierto para cualquier dispositivo de monitoreo del mundo, y no es ahí donde ocurren los daños. Los daños ocurren en los hitos: carga, salida del puerto, llegada al puerto, manipulación en almacén, entrega final. Esos son exactamente los nodos que cubre la red de puntos de acceso. Nunca estará a ciegas donde importa.',
      sharedTruth: 'Hay una cosa más que lo bueno debe hacer, y casi nada en el mercado la hace. Cuando una carga sale mal, el daño a la carga rara vez es la peor parte, el daño a la relación lo es. El exportador tiene su versión, el transportista la suya, el comprador la suya, y a través de una barrera idiomática esas versiones se endurecen en sospecha.',
      cta: 'Ver su evaluación',
    },
    stage6: {
      sectionLabel: 'Su evaluación',
      scoreLabels: { pass: 'Cumple', partial: 'Parcialmente', fail: 'Brecha' } as Record<Score,string>,
      gapTransition: 'La siguiente sección es lo que cierra esa brecha.',
      cta: 'Ver qué cierra la brecha',
    },
    stage7: {
      sectionLabel: 'Qué cierra la brecha',
      intro: 'Suply fue construido desde el extremo opuesto del problema, no "aquí hay un rastreador mejor", sino "esto es lo que ocurrió, por qué y quién paga".',
      close: 'Ese es el cambio que señala la evaluación: de una herramienta que observa su carga a un sistema que la explica. De visibilidad a verdad. De absorber pérdidas a recuperarlas.',
      cta: 'Su informe está listo',
    },
    stage8: {
      sectionLabel: 'Su informe está listo',
      body: 'Hemos integrado su evaluación completa en un informe que puede compartir con su equipo directivo.',
      emailLabel: 'Envíame el informe completo (PDF)',
      emailPlaceholder: 'su@email.com',
      downloadLabel: 'Descargar PDF',
      emailMicro: 'Le enviaremos el informe completo como PDF que puede reenviar a su C-suite. Sin campaña de goteo a menos que lo solicite.',
      talkLabel: 'Hablar sobre un piloto',
      or: 'o',
      sending: 'Enviando…',
      sent: 'Informe enviado, revise su bandeja de entrada.',
    },
    origins: ['América Latina','África','Europa','Asia','Oceanía','Oriente Medio','Otro'],
    destinations: ['UE','Reino Unido','EE.UU.','China','Oceanía','Oriente Medio','Otro'],
    capabilities: [
      { id: 'A', title: 'Un dispositivo en cada envío', subtitle: 'Densidad de cobertura', gap: 'solo puede monitorear las cargas que elige, porque los dispositivos son costosos.', how: 'El dispositivo de Suply cuesta una fracción de un rastreador convencional, por lo que va en cada envío.', benefit: 'Cobertura completa, no protección racionada.' },
      { id: 'B', title: 'Tiempo real en todas partes, sin factura de telecom', subtitle: 'Conectividad de red global', gap: 'la visibilidad en tiempo real siempre ha significado un dispositivo celular: un rastreador 4G o 5G costoso con tarjeta SIM, cargos de roaming y un contrato con una operadora. Ese coste es la razón por la que el monitoreo en vivo se raciona solo para cargas de alto valor.', how: 'El dispositivo de Suply transmite a través de una red Bluetooth global de más de 110 millones de puntos de acceso, que cubren puertos, almacenes, aeropuertos, centros urbanos y rutas en tránsito en todos los continentes. La señal encuentra la red automáticamente, sin tarjeta SIM, sin plan de datos, sin contrato con operadora. Así es como un dispositivo barato y desechable ofrece la misma conectividad en tiempo real que los rastreadores 4G y 5G cobran como prima.', benefit: 'Datos en tiempo real en cada envío, al coste de un dispositivo que se desecha en el destino.' },
      { id: 'C', title: 'Datos densos, medidos cada minuto', subtitle: 'Densidad y frecuencia de datos', gap: 'la mayoría de los rastreadores reportan a intervalos diseñados para preservar la batería, no a la frecuencia a la que realmente ocurre el daño. Las excursiones lentas y los eventos breves se pierden entre lecturas.', how: 'Suply mide cada minuto durante años en un solo dispositivo de bajo coste. Más lecturas significan más señal para que la capa de inteligencia trabaje, y menos posibilidades de que el evento que importó no quedara registrado.', benefit: 'La resolución para detectar lo que realmente causó el daño, no solo el resultado.' },
      { id: 'D', title: 'Saber a tiempo para actuar', subtitle: 'Oportunidad', gap: 'los registradores informan tras la llegada; incluso los mapas en vivo se silencian cuando los necesita.', how: 'Suply muestra los problemas tan pronto como se detectan, en lenguaje llano.', benefit: 'Actúe antes de que el comprador se entere.' },
      { id: 'E', title: 'Inteligencia, no datos', subtitle: 'Explicación', gap: 'una gráfica es tarea.', how: 'La capa de inteligencia de Suply lee los datos y le dice qué significan para su carga.', benefit: 'Un veredicto, no una gráfica para descifrar a las 11pm.' },
      { id: 'F', title: 'Sigue el buque, el vuelo, el contenedor', subtitle: 'Contexto del trayecto', gap: 'un dispositivo de condición mide lo que ocurre dentro de la caja, pero no en qué buque estaba, qué hito portuario precedió al evento, ni qué conocimiento de embarque o guía aérea cubre la carga en ese momento. Sin ese contexto, un pico en una gráfica sigue siendo una conjetura.', how: 'Suply rastrea buques y aeronaves, captura hitos de contenedores y vincula cada envío a su conocimiento de embarque o guía aérea, para que cada lectura de condición esté siempre en el contexto exacto de dónde estaba la carga, en qué tramo y bajo custodia de quién. Los competidores ven el sensor. Nosotros vemos el sensor en el trayecto.', benefit: 'Cada excursión localizada en el buque exacto, vuelo, hito de contenedor y documento de transporte, no solo una marca de tiempo.' },
      { id: 'G', title: 'Localizar el fallo', subtitle: 'Localización y responsabilidad', gap: '"en algún lugar del tránsito" no recupera nada.', how: 'Suply vincula un evento al tramo específico y al custodio que tenía la carga, respaldado por datos de buque, vuelo e hitos, no solo coordenadas del dispositivo.', benefit: 'Responsabilidad que puede demostrar, no solo afirmar.' },
      { id: 'H', title: 'Evidencia que le paga', subtitle: 'Liquidación', gap: 'hoy absorbe las pérdidas no diagnosticadas.', how: 'Suply produce una cuenta documentada de lo que ocurrió, dónde y bajo qué custodia.', benefit: 'Recuperar el coste en lugar de asumirlo.' },
      { id: 'I', title: 'Una verdad, en el idioma de todos', subtitle: 'Verdad compartida', gap: 'cuando una carga sale mal, cada parte tiene su propia versión.', how: 'Suply da a cada parte la misma cuenta neutral y documentada, en el idioma de cada uno.', benefit: 'Pérdidas resueltas en hechos compartidos, no historias en competencia.' },
      { id: 'J', title: 'Sin peligro, sin papeleo, desechable', subtitle: 'Carga operativa', gap: 'los rastreadores de litio son mercancías peligrosas, aprobaciones, documentación, fricción en cada envío.', how: 'El dispositivo de Suply no tiene litio, no es peligroso, tiene el tamaño de un chicle y es desechable con seguridad.', benefit: 'Pégalo, envíalo, tíralo, sin carga adicional.' },
      { id: 'K', title: 'Años de datos, medidos cada minuto', subtitle: 'Profundidad de datos', gap: 'los datos escasos o solo de llegada ocultan excursiones lentas y pequeñas.', how: 'Suply mide cada minuto durante años en un solo dispositivo.', benefit: 'Nada se escapa entre lecturas.' },
    ],
  },
};

// ─── Dynamic text generators ──────────────────────────────────────────────────

export function getStage4Text(cat: Category, mode: Mode, maturity: MaturityKey, lang: Lang): { opener: string; journey: string } {
  const c = COPY[lang];
  const catLabel = cat.label[lang];
  const unit = getModeUnit(mode, lang);
  const transit = mode.defaultTransit;
  const transitUnit = mode.transitUnit[lang];
  const dangerWindow = mode.dangerWindow[lang];
  const failPhrase = cat.failurePhrase[lang];

  const openers: Record<MaturityKey, Record<Lang, string>> = {
    none: {
      en: `Right now, when a ${catLabel} shipment goes wrong, you find out the way most people do: it arrives, it's downgraded or rejected, and the conversation starts from zero. No record, no cause, no leverage. You absorb it, because there's nothing to argue with. That's not a failing on your part, it's been the default for this whole industry. But it means every loss is invisible until it's already a loss.`,
      es: `Ahora mismo, cuando un envío de ${catLabel} sale mal, se entera como la mayoría: llega, se degrada o rechaza, y la conversación comienza desde cero. Sin registro, sin causa, sin argumentos. Lo absorbe, porque no hay nada con qué argumentar. No es un fallo suyo, ha sido el estándar de toda esta industria. Pero significa que cada pérdida es invisible hasta que ya es una pérdida.`,
    },
    loggers: {
      en: `A logger tells you, after the fact, that the temperature moved. That's better than nothing, but read it honestly: it arrives with the cargo, so you learn about the problem at the same moment your buyer does, too late to act. And it tells you that something happened, never what, where, or whose fault. It's a record of the symptom with no detective attached.`,
      es: `Un registrador le dice, a posteriori, que la temperatura cambió. Es mejor que nada, pero léalo honestamente: llega con la carga, así que se entera del problema al mismo tiempo que su comprador, demasiado tarde para actuar. Le dice que algo ocurrió, nunca qué, dónde o de quién fue la culpa. Es un registro del síntoma sin detective adjunto.`,
    },
    mixed: {
      en: `You've already made the call that real-time matters — you put it on the loads you can't afford to lose. But you're also running loggers on everything else, which means two systems, two costs, and blind spots on exactly the loads you decided weren't worth the full device. Here's the honest version of that: the shipment that goes wrong is rarely the one you were watching. It's the one you thought was routine.`,
      es: `Ya ha tomado la decisión de que el tiempo real importa: lo pone en las cargas que no puede permitirse perder. Pero también gestiona registradores en todo lo demás, lo que significa dos sistemas, dos costes y puntos ciegos en exactamente las cargas que decidió que no valían el dispositivo completo. Aquí está la versión honesta: el envío que sale mal rara vez es el que estaba vigilando. Es el que pensó que era rutinario.`,
    },
    realtime: {
      en: `You can see your ${catLabel} shipment moving on a map, and you can watch a temperature line rise and fall. That feels like control. But look closely at what that dot and that line actually do for you when a load arrives damaged: they confirm something happened. They don't tell you what it was, why, where in the journey, who was holding the cargo, or who should pay. You have visibility. You don't have answers.`,
      es: `Puede ver su envío de ${catLabel} moviéndose en un mapa, y puede observar cómo una línea de temperatura sube y baja. Eso parece control. Pero observe de cerca qué hacen ese punto y esa línea cuando una carga llega dañada: confirman que algo ocurrió. No le dicen qué fue, por qué, dónde en el trayecto, quién tenía la carga o quién debe pagar. Tiene visibilidad. No tiene respuestas.`,
    },
  };

  const journeyTemplates: Record<Lang, string> = {
    en: `A ${unit} of ${catLabel} leaves your facility in good condition. Then it moves through a ${transit}-${transitUnit} ${mode.label[lang]} journey. Somewhere in there, ${dangerWindow}, something happens. By the time it reaches your buyer, the ${catLabel} is ${failPhrase}. The buyer rejects it, or pays less. And when you ask what went wrong, the honest answer, today, is: nobody can say.`,
    es: `Un ${unit} de ${catLabel} sale de sus instalaciones en buen estado. Luego atraviesa un trayecto de ${transit} ${transitUnit} en modo ${mode.label[lang]}. En algún momento, ${dangerWindow}, algo ocurre. Cuando llega a su comprador, el ${catLabel} está ${failPhrase}. El comprador lo rechaza, o paga menos. Y cuando pregunta qué salió mal, la respuesta honesta hoy es: nadie puede decirlo.`,
  };

  return {
    opener: openers[maturity][lang],
    journey: journeyTemplates[lang],
  };
}

export function getScorecard(maturity: MaturityKey) {
  return DIMENSIONS.map(d => ({ ...d, score: d.scores[maturity] }));
}

export function countScores(maturity: MaturityKey): { pass: number; partial: number; fail: number } {
  const scores = DIMENSIONS.map(d => d.scores[maturity]);
  return {
    pass: scores.filter(s => s === 'pass').length,
    partial: scores.filter(s => s === 'partial').length,
    fail: scores.filter(s => s === 'fail').length,
  };
}

export function getFailedDimensions(maturity: MaturityKey, lang: Lang): string[] {
  return DIMENSIONS.filter(d => d.scores[maturity] === 'fail').map(d => d.label[lang].toLowerCase());
}

export function getModeUnit(mode: Mode, lang: Lang): string {
  return mode.unit[lang];
}

export function calcExposure(cat: Category, annualVolume: number | null): { low: number; mid: number; high: number; volume: number } {
  const volume = annualVolume ?? cat.defaultVolume;
  const valueMid = (cat.valueLow + cat.valueHigh) / 2;
  const lossRateMid = (cat.lossRateLow + cat.lossRateHigh) / 2 / 100;
  const undiagnosedShare = 0.5;
  const mid = Math.round(volume * valueMid * lossRateMid * undiagnosedShare);
  return { low: Math.round(mid * 0.7), mid, high: Math.round(mid * 1.3), volume };
}

export function formatMoney(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${Math.round(n / 1000)}K`;
  return `$${n}`;
}

export function getGapSummary(maturity: MaturityKey, cat: Category, mode: Mode, lang: Lang): string {
  const { pass, partial } = countScores(maturity);
  const canAnswer = pass + partial;
  const failed = getFailedDimensions(maturity, lang);
  const failedStr = failed.slice(0, 3).join(', ') + (failed.length > 3 ? `, and ${failed.length - 3} more` : '');
  const failedStrEs = failed.slice(0, 3).join(', ') + (failed.length > 3 ? ` y ${failed.length - 3} más` : '');

  if (lang === 'en') {
    return `Here's the honest summary: your current setup can address ${canAnswer} of the 9 dimensions, and the ones it can't — ${failedStr} — are exactly the ones that determine whether a loss gets recovered or absorbed.`;
  } else {
    return `Aquí está el resumen honesto: su configuración actual puede abordar ${canAnswer} de las 9 dimensiones, y las que no puede — ${failedStrEs} — son exactamente las que determinan si una pérdida se recupera o se absorbe.`;
  }
}
