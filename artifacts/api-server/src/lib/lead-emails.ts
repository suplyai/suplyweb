/**
 * The brief a visitor asks for on their tailored page, in their language, and
 * the notes Barry gets when they ask for it, request the pilot or spend time
 * on the page. Every figure is recomputed from the inputs; no price is ever
 * included.
 */
import type { CompanyProfile } from "./company-research/schema";
import { escapeHtml } from "./email-html";
import { carriersOf, salesBlock, type Fit } from "./fit";
import { LEVERS, computeSavings, ownClaims, type SavingsInputs } from "./savings-model";
import { LEVER_LABEL, LOAD, MODE_LABEL, money, type Locale, type Mode } from "./savings-labels";
import { activityHtml, duration, type Activity } from "./visit-activity";
import type { CompanyHistory } from "./company-store";
import { locationLabel, type VisitorLocation } from "./visitor-country";

export const CAL_URL = "https://cal.com/suply/30min";

export interface Lead {
  kind: "brief" | "pilot";
  domain: string;
  lang: Locale;
  email: string;
  /** First name and surname together. */
  name: string | null;
  firstName?: string | null;
  lastName?: string | null;
  role: string | null;
  /** The company as they typed it in the "Email me this" form, if they did. */
  company?: string | null;
  commodity: string;
  commodityLabel: string;
  mode: Mode;
  shipments: number;
  inputs: SavingsInputs;
  lane: string | null;
  laneIllustrative: boolean;
  /** The visitor picked or typed this lane themselves. */
  laneChosen?: boolean;
  timing: string | null;
  activity: Activity | null;
}

/** The name to greet them by: the first name they gave, or the first word of an older single name field. */
function firstNameOf(lead: Lead): string | null {
  return lead.firstName || (lead.name ? lead.name.split(/\s+/)[0] : null);
}

// ─── Country names in the visitor's language ────────────────────────────────

const ALIASES: Record<string, string> = { USA: "US", "United States of America": "US", UK: "GB", "Great Britain": "GB", Holland: "NL", "South Korea": "KR", Korea: "KR" };
let byName: Map<string, string> | null = null;

export function countryIn(name: string, lang: Locale): string {
  if (lang === "en") return name;
  try {
    if (!byName) {
      byName = new Map();
      const en = new Intl.DisplayNames(["en"], { type: "region" });
      const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
      for (const a of A)
        for (const b of A) {
          const code = a + b;
          const n = en.of(code);
          if (n && n !== code) byName.set(n.toLowerCase(), code);
        }
    }
    const code = ALIASES[name] ?? byName.get(name.toLowerCase());
    return code ? (new Intl.DisplayNames(["es"], { type: "region" }).of(code) ?? name) : name;
  } catch {
    return name;
  }
}

// ─── Copy ───────────────────────────────────────────────────────────────────

