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
    failurePoints: { en: ['Set-point drift','Delayed pre-cooling','Transhipment dwell','Condensation','Door-open at dock'], es: ['Deriva del punto de ajuste','Preenfriamiento tardío','Espera en transbordo','Condensación','Puerta abierta en muelle'] },
    defaultUnit: { en: 'pallet', es: 'pallet' },
    valueLow: 2500, valueHigh: 7000, lossRateLow: 6, lossRateHigh: 15, defaultVolume: 500,
  },
  {
    key: 'berries', icon: '🫐',
    label: { en: 'Berries', es: 'Berries' },
    description: { en: 'Blueberries, raspberries, strawberries, cherries', es: 'Arándanos, frambuesas, fresas, cerezas' },
    failurePhrase: { en: 'soft, leaking, bruised, with visible mould setting in', es: 'blanda, con fugas, magullada y moho visible' },
    driver: { en: 'The most fragile, most claim-prone produce, extremely sensitive to temperature swings and condensation.', es: 'Los más frágiles y propensos a reclamaciones, extremadamente sensibles a variaciones de temperatura.' },
    failurePoints: { en: ['Reefer set-point drift','Pre-cooling shortfall','Condensation','Transhipment dwell','Short window delay'], es: ['Deriva del reefer','Falta de preenfriamiento','Condensación','Espera en transbordo','Demora fuera de ventana'] },
    defaultUnit: { en: 'pallet', es: 'pallet' },
    valueLow: 4000, valueHigh: 8000, lossRateLow: 8, lossRateHigh: 16, defaultVolume: 300,
  },
  {
    key: 'flowers', icon: '🌸',
    label: { en: 'Flowers', es: 'Flores' },
    description: { en: 'Cut flowers & ornamentals', es: 'Flores cortadas y ornamentales' },
    failurePhrase: { en: 'bent necks, botrytis spotting, and open blooms that should have arrived tight', es: 'tallos curvados, manchas de botrytis y flores abiertas que debían llegar cerradas' },
    driver: { en: 'Extraordinarily time- and temperature-critical; every hour out of chain shortens vase life.', es: 'Extraordinariamente crítico en tiempo y temperatura; cada hora fuera de la cadena acorta la vida en florero.' },
    failurePoints: { en: ['Tarmac/hold dwell','Broken chain at transhipment','Customs delays','Door-open at dock'], es: ['Espera en pista/bodega','Cadena rota en transbordo','Demoras en aduana','Puerta abierta en muelle'] },
    defaultUnit: { en: 'box', es: 'caja' },
    valueLow: 150, valueHigh: 400, lossRateLow: 10, lossRateHigh: 20, defaultVolume: 5000,
  },
  {
    key: 'seafood', icon: '🐟',
    label: { en: 'Seafood', es: 'Mariscos y Pescados' },
    description: { en: 'Fresh & frozen fish', es: 'Pescado fresco y congelado' },
    failurePhrase: { en: 'soft-fleshed, off-smell, graded down or condemned', es: 'textura blanda, mal olor, degradado o decomisado' },
    driver: { en: 'Cold-chain breaks are fast and catastrophic; food-safety stakes high; thaw/refreeze ruins quality.', es: 'Las interrupciones son rápidas y catastróficas; altas exigencias de inocuidad alimentaria.' },
    failurePoints: { en: ['Any cold-chain break','Tarmac/terminal dwell','Reefer drift','Handling delays','Door-open'], es: ['Cualquier ruptura de cadena fría','Espera en terminal','Deriva del reefer','Demoras en manipulación','Puerta abierta'] },
    defaultUnit: { en: 'shipment', es: 'envío' },
    valueLow: 15000, valueHigh: 60000, lossRateLow: 5, lossRateHigh: 12, defaultVolume: 50,
  },
  {
    key: 'shellfish', icon: '🦞',
    label: { en: 'Shellfish', es: 'Crustáceos' },
    description: { en: 'Live & fresh shellfish', es: 'Mariscos vivos y frescos' },
    failurePhrase: { en: 'mortality, weight loss, and rejected live-arrival counts', es: 'mortalidad, pérdida de peso y rechazo por llegada sin vida' },
    driver: { en: 'Live product, extraordinarily sensitive to temperature, oxygen, and time; mortality is total loss.', es: 'Producto vivo, sensible a temperatura, oxígeno y tiempo; la mortalidad es pérdida total.' },
    failurePoints: { en: ['Temperature excursion','Delay past live-window','Handling/oxygen issues','Transhipment dwell'], es: ['Excursión de temperatura','Demora fuera de ventana','Problemas de manipulación/oxígeno','Espera en transbordo'] },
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
    failurePoints: { en: ['Any excursion outside band','Tarmac dwell','Handling delays','Documentation gaps'], es: ['Excursión fuera de banda','Espera en pista','Demoras en manipulación','Brechas de documentación'] },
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
    connectivityGap: { en: 'A "real-time" map is only as good as its signal, and on the open sea, that signal is intermittent at best. What looks like live tracking is often a last-known position, updated whenever the device can get a signal.', es: 'Un mapa "en tiempo real" es tan bueno como su señal, y en alta mar, esa señal es intermitente en el mejor de los casos. Lo que parece seguimiento en vivo es a menudo la última posición conocida, actualizada cuando el dispositivo consigue señal.' },
    legs: { en: ['Packed & pre-cooled','Gated out','Origin port','Loaded to vessel','Transhipment(s)','Discharged','Plugged in at port','Delivered'], es: ['Empacado y preenfriado','Salida de instalaciones','Puerto de origen','Cargado en buque','Transbordo(s)','Descargado','Enchufado en puerto','Entregado'] },
    unit: { en: 'container', es: 'contenedor' },
  },
  {
    key: 'air', icon: '✈️',
    label: { en: 'Air', es: 'Aéreo' },
    description: { en: 'Air freight', es: 'Carga aérea' },
    defaultTransit: 2, transitUnit: { en: 'days', es: 'días' },
    dangerWindow: { en: 'the tarmac and terminal dwell, cargo out of chain on hot asphalt or in unrefrigerated hold areas while paperwork clears', es: 'el tiempo en pista y terminal, carga fuera de cadena en asfalto caliente o en zonas sin refrigeración mientras se tramita la documentación' },
    connectivityGap: { en: 'Air is fast but unforgiving, most loss happens on the ground, in dwell you never see. And that dwell is exactly where most monitoring goes quiet.', es: 'El aéreo es rápido pero implacable, la mayor parte de las pérdidas ocurren en tierra, en esperas que nunca se ven. Y es justo en esas esperas donde la mayoría del monitoreo se queda en silencio.' },
    legs: { en: ['Packed & pre-cooled','Trucked to airport','Accepted at terminal','Tarmac/hold dwell','In flight','Transhipment hub','Destination terminal','Customs','Delivered'], es: ['Empacado y preenfriado','Transporte al aeropuerto','Aceptado en terminal','Espera en pista/bodega','En vuelo','Hub de transbordo','Terminal de destino','Aduana','Entregado'] },
    unit: { en: 'pallet', es: 'pallet' },
  },
  {
    key: 'road', icon: '🚛',
    label: { en: 'Road', es: 'Por Carretera' },
    description: { en: 'Refrigerated truck', es: 'Camión refrigerado' },
    defaultTransit: 2, transitUnit: { en: 'days', es: 'días' },
    dangerWindow: { en: 'door-open events at multi-drop stops, set-point tampering to save fuel, and dwell at borders', es: 'aperturas de puerta en paradas de múltiples destinos, manipulación del punto de ajuste para ahorrar combustible y esperas en fronteras' },
    connectivityGap: { en: 'Road has better signal, but the failures are sneakier, a door left open at a drop, a set-point nudged down, a long border wait. A dot shows the truck moving; it doesn\'t show the open door.', es: 'La carretera tiene mejor señal, pero los fallos son más sutiles, una puerta abierta en una parada, un punto de ajuste ajustado a la baja, una larga espera en frontera. Un punto muestra el camión en movimiento; no muestra la puerta abierta.' },
    legs: { en: ['Loaded','Departed','In transit','Border/customs','Rest/dwell/multi-drop','Arrived','Unloaded'], es: ['Cargado','Salida','En tránsito','Frontera/aduana','Descanso/espera/repartos','Llegada','Descargado'] },
    unit: { en: 'pallet', es: 'pallet' },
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
      mixed: { en: 'Your priority loads are covered live. The rest carry a logger, so you only see what happened to them once they arrive.', es: 'Sus cargas prioritarias se siguen en vivo. El resto lleva un registrador, así que solo ve lo que les ocurrió cuando llegan.' },
      realtime: { en: 'Every load that carries a tracker is covered live. The question is whether that\'s every load, or the ones the budget allows.', es: 'Cada carga que lleva un rastreador se sigue en vivo. La pregunta es si son todas las cargas o las que permite el presupuesto.' },
    },
  },
  {
    key: 'continuity',
    label: { en: 'Data density & frequency', es: 'Densidad y frecuencia de datos' },
    description: { en: 'Are readings frequent enough to catch the events that actually cause damage, or do slow, small excursions slip between them?', es: '¿Son las lecturas suficientemente frecuentes para detectar los eventos que realmente causan daño, o las excursiones lentas y pequeñas pasan desapercibidas?' },
    scores: { none: 'fail', loggers: 'partial', mixed: 'partial', realtime: 'pass' },
    failExplain: {
      none: { en: 'No data at all — no readings to analyse.', es: 'Sin datos en absoluto — sin lecturas que analizar.' },
      loggers: { en: 'Captures readings, but fixed interval and only available at journey\'s end — too late to act.', es: 'Captura lecturas, pero a intervalos fijos y solo disponibles al final del trayecto — demasiado tarde para actuar.' },
      mixed: { en: 'Your real-time loads report live. Your logger loads give an interval record that\'s only read on arrival.', es: 'Sus cargas en tiempo real reportan en vivo. Las cargas con registrador dan un registro por intervalos que solo se lee a la llegada.' },
      realtime: { en: 'Live readings through the journey. That\'s the foundation the rest of this assessment builds on.', es: 'Lecturas en vivo a lo largo del trayecto. Es la base sobre la que se construye el resto de esta evaluación.' },
    },
  },
  {
    key: 'timeliness',
    label: { en: 'Timeliness', es: 'Oportunidad' },
    description: { en: 'Do you learn about a problem in time to act, or after the buyer already has?', es: '¿Se entera de un problema a tiempo para actuar, o después de que el comprador ya lo sabe?' },
    scores: { none: 'fail', loggers: 'fail', mixed: 'partial', realtime: 'pass' },
    failExplain: {
      none: { en: 'You find out when the load arrives — the same moment as your buyer.', es: 'Se entera cuando llega la carga — al mismo tiempo que su comprador.' },
      loggers: { en: 'Read on arrival. You learn when the buyer does, not before.', es: 'Se lee a la llegada. Se entera cuando el comprador lo hace, no antes.' },
      mixed: { en: 'You get alerts on the loads you tracked live. On the logger loads — which are most of your volume — you find out when the buyer does.', es: 'Recibe alertas en las cargas rastreadas en vivo. En las cargas con registrador, que son la mayor parte de su volumen, se entera cuando lo hace el comprador.' },
      realtime: { en: 'Live alerts give you the chance to act before the load arrives.', es: 'Las alertas en vivo le dan la oportunidad de actuar antes de que llegue la carga.' },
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
      mixed: { en: 'Readings, live or logged, show that something moved. On their own they don\'t answer the question that costs money: what caused it, where in the journey, and who was responsible.', es: 'Las lecturas, en vivo o registradas, muestran que algo cambió. Por sí solas no responden la pregunta que cuesta dinero: qué lo causó, dónde en el trayecto y quién era responsable.' },
      realtime: { en: 'Live readings show that something moved. Working out what it means for the cargo, and why it happened, is still left to your team.', es: 'Las lecturas en vivo muestran que algo cambió. Entender qué significa para la carga, y por qué ocurrió, sigue quedando en manos de su equipo.' },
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
      mixed: { en: 'Your real-time loads show where the cargo was. Your logger loads don\'t, so a problem there can\'t be placed in the journey.', es: 'Sus cargas en tiempo real muestran dónde estaba la carga. Las cargas con registrador no, así que un problema en ellas no puede situarse en el trayecto.' },
      realtime: { en: 'You can see where the cargo was. Tying that to the leg, the vessel or flight, and the party holding it is the step that\'s still manual.', es: 'Puede ver dónde estaba la carga. Vincularlo con el tramo, el buque o vuelo y la parte que la tenía es el paso que sigue siendo manual.' },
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
      mixed: { en: 'Where the cargo was is not the same as whose custody it was in. That link is what a claim turns on, on either kind of load.', es: 'Dónde estaba la carga no es lo mismo que bajo qué custodia estaba. Ese vínculo es lo que decide una reclamación, en cualquier tipo de carga.' },
      realtime: { en: 'Where the cargo was is not the same as whose custody it was in. That link is what a claim turns on.', es: 'Dónde estaba la carga no es lo mismo que bajo qué custodia estaba. Ese vínculo es lo que decide una reclamación.' },
    },
  },
  {
    key: 'settlement',
    label: { en: 'Evidence & settlement', es: 'Evidencia y liquidación' },
    description: { en: 'Can you actually recover the cost, or do you absorb it?', es: '¿Puede recuperar el costo realmente, o lo absorbe?' },
    scores: { none: 'fail', loggers: 'fail', mixed: 'fail', realtime: 'fail' },
    failExplain: {
      none: { en: 'You absorb every loss. There\'s nothing to put in front of a carrier or insurer.', es: 'Absorbe cada pérdida. No hay nada que presentar ante un transportista o aseguradora.' },
      loggers: { en: 'Bare temp trace — no location, no custody, no cause. Disputed and usually lost.', es: 'Solo traza de temperatura — sin ubicación, sin custodia, sin causa. Disputada y habitualmente perdida.' },
      mixed: { en: 'Readings from either system still have to be turned into evidence a carrier or insurer will accept. That\'s where most losses end up absorbed.', es: 'Las lecturas de cualquiera de los dos sistemas aún deben convertirse en evidencia que un transportista o aseguradora acepte. Ahí es donde la mayoría de las pérdidas acaban absorbidas.' },
      realtime: { en: 'Your readings are your account of events. Without the cause and the custodian attached, carriers and insurers can still dispute them.', es: 'Sus lecturas son su versión de los hechos. Sin la causa y el custodio vinculados, transportistas y aseguradoras aún pueden disputarlas.' },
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
      mixed: { en: 'Two systems, two formats. There\'s still no single neutral record that every party accepts, in their own language.', es: 'Dos sistemas, dos formatos. Todavía no hay un registro neutral único que todas las partes acepten, en su propio idioma.' },
      realtime: { en: 'You can share your tracking view, but it\'s one party\'s view, not one neutral record that every party accepts, in their own language.', es: 'Puede compartir su vista de seguimiento, pero es la vista de una parte, no un registro neutral que todas las partes acepten, en su propio idioma.' },
    },
  },
  {
    key: 'burden',
    label: { en: 'Operational burden', es: 'Carga operativa' },
    description: { en: 'Does monitoring add paperwork, handling, and cost, or none of that?', es: '¿El monitoreo añade papeleo, manipulación y costo, o nada de eso?' },
    scores: { none: 'fail', loggers: 'partial', mixed: 'fail', realtime: 'partial' },
    failExplain: {
      none: { en: 'No devices to manage — but disputes and manual checks still consume time and relationships.', es: 'Sin dispositivos que gestionar — pero las disputas y comprobaciones manuales siguen consumiendo tiempo y relaciones.' },
      loggers: { en: 'Simple and cheap per unit, but there\'s still a per-shipment cost and a manual download step.', es: 'Simple y económico por unidad, pero aún hay un costo por envío y un paso de descarga manual.' },
      mixed: { en: 'Two systems to run: trackers to place and manage on some loads, downloads to do by hand on the rest.', es: 'Dos sistemas que gestionar: rastreadores que colocar y gestionar en algunas cargas, descargas manuales en el resto.' },
      realtime: { en: 'Someone still has to watch the feed, judge what a reading means, and turn it into a claim or a carrier conversation.', es: 'Alguien aún tiene que vigilar los datos, juzgar qué significa una lectura y convertirla en una reclamación o una conversación con el transportista.' },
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
      intro: 'Before you can assess where you are, it helps to be clear about what good looks like, Monitoring is usually judged by the device: the battery, the sensors, the map. Those matter, but they\'re not the finish line. Good is being able to answer five questions on every shipment:',
      fiveQ: ['What happened','Why it happened','Where it happened','Who\'s responsible','Who gets paid'],
      whatItRequires: 'Answering those five questions doesn\'t come from the device alone. It comes from what sits above it.\n\nA device, of any kind, gathers readings. It can tell you that something moved. On its own, it can\'t tell you what that means for your cargo, where in the journey it happened, or who was holding the cargo at the time.\n\nThat\'s where Suply puts the work. Every Suply device is real-time, and we choose the one that fits each use case: the best for the job, at the lowest cost, so monitoring can go on every shipment. The device\'s job is to collect clean, dense data and feed it upward. The intelligence lives in the layer above, and that\'s what does the real work: reading the data, knowing what good looks like for your cargo, spotting where the harm happened, explaining it, and bringing you the answer in plain language.',
      spineLine: 'A device tells you something moved. The layer above tells you what it means, and who pays.',
      connectivityHeading: 'How we choose the device',
      connectivityStat: 'Real-time',
      connectivityStatLabel: 'on every Suply device',
      connectivityBody: 'We don\'t start from a device. We start from your lanes, your cargo and what each shipment needs to prove, then choose the best device for that use case at the lowest cost. Every Suply device is real-time, and all of them feed the same intelligence layer, so every shipment answers the same five questions.\n\nWe\'ll be honest about the limits: no device connects mid-ocean on a container ship, and none connects mid-flight. That is true of every monitoring device in the world, and it is not where damage happens. Damage happens at the milestones: load-out, port departure, port arrival, warehouse handling, final delivery. That\'s where Suply\'s devices report. You are never blind where it matters.',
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
    addons: {
      sectionLabel: '7. Optional add-ons',
      title: 'What the same data can win back',
      intro: 'The device in your cargo answers the quality question on every shipment. The same data can also go to work on your margin. Each of the products below is optional: switch on the ones that matter to you. They run automatically on the data the device gathers while it travels in your cargo, so they are always looking for lost margin to recover, without your team having to chase it.',
      flow0: 'The device in your cargo',
      flow1: 'One evidenced record per shipment',
      flow2: 'Optional products that recover margin',
      optional: 'Optional',
      doesLabel: 'What it does',
      getsLabel: 'What you get',
      charges: { ocean: 'demurrage, detention, storage or delay charges', air: 'storage, handling or delay charges', road: 'waiting-time or delay charges', multimodal: 'demurrage, detention, storage, handling or delay charges' } as Record<ModeKey, string>,
      products: [
        { id: 'carriers', title: 'Carrier performance and negotiation', does: 'Condition evidence is connected to every shipment, so you can see how each carrier really performed on each lane: delays, dwell, temperature excursions, and on whose watch. We build reports for your rate negotiations and tenders, tailored to help you reduce what you pay for freight.', gets: 'Better rates, backed by your own evidence.' },
        { id: 'claims', title: 'Claims assist', does: 'When a shipment goes wrong, Suply uses AI to compile the strongest evidence pack for the carrier or insurer: what happened, where, and on whose watch, with the condition record and journey events. Minutes instead of days, well inside the carrier\'s notice window.', gets: 'More of each claim settled, and days of your team\'s time back.' },
        { id: 'audit', title: 'Freight invoice audit', does: 'Suply checks every freight invoice against what actually happened to your cargo on its journey. Where {charges} were applied that the record doesn\'t support, we flag them, with the evidence to dispute them.', gets: 'Fees you shouldn\'t be paying, found automatically.' },
      ],
      closeTitle: 'All optional. All automatic. All from the same data.',
      closeBody: 'Start with the device and the quality answers on every shipment. Switch on any of these when you\'re ready: there\'s nothing extra to install, and nothing extra for your team to do.',
    },
    capabilities: [
      { id: 'A', title: 'Put one on everything', subtitle: 'Coverage density', gap: 'monitoring often goes only on the loads someone chose, because the cost per shipment decides it.', how: 'Suply chooses the lowest-cost device that does the job on each lane, so monitoring goes on every shipment, not just the ones you were worried about. You\'re never blind on the one that fails.', benefit: 'Complete coverage, not rationed protection.' },
      { id: 'B', title: 'Real-time on every shipment', subtitle: 'Live data, matched to the use case', gap: 'live monitoring often ends up on the high-value loads only.', how: 'Every Suply device is real-time. We match the device to the use case, the best fit at the lowest cost, so live data no longer has to be rationed.', benefit: 'Live data on every shipment, at the lowest cost for each lane.' },
      { id: 'C', title: 'Dense data, not snapshots', subtitle: 'Data density & frequency', gap: 'readings taken far apart, or only read on arrival, can miss slow excursions and brief events.', how: 'Suply records often enough to catch slow excursions and brief events, and the intelligence layer reads every reading. More readings mean more signal to work with, and less chance that the event that mattered went unrecorded.', benefit: 'The resolution to catch what actually caused the damage, not just the result of it.' },
      { id: 'D', title: 'Know in time to act', subtitle: 'Timeliness', gap: 'a logger is read after arrival, when your buyer already knows.', how: 'Suply surfaces problems as they\'re detected, in plain language.', benefit: 'Act before the buyer finds out, not after.' },
      { id: 'E', title: 'Intelligence, not data', subtitle: 'Explanation', gap: 'a graph still has to be read and judged by someone.', how: 'Suply\'s intelligence layer reads the data and tells you what it means for your cargo, whether there was an excursion, how bad, whether the cargo is affected, and what to do.', benefit: 'A verdict, not a chart to decode at 11pm.' },
      { id: 'F', title: 'Track the vessel, the flight, the container', subtitle: 'Journey context', gap: 'a condition device measures what\'s happening inside the box, but not which vessel it was on, which port milestone preceded the event, or which bill of lading or airway bill covers the load at that moment. Without that context, a spike on a sensor graph is still a guessing game.', how: 'Suply tracks vessels and aircraft, captures container milestones, and links every shipment to its bill of lading or airway bill, so every condition reading is placed in the exact context of where the cargo was, which leg it was on, and under whose custody. Every reading, in the journey it came from.', benefit: 'Every excursion pinned to the exact vessel, flight, container milestone, and shipping document, not just a timestamp.' },
      { id: 'G', title: 'Pin the fault', subtitle: 'Location & responsibility', gap: '"somewhere in transit" recovers nothing.', how: 'Suply ties an event to the specific leg and custodian holding the cargo when it happened, backed by vessel, flight, and milestone data, not just device coordinates.', benefit: 'Responsibility you can show, not just assert.' },
      { id: 'H', title: 'Evidence that gets you paid', subtitle: 'Settlement', gap: 'today you absorb undiagnosed losses.', how: 'Suply produces an evidenced account of what happened, where, and on whose watch, the thing you put in front of a carrier, buyer, or insurer.', benefit: 'Recover the cost instead of eating it.' },
      { id: 'I', title: 'One truth, in everyone\'s language', subtitle: 'Shared truth & relationships', gap: 'when a load goes wrong, every party has their own version, and across a language barrier those versions curdle into suspicion.', how: 'Suply gives every party the same neutral, evidenced account, and delivers it in each party\'s own language.', benefit: 'Losses resolved on shared facts, not competing stories.' },
      { id: 'J', title: 'Every reading, kept', subtitle: 'Data depth', gap: 'sparse or arrival-only data hides slow, small excursions.', how: 'Suply keeps every reading from every shipment, so slow, small excursions show up, and your history builds into evidence season after season.', benefit: 'Nothing slips between readings.' },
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
      intro: 'Antes de evaluar dónde está, ayuda tener claro qué significa bueno, El monitoreo suele juzgarse por el dispositivo: la batería, los sensores, el mapa. Importan, pero no son la meta. Bueno es poder responder cinco preguntas en cada envío:',
      fiveQ: ['Qué ocurrió','Por qué ocurrió','Dónde ocurrió','Quién es responsable','Quién cobra'],
      whatItRequires: 'Responder esas cinco preguntas no depende solo del dispositivo. Depende de lo que hay por encima de él.\n\nUn dispositivo, de cualquier tipo, recoge lecturas. Puede decirle que algo cambió. Por sí solo, no puede decirle qué significa para su carga, dónde en el trayecto ocurrió ni quién tenía la carga en ese momento.\n\nAhí es donde Suply pone el trabajo. Todos los dispositivos de Suply son en tiempo real, y elegimos el que mejor se adapta a cada caso de uso: el mejor para el trabajo, al menor costo, para que el monitoreo pueda ir en cada envío. El trabajo del dispositivo es recopilar datos limpios y densos y enviarlos hacia arriba. La inteligencia vive en la capa superior, y es ella quien hace el trabajo real: leer los datos, saber qué es bueno para su carga, detectar dónde ocurrió el daño, explicarlo y darle la respuesta en lenguaje claro.',
      spineLine: 'Un dispositivo le dice que algo cambió. La capa superior le dice qué significa y quién paga.',
      connectivityHeading: 'Cómo elegimos el dispositivo',
      connectivityStat: 'Tiempo real',
      connectivityStatLabel: 'en cada dispositivo Suply',
      connectivityBody: 'No empezamos por un dispositivo. Empezamos por sus rutas, su carga y lo que cada envío necesita demostrar, y luego elegimos el mejor dispositivo para ese caso de uso al menor costo. Todos los dispositivos de Suply son en tiempo real, y todos alimentan la misma capa de inteligencia, así que cada envío responde las mismas cinco preguntas.\n\nSeamos honestos sobre los límites: ningún dispositivo se conecta en medio del océano en un buque portacontenedores, ni en pleno vuelo. Eso es cierto para cualquier dispositivo de monitoreo del mundo, y no es ahí donde ocurren los daños. Los daños ocurren en los hitos: carga, salida del puerto, llegada al puerto, manipulación en almacén, entrega final. Ahí es donde reportan los dispositivos de Suply. Nunca estará a ciegas donde importa.',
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
      emailLabel: 'Envíenme el informe completo (PDF)',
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
    addons: {
      sectionLabel: '7. Productos opcionales',
      title: 'Lo que los mismos datos pueden recuperar',
      intro: 'El dispositivo en su carga responde la pregunta de calidad en cada envío. Los mismos datos también pueden trabajar para su margen. Cada uno de los productos siguientes es opcional: active los que le interesen. Funcionan de forma automática con los datos que el dispositivo recoge mientras viaja en su carga, así que siempre están buscando margen perdido que recuperar, sin que su equipo tenga que perseguirlo.',
      flow0: 'El dispositivo en su carga',
      flow1: 'Un registro con evidencia por envío',
      flow2: 'Productos opcionales que recuperan margen',
      optional: 'Opcional',
      doesLabel: 'Qué hace',
      getsLabel: 'Qué obtiene',
      charges: { ocean: 'demoras, detenciones, almacenaje o recargos por retraso', air: 'almacenaje, manipulación o recargos por retraso', road: 'cargos por tiempo de espera o por retraso', multimodal: 'demoras, detenciones, almacenaje, manipulación o recargos por retraso' } as Record<ModeKey, string>,
      products: [
        { id: 'carriers', title: 'Rendimiento de transportistas y negociación', does: 'La evidencia de condición está conectada a cada envío, así que ve cómo rindió realmente cada transportista en cada ruta: retrasos, esperas, excursiones de temperatura y bajo la custodia de quién. Preparamos informes para sus negociaciones de tarifas y licitaciones, pensados para ayudarle a reducir lo que paga por el flete.', gets: 'Mejores tarifas, respaldadas por su propia evidencia.' },
        { id: 'claims', title: 'Asistencia en reclamos', does: 'Cuando un envío sale mal, Suply usa IA para preparar el expediente de evidencia más sólido para el transportista o la aseguradora: qué pasó, dónde y bajo la custodia de quién, con el registro de condición y los eventos del trayecto. En minutos en lugar de días, muy dentro del plazo de aviso del transportista.', gets: 'Más de cada reclamo pagado, y días de trabajo de su equipo recuperados.' },
        { id: 'audit', title: 'Auditoría de facturas de flete', does: 'Suply revisa cada factura de flete contra lo que realmente le pasó a su carga en el trayecto. Donde se cobraron {charges} que el registro no respalda, los señalamos, con la evidencia para disputarlos.', gets: 'Cargos que no debería pagar, detectados automáticamente.' },
      ],
      closeTitle: 'Todo opcional. Todo automático. Todo con los mismos datos.',
      closeBody: 'Empiece con el dispositivo y las respuestas de calidad en cada envío. Active cualquiera de estos productos cuando quiera: no hay nada más que instalar, ni nada más que hacer para su equipo.',
    },
    capabilities: [
      { id: 'A', title: 'Un dispositivo en cada envío', subtitle: 'Densidad de cobertura', gap: 'el monitoreo a menudo va solo en las cargas que alguien eligió, porque lo decide el costo por envío.', how: 'Suply elige el dispositivo de menor costo que hace el trabajo en cada ruta, así que el monitoreo va en cada envío, no solo en los que le preocupaban. Nunca está a ciegas en el que falla.', benefit: 'Cobertura completa, no protección racionada.' },
      { id: 'B', title: 'Tiempo real en cada envío', subtitle: 'Datos en vivo, según el caso de uso', gap: 'el monitoreo en vivo a menudo acaba solo en las cargas de alto valor.', how: 'Todos los dispositivos de Suply son en tiempo real. Adaptamos el dispositivo al caso de uso, el más adecuado al menor costo, para que los datos en vivo ya no tengan que racionarse.', benefit: 'Datos en vivo en cada envío, al menor costo para cada ruta.' },
      { id: 'C', title: 'Datos densos, no instantáneas', subtitle: 'Densidad y frecuencia de datos', gap: 'las lecturas muy espaciadas, o leídas solo a la llegada, pueden perder excursiones lentas y eventos breves.', how: 'Suply registra con la frecuencia necesaria para captar excursiones lentas y eventos breves, y la capa de inteligencia lee cada lectura. Más lecturas significan más señal, y menos posibilidades de que el evento que importó no quedara registrado.', benefit: 'La resolución para detectar lo que realmente causó el daño, no solo el resultado.' },
      { id: 'D', title: 'Saber a tiempo para actuar', subtitle: 'Oportunidad', gap: 'un registrador se lee tras la llegada, cuando su comprador ya lo sabe.', how: 'Suply muestra los problemas tan pronto como se detectan, en lenguaje llano.', benefit: 'Actúe antes de que el comprador se entere.' },
      { id: 'E', title: 'Inteligencia, no datos', subtitle: 'Explicación', gap: 'una gráfica aún tiene que leerla y juzgarla alguien.', how: 'La capa de inteligencia de Suply lee los datos y le dice qué significan para su carga.', benefit: 'Un veredicto, no una gráfica para descifrar a las 11pm.' },
      { id: 'F', title: 'Seguir el buque, el vuelo, el contenedor', subtitle: 'Contexto del trayecto', gap: 'un dispositivo de condición mide lo que ocurre dentro de la caja, pero no en qué buque estaba, qué hito portuario precedió al evento, ni qué conocimiento de embarque o guía aérea cubre la carga en ese momento. Sin ese contexto, un pico en una gráfica sigue siendo una conjetura.', how: 'Suply rastrea buques y aeronaves, captura hitos de contenedores y vincula cada envío a su conocimiento de embarque o guía aérea, para que cada lectura de condición esté siempre en el contexto exacto de dónde estaba la carga, en qué tramo y bajo custodia de quién. Cada lectura, en el trayecto del que viene.', benefit: 'Cada excursión localizada en el buque exacto, vuelo, hito de contenedor y documento de transporte, no solo una marca de tiempo.' },
      { id: 'G', title: 'Localizar el fallo', subtitle: 'Localización y responsabilidad', gap: '"en algún lugar del tránsito" no recupera nada.', how: 'Suply vincula un evento al tramo específico y al custodio que tenía la carga, respaldado por datos de buque, vuelo e hitos, no solo coordenadas del dispositivo.', benefit: 'Responsabilidad que puede demostrar, no solo afirmar.' },
      { id: 'H', title: 'Evidencia que le paga', subtitle: 'Liquidación', gap: 'hoy absorbe las pérdidas no diagnosticadas.', how: 'Suply produce una cuenta documentada de lo que ocurrió, dónde y bajo qué custodia.', benefit: 'Recuperar el costo en lugar de asumirlo.' },
      { id: 'I', title: 'Una verdad, en el idioma de todos', subtitle: 'Verdad compartida', gap: 'cuando una carga sale mal, cada parte tiene su propia versión.', how: 'Suply da a cada parte la misma cuenta neutral y documentada, en el idioma de cada uno.', benefit: 'Pérdidas resueltas en hechos compartidos, no historias en competencia.' },
      { id: 'J', title: 'Cada lectura, guardada', subtitle: 'Profundidad de datos', gap: 'los datos escasos o solo de llegada ocultan excursiones lentas y pequeñas.', how: 'Suply guarda cada lectura de cada envío, así que las excursiones lentas y pequeñas salen a la luz, y su historial se convierte en evidencia temporada tras temporada.', benefit: 'Nada se escapa entre lecturas.' },
    ],
  },
};

// ─── Dynamic text generators ──────────────────────────────────────────────────

/** "by air" / "por vía aérea": the mode as it reads in a heading or a sentence. */
export function byMode(mode: Mode, lang: Lang): string {
  if (lang === 'en') return `by ${mode.label.en.toLowerCase()}`;
  const es: Record<ModeKey, string> = { ocean: 'por vía marítima', air: 'por vía aérea', road: 'por carretera', multimodal: 'en transporte multimodal' };
  return es[mode.key] ?? `en ${mode.label.es.toLowerCase()}`;
}

export function getStage4Text(cat: Category, mode: Mode, maturity: MaturityKey, lang: Lang): { opener: string; journey: string } {
  const catLabel = cat.label[lang].toLowerCase();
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
      en: `You've already made the call that real-time matters, and put it on the loads you can't afford to lose. That's the right instinct. The loads worth a closer look are the ones on loggers: they're read on arrival, so a problem there surfaces when your buyer finds it. On every load, live or logged, the question that decides the money is the same: what happened, why, and who pays.`,
      es: `Ya ha decidido que el tiempo real importa, y lo pone en las cargas que no puede permitirse perder. Es el instinto correcto. Las cargas que merecen una mirada más de cerca son las que llevan registradores: se leen a la llegada, así que un problema en ellas aparece cuando lo encuentra su comprador. En cada carga, en vivo o registrada, la pregunta que decide el dinero es la misma: qué ocurrió, por qué y quién paga.`,
    },
    realtime: {
      en: `You're already ahead of most of the industry: you can follow your ${catLabel} shipments live, where they are and how they're holding up. This assessment looks at what happens after a reading moves. When a load arrives damaged, can you say what caused it, where in the journey, who was holding the cargo, and who should pay? That's the part live readings alone don't answer, and it's where a loss is either recovered or absorbed.`,
      es: `Ya va por delante de la mayor parte del sector: puede seguir sus envíos de ${catLabel} en vivo, dónde están y en qué condición. Esta evaluación se centra en lo que ocurre después de que una lectura cambia. Cuando una carga llega dañada, ¿puede decir qué lo causó, dónde en el trayecto, quién tenía la carga y quién debe pagar? Esa es la parte que las lecturas en vivo por sí solas no responden, y es donde una pérdida se recupera o se absorbe.`,
    },
  };

  const journeyTemplates: Record<Lang, string> = {
    en: `A ${unit} of ${catLabel} leaves your facility in good condition. Then it moves through a ${transit}-${transitUnit.replace(/s$/, '')} ${mode.label.en.toLowerCase()} journey. Somewhere in there, ${dangerWindow}, something happens. By the time it reaches your buyer, the ${catLabel} is ${failPhrase}. The buyer rejects it, or pays less. And when you ask what went wrong, the honest answer, today, is: nobody can say.`,
    es: `Un ${unit} de ${catLabel} sale de sus instalaciones en buen estado. Luego atraviesa un trayecto ${byMode(mode, 'es')} de ${transit} ${transitUnit}. En algún momento, ${dangerWindow}, algo ocurre. Cuando llega a su comprador, la carga muestra el daño: ${failPhrase}. El comprador lo rechaza, o paga menos. Y cuando pregunta qué salió mal, la respuesta honesta hoy es: nadie puede decirlo.`,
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

/** A region or market from the assessment lists, in the report's language ("Latin America" → "América Latina"). */
export function placeLabel(value: string, lang: Lang): string {
  for (const list of ['origins', 'destinations'] as const) {
    const i = COPY.en[list].indexOf(value) >= 0 ? COPY.en[list].indexOf(value) : COPY.es[list].indexOf(value);
    if (i >= 0) return COPY[lang][list][i];
  }
  return value;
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
  const failedStrEs = failed.slice(0, 3).join(', ') + (failed.length > 3 ? `, y ${failed.length - 3} más` : '');

  if (lang === 'en') {
    return `Here's the honest summary: your current setup can address ${canAnswer} of the 9 dimensions, and the ones it can't — ${failedStr} — are exactly the ones that determine whether a loss gets recovered or absorbed.`;
  } else {
    return `Aquí está el resumen honesto: su configuración actual puede abordar ${canAnswer} de las 9 dimensiones, y las que no puede — ${failedStrEs} — son exactamente las que determinan si una pérdida se recupera o se absorbe.`;
  }
}
