import { Router, type IRouter, type Request, type Response } from "express";
import { TEAM_INBOX } from "../lib/team-inbox";

const router: IRouter = Router();

const BREVO_URL = "https://api.brevo.com/v3/smtp/email";
const FROM = { name: "Suply", email: "barry@suply.ai" };

// ── Label maps (mirrors assessmentData.ts) ────────────────────────────────────

const CATEGORY_LABELS: Record<string, Record<"en"|"es", string>> = {
  produce:  { en: "Produce",           es: "Frutas y Verduras" },
  berries:  { en: "Berries",           es: "Berries" },
  flowers:  { en: "Flowers",           es: "Flores" },
  seafood:  { en: "Seafood",           es: "Mariscos y Pescados" },
  shellfish:{ en: "Shellfish",         es: "Crustáceos" },
  proteins: { en: "Proteins",          es: "Proteínas" },
  dairy:    { en: "Dairy",             es: "Lácteos" },
  pharma:   { en: "Pharma & Healthcare", es: "Farmacia y Salud" },
  coffee:   { en: "Coffee",            es: "Café" },
  wine:     { en: "Wine",              es: "Vino" },
};

const MODE_LABELS: Record<string, Record<"en"|"es", string>> = {
  ocean:      { en: "Ocean",      es: "Marítimo" },
  air:        { en: "Air",        es: "Aéreo" },
  road:       { en: "Road",       es: "Por Carretera" },
  multimodal: { en: "Multimodal", es: "Multimodal" },
};

const MATURITY_LABELS: Record<string, Record<"en"|"es", string>> = {
  none:     { en: "No monitoring",        es: "Sin monitoreo" },
  loggers:  { en: "Passive loggers",      es: "Registradores pasivos" },
  mixed:    { en: "Mixed: real-time + loggers", es: "Mixto: tiempo real + registradores" },
  realtime: { en: "Real-time visibility", es: "Visibilidad en tiempo real" },
};

const DIMENSION_LABELS: Record<"en"|"es", string[]> = {
  en: [
    "Coverage density",
    "Data density & frequency",
    "Timeliness",
    "Explanation",
    "Location of fault",
    "Responsibility",
    "Evidence & settlement",
    "Shared truth across parties",
    "Operational burden",
  ],
  es: [
    "Densidad de cobertura",
    "Densidad y frecuencia de datos",
    "Oportunidad",
    "Explicación",
    "Localización del fallo",
    "Responsabilidad",
    "Evidencia y liquidación",
    "Verdad compartida entre partes",
    "Carga operativa",
  ],
};

// Scores per maturity: 0=fail, 1=partial, 2=pass. Keep in step with DIMENSIONS in
// suply-website/src/pages/assessment/assessmentData.ts, so the email matches the report.
const DIMENSION_SCORES: Record<string, number[]> = {
  none:     [0, 0, 0, 0, 0, 0, 0, 0, 0],
  loggers:  [0, 1, 0, 0, 0, 0, 0, 0, 1],
  mixed:    [0, 1, 1, 0, 1, 0, 0, 0, 0],
  realtime: [1, 2, 2, 0, 1, 0, 0, 0, 1],
};

// Regions and markets exactly as the assessment lists them (COPY.origins / COPY.destinations).
const REGIONS = {
  origins: {
    en: ["Latin America", "Africa", "Europe", "Asia", "Oceania", "Middle East", "Other"],
    es: ["América Latina", "África", "Europa", "Asia", "Oceanía", "Oriente Medio", "Otro"],
  },
  destinations: {
    en: ["EU", "UK", "USA", "China", "Oceania", "Middle East", "Other"],
    es: ["UE", "Reino Unido", "EE.UU.", "China", "Oceanía", "Oriente Medio", "Otro"],
  },
};

/** A region from the assessment's lists, in the given language. Anything else is dropped, never echoed into an email. */
function region(list: keyof typeof REGIONS, value: unknown, lang: "en" | "es"): string | undefined {
  if (typeof value !== "string") return undefined;
  const { en, es } = REGIONS[list];
  const i = en.includes(value) ? en.indexOf(value) : es.indexOf(value);
  return i >= 0 ? REGIONS[list][lang][i] : undefined;
}

const known = (map: object, key: unknown): key is string =>
  typeof key === "string" && Object.prototype.hasOwnProperty.call(map, key);

// No characters that could break out of the HTML the address is written into.
const EMAIL_RE = /^[^\s@<>"'`()]+@[^\s@<>"'`()]+\.[^\s@<>"'`()]+$/;

const SCORE_LABELS = {
  en: { 0: "Gap", 1: "Partial", 2: "✓ Meets good" },
  es: { 0: "Brecha", 1: "Parcial", 2: "✓ Cumple" },
} as const;

const SCORE_COLORS = { 0: "#dc2626", 1: "#d97706", 2: "#059669" } as const;

function lbl<T extends Record<string, string>>(map: T, key: string): string {
  return map[key] ?? key;
}

function fmt(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${Math.round(n / 1000)}K`;
  return `$${n}`;
}