const COPY = {
  en: {
    eyebrow: (c: string) => `SUPLY · ${c.toUpperCase()}`,
    hi: (n: string | null) => (n ? `Hi ${n},` : "Hi,"),
    introBrief: (c: string) =>
      `Here's the brief we put together for ${c} from your website and public trade records. Forward it to anyone on your team: the link at the bottom opens the full page, tailored to ${c}.`,
    introPilot: (c: string) =>
      `Thanks for requesting ${c}'s pilot. The next step is a 30-minute call with your team. If you haven't picked a time yet, use the button below. Here's the plan, and the brief it's built on.`,
    introPilotBooked: (c: string, when: string | null) =>
      when
        ? `Thanks for requesting ${c}'s pilot. Your call is booked for ${when}, and the calendar invitation has the link. Here's the plan, and the brief it's built on.`
        : `Thanks for requesting ${c}'s pilot. Your call is booked, and the calendar invitation has the time and the link. Here's the plan, and the brief it's built on.`,
    callTitle: "What we'll talk about on the call",
    callBody: (c: string) =>
      `Before we set ${c} up on the platform or send a single device, we want to understand the problems that cost you money today. That tells us where to point our intelligence, so the pilot shows a financial result on the issues that matter to you, quickly.`,
    callPoints: [
      "Where shipments go wrong and what it costs you: damaged arrivals, claims, buyer deductions, delays, or charges that don't add up.",
      "How your team handles them today, and who's involved.",
      "Which of them the pilot should prove first.",
    ],
    stakeLabel: (c: string) => `What ${c}'s shipments could give back`,
    perYear: "a year",
    stakeBody: (c: string, n: string, loads: string) => `in margin Suply could help ${c} protect or recover, on ${n} ${loads} a year.`,
    found: "What we found",
    rows: { ships: "What you ship", goes: "Where it goes", leaves: "How it leaves", carriers: "Who carries it" },
    leaves: (mode: string, from: string | null) => (from ? `${mode} from ${from}` : mode),
    oldTitle: "What you've had for years",
    oldBody:
      "For years the temperature logger has been treated as a piece of hardware: a thermograph in every shipment, often $30–40 each, that gives you a graph after arrival and, if you're lucky, a dot on a map. It answers one question, “Did it get hot?”, and leaves your team to do the legwork. Then it goes in the bin.",
    oldBodyLoggers:
      "You already put a temperature logger in your shipments. Like most, it's treated as a piece of hardware: a graph after arrival and, if you're lucky, a dot on a map. It answers one question, “Did it get hot?”, and leaves your team to do the legwork. Then it goes in the bin, and so does the money it could have recovered.",
    newTitle: "What Suply does with the same moment",
    newBody:
      "It still answers the quality question. Then it does the legwork: because it knows what happened, where and on whose watch, it compiles the strongest claim pack for the carrier or insurer in minutes instead of days, inside their notice window. When a customer questions a shipment, you can share the same record with them, so the dispute is settled on the facts rather than on whose version wins. You protect your margin and the relationship. The same record works on dwell and demurrage charges, freight bills and carrier performance.",
    pilotTitle: (c: string) => `${c}'s pilot, already planned`,
    pilotRows: { product: "Product", lane: "Lane", timing: "Timing", carriers: "Carriers", devices: "Devices" },
    laneIllustrative: (l: string) => `Any lane you choose (for example ${l})`,
    laneExample: (l: string) => `${l}, as an example. The pilot can run on any lane you choose.`,
    laneAny: "Any lane you choose",
    carriersAny: "Whichever you already use",
    timingAny: "Whenever suits your shipping schedule.",
    devices: "Real-time connected devices, one in each pilot shipment",
    steps: [
      "A 30-minute call to understand the challenges you're facing and agree the outcomes that matter most to you: early warning before problems reach your customers, better information to share with them, faster answers to customer deductions, or a clearer view of how your carriers perform.",
      "We plan the lane, the shipments and the timing around those outcomes, so their value shows within the pilot.",
      "We send the devices within about a week.",
      "Put one in each pilot shipment and ship as normal.",
      "When they arrive, we go through the results together, measured against the outcomes you chose.",
    ],
    endTitle: "What you'll have at the end",
    end: (m: Mode) => [
      "Evidence on every excursion: what happened, where, and on whose watch. Ready to answer a buyer's deduction or settle a carrier claim, faster than you've ever seen.",
      "Take control of your next rate negotiation with a level of insight your carriers hoped you'd never have.",
      m === "ocean"
        ? "Catch the delay and demurrage charges your carrier hoped you wouldn't notice."
        : m === "air"
          ? "Catch the delay and storage charges nobody expected you to notice."
          : "Catch the delay and waiting-time charges your haulier hoped you wouldn't notice.",
      "A clear answer on what it's worth across your whole volume.",
    ],
    ctaBrief: (c: string) => `Request ${c}'s pilot →`,
    ctaBriefSub: "It's already planned. Requesting it commits you to nothing.",
    ctaCall: "Or book 30 minutes with us →",
    ctaPilot: "Pick a time for the call →",
    ctaReschedule: "Need another time? Use the link in your calendar invitation.",
    ctaPage: "Open your page again →",
    ownClaims: (today: string, chosen: string, extra: string) =>
      `Your cargo claims line uses your own figures: you got back ${today} of every dollar lost. At ${chosen}, that's ${extra} more a year.`,
    cents: (n: number) => `${n}¢`,
    disclaimer:
      "Illustrative. Calculated from the volume shown and conservative assumptions, based on our customers' average financial outcomes as of 2026. Not a projection of your results. Facts come from your website and public trade records; if anything is wrong, change it on the page. Suply",
    subjectBrief: (c: string, v: string) => `${c}: ${v} a year your shipments could give back`,
    subjectPilot: (c: string) => `${c}'s pilot: request received`,
    subjectPilotBooked: (c: string) => `${c}'s pilot: your call is booked`,
  },
  es: {
    eyebrow: (c: string) => `SUPLY · ${c.toUpperCase()}`,
    hi: (n: string | null) => (n ? `Hola, ${n}:` : "Hola:"),
    introBrief: (c: string) =>
      `Este es el informe que preparamos para ${c} con su web y los registros públicos de comercio. Reenvíelo a quien quiera de su equipo: el enlace del final abre la página completa, adaptada a ${c}.`,
    introPilot: (c: string) =>
      `Gracias por solicitar el piloto de ${c}. El siguiente paso es una llamada de 30 minutos con su equipo. Si aún no eligió un horario, use el botón de abajo. Este es el plan, y el informe en el que se basa.`,
    introPilotBooked: (c: string, when: string | null) =>
      when
        ? `Gracias por solicitar el piloto de ${c}. Su llamada quedó agendada para el ${when}, y la invitación de calendario tiene el enlace. Este es el plan, y el informe en el que se basa.`
        : `Gracias por solicitar el piloto de ${c}. Su llamada quedó agendada, y la invitación de calendario tiene la hora y el enlace. Este es el plan, y el informe en el que se basa.`,
    callTitle: "De qué hablaremos en la llamada",
    callBody: (c: string) =>
      `Antes de configurar a ${c} en la plataforma o enviar un solo dispositivo, queremos entender los problemas que hoy le cuestan dinero. Eso nos dice hacia dónde dirigir nuestra inteligencia, para que el piloto muestre pronto un resultado financiero en lo que a usted le importa.`,
    callPoints: [
      "Dónde fallan los envíos y cuánto le cuesta: llegadas dañadas, reclamos, descuentos de compradores, retrasos o cargos que no cuadran.",
      "Cómo los maneja hoy su equipo y quién participa.",
      "Cuál de ellos debe demostrar primero el piloto.",
    ],
    stakeLabel: (c: string) => `Lo que los envíos de ${c} podrían devolver`,
    perYear: "al año",
    stakeBody: (c: string, n: string, loads: string) => `en margen que Suply podría ayudar a ${c} a proteger o recuperar, en ${n} ${loads} al año.`,
    found: "Lo que encontramos",
    rows: { ships: "Qué envía", goes: "Adónde va", leaves: "Cómo sale", carriers: "Quién lo transporta" },
    leaves: (mode: string, from: string | null) => (from ? `${mode} desde ${from}` : mode),
    oldTitle: "Lo que tiene desde hace años",
    oldBody:
      "Durante años, el registrador de temperatura se ha tratado como un simple aparato: un termógrafo en cada envío, a menudo de 30 a 40 dólares, que le da una gráfica tras la llegada y, con suerte, un punto en un mapa. Responde una sola pregunta, “¿Se calentó?”, y deja a su equipo el resto del trabajo. Y luego, a la basura.",
    oldBodyLoggers:
      "Ya pone un registrador de temperatura en sus envíos. Como casi todos, se trata como un simple aparato: una gráfica tras la llegada y, con suerte, un punto en un mapa. Responde una sola pregunta, “¿Se calentó?”, y deja a su equipo el resto del trabajo. Luego va a la basura, y con él el dinero que podría haber recuperado.",
    newTitle: "Lo que hace Suply con ese mismo momento",
    newBody:
      "Sigue respondiendo la pregunta de calidad. Y luego hace el trabajo: como sabe qué pasó, dónde y bajo la custodia de quién, arma el paquete de reclamo más sólido para el transportista o la aseguradora en minutos en lugar de días, dentro del plazo de aviso del transportista. Cuando un cliente cuestiona un envío, puede compartir con él el mismo registro, para que la disputa se resuelva con los hechos y no según qué versión gana. Protege su margen y también la relación. El mismo registro trabaja sobre los cargos por tiempos de espera y demoras, las facturas de flete y el desempeño de las navieras.",
    pilotTitle: (c: string) => `El piloto de ${c}, ya planificado`,
    pilotRows: { product: "Producto", lane: "Ruta", timing: "Cuándo", carriers: "Navieras", devices: "Dispositivos" },
    laneIllustrative: (l: string) => `La ruta que elija (por ejemplo ${l})`,
    laneExample: (l: string) => `${l}, como ejemplo. El piloto puede hacerse en la ruta que elija.`,
    laneAny: "La ruta que elija",
    carriersAny: "Las que ya usa",
    timingAny: "Cuando mejor encaje con sus envíos.",
    devices: "Dispositivos conectados en tiempo real, uno en cada envío piloto",
    steps: [
      "Una llamada de 30 minutos para entender los desafíos que enfrenta y acordar los resultados que más le importan: aviso temprano antes de que un problema llegue a sus clientes, mejor información para compartir con ellos, respuestas más rápidas a sus descuentos o una visión más clara del desempeño de sus transportistas.",
      "Planificamos la ruta, los envíos y las fechas en torno a esos resultados, para que su valor se vea dentro del piloto.",
      "Le enviamos los dispositivos en una semana, más o menos.",
      "Ponga uno en cada envío piloto y envíe como siempre.",
      "Cuando lleguen, revisamos juntos lo que el piloto logró en los resultados que usted eligió.",
    ],
    endTitle: "Lo que tendrá al final",
    end: (m: Mode) => [
      "Evidencia de cada excursión: qué pasó, dónde y bajo la custodia de quién. Lista para responder al descuento de un comprador o resolver un reclamo ante el transportista, más rápido que nunca.",
      `Tome el control de su próxima negociación de tarifas con un nivel de información que sus ${m === "air" ? "aerolíneas" : m === "road" ? "transportistas" : "navieras"} esperaban que usted nunca tuviera.`,
      m === "ocean"
        ? "Detecte los cargos por retrasos y demoras que su naviera esperaba que usted no notara."
        : m === "air"
          ? "Detecte los cargos por retrasos y almacenaje que nadie esperaba que usted notara."
          : "Detecte los cargos por retrasos y tiempos de espera que su transportista esperaba que usted no notara.",
      "Una respuesta clara de cuánto vale en todo su volumen.",
    ],
    ctaBrief: (c: string) => `Solicite el piloto de ${c} →`,
    ctaBriefSub: "Ya está planificado. Solicitarlo no implica ningún compromiso.",
    ctaCall: "O reserve 30 minutos con nosotros →",
    ctaPilot: "Elegir un horario para la llamada →",
    ctaReschedule: "¿Necesita otro horario? Use el enlace de su invitación de calendario.",
    ctaPage: "Abra su página de nuevo →",
    ownClaims: (today: string, chosen: string, extra: string) =>
      `Su línea de reclamos de carga usa sus propias cifras: recuperó ${today} de cada dólar perdido. Con ${chosen}, son ${extra} más al año.`,
    cents: (n: number) => `${n} centavos`,
    disclaimer:
      "Ilustrativo. Calculado con el volumen indicado y supuestos conservadores, basados en el promedio de los resultados financieros de nuestros clientes a 2026. No es una proyección de sus resultados. Los datos vienen de su web y de registros públicos de comercio; si algo no es correcto, cámbielo en la página. Suply",
    subjectBrief: (c: string, v: string) => `${c}: ${v} al año que sus envíos podrían devolver`,
    subjectPilot: (c: string) => `Piloto de ${c}: solicitud recibida`,
    subjectPilotBooked: (c: string) => `Piloto de ${c}: su llamada está agendada`,
  },
} as const;

