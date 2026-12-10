/**
 * The condition record behind the "Your cargo has a story" route: readings
 * across every milestone, with one illustrative excursion pinned to the leg and
 * the time it happened. It shows where and when something went wrong, never who
 * is to blame. Every figure is an example, built deterministically so the page
 * reads the same on every visit.
 */

type Lang = "en" | "es";

/** The picture in a milestone's marker. */
export type MilestoneIcon = "container" | "package" | "port" | "vessel" | "sea" | "takeoff" | "plane" | "landing" | "truck" | "store";

export interface TraceLeg {
  /** The leg's place in the journey, from 0. */
  stop: number;
  /** How long the shipment spends on this leg. */
  hours: number;
  /** What happens as the leg begins, as a carrier's tracking would name it: "Gate in", "Discharge". */
  event: string;
  /** Where, or with whom: "Puerto Bolívar", "Maersk vessel", "11 days". */
  short: string;
  icon: MilestoneIcon;
}

export interface TraceIncident {
  stop: number;
  /** How long the reading stays above range. */
  minutes: number;
  /** Where in the leg the excursion is centred, as a share of the leg (default: the middle, under its milestone). */
  at?: number;
  /** "at the Port of Cape Town" / "en el Puerto de Ciudad del Cabo". */
  placeAt: string;
  /** What the record shows about the leg itself, e.g. the dwell overrun. */
  context: string;
}

export interface JourneyTrace {
  band: [number, number];
  peak: number;
  /** [x 0–1 across the chart, reading °C, hours since packing] */
  points: Array<[number, number, number]>;
  legs: Array<TraceLeg & { from: number; x0: number; x1: number; when: string; inRange: boolean }>;
  incident: { stop: number; x0: number; x1: number; peakX: number; when: string; duration: string };
  finding: { title: string; body: string; stats: Array<{ value: string; label: string }> };
  copy: {
    label: string;
    title: string;
    found: string;
    expected: string;
    hint: string;
    tooltipLeg: string;
  };
  lang: Lang;
}

const START_CLOCK = 6 + 10 / 60; // packed at 06:10 on day 1

export function formatTemp(n: number, lang: Lang): string {
  const s = (Math.round(n * 10) / 10).toFixed(1).replace(/\.0$/, "");
  return `${lang === "es" ? s.replace(".", ",") : s} °C`;
}

/** A span in words, easy to read at a glance: "52 minutes", "5 hours", "11 days". */
export function formatSpan(hours: number, lang: Lang): string {
  const es = lang === "es";
  const n = (k: number, one: string, many: string, oneEs: string, manyEs: string) =>
    `${k} ${es ? (k === 1 ? oneEs : manyEs) : k === 1 ? one : many}`;
  const mins = Math.round(hours * 60);
  if (mins < 60) return n(mins, "minute", "minutes", "minuto", "minutos");
  if (mins < 48 * 60) {
    const h = n(Math.floor(mins / 60), "hour", "hours", "hora", "horas");
    const m = mins % 60;
    return m ? `${h}${es ? " y " : " "}${n(m, "minute", "minutes", "minuto", "minutos")}` : h;
  }
  return n(Math.round(mins / 1440), "day", "days", "día", "días");
}