// ── Body ──────────────────────────────────────────────────────────────────────

interface AssessmentBody {
  category: string;
  mode: string;
  maturity: string;
  originRegion?: string;
  destMarket?: string;
  annualVolume?: number;
  email: string;
  lang: "en" | "es";
}

// ── Notification email (always EN, to barry) ──────────────────────────────────

function buildNotificationHtml(d: AssessmentBody): string {
  const catLabel = CATEGORY_LABELS[d.category]?.en ?? d.category;
  const modeLabel = MODE_LABELS[d.mode]?.en ?? d.mode;
  const matLabel = MATURITY_LABELS[d.maturity]?.en ?? d.maturity;

  const scores = DIMENSION_SCORES[d.maturity] ?? [];
  const dimRows = DIMENSION_LABELS.en.map((label, i) => {
    const score = scores[i] ?? 0;
    const scoreLabel = SCORE_LABELS.en[score as 0|1|2];
    const color = SCORE_COLORS[score as 0|1|2];
    return `<tr>
      <td style="padding:5px 0;color:#444;width:220px">${label}</td>
      <td style="padding:5px 0;font-weight:600;color:${color}">${scoreLabel}</td>
    </tr>`;
  }).join("");

  return `<!DOCTYPE html><html><body style="font-family:sans-serif;color:#0a0a0a;max-width:600px;margin:0 auto;padding:24px">
<h2 style="margin-top:0">New cold chain assessment</h2>
<table style="width:100%;border-collapse:collapse;margin-bottom:24px">
  <tr><td style="padding:6px 0;color:#666;width:140px">Email</td><td style="padding:6px 0;font-weight:600">${d.email}</td></tr>
  <tr><td style="padding:6px 0;color:#666">Category</td><td style="padding:6px 0">${catLabel}</td></tr>
  <tr><td style="padding:6px 0;color:#666">Mode</td><td style="padding:6px 0">${modeLabel}</td></tr>
  <tr><td style="padding:6px 0;color:#666">Maturity</td><td style="padding:6px 0">${matLabel}</td></tr>
  ${d.originRegion ? `<tr><td style="padding:6px 0;color:#666">Origin</td><td style="padding:6px 0">${d.originRegion}</td></tr>` : ""}
  ${d.destMarket ? `<tr><td style="padding:6px 0;color:#666">Destination</td><td style="padding:6px 0">${d.destMarket}</td></tr>` : ""}
  ${d.annualVolume ? `<tr><td style="padding:6px 0;color:#666">Annual volume</td><td style="padding:6px 0">${d.annualVolume}</td></tr>` : ""}
  <tr><td style="padding:6px 0;color:#666">Language</td><td style="padding:6px 0">${d.lang.toUpperCase()}</td></tr>
</table>
<h3 style="border-top:1px solid #eee;padding-top:16px">Scorecard</h3>
<table style="width:100%;border-collapse:collapse">${dimRows}</table>
</body></html>`;
}

// ── User report email ─────────────────────────────────────────────────────────