const joinList = (xs: string[], lang: Locale) =>
  xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} ${lang === "es" ? "y" : "and"} ${xs[xs.length - 1]}`;

function destinations(p: CompanyProfile | null, lang: Locale): string[] {
  if (!p) return [];
  const from = p.originCountries[0]?.value ?? null;
  const names = [...p.destinations]
    .sort((a, b) => (a.value.strength === b.value.strength ? 0 : a.value.strength === "primary" ? -1 : 1))
    .map((d) => d.value.country)
    .filter((c): c is string => Boolean(c) && c !== from);
  return [...new Set(names)].slice(0, 4).map((c) => countryIn(c, lang));
}

const label = (s: string) =>
  `<p style="font-size:11px;letter-spacing:0.1em;text-transform:uppercase;color:#888;margin:0 0 8px">${escapeHtml(s)}</p>`;

function rows(items: Array<[string, string | null | undefined]>): string {
  return `<table style="width:100%;border-collapse:collapse;margin-bottom:28px;font-size:14px">${items
    .filter(([, v]) => v)
    .map(
      ([k, v]) =>
        `<tr><td style="padding:8px 12px 8px 0;color:#666;width:150px;vertical-align:top;border-bottom:1px solid #f0f0f0">${escapeHtml(k)}</td><td style="padding:8px 0;font-weight:600;vertical-align:top;border-bottom:1px solid #f0f0f0">${escapeHtml(v as string)}</td></tr>`,
    )
    .join("")}</table>`;
}

/** The booking page with their name and email filled in. */
function calLink(lead: Lead): string {
  const q = new URLSearchParams({ email: lead.email, ...(lead.name ? { name: lead.name } : {}) });
  return `${CAL_URL}?${q.toString()}`;
}

/** Where the email's links point: the page the visitor came from, if it is one of ours. */
export function pageLink(site: string, lead: Pick<Lead, "domain" | "lang">, hash = ""): string {
  return `${site}${lead.lang === "es" ? "/es" : "/"}?for=${encodeURIComponent(lead.domain)}&via=email${hash}`;
}

/**
 * When the booked call starts, in the visitor's own time zone and language:
 * "Tuesday, December 9 at 3:00 PM EST". Null if the time or zone isn't usable.
 */
export function callTime(start: string, timeZone: string, lang: Locale): string | null {
  const t = Date.parse(start);
  const now = Date.now();
  if (!Number.isFinite(t) || t < now - 24 * 3600_000 || t > now + 400 * 24 * 3600_000) return null;
  let zone = "UTC";
  try {
    new Intl.DateTimeFormat("en-US", { timeZone });
    zone = timeZone;
  } catch {
    zone = "UTC";
  }
  const d = new Date(t);
  if (lang !== "es") {
    return new Intl.DateTimeFormat("en-US", { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit", timeZone: zone, timeZoneName: "short" }).format(d);
  }
  const day = new Intl.DateTimeFormat("es-419", { weekday: "long", day: "numeric", month: "long", timeZone: zone }).format(d);
  const time = new Intl.DateTimeFormat("es-419", { hour: "numeric", minute: "2-digit", timeZone: zone, timeZoneName: "short" }).format(d);
  return `${day} a las ${time}`;
}

/** `booked`: the call they picked on the page, if the calendar said so before this email went. */
export function buildVisitorEmail(
  lead: Lead,
  profile: CompanyProfile | null,
  site: string,
  booked: { when: string | null } | null = null,
): { subject: string; html: string } {
  const l = lead.lang;
  const c = COPY[l];
  const company = profile?.name.value ?? lead.domain;
  const r = computeSavings(lead.inputs);
  const own = ownClaims(lead.inputs);
  const load = LOAD[lead.mode][l];
  const total = money(r.total, l);
  const first = firstNameOf(lead);
  const carriers = carriersOf(profile, lead.mode).slice(0, 4);
  const goes = destinations(profile, l);
  const from = profile?.originCountries[0]?.value ?? null;
  const loggers = Boolean(profile?.usesTemperatureLoggers?.value);
  const n = Math.round(lead.shipments).toLocaleString(l === "es" ? "es-419" : "en-US");
  const e = escapeHtml;

  const levers = LEVERS.map(
    (id) => `<tr>
  <td style="padding:7px 0;color:rgba(255,255,255,0.75);border-top:1px solid rgba(255,255,255,0.12)">${e(LEVER_LABEL[l][id](lead.mode))}</td>
  <td style="padding:7px 0;text-align:right;font-weight:600;border-top:1px solid rgba(255,255,255,0.12)">${money(r.levers[id], l)}</td>
