import {
  Router,
  type IRouter,
  type NextFunction,
  type Request,
  type Response,
} from "express";
import { timingSafeEqual, randomUUID } from "node:crypto";
import { z } from "zod";
import {
  db,
  pilotsTable,
  presentationsTable,
  presentationViewsTable,
  proposalPilotConfirmationsTable,
} from "@workspace/db";
import { desc, eq, sql } from "drizzle-orm";
import multer from "multer";
import path from "path";
import { mkdirSync } from "fs";
import { ReplitConnectors } from "@replit/connectors-sdk";
import { commodityCodes } from "@workspace/api-zod";
import { requireTeamAdmin, requireTeamMember } from "../middlewares/teamAuth";

const router: IRouter = Router();

const normalizeSlug = (slug: string) => slug.toLowerCase().replace(/^\/+|\/+$/g, "");

/** Constant-time string comparison (length-safe). */
function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) {
    timingSafeEqual(bufA, bufA);
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}

/** Simple in-memory rate limiter: max `limit` failed attempts per IP per `windowMs`. */
const attempts = new Map<string, { count: number; resetAt: number }>();
function rateLimited(key: string, limit = 20, windowMs = 10 * 60 * 1000): boolean {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || now > entry.resetAt) {
    attempts.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }
  entry.count += 1;
  if (attempts.size > 5000) attempts.clear();
  return entry.count > limit;
}
const clientIp = (req: Request) =>
  ((req.headers["x-forwarded-for"] as string) ?? req.ip ?? "unknown").split(",")[0].trim();

/**
 * Best-effort IP → city/country lookup via ipwho.is (free, no key).
 * Never throws and never delays the request by more than ~1.5s.
 */
