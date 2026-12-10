import { Router, type IRouter, type Request, type Response } from "express";
import { CONTEXT_LABELS, cleanContext, escapeHtml } from "../lib/email-html";
import { LEVER_LABEL, LOAD, MODE_LABEL, cap, money, type Locale, type Mode } from "../lib/savings-labels";
import {
  INPUT_KEYS,
  LEVERS,
  SHARE_KEYS,
  computeSavings,
  parseInputs,
  type InputKey,
  type LeverId,
  type SavingsInputs,
} from "../lib/savings-model";
import { TEAM_INBOX } from "../lib/team-inbox";

const router: IRouter = Router();

const BREVO_URL = "https://api.brevo.com/v3/smtp/email";
const FROM = { name: "Suply", email: "barry@suply.ai" };

const INPUT_LABEL: Record<Locale, (load: string, loads: string) => Record<InputKey, string>> = {
  en: (load, loads) => ({
    shipments: `${cap(loads)} per year`,
    cargoValue: `Cargo value per ${load}`,
    freightCost: `Freight cost per ${load}`,
    chargeShare: "Shipments that incur these charges",
    chargeAmount: "Average charge when it happens",
    chargeAvoidShare: "Share avoided or disputed successfully",
    auditShare: "Share of freight spend recovered",
    carrierShare: "Improvement on freight spend at negotiation",
    claimShare: "Shipments with a claim",
    claimLossShare: "Average amount claimed, as a share of cargo value",
    recoveryUplift: "Extra share of the claim settled, with a full evidence pack",
    deductionShare: "Shipments where the buyer deducts for arrival condition",
    deductionLossShare: "Average deduction, as a share of cargo value",
    deductionAvoidShare: "Share of deductions withdrawn or reduced with evidence",
    adminHours: "Hours of follow-up saved per shipment: tracking, chasing, reporting",
    incidentHours: "Hours saved compiling each claim pack",
    hourlyCost: "Cost of an hour of your team's time",
  }),
  es: (load, loads) => ({
    shipments: `${cap(loads)} al año`,
    cargoValue: `Valor de la carga por ${load}`,
    freightCost: `Costo del flete por ${load}`,
    chargeShare: "Envíos con estos cargos",
    chargeAmount: "Cargo promedio cuando ocurre",
    chargeAvoidShare: "Parte evitada o disputada con éxito",
    auditShare: "Parte del gasto en flete recuperada",
    carrierShare: "Mejora en el gasto de flete al negociar",
    claimShare: "Envíos con reclamo",
    claimLossShare: "Monto reclamado promedio, como parte del valor de la carga",
    recoveryUplift: "Parte adicional del reclamo pagada, con un paquete de evidencia completo",
    deductionShare: "Envíos en los que el comprador descuenta por la condición de llegada",
    deductionLossShare: "Descuento promedio, como parte del valor de la carga",
    deductionAvoidShare: "Parte de los descuentos retirada o reducida con evidencia",
    adminHours: "Horas de seguimiento ahorradas por envío: rastreo, llamadas, informes",
    incidentHours: "Horas ahorradas armando cada paquete de reclamo",
    hourlyCost: "Costo de una hora de su equipo",
  }),
};

const COPY = {
  en: {
    eyebrow: "SUPLY · WHERE THE SAVINGS ARE",
    greeting: (company: string) => `Hi ${company},`,
    intro: "Here's the breakdown from the Suply savings calculator, using the figures you entered.",
    total: "Illustrative annual value",
    perShipment: (v: string, load: string) => `About ${v} per ${load}`,
    byLever: "Where it comes from",
    figures: "Your figures",
    shipping: "What you ship",
    pricing: "Pricing is agreed with you, based on your shipments.",
    cta: "Want to check these figures against your own shipment and claims history?",
    ctaBtn: "Book a call with the Suply team →",
    disclaimer:
      "Illustrative. Calculated from the figures shown, which start from conservative assumptions based on our customers' average financial outcomes as of 2026. Not a projection of your results. Suply, suply.ai",
    subject: (v: string) => `Where the savings are: ${v} a year in illustrative value`,
  },
  es: {
    eyebrow: "SUPLY · DÓNDE ESTÁ EL AHORRO",
    greeting: (company: string) => `Hola, ${company}:`,
    intro: "Este es el desglose de la calculadora de ahorro de Suply, con las cifras que ingresó.",
    total: "Valor anual ilustrativo",
    perShipment: (v: string, load: string) => `Aprox. ${v} por ${load}`,
    byLever: "De dónde viene",
    figures: "Sus cifras",
    shipping: "Qué envía",
    pricing: "El precio se acuerda con usted, según sus envíos.",
    cta: "¿Quiere contrastar estas cifras con su propio historial de envíos y reclamos?",
    ctaBtn: "Agende una llamada con el equipo de Suply →",
    disclaimer:
      "Ilustrativo. Calculado con las cifras mostradas, que parten de supuestos conservadores basados en el promedio de los resultados financieros de nuestros clientes a 2026. No es una proyección de sus resultados. Suply, suply.ai",
    subject: (v: string) => `Dónde está el ahorro: ${v} al año de valor ilustrativo`,
  },
} as const;