</tr>`,
  ).join("");

  const button = (href: string, text: string) =>
    `<a href="${e(href)}" style="display:inline-block;background:#0a0a0a;color:#fff;text-decoration:none;border-radius:8px;padding:14px 24px;font-size:15px;font-weight:600">${e(text)}</a>`;
  const link = (href: string, text: string) => `<a href="${e(href)}" style="color:#0a0a0a;font-weight:500">${e(text)}</a>`;

  const cta =
    lead.kind === "brief"
      ? `${button(pageLink(site, lead, "#pilot"), c.ctaBrief(company))}
<p style="color:#666;font-size:13px;margin:10px 0 16px">${e(c.ctaBriefSub)}</p>
<p style="margin:0">${link(CAL_URL, c.ctaCall)}</p>`
      : booked
        ? `<p style="color:#444;font-size:14px;margin:0 0 16px">${e(c.ctaReschedule)}</p>
<p style="margin:0">${link(pageLink(site, lead, "#brief"), c.ctaPage)}</p>`
        : `${button(calLink(lead), c.ctaPilot)}
<p style="margin:16px 0 0">${link(pageLink(site, lead, "#brief"), c.ctaPage)}</p>`;

  // The pilot starts with a conversation: what costs them money, before any device is sent.
  const call =
    lead.kind === "pilot"
      ? `<div style="border-left:3px solid #b8f5d8;padding:2px 0 2px 16px;margin-bottom:28px">
  <p style="font-size:15px;font-weight:700;margin:0 0 8px">${e(c.callTitle)}</p>
  <p style="color:#444;font-size:14px;line-height:1.6;margin:0 0 10px">${e(c.callBody(company))}</p>
  <ul style="padding-left:20px;margin:0;font-size:14px;line-height:1.7;color:#333">${c.callPoints.map((s) => `<li>${e(s)}</li>`).join("")}</ul>