async function geolocateIp(ip: string): Promise<{ city: string | null; country: string | null } | null> {
  if (!ip || ip === "unknown" || ip === "127.0.0.1" || ip === "::1" || ip.startsWith("10.") || ip.startsWith("192.168.")) {
    return null;
  }
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 1500);
    const res = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}?fields=success,city,country`, {
      signal: ctrl.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = (await res.json()) as { success?: boolean; city?: string; country?: string };
    if (!data.success) return null;
    return { city: data.city ?? null, country: data.country ?? null };
  } catch {
    return null;
  }
}

async function findBySlug(slug: string) {
  const rows = await db
    .select()
    .from(presentationsTable)
    .where(eq(presentationsTable.slug, normalizeSlug(slug)))
    .limit(1);
  return rows[0] ?? null;
}

async function findUnlockedProposal(slug: string, password: string) {
  const presentation = await findBySlug(slug);
  if (
    !presentation ||
    presentation.deckType !== "proposal" ||
    presentation.componentKey !== "proposal" ||
    !safeEqual(password.trim(), presentation.password)
  ) {
    return null;
  }
  return presentation;
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character] ?? character);
}

const proposalAccessSchema = z.object({
  password: z.string().min(1).max(200),
});

const addressLookupSchema = proposalAccessSchema.extend({
  query: z.string().trim().min(3).max(200),
  language: z.enum(["en", "es"]).optional(),
});

const pilotConfirmationSchema = proposalAccessSchema.extend({
  contactName: z.string().trim().min(2).max(160),
  deliveryAddress: z.string().trim().min(6).max(500),
  phone: z.string().trim().regex(/^\+[1-9]\d{6,14}$/, "Enter a valid international telephone number."),
  language: z.enum(["en", "es"]),
});

// ── Public: presentation meta (no password required) ────────────────
router.get("/presentations/:slug/meta", async (req, res) => {
  const p = await findBySlug(req.params.slug);
  if (!p) return res.status(404).json({ exists: false });
  return res.json({
    exists: true,
    title: p.title,
    componentKey: p.componentKey,
    language: p.language ?? "en",
    // Pilot config — safe to expose (not sensitive; password still gates the deck)
    deckType: p.deckType ?? "custom",
    customerName: p.customerName ?? null,
    commodity: p.commodity ?? null,
    industry: p.industry ?? null,
    accountManagerName: p.accountManagerName ?? null,
    logoUrl: p.logoUrl ?? null,
    coverImageUrl: p.coverImageUrl ?? null,
    deviceCount: p.deviceCount ?? 5,
    focusMode: p.focusMode ?? "air",
  });
});

// ── Public: unlock with password (logs an open on success) ──────────
const unlockSchema = z.object({
  password: z.string().min(1).max(200),
  revisit: z.boolean().optional(),
});

router.post("/presentations/:slug/unlock", async (req, res) => {
  const parsed = unlockSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ ok: false, error: "Invalid request" });

  if (rateLimited(`unlock:${clientIp(req)}`)) {
    return res.status(429).json({ ok: false, error: "Too many attempts. Try again later." });
  }

  const p = await findBySlug(req.params.slug);
  if (!p) return res.status(404).json({ ok: false, error: "Not found" });

  if (!safeEqual(parsed.data.password.trim(), p.password)) {
    return res.status(401).json({ ok: false, error: "Incorrect password" });
  }

  if (parsed.data.revisit) {
    return res.json({ ok: true, title: p.title, componentKey: p.componentKey });
  }

  const ip = clientIp(req);
  const geo = await geolocateIp(ip);
  const headerCountry =
    (req.headers["cf-ipcountry"] as string | undefined) ??
    (req.headers["x-country-code"] as string | undefined) ??
    null;

  await db.insert(presentationViewsTable).values({
    presentationId: p.id,
    ip: ip === "unknown" ? null : ip,
    city: geo?.city ?? null,
    country: geo?.country ?? (headerCountry ? headerCountry.toUpperCase() : null),
    userAgent: (req.headers["user-agent"] ?? "").toString().slice(0, 500) || null,
  });

  return res.json({ ok: true, title: p.title, componentKey: p.componentKey });
});

// ── Public: Google Places suggestions (requires the presentation access code) ─
router.post("/presentations/:slug/address-suggestions", async (req, res) => {
  const parsed = addressLookupSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ ok: false, error: "Invalid address search" });
  if (rateLimited(`address:${clientIp(req)}`, 80, 10 * 60 * 1000)) {
    return res.status(429).json({ ok: false, error: "Too many address searches. Try again shortly." });
  }
  const presentation = await findUnlockedProposal(req.params.slug, parsed.data.password);
  if (!presentation) return res.status(401).json({ ok: false, error: "Presentation access is required" });

  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey) return res.status(503).json({ ok: false, error: "Address lookup is unavailable" });

  try {
    const response = await fetch("https://places.googleapis.com/v1/places:autocomplete", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": "suggestions.placePrediction.text.text",
      },
      body: JSON.stringify({
        input: parsed.data.query,
        languageCode: parsed.data.language === "es" ? "es" : "en",
      }),
    });
    if (!response.ok) {
      req.log.warn({ status: response.status, presentationId: presentation.id }, "Address lookup was rejected");
      return res.status(502).json({ ok: false, error: "Address lookup is temporarily unavailable" });
    }
    const data = (await response.json()) as {
      suggestions?: Array<{ placePrediction?: { text?: { text?: string } } }>;
    };
    const suggestions = (data.suggestions ?? [])
      .map((item) => item.placePrediction?.text?.text?.trim())
      .filter((item): item is string => Boolean(item))
      .slice(0, 5);
    return res.json({ ok: true, suggestions });
  } catch (error) {
    req.log.warn({ err: error, presentationId: presentation.id }, "Address lookup failed");
    return res.status(502).json({ ok: false, error: "Address lookup is temporarily unavailable" });
  }
});

// ── Public: customer confirms a pilot (private data only) ─────────────────────
router.post("/presentations/:slug/confirm-pilot", async (req, res) => {
  const parsed = pilotConfirmationSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ ok: false, error: "Please complete all required fields." });
  if (rateLimited(`pilot-confirmation:${clientIp(req)}`, 8, 60 * 60 * 1000)) {
    return res.status(429).json({ ok: false, error: "Too many attempts. Please contact Suply for help." });
  }
  const presentation = await findUnlockedProposal(req.params.slug, parsed.data.password);
  if (!presentation) return res.status(401).json({ ok: false, error: "Presentation access is required" });

  const [confirmation] = await db
    .insert(proposalPilotConfirmationsTable)
    .values({
      presentationId: presentation.id,
      contactName: parsed.data.contactName,
      deliveryAddress: parsed.data.deliveryAddress,
      phone: parsed.data.phone,
      language: parsed.data.language,
    })
    .onConflictDoNothing({ target: proposalPilotConfirmationsTable.presentationId })
    .returning();

  if (!confirmation) {
    return res.json({ ok: true, alreadyConfirmed: true, notificationStatus: "sent" });
  }

  let notificationStatus = "failed";
  try {
    const copy = parsed.data.language === "es"
      ? {
          subject: `Piloto confirmado: ${presentation.customerName ?? presentation.title}`,
          heading: "Un cliente confirmó un piloto Suply",
          deviceLabel: "Dispositivos acordados",
        }
      : {
          subject: `Pilot confirmed: ${presentation.customerName ?? presentation.title}`,
          heading: "A customer has confirmed a Suply pilot",
          deviceLabel: "Agreed devices",
        };
    const response = await new ReplitConnectors().proxy("resend", "/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "Suply <hello@suply.ai>",
        to: ["simon@suply.ai", "barry@suply.ai"],
        subject: copy.subject,
        html: `<h2>${copy.heading}</h2>
