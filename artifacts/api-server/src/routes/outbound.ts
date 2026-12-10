/**
 * The team's outbound list (team members only):
 *   GET    /api/internal/outbound              every company, with its link, fit and a message to send
 *   POST   /api/internal/outbound              { domains: string, language: "en" | "es" } adds to the queue
 *   POST   /api/internal/outbound/work         researches the next company waiting; the page calls it until idle
 *   POST   /api/internal/outbound/:id/retry    researches a company again
 *   PATCH  /api/internal/outbound/:id          { language } switches the link and message language
 *   DELETE /api/internal/outbound/:id
 */
import { Router, type IRouter, type Request, type Response } from "express";
import { currentTeamMember, requireTeamMember } from "../middlewares/teamAuth";
import {
  MAX_PER_ADD,
  activityFor,
  addProspects,
  getProspect,
  listProspects,
  pendingCount,
  profilesFor,
  prospectView,
  removeProspect,
  requeue,
  researchNext,
  senderName,
  setLanguage,
  splitInputs,
  type OutboundLang,
} from "../lib/outbound";
import { siteFor } from "../lib/site-origin";
import type { OutboundProspect } from "@workspace/db";

const router: IRouter = Router();

const langOf = (v: unknown): OutboundLang | null => (v === "en" || v === "es" ? v : null);

const idOf = (req: Request): number | null => {
  const id = Number(req.params.id);
  return Number.isInteger(id) && id > 0 ? id : null;
};

async function views(req: Request, res: Response, rows: OutboundProspect[]) {
  const ready = rows.filter((r) => r.status === "ready").map((r) => r.domain);
  const [profiles, activity] = await Promise.all([
    profilesFor(ready),
    activityFor(rows.map((r) => r.domain)).catch(() => new Map()),
  ]);
  const site = siteFor(req);
  const sender = senderName(currentTeamMember(res)?.email);
  return rows.map((r) =>
    prospectView(r, { site, sender, profile: profiles.get(r.domain) ?? null, activity: activity.get(r.domain) ?? null }),
  );
}

router.get("/internal/outbound", requireTeamMember, async (req: Request, res: Response): Promise<void> => {
  try {
    const rows = await listProspects();
    res.json({ prospects: await views(req, res, rows), pending: await pendingCount() });
  } catch (err) {
    req.log.error({ err }, "Outbound list failed");
    res.status(503).json({ error: "The outbound list isn't available right now." });
  }
});

router.post("/internal/outbound", requireTeamMember, async (req: Request, res: Response): Promise<void> => {
  const raw = typeof req.body?.domains === "string" ? req.body.domains.slice(0, 20_000) : "";
  const language = langOf(req.body?.language) ?? "en";
  const inputs = splitInputs(raw);
  if (!inputs.length) {
    res.status(400).json({ error: "Enter at least one website." });
    return;
  }
  try {
    const result = await addProspects(inputs, language, currentTeamMember(res).email);
    res.status(201).json({ ...result, max: MAX_PER_ADD });
  } catch (err) {
    req.log.error({ err }, "Outbound add failed");
    res.status(503).json({ error: "Those websites couldn't be added. Try again." });
  }
});

router.post("/internal/outbound/work", requireTeamMember, async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await researchNext(req.log);
    if (result.kind !== "done") {
      res.json({ status: result.kind });
      return;
    }
    const [view] = await views(req, res, [result.prospect]);
    res.json({ status: "done", prospect: view });
  } catch (err) {
    req.log.error({ err }, "Outbound research step failed");
    res.status(503).json({ error: "Research couldn't run. Try again." });
  }
});

router.post("/internal/outbound/:id/retry", requireTeamMember, async (req: Request, res: Response): Promise<void> => {
  const id = idOf(req);
  if (!id) {
    res.status(400).json({ error: "Unknown company." });
    return;
  }
  const row = await requeue(id);
  if (!row) {
    res.status(404).json({ error: "That company is no longer on the list." });
    return;
  }
  const [view] = await views(req, res, [row]);
  res.json({ prospect: view });
});

router.patch("/internal/outbound/:id", requireTeamMember, async (req: Request, res: Response): Promise<void> => {
  const id = idOf(req);
  const language = langOf(req.body?.language);
  if (!id || !language) {
    res.status(400).json({ error: "Choose English or Spanish." });
    return;
  }
  const row = await setLanguage(id, language);
  if (!row) {
    res.status(404).json({ error: "That company is no longer on the list." });
    return;
  }
  const [view] = await views(req, res, [row]);
  res.json({ prospect: view });
});

router.delete("/internal/outbound/:id", requireTeamMember, async (req: Request, res: Response): Promise<void> => {
  const id = idOf(req);
  if (!id || !(await getProspect(id))) {
    res.status(404).json({ error: "That company is no longer on the list." });
    return;
  }
  await removeProspect(id);
  res.status(204).end();
});

export default router;