function buildReportHtml(d: AssessmentBody): string {
  const lang = d.lang === "es" ? "es" : "en";
  const catLabel = CATEGORY_LABELS[d.category]?.[lang] ?? d.category;
  const modeLabel = MODE_LABELS[d.mode]?.[lang] ?? d.mode;
  const matLabel = MATURITY_LABELS[d.maturity]?.[lang] ?? d.maturity;

  const scores = DIMENSION_SCORES[d.maturity] ?? [];
  const pass = scores.filter(s => s === 2).length;
  const partial = scores.filter(s => s === 1).length;
  const canAnswer = pass + partial;

  const dimRows = DIMENSION_LABELS[lang].map((label, i) => {
    const score = scores[i] ?? 0;
    const scoreLabel = SCORE_LABELS[lang][score as 0|1|2];
    const color = SCORE_COLORS[score as 0|1|2];
    return `<tr>
      <td style="padding:7px 12px;border-bottom:1px solid #f0f0f0;color:#333">${label}</td>
      <td style="padding:7px 12px;border-bottom:1px solid #f0f0f0;font-weight:600;color:${color};text-align:right">${scoreLabel}</td>
      <td style="padding:7px 12px;border-bottom:1px solid #f0f0f0;font-weight:600;color:#059669;text-align:right">✓</td>
    </tr>`;
  }).join("");

  const contextLine = [region("origins", d.originRegion, lang), region("destinations", d.destMarket, lang)].filter(Boolean).join(" → ");

  const isEn = lang === "en";

  const eyebrow = isEn ? "SUPLY COLD CHAIN ASSESSMENT" : "EVALUACIÓN SUPLY DE CADENA DE FRÍO";
  const headingLine = `${catLabel} · ${modeLabel}`;
  const subLine = isEn
    ? `What's happening on your ${catLabel.toLowerCase()} ${modeLabel.toLowerCase()} lanes today, and what closes the gap.`
    : `Lo que ocurre en sus rutas de ${catLabel.toLowerCase()} (${modeLabel.toLowerCase()}) hoy, y qué cierra la brecha.`;
  const profileLabel = isEn ? "YOUR PROFILE" : "SU PERFIL";
  const catLbl = isEn ? "Category" : "Categoría";
  const modeLbl = isEn ? "Mode" : "Modo";
  const matLbl = isEn ? "Current setup" : "Configuración actual";
  const scorecardLabel = isEn ? "YOUR ASSESSMENT SCORECARD" : "SU CUADRO DE EVALUACIÓN";
  const todayLabel = isEn ? "Today" : "Hoy";
  const withSuplyLabel = isEn ? "With Suply" : "Con Suply";
  const gapText = isEn
    ? `Your current setup can address ${canAnswer} of 9 assessment dimensions. The ones it can't, explanation, responsibility, and settlement, are exactly the ones that determine whether a loss gets recovered or absorbed.`
    : `Su configuración actual puede abordar ${canAnswer} de 9 dimensiones. Las que no puede, explicación, responsabilidad y liquidación, son exactamente las que determinan si una pérdida se recupera o se absorbe.`;
  const ctaText = isEn
    ? "The fastest next step is a pilot, a focused deployment on your active lanes that demonstrates what Suply adds to your specific operation."
    : "El siguiente paso más rápido es un piloto, un despliegue enfocado en sus rutas activas que demuestra lo que Suply añade a su operación específica.";
  const ctaBtn = isEn ? "Talk to us about a pilot →" : "Hablar sobre un piloto →";
  const runAgainText = isEn ? "Share this assessment with a colleague →" : "Compartir esta evaluación con un colega →";
  const disclaimer = isEn
    ? "All data and figures in this report are illustrative, based on industry-typical ranges. Not audited claims. Suply Ltd · London / New York · hello@suply.ai"
    : "Todos los datos y cifras son ilustrativos, basados en rangos típicos del sector. No son afirmaciones auditadas. Suply Ltd · hello@suply.ai";

  return `<!DOCTYPE html><html><body style="font-family:sans-serif;color:#0a0a0a;max-width:600px;margin:0 auto;padding:24px;background:#f5f4f0">
<div style="background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 1px 4px rgba(0,0,0,0.06)">

  <!-- Header -->
  <div style="background:#0a0a0a;padding:32px 32px 28px">
    <p style="font-size:10px;letter-spacing:0.12em;text-transform:uppercase;color:#888;margin:0 0 16px">${eyebrow}</p>
    <h1 style="font-size:26px;font-weight:800;color:#fff;margin:0 0 8px;line-height:1.1;text-transform:uppercase">${headingLine}</h1>
    ${contextLine ? `<p style="font-size:12px;color:#666;margin:0 0 8px">${contextLine}</p>` : ""}
    <p style="font-size:13px;color:#999;margin:0;line-height:1.6">${subLine}</p>
  </div>

  <div style="padding:28px 32px">

    <!-- Profile -->
    <p style="font-size:9px;letter-spacing:0.12em;text-transform:uppercase;color:#aaa;margin:0 0 12px">${profileLabel}</p>
    <table style="width:100%;border-collapse:collapse;margin-bottom:24px;background:#f8f8f6;border-radius:10px;overflow:hidden">
      <tr>
        <td style="padding:10px 14px;width:33%;border-right:1px solid #eee">
          <p style="font-size:9px;color:#aaa;margin:0 0 3px;text-transform:uppercase;letter-spacing:0.08em">${catLbl}</p>
          <p style="font-size:13px;font-weight:700;margin:0">${catLabel}</p>
        </td>
        <td style="padding:10px 14px;width:33%;border-right:1px solid #eee">
          <p style="font-size:9px;color:#aaa;margin:0 0 3px;text-transform:uppercase;letter-spacing:0.08em">${modeLbl}</p>
          <p style="font-size:13px;font-weight:700;margin:0">${modeLabel}</p>
        </td>
        <td style="padding:10px 14px;width:33%">
          <p style="font-size:9px;color:#aaa;margin:0 0 3px;text-transform:uppercase;letter-spacing:0.08em">${matLbl}</p>
          <p style="font-size:13px;font-weight:700;margin:0">${matLabel}</p>
        </td>
      </tr>
    </table>

    <!-- Scorecard -->
    <p style="font-size:9px;letter-spacing:0.12em;text-transform:uppercase;color:#aaa;margin:0 0 10px">${scorecardLabel}</p>
    <table style="width:100%;border-collapse:collapse;border:1px solid #eee;border-radius:10px;overflow:hidden;margin-bottom:8px">
      <tr style="background:#f8f8f6">
        <td style="padding:7px 12px;font-size:9px;font-weight:700;color:#aaa;text-transform:uppercase;letter-spacing:0.08em">Dimension</td>
        <td style="padding:7px 12px;font-size:9px;font-weight:700;color:#aaa;text-transform:uppercase;letter-spacing:0.08em;text-align:right">${todayLabel}</td>
        <td style="padding:7px 12px;font-size:9px;font-weight:700;color:#aaa;text-transform:uppercase;letter-spacing:0.08em;text-align:right">${withSuplyLabel}</td>
      </tr>
      ${dimRows}
    </table>
    <p style="font-size:12px;color:#555;line-height:1.65;margin:0 0 24px">${gapText}</p>

    <!-- CTA -->
    <div style="border-top:1px solid #eee;padding-top:24px;margin-bottom:24px">
      <p style="color:#444;line-height:1.65;margin:0 0 16px;font-size:13px">${ctaText}</p>
      <a href="https://cal.com/suply/30min" style="display:inline-block;background:#0a0a0a;color:#fff;text-decoration:none;border-radius:8px;padding:12px 24px;font-size:14px;font-weight:600">${ctaBtn}</a>
    </div>
    <p style="font-size:12px;color:#555;line-height:1.65;margin:0 0 8px">
      ${isEn ? 'Want to estimate your potential savings?' : '¿Quiere estimar sus ahorros potenciales?'}
      <a href="https://suply.ai/calculator" style="color:#0a0a0a;font-weight:600">${isEn ? ' Try the savings calculator →' : ' Pruebe la calculadora de ahorros →'}</a>
    </p>
    <p style="font-size:12px;color:#aaa;margin:0 0 4px">
      <a href="https://suply.ai/assessment" style="color:#888">${runAgainText}</a>
    </p>
  </div>
</div>
<p style="font-size:10px;color:#bbb;line-height:1.6;margin-top:16px;padding:0 8px">${disclaimer}</p>
</body></html>`;
}