<p><strong>Customer:</strong> ${escapeHtml(presentation.customerName ?? presentation.title)}</p>
<p><strong>${copy.deviceLabel}:</strong> ${presentation.deviceCount ?? 5}</p>
<p><strong>Contact:</strong> ${escapeHtml(confirmation.contactName)}</p>
<p><strong>Telephone:</strong> ${escapeHtml(confirmation.phone)}</p>
<p><strong>Delivery address:</strong><br>${escapeHtml(confirmation.deliveryAddress).replace(/\n/g, "<br>")}</p>
<p>Review the confirmation in Suply Presentations before preparing the operational pilot deck and shipment.</p>`,
      }),
    });
    if (!response.ok) throw new Error(`Resend responded with ${response.status}`);
    const payload = (await response.json()) as { id?: string };
    notificationStatus = "sent";
    await db
      .update(proposalPilotConfirmationsTable)
      .set({ notificationStatus, notificationMessageId: payload.id ?? null })
      .where(eq(proposalPilotConfirmationsTable.id, confirmation.id));
  } catch (error) {
    req.log.error({ err: error, presentationId: presentation.id }, "Pilot confirmation notification failed");
    await db
      .update(proposalPilotConfirmationsTable)
      .set({ notificationStatus })
      .where(eq(proposalPilotConfirmationsTable.id, confirmation.id));
  }

  return res.json({ ok: true, alreadyConfirmed: false, notificationStatus });
});

// ── Admin: file upload ───────────────────────────────────────────────
const uploadsDir = path.join(process.cwd(), "uploads");
try { mkdirSync(uploadsDir, { recursive: true }); } catch { /* ok */ }

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || ".png";
    cb(null, `${randomUUID()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith("image/")) return cb(null, true);
    cb(new Error("Images only"));
  },
});

router.post(
  "/presentations/admin/upload",
  requireTeamMember,
  (req: Request, res: Response, next: NextFunction) => {
    upload.single("file")(req, res, (err) => {
      if (err) {
        res.status(400).json({ error: err instanceof Error ? err.message : "Upload error" });
        return;
      }
      next();
    });
  },
  (req: Request, res: Response) => {
    if (!req.file) return res.status(400).json({ error: "No file provided" });
    const url = `/api/uploads/${req.file.filename}`;
    return res.json({ url });
  },
);