</div>`
      : "";

  const html = `<!DOCTYPE html><html><body style="font-family:sans-serif;color:#0a0a0a;max-width:600px;margin:0 auto;padding:24px">
<p style="font-size:11px;letter-spacing:0.1em;text-transform:uppercase;color:#888;margin-bottom:28px">${e(c.eyebrow(company))}</p>
<p style="margin-bottom:8px">${e(c.hi(first))}</p>
<p style="color:#444;line-height:1.6;margin-bottom:28px">${e(lead.kind === "pilot" ? (booked ? c.introPilotBooked(company, booked.when) : c.introPilot(company)) : c.introBrief(company))}</p>
${call}

<div style="background:#0a0a0a;color:#fff;border-radius:14px;padding:22px 24px;margin-bottom:28px">
  <p style="font-size:11px;letter-spacing:0.1em;text-transform:uppercase;opacity:0.6;margin:0 0 10px">${e(c.stakeLabel(company))}</p>
  <p style="margin:0;line-height:1"><span style="font-size:36px;font-weight:700;color:#b8f5d8">${total}</span> <span style="font-size:15px;opacity:0.8">${e(c.perYear)}</span></p>
  <p style="font-size:14px;opacity:0.8;line-height:1.55;margin:12px 0 14px">${e(c.stakeBody(company, n, load.many))}</p>
  <table style="width:100%;border-collapse:collapse;font-size:14px;color:#fff">${levers}</table>
  ${own ? `<p style="font-size:13px;opacity:0.75;line-height:1.55;margin:14px 0 0">${e(c.ownClaims(c.cents(Math.round(own.recoveredToday * 100)), c.cents(Math.round(own.recovered * 100)), money(own.extra, l)))}</p>` : ""}