/** "Day 3 · 14:20" from hours since packing. */
export function formatWhen(hours: number, lang: Lang): string {
  const t = START_CLOCK + hours;
  const day = Math.floor(t / 24) + 1;
  const mins = Math.round((t % 24) * 60) % 1440;
  const clock = `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;
  return `${lang === "es" ? "Día" : "Day"} ${day} · ${clock}`;
}

/** A believable excursion for the product: clearly above range, not absurd. */
export function excursionPeak(band: [number, number]): number {
  const width = band[1] - band[0];
  return Math.round((band[1] + Math.min(3.2, Math.max(1.6, width * 0.8))) * 10) / 10;
}

/** Long, uneventful legs take less room; the leg with the excursion takes more. */
const weightOf = (leg: TraceLeg, incidentStop: number) => (leg.stop === incidentStop ? 1.7 : 1);

export function buildTrace(opts: {
  legs: TraceLeg[];
  incident: TraceIncident;
  band: [number, number];
  peak?: number;
  receiverIssue: string | null;
  lang: Lang;
}): JourneyTrace | null {
  const { legs, incident, band, lang } = opts;
  const es = lang === "es";
  const target = legs.find((l) => l.stop === incident.stop);
  if (!target || legs.length < 2) return null;
  const peak = opts.peak ?? excursionPeak(band);
  const [lo, hi] = band;
  const width = Math.max(0.5, hi - lo);

  const totalWeight = legs.reduce((s, l) => s + weightOf(l, incident.stop), 0);
  let from = 0;
  let w0 = 0;
  const placed = legs.map((leg) => {
    const weight = weightOf(leg, incident.stop);
    const out = { ...leg, from, x0: w0 / totalWeight, x1: (w0 + weight) / totalWeight };
    from += leg.hours;
    w0 += weight;
    return out;
  });
  const xAt = (h: number) => {
    const leg = placed.find((l) => h <= l.from + l.hours) ?? placed[placed.length - 1];
    const f = Math.min(1, Math.max(0, (h - leg.from) / leg.hours));
    return leg.x0 + f * (leg.x1 - leg.x0);
  };

  const incLeg = placed.find((l) => l.stop === incident.stop)!;
  const dur = incident.minutes / 60;
  // Centred in its leg, so it sits right above its milestone; starts on a round five minutes, as a logger timestamp would read.
  const iFrom = Math.round((START_CLOCK + incLeg.from + incLeg.hours * (incident.at ?? 0.5) - dur / 2) * 12) / 12 - START_CLOCK;
  const iTo = iFrom + dur;
  // The reading climbs a little before it crosses the range and settles after.
  const rampIn = dur * 0.45;
  const rampOut = dur * 0.6;

  // Small, even wiggles across the chart (by position, so long legs don't turn to noise).
  const base = (h: number) =>
    lo + width * 0.42 + width * 0.09 * Math.sin(xAt(h) * 47) + width * 0.06 * Math.sin(xAt(h) * 13 + 1.3) +
    // Pull-down after packing.
    (h < 4 ? width * 0.4 * (1 - h / 4) : 0);
  const reading = (h: number) => {
    const b = base(h);
    if (h < iFrom - rampIn || h > iTo + rampOut) return b;
    // Eased so the climb leaves the line, and the recovery rejoins it, without a corner.
    if (h < iFrom) return b + (hi - b) * Math.pow((h - (iFrom - rampIn)) / rampIn, 2);
    // Clamped: at the very end, rounding can leave sin() a hair below zero, and a fractional power of that is NaN.
    if (h <= iTo) return hi + (peak - hi) * Math.pow(Math.max(0, Math.sin((Math.PI * (h - iFrom)) / dur)), 0.85);
    return hi + (b - hi) * (1 - Math.pow(1 - (h - iTo) / rampOut, 2));
  };

  const total = placed[placed.length - 1].from + placed[placed.length - 1].hours;
  const hours = new Set<number>();
  for (const leg of placed) for (let i = 0; i <= 48; i++) hours.add(leg.from + (leg.hours * i) / 48);
  for (let h = iFrom - rampIn; h <= iTo + rampOut; h += dur / 40) hours.add(h);
  hours.add(iFrom + dur / 2); // the apex itself, where the peak marker sits
  const points = [...hours]
    .filter((h) => h >= 0 && h <= total)
    .sort((a, b) => a - b)
    .map((h): [number, number, number] => [xAt(h), Math.round(reading(h) * 100) / 100, h]);

  const duration = formatSpan(dur, lang);
  const when = formatWhen(iFrom, lang);
  const t = (n: number) => formatTemp(n, lang);
  const range = `${t(lo).replace(" °C", "")}–${t(hi)}`;
  const between = es ? `${t(lo).replace(" °C", "")} y ${t(hi)}` : range;
  const issue = opts.receiverIssue;

  return {
    band,
    peak,
    points,
    legs: placed.map((l) => ({ ...l, when: formatWhen(l.from, lang), inRange: l.stop !== incident.stop })),
    incident: { stop: incident.stop, x0: xAt(iFrom), x1: xAt(iTo), peakX: xAt(iFrom + dur / 2), when, duration },
    finding: {
      title: es ? `${duration} fuera de rango ${incident.placeAt}.` : `${duration} above range ${incident.placeAt}.`,
      body: es
        ? `${incident.context} La lectura llegó a ${t(peak)} y luego se recuperó. Todas las demás etapas se mantuvieron entre ${between}.${issue ? ` Si el receptor reporta ${issue}, usted sabe dónde empezó, cuándo y si un descuento tiene fundamento.` : ""}`
        : `${incident.context} The reading peaked at ${t(peak)}, then recovered. Every other stage held ${range}.${issue ? ` So if the receiver reports ${issue}, you know where it started, when, and whether a deduction stands up.` : ""}`,
      stats: [
        { value: t(peak), label: es ? "Lectura máxima" : "Peak reading" },
        { value: duration, label: es ? "Fuera de rango" : "Above range" },
        { value: when, label: es ? "Comenzó" : "Started" },
        { value: `${placed.length - 1} / ${placed.length}`, label: es ? "Etapas en rango" : "Stages in range" },
      ],
    },
    copy: {
      label: es ? "Registro de condiciones · ilustrativo" : "Condition record · illustrative",
      title: es ? "Cada hito del trayecto. Una lectura que destaca." : "Every milestone of the journey. One reading that stands out.",
      found: es ? "1 excursión encontrada" : "1 excursion found",
      expected: es ? `Rango esperado ${range}` : `Expected range ${range}`,
      hint: es ? "Hitos del trayecto" : "Milestones of the journey",
      tooltipLeg: es ? "Tramo" : "Leg",
    },
    lang,
  };
}

/**
 * The curated routes (Guayaquil → Colón → Rotterdam by sea, Bogotá → Miami by
 * air), led by the company's own stop when there is one. The carrier is the
 * company's own when research found it.
 */
export function curatedTrace(ocean: boolean, origin: string | null, lang: Lang, carrier: string | null = null): JourneyTrace | null {
  const es = lang === "es";
  const legs: TraceLeg[] = [];
  const leg = (hours: number, event: string, short: string, icon: MilestoneIcon) => legs.push({ stop: legs.length, hours, event, short, icon });
  if (ocean) {
    if (origin) leg(9, es ? "Llenado" : "Stuffing", origin, "container");
    leg(26, es ? "Ingreso a puerto" : "Gate in", "Guayaquil", "port");
    leg(48, es ? "Embarque" : "Loaded", vesselOf(carrier ?? "Maersk", lang), "vessel");
    const incident = legs.length;
    leg(42, es ? "Transbordo" : "Transshipment", "Colón", "port");
    leg(240, es ? "En el mar" : "At sea", formatSpan(240, lang), "sea");
    leg(26, es ? "Descarga" : "Discharge", "Rotterdam", "port");
    leg(18, es ? "Entrega" : "Delivery", es ? "Frigorífico" : "Cold store", "store");
    return buildTrace({
      legs,
      incident: {
        stop: incident,
        minutes: 300,
        placeAt: es ? "en la terminal de transbordo de Colón" : "at the transshipment terminal in Colón",
        context: es
          ? "La estancia superó en 19 horas la ventana de conexión prevista."
          : "Dwell ran 19 hours past the planned connection window.",
      },
      band: [13, 14.5],
      receiverIssue: es ? "daños" : "damage",
      lang,
    });
  }
  if (origin) leg(5, es ? "Empaque" : "Packing", origin, "package");
  leg(2.3, es ? "Aceptación" : "Acceptance", "Bogotá", "takeoff");
  leg(3.4, es ? "En vuelo" : "In flight", carrier ?? "United Airlines", "plane");
  leg(1.7, es ? "Llegada" : "Arrival", "Miami", "landing");
  const incident = legs.length;
  leg(3.1, es ? "Mensajería" : "Courier", "Miami", "truck");
  leg(12.5, es ? "Cámara fría" : "Cold store", es ? "Distribución" : "Distribution", "store");
  leg(1.2, es ? "Entrega" : "Delivery", es ? "Tienda" : "Store", "store");
  return buildTrace({
    legs,
    incident: {
      stop: incident,
      minutes: 24,
      placeAt: es ? "en un centro de mensajería en Miami" : "at a courier facility in Miami",
      context: es ? "La carga esperó fuera de frío entre dos traspasos." : "The cargo waited out of refrigeration between two handovers.",
    },
    band: [2, 6],
    peak: 8.6,
    receiverIssue: es ? "daños" : "damage",
    lang,
  });
}

/** "Maersk vessel" / "Buque de Maersk"; with no carrier, a reefer vessel. */
export function vesselOf(carrier: string | null, lang: Lang): string {
  if (lang === "es") return carrier ? `Buque de ${carrier}` : "Buque refrigerado";
  return carrier ? `${carrier} vessel` : "Reefer vessel";
}
