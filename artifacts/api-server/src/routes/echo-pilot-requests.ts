import { Router, type IRouter } from "express";
import { ReplitConnectors } from "@replit/connectors-sdk";
import { SubmitEchoPilotRequestBody, SubmitEchoPilotRequestResponse } from "@workspace/api-zod";

const router: IRouter = Router();
const attempts = new Map<string, { count: number; expiresAt: number }>();

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char] ?? char);
}

router.post("/echo-pilot-requests", async (req, res): Promise<void> => {
  const ip = req.ip ?? "unknown";
  const now = Date.now();
  const previous = attempts.get(ip);
  const current = previous && previous.expiresAt > now
    ? previous
    : { count: 0, expiresAt: now + 60 * 60 * 1000 };
  if (current.count >= 8) {
    res.status(429).json({ error: "Too many requests. Please contact Suply directly." });
    return;
  }
  current.count += 1;
  attempts.set(ip, current);

  const body = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    res.status(400).json({ error: "Please complete all required fields." });
    return;
  }
  const trimmed = { ...body };
  for (const key of ["companyName", "firstName", "surname", "deliveryAddress", "phone", "email"]) {
    if (typeof trimmed[key] === "string") trimmed[key] = trimmed[key].trim();
  }
  const parsed = SubmitEchoPilotRequestBody.safeParse(trimmed);
  if (!parsed.success || !parsed.data.companyName || !parsed.data.firstName ||
      !parsed.data.surname || !parsed.data.deliveryAddress || !parsed.data.phone ||
      !parsed.data.email || parsed.data.deliveryPointConfirmed !== true) {
    res.status(400).json({ error: "Please provide your contact details and confirm the delivery address." });
    return;
  }

  const d = parsed.data;
  const html = `<h2>Echo air-freight pilot delivery confirmed</h2>
<p><strong>Pilot pack:</strong> ${d.deviceCount} pre-activated Echo devices</p>
<p><strong>Company:</strong> ${escapeHtml(d.companyName)}</p>
<p><strong>Contact:</strong> ${escapeHtml(d.firstName)} ${escapeHtml(d.surname)}</p>
<p><strong>Point-of-contact email:</strong> ${escapeHtml(d.email)}</p>
<p><strong>Telephone:</strong> ${escapeHtml(d.phone)}</p>
<p><strong>Confirmed DHL delivery point:</strong><br>${escapeHtml(d.deliveryAddress).replace(/\n/g, "<br>")}</p>
<p>The customer confirmed this address as the device delivery point. Send the platform invitation near device arrival and provide DHL tracking details once dispatched.</p>`;

  try {
    const response = await new ReplitConnectors().proxy("resend", "/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "Suply <onboarding@resend.dev>",
        to: ["barry@suply.ai"],
        reply_to: d.email,
        subject: `Echo air-freight pilot (${d.deviceCount} devices) — ${d.companyName}`,
        html,
      }),
    });
    if (!response.ok) {
      const details = (await response.json().catch(() => null)) as { message?: string; name?: string } | null;
      throw new Error(`Resend responded with ${response.status}: ${details?.name ?? "error"} — ${details?.message ?? "no details"}`);
    }
    req.log.info({ deviceCount: d.deviceCount }, "Echo pilot request notification accepted");
    res.json(SubmitEchoPilotRequestResponse.parse({ success: true }));
  } catch (error) {
    req.log.error({ err: error }, "Echo pilot request notification failed");
    res.status(502).json({ error: "We couldn't confirm your details. Please try again or contact Suply." });
  }
});

export default router;