function formatInput(k: InputKey, v: number, locale: Locale): string {
  if (SHARE_KEYS.has(k)) return `${Math.round(v * 1000) / 10}%`;
  if (k === "shipments") return Math.round(v).toLocaleString(locale === "es" ? "es-419" : "en-US");
  if (k === "adminHours" || k === "incidentHours") return `${v} h`;
  return money(v, locale);
}

function clean(s: unknown, max: number): string {
  return typeof s === "string" ? s.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max) : "";
}

interface Report {
  email: string;
  companyName: string;
  locale: Locale;
  mode: Mode;
  commodityLabel: string;
  inputs: SavingsInputs;
  context?: Record<string, string>;
}

function parseBody(body: unknown): Report | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  const email = clean(b.email, 254);
  const companyName = clean(b.companyName, 120);
  const mode = b.mode === "air" || b.mode === "road" ? b.mode : b.mode === "ocean" ? "ocean" : null;
  const inputs = parseInputs(b.inputs);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !companyName || !mode || !inputs) return null;
  return {
    email,
    companyName,
    locale: b.locale === "es" ? "es" : "en",
    mode,
    commodityLabel: clean(b.commodityLabel, 60),
    inputs,
    context: cleanContext(b.context),
  };
}

function leverRows(d: Report, levers: Record<LeverId, number>, locale: Locale) {
  return LEVERS.map(
    (id) => `<tr>
      <td style="padding:8px 0;color:#444;border-bottom:1px solid #f0f0f0">${escapeHtml(LEVER_LABEL[locale][id](d.mode))}</td>
      <td style="padding:8px 0;font-weight:600;text-align:right;border-bottom:1px solid #f0f0f0">${money(levers[id], locale)}</td>
    </tr>`,
  ).join("");
}

function inputRows(d: Report, locale: Locale) {
  const load = LOAD[d.mode][locale];
  const labels = INPUT_LABEL[locale](load.one, load.many);
  return INPUT_KEYS.map(
    (k) => `<tr>
      <td style="padding:5px 0;color:#666">${escapeHtml(labels[k])}</td>
      <td style="padding:5px 0;text-align:right">${escapeHtml(formatInput(k, d.inputs[k], locale))}</td>
    </tr>`,
  ).join("");
}

function buildReportHtml(d: Report): string {
  const locale = d.locale;
  const c = COPY[locale];
  const r = computeSavings(d.inputs);
  const load = LOAD[d.mode][locale].one;
  const company = escapeHtml(d.companyName);
  const shipping = [d.commodityLabel, MODE_LABEL[d.mode][locale]].filter(Boolean).map(escapeHtml).join(" · ");
  return `<!DOCTYPE html><html><body style="font-family:sans-serif;color:#0a0a0a;max-width:600px;margin:0 auto;padding:24px">
<p style="font-size:11px;letter-spacing:0.1em;text-transform:uppercase;color:#888;margin-bottom:32px">${c.eyebrow}</p>
<p style="margin-bottom:8px">${c.greeting(company)}</p>
<p style="color:#444;line-height:1.6;margin-bottom:28px">${c.intro}</p>

<div style="background:#0a0a0a;color:#fff;border-radius:12px;padding:20px 24px;margin-bottom:24px">
  <p style="font-size:11px;letter-spacing:0.1em;text-transform:uppercase;opacity:0.6;margin:0 0 8px">${c.total}</p>
  <p style="font-size:32px;font-weight:700;margin:0;line-height:1">${money(r.total, locale)}</p>
  <p style="font-size:13px;opacity:0.75;margin:8px 0 0">${escapeHtml(c.perShipment(money(r.perShipment, locale), load))} · ${shipping}</p>
</div>

<p style="font-size:11px;letter-spacing:0.1em;text-transform:uppercase;color:#888;margin:0 0 8px">${c.byLever}</p>
<table style="width:100%;border-collapse:collapse;margin-bottom:28px">${leverRows(d, r.levers, locale)}</table>

<p style="font-size:11px;letter-spacing:0.1em;text-transform:uppercase;color:#888;margin:0 0 8px">${c.figures}</p>
<table style="width:100%;border-collapse:collapse;margin-bottom:28px;font-size:13px">${inputRows(d, locale)}</table>

<p style="color:#444;margin:0 0 24px">${c.pricing}</p>
<div style="border-top:1px solid #eee;padding-top:24px;margin-bottom:24px">
  <p style="margin-bottom:16px;line-height:1.6;color:#444">${c.cta}</p>
  <a href="https://cal.com/suply/30min" style="display:inline-block;background:#0a0a0a;color:#fff;text-decoration:none;border-radius:8px;padding:12px 24px;font-size:14px;font-weight:500">${c.ctaBtn}</a>
</div>
<p style="font-size:11px;color:#aaa;line-height:1.65;margin-top:32px">${c.disclaimer}</p>
</body></html>`;
}