</div>

${label(c.found)}
${rows([
  [c.rows.ships, lead.commodityLabel],
  [c.rows.goes, goes.length ? joinList(goes, l) : null],
  [c.rows.leaves, c.leaves(MODE_LABEL[lead.mode][l], from ? countryIn(from, l) : null)],
  [c.rows.carriers, carriers.length ? carriers.join(", ") : null],
])}

<table style="width:100%;border-collapse:separate;border-spacing:0 0;margin-bottom:28px"><tr>
<td style="width:50%;vertical-align:top;background:#f4f4f2;border-radius:12px 0 0 12px;padding:16px 18px">
  <p style="font-size:13px;font-weight:700;margin:0 0 8px;color:#666">${e(c.oldTitle)}</p>
  <p style="font-size:14px;line-height:1.55;margin:0;color:#555">${e(loggers ? c.oldBodyLoggers : c.oldBody)}</p>
</td>
<td style="width:50%;vertical-align:top;background:#b8f5d8;border-radius:0 12px 12px 0;padding:16px 18px">
  <p style="font-size:13px;font-weight:700;margin:0 0 8px">${e(c.newTitle)}</p>
  <p style="font-size:14px;line-height:1.55;margin:0">${e(c.newBody)}</p>
</td>
</tr></table>

${label(c.pilotTitle(company))}
${rows([
  [c.pilotRows.product, lead.commodityLabel],
  [c.pilotRows.lane, !lead.lane ? c.laneAny : lead.laneChosen ? lead.lane : lead.laneIllustrative ? c.laneIllustrative(lead.lane) : c.laneExample(lead.lane)],
  [c.pilotRows.carriers, carriers.length ? carriers.slice(0, 3).join(", ") : c.carriersAny],
  [c.pilotRows.timing, lead.timing ?? c.timingAny],
  [c.pilotRows.devices, c.devices],
])}
<ol style="padding-left:20px;margin:0 0 24px;font-size:14px;line-height:1.7;color:#333">${c.steps.map((s) => `<li>${e(s)}</li>`).join("")}</ol>
${label(c.endTitle)}
<ul style="padding-left:20px;margin:0 0 32px;font-size:14px;line-height:1.7;color:#333">${c.end(lead.mode).map((s) => `<li>${e(s)}</li>`).join("")}</ul>

