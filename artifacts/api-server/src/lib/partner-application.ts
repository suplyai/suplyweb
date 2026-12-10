import { createHash } from "node:crypto";
import type { PartnerApplicationInput } from "@workspace/api-zod";

export const PARTNER_RECIPIENTS = ["barry@suply.ai"];
const ADMIN_URL = "https://suply.app/partners";

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char] ?? char);
}

export function buildPartnerNotification(data: PartnerApplicationInput) {
  const fields = [
    ["Full name", data.fullName],
    ["Email", data.email],
    ["Role", data.role],
    ["Country", data.country],
    ["City", data.city || "Not provided"],
    ["LinkedIn", data.linkedin || "Not provided"],
    ["Campaign source", data.campaignSource || "Not available"],
  ];
  const rows = fields.map(([label, value]) =>
    `<tr><th style="text-align:left;vertical-align:top;padding:10px;border-bottom:1px solid #eee">${label}</th><td style="padding:10px;border-bottom:1px solid #eee;white-space:pre-wrap;overflow-wrap:anywhere">${escapeHtml(value)}</td></tr>`,
  ).join("");
  // Same request and payload have the same provider key, including after a retry
  // when the provider accepted the first email but its response was lost.
  const digest = createHash("sha256").update(JSON.stringify(fields)).digest("hex");
  return {
    idempotencyKey: `partner-application-${data.submissionId}-${digest.slice(0, 24)}`,
    email: {
      from: "Suply <onboarding@resend.dev>",
      to: PARTNER_RECIPIENTS,
      reply_to: data.email,
      subject: `Partner application — ${data.fullName.replace(/[\r\n]/g, " ")}, ${data.country.replace(/[\r\n]/g, " ")}`,
      html: `<!doctype html><html><body style="font-family:Arial,sans-serif;color:#111;max-width:650px;margin:auto;padding:24px"><h1 style="font-size:24px">Founding Partner application</h1><table style="border-collapse:collapse;width:100%">${rows}</table><p>Review this application, add the approved partner in Suply, and send the standard invitation. Exporter details are registered after approval.</p><p><a href="${ADMIN_URL}" style="display:inline-block;background:#111;color:white;text-decoration:none;padding:12px 20px;border-radius:8px">Add partner in Suply</a></p><p style="font-size:12px;color:#666">The applicant's details are included above for entry in admin. No account or invitation has been created automatically.</p></body></html>`,
      text: [
        "Founding Partner application",
        ...fields.map(([label, value]) => `${label}: ${value}`),
        `Add partner in Suply: ${ADMIN_URL}`,
        "Review the application and send the standard invitation after approval. Exporter details are registered after approval.",
      ].join("\n\n"),
    },
  };
}