/** Internal notification, always in English. */
function buildNotificationHtml(d: Report): string {
  const r = computeSavings(d.inputs);
  const contextRows = d.context
    ? Object.entries(d.context)
        .map(
          ([k, v]) =>
            `<tr><td style="padding:5px 0;color:#666;width:200px">${escapeHtml(CONTEXT_LABELS[k] ?? k)}</td><td>${escapeHtml(v)}</td></tr>`,
        )
        .join("")
    : "";
  return `<!DOCTYPE html><html><body style="font-family:sans-serif;color:#0a0a0a;max-width:600px;margin:0 auto;padding:24px">
<h2 style="margin-top:0">New savings calculator breakdown${d.locale === "es" ? " (ES)" : ""}</h2>
<table style="width:100%;border-collapse:collapse;margin-bottom:24px">
  <tr><td style="padding:6px 0;color:#666;width:200px">Company</td><td style="font-weight:600">${escapeHtml(d.companyName)}</td></tr>
  <tr><td style="padding:6px 0;color:#666">Email</td><td>${escapeHtml(d.email)}</td></tr>
  <tr><td style="padding:6px 0;color:#666">Ships</td><td>${escapeHtml([d.commodityLabel, MODE_LABEL[d.mode].en].filter(Boolean).join(" · "))}</td></tr>
  ${contextRows}
</table>
<h3 style="border-top:1px solid #eee;padding-top:16px">Illustrative annual value: ${money(r.total, "en")}</h3>
<table style="width:100%;border-collapse:collapse;margin-bottom:24px">${leverRows(d, r.levers, "en")}</table>
<h3 style="border-top:1px solid #eee;padding-top:16px">Inputs</h3>
<table style="width:100%;border-collapse:collapse;font-size:13px">${inputRows(d, "en")}</table>
</body></html>`;
}

async function sendEmail(
  to: Array<{ email: string; name?: string }>,
  subject: string,
  htmlContent: string,
  bcc?: Array<{ email: string; name?: string }>,
): Promise<void> {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) throw new Error("BREVO_API_KEY not configured");

  const payload: Record<string, unknown> = { sender: FROM, to, subject, htmlContent };
  if (bcc && bcc.length > 0) payload.bcc = bcc;

  const res = await fetch(BREVO_URL, {
    method: "POST",
    headers: {
      "api-key": apiKey,
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Brevo ${res.status}: ${body}`);
  }
}

router.post("/savings-report", async (req: Request, res: Response) => {
  const d = parseBody(req.body);
  if (!d) {
    res.status(400).json({ error: "Missing or invalid fields" });
    return;
  }
  const total = money(computeSavings(d.inputs).total, d.locale);

  try {
    await sendEmail(TEAM_INBOX, `New savings breakdown: ${d.companyName} (${total})`, buildNotificationHtml(d));
    await sendEmail(
      [{ email: d.email, name: d.companyName }],
      COPY[d.locale].subject(total),
      buildReportHtml(d),
      TEAM_INBOX,
    );
    req.log.info({ company: d.companyName, locale: d.locale }, "Savings breakdown emails sent");
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Failed to send savings breakdown emails");
    res.status(500).json({ error: "Failed to send emails" });
  }
});

export default router;
