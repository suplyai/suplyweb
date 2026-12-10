import { Router, type IRouter } from "express";
import { ReplitConnectors } from "@replit/connectors-sdk";
import { SubmitPartnerApplicationBody, SubmitPartnerApplicationResponse } from "@workspace/api-zod";
import { buildPartnerNotification } from "../lib/partner-application";

type Notification = ReturnType<typeof buildPartnerNotification>;
type SendNotification = (notification: Notification) => Promise<void>;

async function sendNotification(notification: Notification): Promise<void> {
  const response = await new ReplitConnectors().proxy("resend", "/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Idempotency-Key": notification.idempotencyKey,
    },
    body: JSON.stringify(notification.email),
  });
  const body = await response.json().catch(() => null) as { id?: string; name?: string } | null;
  if (!response.ok || !body?.id) {
    // Do not log the payload or provider message: it may contain personal data.
    throw new Error(`Partner email rejected: HTTP ${response.status} (${body?.name ?? "invalid response"})`);
  }
}

export function createPartnerApplicationsRouter(send: SendNotification = sendNotification): IRouter {
  const router: IRouter = Router();
  const attempts = new Map<string, { count: number; expiresAt: number }>();

  router.post("/partner-applications", async (req, res): Promise<void> => {
    const now = Date.now();
    for (const [key, entry] of attempts) {
      if (entry.expiresAt <= now) attempts.delete(key);
    }
    const ip = req.ip ?? "unknown";
    const attempt = attempts.get(ip) ?? { count: 0, expiresAt: now + 60 * 60 * 1000 };
    if (attempt.count >= 8) {
      res.status(429).json({ error: "Too many applications. Please try again later." });
      return;
    }

    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      res.status(400).json({ error: "Please complete the required application details." });
      return;
    }
    const input = Object.fromEntries(Object.entries(req.body).map(([key, value]) =>
      [key, typeof value === "string" ? value.trim() : value],
    ));
    const parsed = SubmitPartnerApplicationBody.safeParse(input);
    if (!parsed.success) {
      res.status(400).json({ error: "Please check the required fields and email address." });
      return;
    }
    const data = parsed.data;
    if (data.linkedin) {
      try {
        const profile = new URL(data.linkedin);
        if (profile.protocol !== "https:" || !["linkedin.com", "www.linkedin.com"].includes(profile.hostname) ||
            profile.username || profile.password) throw new Error("Invalid LinkedIn profile");
      } catch {
        res.status(400).json({ error: "Please enter a valid https://www.linkedin.com profile URL." });
        return;
      }
    }
    attempt.count += 1;
    attempts.set(ip, attempt);

    try {
      await send(buildPartnerNotification(data));
      req.log.info("Partner application notification accepted");
      res.json(SubmitPartnerApplicationResponse.parse({ success: true }));
    } catch (error) {
      req.log.error({ err: error }, "Partner application email delivery could not be confirmed");
      res.status(502).json({ error: "We couldn't send your application. Your entries are still here. Please try again." });
    }
  });
  return router;
}

export default createPartnerApplicationsRouter();