// ── Email helper (mirrors savings-report.ts) ──────────────────────────────────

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

// ── Route ─────────────────────────────────────────────────────────────────────

router.post("/assessment-report", async (req: Request, res: Response) => {
  const d = (req.body ?? {}) as AssessmentBody;
  const email = typeof d.email === "string" ? d.email.trim() : "";

  // Only values the assessment itself offers reach the emails: this sends to any address given.
  if (
    !EMAIL_RE.test(email) || email.length > 254 ||
    !known(CATEGORY_LABELS, d.category) || !known(MODE_LABELS, d.mode) || !known(MATURITY_LABELS, d.maturity)
  ) {
    res.status(400).json({ error: "Missing or invalid fields" });
    return;
  }
  d.email = email;
  d.originRegion = region("origins", d.originRegion, "en");
  d.destMarket = region("destinations", d.destMarket, "en");
  const volume = Number(d.annualVolume);
  d.annualVolume = Number.isFinite(volume) && volume > 0 ? Math.min(Math.round(volume), 10_000_000) : undefined;

  const lang = d.lang === "es" ? "es" : "en";
  const catLabel = CATEGORY_LABELS[d.category]?.[lang] ?? d.category;
  const modeLabel = MODE_LABELS[d.mode]?.[lang] ?? d.mode;
  const subject = lang === "en"
    ? `Your Suply cold chain assessment, ${catLabel} · ${modeLabel}`
    : `Su evaluación Suply de cadena de frío, ${catLabel} · ${modeLabel}`;

  try {
    await sendEmail(
      TEAM_INBOX,
      `New assessment: ${d.email}, ${catLabel} · ${modeLabel} (${MATURITY_LABELS[d.maturity]?.en ?? d.maturity})`,
      buildNotificationHtml(d),
    );

    await sendEmail(
      [{ email: d.email }],
      subject,
      buildReportHtml(d),
      TEAM_INBOX,
    );

    req.log.info(
      { email: d.email, category: d.category, mode: d.mode, maturity: d.maturity, lang },
      "Assessment report emails sent",
    );
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Failed to send assessment report emails");
    res.status(500).json({ error: "Failed to send emails" });
  }
});

export default router;