<div style="border-top:1px solid #eee;padding-top:24px;margin-bottom:24px">${cta}</div>
<p style="font-size:11px;color:#aaa;line-height:1.65;margin-top:32px">${e(c.disclaimer)}</p>
</body></html>`;

  return {
    subject: lead.kind === "pilot" ? (booked ? c.subjectPilotBooked(company) : c.subjectPilot(company)) : c.subjectBrief(company, total),
    html,
  };
}

// ─── Barry's notes ──────────────────────────────────────────────────────────

function londonTime(d: Date): string {
  try {
    return d.toLocaleString("en-GB", { timeZone: "Europe/London", dateStyle: "medium", timeStyle: "short" });
  } catch {
    return d.toUTCString();
  }
}

const tr = (k: string, v: string) =>
  v ? `<tr><td style="padding:5px 12px 5px 0;color:#666;width:170px;vertical-align:top">${escapeHtml(k)}</td><td style="padding:5px 0;vertical-align:top">${v}</td></tr>` : "";

export function historyHtml(h: CompanyHistory | null): string {
  if (!h) return "";
  const leads = h.leads.map((x) => `${escapeHtml(x.kind)}: ${escapeHtml(x.name ?? "")} ${escapeHtml(x.email)} (${escapeHtml(londonTime(x.at))})`);
  const body = [
    tr("First looked up", h.firstSeenAt ? escapeHtml(londonTime(h.firstSeenAt)) : ""),
    tr("Times entered", h.lookups ? String(h.lookups) : ""),
    tr("Return visits", h.returnVisits ? String(h.returnVisits) : ""),
    tr("Visits tracked", h.sessions ? `${h.sessions}, ${escapeHtml(duration(h.totalSeconds))} in total` : ""),
    tr("Earlier requests", leads.join("<br>")),
  ].join("");
  return body ? `<h3 style="font-size:15px;border-top:1px solid #eee;padding-top:16px;margin-top:16px">History</h3><table style="width:100%;border-collapse:collapse;font-size:14px">${body}</table>` : "";
}

export function buildLeadNotice(
  lead: Lead,
  profile: CompanyProfile | null,
  fit: Fit,
  history: CompanyHistory | null,
  profileTable: string,
  location?: VisitorLocation | null,
  partners: Array<{ name: string; createdAt: Date; opens: number }> = [],
  /** From lookup-corrections: the visitor changed what the lookup chose. */
  corrections = "",
): { subject: string; html: string } {
  const company = profile?.name.value ?? lead.domain;
  const r = computeSavings(lead.inputs);
  const own = ownClaims(lead.inputs);
  const pc = (v: number) => `${Math.round(v * 100)}`;
  const who = [lead.name, lead.role].filter(Boolean).join(", ");
  const subject =
    lead.kind === "pilot"
      ? `PILOT REQUESTED: ${company}${who ? `, ${who}` : ""} · fit ${fit.grade}`
      : `Brief requested: ${company} (${lead.email}) · fit ${fit.grade}`;
  const e = escapeHtml;
  const html = `<!DOCTYPE html><html><body style="font-family:sans-serif;color:#0a0a0a;max-width:640px;margin:0 auto;padding:24px">