// ── Admin: list with open stats ──────────────────────────────────────
router.get("/presentations/admin/list", requireTeamMember, async (_req, res) => {
  const rows = await db
    .select({
      id: presentationsTable.id,
      slug: presentationsTable.slug,
      title: presentationsTable.title,
      password: presentationsTable.password,
      componentKey: presentationsTable.componentKey,
      language: presentationsTable.language,
      deckType: presentationsTable.deckType,
      customerName: presentationsTable.customerName,
      commodity: presentationsTable.commodity,
      industry: presentationsTable.industry,
      accountManagerName: presentationsTable.accountManagerName,
      dhlTrackingNumber: presentationsTable.dhlTrackingNumber,
      logoUrl: presentationsTable.logoUrl,
      coverImageUrl: presentationsTable.coverImageUrl,
      deviceCount: presentationsTable.deviceCount,
      focusMode: presentationsTable.focusMode,
      createdAt: presentationsTable.createdAt,
      linkedPilotId: pilotsTable.id,
      pilotConfirmedAt: proposalPilotConfirmationsTable.confirmedAt,
      pilotConfirmationNotificationStatus: proposalPilotConfirmationsTable.notificationStatus,
      openCount: sql<number>`count(${presentationViewsTable.id})::int`,
      lastOpenedAt: sql<string | null>`max(${presentationViewsTable.openedAt})`,
    })
    .from(presentationsTable)
    .leftJoin(
      presentationViewsTable,
      eq(presentationViewsTable.presentationId, presentationsTable.id),
    )
    .leftJoin(pilotsTable, eq(pilotsTable.presentationId, presentationsTable.id))
    .leftJoin(
      proposalPilotConfirmationsTable,
      eq(proposalPilotConfirmationsTable.presentationId, presentationsTable.id),
    )
    .groupBy(presentationsTable.id, pilotsTable.id, proposalPilotConfirmationsTable.id)
    .orderBy(desc(presentationsTable.createdAt));
  return res.json({ presentations: rows });
});

// ── Internal: lightweight deck choices for pilot command ──────────────
router.get("/internal/presentations/options", requireTeamMember, async (_req, res) => {
  const presentations = await db
    .select({
      id: presentationsTable.id,
      slug: presentationsTable.slug,
      title: presentationsTable.title,
      password: presentationsTable.password,
      language: presentationsTable.language,
      customerName: presentationsTable.customerName,
      commodity: presentationsTable.commodity,
      accountManagerName: presentationsTable.accountManagerName,
      dhlTrackingNumber: presentationsTable.dhlTrackingNumber,
      deviceCount: presentationsTable.deviceCount,
      focusMode: presentationsTable.focusMode,
      componentKey: presentationsTable.componentKey,
      deckType: presentationsTable.deckType,
    })
    .from(presentationsTable)
    .orderBy(desc(presentationsTable.createdAt));
  return res.json({ presentations });
});

// ── Admin: recent opens for one presentation ─────────────────────────
router.get("/presentations/admin/:id/views", requireTeamMember, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: "Invalid id" });
  const views = await db
    .select()
    .from(presentationViewsTable)
    .where(eq(presentationViewsTable.presentationId, id))
    .orderBy(desc(presentationViewsTable.openedAt))
    .limit(100);
  return res.json({ views });
});

// ── Admin: private customer confirmation details ──────────────────────────────
router.get("/presentations/admin/:id/pilot-confirmation", requireTeamMember, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: "Invalid id" });
  const [confirmation] = await db
    .select({
      contactName: proposalPilotConfirmationsTable.contactName,
      deliveryAddress: proposalPilotConfirmationsTable.deliveryAddress,
      phone: proposalPilotConfirmationsTable.phone,
      language: proposalPilotConfirmationsTable.language,
      confirmedAt: proposalPilotConfirmationsTable.confirmedAt,
      notificationStatus: proposalPilotConfirmationsTable.notificationStatus,
    })
    .from(proposalPilotConfirmationsTable)
    .where(eq(proposalPilotConfirmationsTable.presentationId, id))
    .limit(1);
  if (!confirmation) return res.status(404).json({ error: "No pilot confirmation found" });
  return res.json({ confirmation });
});

