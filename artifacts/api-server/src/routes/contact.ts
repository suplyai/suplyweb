import { Router, type IRouter, type Request, type Response } from "express";
import { CONTEXT_LABELS, cleanContext, escapeHtml } from "../lib/email-html";

const router: IRouter = Router();

const BREVO_URL = "https://api.brevo.com/v3/smtp/email";
const NOTIFY_TO = "barry@suply.ai";
const FROM = { name: "Suply", email: "barry@suply.ai" };

interface ContactBody {
  name: string;
  email: string;
  message: string;
  /** Optional context from the personalised home page (company, commodity, lane). */
  context?: Record<string, string>;
}

function buildContactHtml(raw: ContactBody): string {
  const d = {
    name: escapeHtml(raw.name),
    email: escapeHtml(raw.email),
    message: escapeHtml(raw.message),
  };
  const mailto = escapeHtml(encodeURIComponent(raw.email).replace(/%40/g, "@"));
  const contextRows = raw.context
    ? Object.entries(raw.context)
        .map(
          ([k, v]) => `  <tr>
    <td style="padding:8px 0;color:#666;vertical-align:top">${escapeHtml(CONTEXT_LABELS[k] ?? k)}</td>
    <td style="padding:8px 0">${escapeHtml(v)}</td>
  </tr>`,
        )
        .join("\n")
    : "";
  return `<!DOCTYPE html><html><body style="font-family:sans-serif;color:#0a0a0a;max-width:600px;margin:0 auto;padding:24px">
<h2 style="margin-top:0">New message from the website</h2>
<table style="width:100%;border-collapse:collapse;margin-bottom:24px">
  <tr>
    <td style="padding:8px 0;color:#666;width:100px;vertical-align:top">Name</td>
    <td style="padding:8px 0;font-weight:600">${d.name}</td>
  </tr>
  <tr>
    <td style="padding:8px 0;color:#666;vertical-align:top">Email</td>
    <td style="padding:8px 0">
      <a href="mailto:${mailto}" style="color:#0a0a0a;font-weight:600">${d.email}</a>
    </td>
  </tr>
  <tr>
    <td style="padding:8px 0;color:#666;vertical-align:top">Message</td>
    <td style="padding:8px 0;line-height:1.65;color:#333">${d.message.replace(/\n/g, "<br>")}</td>
  </tr>
${contextRows}
</table>
<div style="border-top:1px solid #eee;padding-top:16px">
  <a href="mailto:${mailto}" style="display:inline-block;background:#0a0a0a;color:#fff;text-decoration:none;border-radius:8px;padding:10px 20px;font-size:14px;font-weight:600">Reply to ${d.name} →</a>
</div>
<p style="font-size:10px;color:#bbb;margin-top:24px">Sent via the Suply.co engagement widget${raw.context ? " (personalised home page)" : ""}</p>
</body></html>`;
}

async function sendEmail(
  to: Array<{ email: string; name?: string }>,
  subject: string,
  htmlContent: string,
): Promise<void> {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) throw new Error("BREVO_API_KEY not configured");

  const res = await fetch(BREVO_URL, {
    method: "POST",
    headers: {
      "api-key": apiKey,
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({ sender: FROM, to, subject, htmlContent }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Brevo ${res.status}: ${body}`);
  }
}

router.post("/contact", async (req: Request, res: Response) => {
  const { name, email, message } = (req.body ?? {}) as ContactBody;
  const context = cleanContext((req.body as ContactBody | undefined)?.context);

  if (typeof name !== "string" || typeof email !== "string" || typeof message !== "string" || !name.trim() || !email.trim() || !message.trim()) {
    res.status(400).json({ error: "Name, email and message are required" });
    return;
  }

  if (!email.includes("@")) {
    res.status(400).json({ error: "Invalid email address" });
    return;
  }

  try {
    await sendEmail(
      [{ email: NOTIFY_TO, name: "Barry" }],
      `New message from ${name.trim().replace(/[\r\n]+/g, " ").slice(0, 100)}${context?.company ? ` (${context.company.slice(0, 60)})` : ""} — Suply website`,
      buildContactHtml({ name: name.trim(), email: email.trim(), message: message.trim(), context }),
    );

    req.log.info({ name, email, personalised: Boolean(context) }, "Contact message sent");
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Failed to send contact email");
    res.status(500).json({ error: "Failed to send message" });
  }
});

export default router;