<h2 style="margin-top:0">${lead.kind === "pilot" ? `${e(company)} requested the pilot` : `${e(company)} asked for their brief`}${lead.lang === "es" ? " (ES)" : ""}</h2>
<table style="width:100%;border-collapse:collapse;margin-bottom:16px;font-size:14px">
${tr("Name", lead.name ? `<strong>${e(lead.name)}</strong>` : "")}
${tr("Email", `<a href="mailto:${e(lead.email)}">${e(lead.email)}</a>`)}
${tr("Role", lead.role ? e(lead.role) : "")}
${tr("Company (as they gave it)", lead.company ? e(lead.company) : "")}
${tr("Website", `<a href="https://${e(lead.domain)}">${e(lead.domain)}</a>`)}
${tr("Location", location ? `${e(locationLabel(location) ?? "")}<span style="color:#888"> (approximate, from their IP address)</span>` : "")}
${tr("When", e(londonTime(new Date())))}
${tr("Partner link", partners.map((x) => `${e(x.name)}, made ${e(londonTime(x.createdAt))}, opened ${x.opens} ${x.opens === 1 ? "time" : "times"}`).join("<br>"))}
</table>
${corrections}
${salesBlock(profile, fit, { firstName: firstNameOf(lead) })}
<h3 style="font-size:15px;border-top:1px solid #eee;padding-top:16px;margin-top:16px">What they saw</h3>
<table style="width:100%;border-collapse:collapse;font-size:14px">
${tr("Illustrative value", `<strong>${money(r.total, "en")} a year</strong> on ${Math.round(lead.shipments).toLocaleString("en-GB")} ${LOAD[lead.mode].en.many}`)}
${tr("Product", e(lead.commodityLabel))}
${tr("Mode", MODE_LABEL[lead.mode].en)}
${tr("Lane", lead.lane ? `${e(lead.lane)}${lead.laneChosen ? " (chosen by the visitor)" : lead.laneIllustrative ? " (illustrative)" : " (our suggestion)"}` : "")}
${tr("Timing", lead.timing ? e(lead.timing) : "")}
${tr("By lever", LEVERS.map((id) => `${e(LEVER_LABEL.en[id](lead.mode))}: ${money(r.levers[id], "en")}`).join("<br>"))}
${tr(
  "Their claims record",
  own
    ? `Last 12 months: lost ${money(own.lost, "en")}, claimed ${money(own.pursued, "en")} (${pc(own.pursueToday)}%), collected ${money(own.collected, "en")} (${pc(own.collectToday)}¢ per dollar claimed). <strong>${pc(own.recoveredToday)}¢ back of every dollar lost.</strong><br>Scenario they looked at: ${pc(own.pursue)}% claimed × ${pc(own.collect)}¢ per dollar = ${pc(own.recovered)}¢, so ${money(own.collectedWith, "en")} collected, <strong>${money(own.extra, "en")} more a year</strong>.`
    : "",
)}
</table>
${lead.activity ? `<h3 style="font-size:15px;border-top:1px solid #eee;padding-top:16px;margin-top:16px">This visit</h3>${activityHtml(lead.activity)}` : ""}
${historyHtml(history)}
${profileTable ? `<h3 style="font-size:15px;border-top:1px solid #eee;padding-top:16px;margin-top:16px">What we know</h3><table style="width:100%;border-collapse:collapse">${profileTable}</table>` : ""}
${lead.kind === "pilot" ? `<p style="background:#fff7e0;border-radius:8px;padding:10px 12px;font-size:14px;margin-top:20px">The booking calendar opened for them, with their name and email filled in, to book the 30-minute call. Their email goes as soon as they book (saying when), or after 10 minutes with a button to pick a time. If no booking arrives, reach out to arrange a time.</p>` : ""}
<p style="color:#888;font-size:12px;margin-top:24px">They were sent their brief${lead.kind === "pilot" ? " and the pilot plan" : ""} in ${lead.lang === "es" ? "Spanish" : "English"}.</p>
</body></html>`;
  return { subject, html };
}

export function buildVisitNotice(
  domain: string,
  profile: CompanyProfile | null,
  fit: Fit,
  activity: Activity,
  headline: string,
  history: CompanyHistory | null,
  update: boolean,
  location?: VisitorLocation | null,
  /** From lookup-corrections: the visitor changed what the lookup chose. */
  corrections = "",
): { subject: string; html: string } {
  const company = profile?.name.value ?? domain;
  const subject = `${update ? "Visit update" : "Visit"}: ${company} · ${headline} · fit ${fit.grade}`;
  const html = `<!DOCTYPE html><html><body style="font-family:sans-serif;color:#0a0a0a;max-width:640px;margin:0 auto;padding:24px">
<h2 style="margin-top:0">${escapeHtml(company)} spent time on their page</h2>
<p style="color:#444;margin-top:0">Someone looked at the page tailored to <a href="https://${escapeHtml(domain)}">${escapeHtml(domain)}</a> without leaving their details. This is what they did.</p>
${location ? `<p style="margin:0 0 16px"><strong>Location:</strong> ${escapeHtml(locationLabel(location) ?? "")}<span style="color:#888"> (approximate, from their IP address)</span></p>` : ""}
${corrections}
${activityHtml(activity)}
${salesBlock(profile, fit)}
${historyHtml(history)}
<p style="color:#888;font-size:12px;margin-top:24px">Sent once per visit when someone stays 30 seconds or more or takes a step, and again only if they then share the page, open the calendar or go to the assessment.</p>
</body></html>`;
  return { subject, html };
}