// ── Admin: create / update / delete ──────────────────────────────────
const upsertSchema = z.object({
  slug: z
    .string()
    .min(1)
    .max(80)
    .regex(/^[a-zA-Z0-9-]+$/, "Slug can only contain letters, numbers and dashes"),
  title: z.string().min(1).max(200),
  password: z.string().min(1).max(200).default("1471"),
  componentKey: z.string().min(1).max(100),
  language: z.string().optional(),
  deckType: z.string().optional(),
  customerName: z.string().max(200).nullable().optional(),
  commodity: z.enum(commodityCodes).nullable().optional(),
  accountManagerName: z.string().trim().min(1).max(120).nullable().optional(),
  dhlTrackingNumber: z.string().trim().min(1).max(100).nullable().optional(),
  logoUrl: z.string().max(600).nullable().optional(),
  coverImageUrl: z.string().max(600).nullable().optional(),
  deviceCount: z.number().int().min(1).max(9999).nullable().optional(),
  focusMode: z.enum(["air", "sea", "road"]).nullable().optional(),
});

router.post("/presentations/admin/create", requireTeamMember, async (req, res) => {
  const parsed = upsertSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid" });
  if (parsed.data.deckType === "proposal" && parsed.data.commodity !== "flowers") {
    return res.status(400).json({ error: "Select Flowers as the commodity for this proposal." });
  }
  const slug = normalizeSlug(parsed.data.slug);
  const existing = await findBySlug(slug);
  if (existing) return res.status(409).json({ error: "That URL is already in use" });
  const [row] = await db
    .insert(presentationsTable)
    .values({ ...parsed.data, slug })
    .returning();
  return res.json({ presentation: row });
});

router.patch("/presentations/admin/:id", requireTeamMember, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: "Invalid id" });
  const parsed = upsertSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid" });
  const [current] = await db
    .select()
    .from(presentationsTable)
    .where(eq(presentationsTable.id, id))
    .limit(1);
  if (!current) return res.status(404).json({ error: "Not found" });
  const resultingDeckType = parsed.data.deckType ?? current.deckType;
  const resultingCommodity =
    parsed.data.commodity === undefined ? current.commodity : parsed.data.commodity;
  const isBeingConvertedToProposal =
    current.deckType !== "proposal" && resultingDeckType === "proposal";
  const isInvalidatingFlowersProposal =
    current.deckType === "proposal" &&
    current.commodity === "flowers" &&
    resultingDeckType === "proposal" &&
    resultingCommodity !== "flowers";
  if (
    (isBeingConvertedToProposal && resultingCommodity !== "flowers") ||
    isInvalidatingFlowersProposal
  ) {
    return res.status(400).json({
      error: "Flowers proposals must keep Flowers selected as their commodity.",
    });
  }
  const pilotOwnedFields = [
    "customerName",
    "commodity",
    "language",
    "accountManagerName",
    "dhlTrackingNumber",
    "deviceCount",
    "focusMode",
    "componentKey",
    "deckType",
  ] as const;
  const changesPilotOwnedField = pilotOwnedFields.some(
    (field) => parsed.data[field] !== undefined && parsed.data[field] !== current[field],
  );
  if (changesPilotOwnedField) {
    const [linkedPilot] = await db
      .select({ id: pilotsTable.id })
      .from(pilotsTable)
      .where(eq(pilotsTable.presentationId, id))
      .limit(1);
    if (linkedPilot) {
      return res.status(409).json({
        error: "This presentation is linked to a pilot. Update its pilot configuration in Pilot command.",
      });
    }
  }
  const patch = { ...parsed.data };
  if (patch.slug) {
    patch.slug = normalizeSlug(patch.slug);
    const existing = await findBySlug(patch.slug);
    if (existing && existing.id !== id) return res.status(409).json({ error: "That URL is already in use" });
  }
  const [row] = await db
    .update(presentationsTable)
    .set(patch)
    .where(eq(presentationsTable.id, id))
    .returning();
  if (!row) return res.status(404).json({ error: "Not found" });
  return res.json({ presentation: row });
});

router.delete("/presentations/admin/:id", requireTeamAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: "Invalid id" });
  await db.delete(presentationsTable).where(eq(presentationsTable.id, id));
  return res.json({ ok: true });
});

export default router;
