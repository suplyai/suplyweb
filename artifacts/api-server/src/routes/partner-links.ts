/**
 * Tailored links for partners, called by the partner portal's server (never by
 * a browser). Every call carries the shared key (Authorization: Bearer) and
 * the partner asking (x-suply-partner: base64url JSON { id, name, contact }).
 * A partner sees and changes only their own links.
 *
 *   GET    /api/partner-links              their links, with status, link and a message to send
 *   POST   /api/partner-links              { websites: string, language: "en" | "es" }
 *   POST   /api/partner-links/work         researches the next of their companies waiting
 *   POST   /api/partner-links/:id/retry
 *   PATCH  /api/partner-links/:id          { language }
 *   DELETE /api/partner-links/:id
 */
import { Router, type IRouter, type NextFunction, type Request, type Response } from "express";
import { MAX_PER_ADD, splitInputs, type OutboundLang } from "../lib/outbound";
import {
  PARTNER_PER_DAY,
  addPartnerLinks,
  keyMatches,
  leftToday,
  listPartnerLinks,
  parsePartner,
  partnerLinksKey,
  partnerWork,
  removePartnerLink,
  retryPartnerLink,
  setPartnerLinkLanguage,
  type Partner,
} from "../lib/partner-links";

const router: IRouter = Router();

const langOf = (v: unknown): OutboundLang | null => (v === "en" || v === "es" ? v : null);

const idOf = (req: Request): number | null => {
  const id = Number(req.params.id);
  return Number.isInteger(id) && id > 0 ? id : null;
};

/** Links point at the address the portal called, when it is one of ours. */
function siteOf(req: Request): string {
  const host = String(req.headers["x-forwarded-host"] ?? req.headers.host ?? "").split(",")[0].trim().toLowerCase();
  const ours = /(^|\.)suply\.(co|ai)$/.test(host) || /\.replit\.(app|dev)$/.test(host);
  if (ours && /^[a-z0-9.-]+$/.test(host)) return `https://${host}`;
  if (/^localhost(:\d+)?$/.test(host)) return `http://${host}`;
  return "https://suply.co";
}

function partnerAuth(req: Request, res: Response, next: NextFunction): void {
  const key = partnerLinksKey();
  if (!key) {
    res.status(503).json({ error: "Partner links aren't switched on yet.", code: "not_configured" });
    return;
  }
  const auth = String(req.headers.authorization ?? "");
  const given = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!given || !keyMatches(given, key)) {
    res.status(401).json({ error: "Not allowed.", code: "bad_key" });
    return;
  }
  const partner = parsePartner(req.headers["x-suply-partner"]);
  if (!partner) {
    res.status(400).json({ error: "Unknown partner.", code: "bad_partner" });
    return;
  }
  res.locals.partner = partner;
  next();
}

const partnerOf = (res: Response): Partner => res.locals.partner as Partner;

router.use("/partner-links", partnerAuth);

router.get("/partner-links", async (req: Request, res: Response): Promise<void> => {
  try {
    const partner = partnerOf(res);
    const [list, left] = await Promise.all([listPartnerLinks(partner, siteOf(req)), leftToday(partner.id)]);
    res.json({ ...list, perDay: PARTNER_PER_DAY, leftToday: left, maxPerAdd: MAX_PER_ADD });
  } catch (err) {
    req.log.error({ err }, "Partner links list failed");
    res.status(503).json({ error: "Your links aren't available right now." });
  }
});

router.post("/partner-links", async (req: Request, res: Response): Promise<void> => {
  const raw = typeof req.body?.websites === "string" ? req.body.websites.slice(0, 20_000) : "";
  const language = langOf(req.body?.language) ?? "en";
  const inputs = splitInputs(raw);
  if (!inputs.length) {
    res.status(400).json({ error: "Enter at least one website.", code: "no_websites" });
    return;
  }
  try {
    const result = await addPartnerLinks(partnerOf(res), inputs, language);
    res.status(201).json({ ...result, perDay: PARTNER_PER_DAY, maxPerAdd: MAX_PER_ADD });
  } catch (err) {
    req.log.error({ err }, "Partner links add failed");
    res.status(503).json({ error: "Those websites couldn't be added. Try again." });
  }
});

router.post("/partner-links/work", async (req: Request, res: Response): Promise<void> => {
  try {
    res.json(await partnerWork(partnerOf(res), siteOf(req), req.log));
  } catch (err) {
    req.log.error({ err }, "Partner research step failed");
    res.status(503).json({ error: "Research couldn't run. Try again." });
  }
});

router.post("/partner-links/:id/retry", async (req: Request, res: Response): Promise<void> => {
  const id = idOf(req);
  const link = id ? await retryPartnerLink(partnerOf(res), id, siteOf(req)) : null;
  if (!link) {
    res.status(404).json({ error: "That link is no longer on your list." });
    return;
  }
  res.json({ link });
});

router.patch("/partner-links/:id", async (req: Request, res: Response): Promise<void> => {
  const id = idOf(req);
  const language = langOf(req.body?.language);
  if (!id || !language) {
    res.status(400).json({ error: "Choose English or Spanish." });
    return;
  }
  const link = await setPartnerLinkLanguage(partnerOf(res), id, language, siteOf(req));
  if (!link) {
    res.status(404).json({ error: "That link is no longer on your list." });
    return;
  }
  res.json({ link });
});

router.delete("/partner-links/:id", async (req: Request, res: Response): Promise<void> => {
  const id = idOf(req);
  if (!id || !(await removePartnerLink(partnerOf(res), id))) {
    res.status(404).json({ error: "That link is no longer on your list." });
    return;
  }
  res.status(204).end();
});

export default router;
