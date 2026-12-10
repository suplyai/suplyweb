import { randomBytes } from "node:crypto";
import { Router, type IRouter } from "express";
import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import {
  db,
  pilotActivitiesTable,
  pilotContactsTable,
  pilotsTable,
  presentationsTable,
  proposalPilotConfirmationsTable,
  type Pilot,
  type PilotContact,
  type PilotStage,
} from "@workspace/db";
import { commodityCodes } from "@workspace/api-zod";
import { z } from "zod";
import { currentTeamMember, requireTeamAdmin, requireTeamMember } from "../middlewares/teamAuth";

const router: IRouter = Router();

const stages: PilotStage[] = ["agreed", "setup", "materials_ready", "email_sent", "live"];

const optionalText = (max: number) => z.string().trim().max(max).nullable().optional();
const optionalDate = z
  .union([z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD"), z.literal("")])
  .transform((value) => value || null)
  .nullable()
  .optional();

const createPilotSchema = z.object({
  companyName: z.string().trim().min(1).max(200),
  website: optionalText(400),
  commodity: z.enum(commodityCodes).default("flowers"),
  location: optionalText(160),
  agreementDate: optionalDate,
  internalOwner: z.string().trim().min(1).max(120),
  notes: optionalText(5000),
  language: z.enum(["en", "es"]).optional(),
  deviceFamily: z.enum(["echo", "pulse"]).nullable().optional(),
  shipmentMode: z.enum(["air", "ocean"]).nullable().optional(),
  deviceCount: z.number().int().min(1).max(9999).nullable().optional(),
  accountManagerName: optionalText(120),
  dhlTrackingNumber: optionalText(100),
});

const updatePilotSchema = createPilotSchema
  .omit({ companyName: true, internalOwner: true })
  .extend({
    companyName: z.string().trim().min(1).max(200).optional(),
    internalOwner: z.string().trim().min(1).max(120).optional(),
    commodity: z.enum(commodityCodes).optional(),
    deviceFamily: z.enum(["echo", "pulse"]).nullable().optional(),
    shipmentMode: z.enum(["air", "ocean"]).nullable().optional(),
    deviceCount: z.number().int().min(1).max(9999).nullable().optional(),
    accountManagerName: optionalText(120),
    dhlTrackingNumber: optionalText(100),
  });

const contactSchema = z.object({
  name: z.string().trim().min(1).max(160),
  role: optionalText(160),
  email: z.string().trim().email().max(320).nullable().optional(),
  phone: optionalText(80),
  isPrimary: z.boolean().optional(),
});

const noteSchema = z.object({
  note: z.string().trim().min(1).max(4000),
});

const completionSchema = z.object({
  stage: z.enum(["setup", "materials_ready", "email_sent", "live"]).optional(),
  note: optionalText(2000),
});

const presentationSchema = z
  .object({
    presentationId: z.number().int().positive().optional(),
    create: z.boolean().optional(),
  })
  .refine((value) => Boolean(value.presentationId) !== Boolean(value.create), {
    message: "Choose an existing presentation or create a new one.",
  });

const proposalToPilotSchema = z.object({
  proposalPresentationId: z.number().int().positive(),
  deviceFamily: z.enum(["echo", "pulse"]),
  shipmentMode: z.enum(["air", "ocean"]),
  deviceCount: z.number().int().min(1).max(9999).default(5),
  internalOwner: z.string().trim().min(1).max(120),
});

const welcomeEmailSchema = z.object({
  language: z.enum(["en", "es"]).optional(),
  dhlTrackingNumber: optionalText(100),
  sentAt: z.string().datetime().nullable().optional(),
});

function asNullable(value: string | null | undefined): string | null | undefined {
  if (value === undefined) return undefined;
  return value?.trim() ? value.trim() : null;
}

function parsePilotId(raw: string | string[] | undefined): number | null {
  if (typeof raw !== "string") return null;
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function nextStage(stage: PilotStage): PilotStage | null {
  const index = stages.indexOf(stage);
  return stages[index + 1] ?? null;
}

function focusModeForShipment(shipmentMode: string | null): "air" | "sea" | undefined {
  if (shipmentMode === "air") return "air";
  if (shipmentMode === "ocean") return "sea";
  return undefined;
}

function componentForDeviceFamily(deviceFamily: string | null): "echo-pilot" | "pulse-pilot" | undefined {
  if (deviceFamily === "echo") return "echo-pilot";
  if (deviceFamily === "pulse") return "pulse-pilot";
  return undefined;
}

async function getPilotRow(id: number): Promise<Pilot | null> {
  const [pilot] = await db.select().from(pilotsTable).where(eq(pilotsTable.id, id)).limit(1);
  return pilot ?? null;
}

async function getPilotDetail(id: number) {
  const pilot = await getPilotRow(id);
  if (!pilot) return null;

  const contacts = await db
    .select()
    .from(pilotContactsTable)
    .where(eq(pilotContactsTable.pilotId, id))
    .orderBy(desc(pilotContactsTable.isPrimary), asc(pilotContactsTable.createdAt));
  const activities = await db
    .select()
    .from(pilotActivitiesTable)
    .where(eq(pilotActivitiesTable.pilotId, id))
    .orderBy(desc(pilotActivitiesTable.occurredAt), desc(pilotActivitiesTable.id));
  const presentation = pilot.presentationId
    ? (
        await db
          .select()
          .from(presentationsTable)
          .where(eq(presentationsTable.id, pilot.presentationId))
          .limit(1)
      )[0] ?? null
    : null;

  return {
    ...pilot,
    contacts,
    primaryContact: contacts.find((contact) => contact.isPrimary) ?? null,
    presentation,
    activities,
  };
}

async function getPilotSummaries() {
  const pilots = await db.select().from(pilotsTable).orderBy(desc(pilotsTable.updatedAt));
  if (pilots.length === 0) return [];

  const pilotIds = pilots.map((pilot) => pilot.id);
  const contacts = await db
    .select()
    .from(pilotContactsTable)
    .where(and(inArray(pilotContactsTable.pilotId, pilotIds), eq(pilotContactsTable.isPrimary, true)));
  const presentationIds = pilots.flatMap((pilot) => (pilot.presentationId ? [pilot.presentationId] : []));
  const presentations = presentationIds.length
    ? await db.select().from(presentationsTable).where(inArray(presentationsTable.id, presentationIds))
    : [];
  const contactsByPilot = new Map(contacts.map((contact) => [contact.pilotId, contact]));
  const presentationsById = new Map(presentations.map((presentation) => [presentation.id, presentation]));

  return pilots.map((pilot) => ({
    ...pilot,
    primaryContact: contactsByPilot.get(pilot.id) ?? null,
    presentation: pilot.presentationId ? presentationsById.get(pilot.presentationId) ?? null : null,
  }));
}

async function addActivity(
  pilotId: number,
  actorEmail: string,
  type: string,
  options: { stage?: PilotStage; note?: string | null } = {},
) {
  const [activity] = await db
    .insert(pilotActivitiesTable)
    .values({
      pilotId,
      actorEmail,
      type,
      stage: options.stage ?? null,
      note: options.note?.trim() || null,
    })
    .returning();
  return activity;
}

async function syncLinkedPresentation(pilot: Pilot) {
  if (!pilot.presentationId) return;
  const [presentation] = await db
    .select()
    .from(presentationsTable)
    .where(eq(presentationsTable.id, pilot.presentationId))
    .limit(1);
  if (!presentation) return;

  await db
    .update(presentationsTable)
    .set({
      customerName: pilot.companyName,
      commodity: pilot.commodity,
      language: pilot.language,
      accountManagerName: pilot.accountManagerName,
      dhlTrackingNumber: pilot.dhlTrackingNumber,
      deviceCount: pilot.deviceCount,
      focusMode: focusModeForShipment(pilot.shipmentMode) ?? presentation.focusMode,
      componentKey: componentForDeviceFamily(pilot.deviceFamily) ?? presentation.componentKey,
      deckType: pilot.deviceFamily ? "pilot" : presentation.deckType,
    })
    .where(eq(presentationsTable.id, presentation.id));
}

async function setPrimaryContact(pilotId: number, contactId: number) {
  await db.transaction(async (tx) => {
    await tx.execute(sql`SELECT pg_advisory_xact_lock(${pilotId})`);
    await tx
      .update(pilotContactsTable)
      .set({ isPrimary: false })
      .where(eq(pilotContactsTable.pilotId, pilotId));
    await tx
      .update(pilotContactsTable)
      .set({ isPrimary: true })
      .where(and(eq(pilotContactsTable.id, contactId), eq(pilotContactsTable.pilotId, pilotId)));
  });
}

function completionError(pilot: Pilot, contacts: PilotContact[], targetStage: PilotStage): string | null {
  const primaryContact = contacts.find((contact) => contact.isPrimary);
  if (targetStage === "setup") {
    return primaryContact ? null : "Choose a primary customer contact before completing pilot setup.";
  }
  if (targetStage === "materials_ready") {
    if (!pilot.deviceFamily || !pilot.shipmentMode || !pilot.deviceCount || !pilot.accountManagerName) {
      return "Add device family, shipment mode, device count, and account manager before preparing materials.";
    }
    if (!pilot.presentationId || !pilot.welcomeEmailPreparedAt) {
      return "Link a presentation and prepare the welcome email before marking materials ready.";
    }
  }
  if (targetStage === "email_sent" && !pilot.welcomeEmailSentAt) {
    return "Record the manual welcome-email sent date before completing this stage.";
  }
  return null;
}

// ── Internal pilot command ───────────────────────────────────────────
router.get("/internal/pilots", requireTeamMember, async (_req, res) => {
  return res.json({ pilots: await getPilotSummaries() });
});

router.post("/internal/pilots", requireTeamMember, async (req, res) => {
  const parsed = createPilotSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid pilot" });

  const member = currentTeamMember(res);
  const [pilot] = await db
    .insert(pilotsTable)
    .values({
      ...parsed.data,
      website: asNullable(parsed.data.website),
      location: asNullable(parsed.data.location),
      notes: asNullable(parsed.data.notes),
      agreementDate: parsed.data.agreementDate ?? null,
      language: parsed.data.language ?? "en",
    })
    .returning();
  await addActivity(pilot.id, member.email, "pilot_created", { stage: "agreed" });
  return res.status(201).json({ pilot: await getPilotDetail(pilot.id) });
});

router.post("/internal/pilots/from-proposal", requireTeamMember, async (req, res) => {
  const parsed = proposalToPilotSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid pilot handoff" });
  }
  if (parsed.data.deviceFamily === "pulse" && parsed.data.shipmentMode !== "ocean") {
    return res.status(400).json({ error: "Pulse pilots use ocean freight." });
  }

  const [proposal] = await db
    .select()
    .from(presentationsTable)
    .where(eq(presentationsTable.id, parsed.data.proposalPresentationId))
    .limit(1);
  if (!proposal || proposal.deckType !== "proposal" || proposal.componentKey !== "proposal") {
    return res.status(404).json({ error: "Proposal deck not found." });
  }
  const [confirmation] = await db
    .select()
    .from(proposalPilotConfirmationsTable)
    .where(eq(proposalPilotConfirmationsTable.presentationId, proposal.id))
    .limit(1);
  if (!confirmation) {
    return res.status(409).json({
      error: "Wait for the customer to confirm this pilot before creating its operational deck.",
    });
  }

  const [existingPilot] = await db
    .select({ id: pilotsTable.id })
    .from(pilotsTable)
    .where(eq(pilotsTable.proposalPresentationId, proposal.id))
    .limit(1);
  if (existingPilot) {
    return res.status(409).json({ error: "This proposal already has a pilot handoff." });
  }
  if (proposal.commodity !== "flowers") {
    return res.status(409).json({
      error: "Classify this historical proposal as Flowers before creating its pilot handoff.",
    });
  }
  const commodity = proposal.commodity;

  const slugBase =
    proposal.customerName
      ?.toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 54) || "pilot";
  const deviceLabel = parsed.data.deviceFamily === "echo" ? "Echo" : "Pulse";
  const [pilot, presentation] = await db.transaction(async (tx) => {
    const [createdPresentation] = await tx
      .insert(presentationsTable)
      .values({
        slug: `${slugBase}-pilot-${randomBytes(3).toString("hex")}`,
        title:
          proposal.language === "es"
            ? `Suply × ${proposal.customerName ?? "Cliente"} — Su piloto Suply`
            : `Suply × ${proposal.customerName ?? "Customer"} — Your Suply pilot`,
        password: randomBytes(4).toString("hex").toUpperCase(),
        componentKey: parsed.data.deviceFamily === "echo" ? "echo-pilot" : "pulse-pilot",
        deckType: "pilot",
        language: proposal.language,
        customerName: proposal.customerName,
        commodity,
        accountManagerName: proposal.accountManagerName,
        logoUrl: proposal.logoUrl,
        coverImageUrl: proposal.coverImageUrl,
        deviceCount: parsed.data.deviceCount,
        focusMode: parsed.data.shipmentMode === "ocean" ? "sea" : "air",
      })
      .returning();
    const [createdPilot] = await tx
      .insert(pilotsTable)
      .values({
        companyName: proposal.customerName ?? proposal.title,
        commodity,
        location: confirmation.deliveryAddress,
        internalOwner: parsed.data.internalOwner,
        currentStage: "agreed",
        deviceFamily: parsed.data.deviceFamily,
        shipmentMode: parsed.data.shipmentMode,
        deviceCount: parsed.data.deviceCount,
        accountManagerName: proposal.accountManagerName,
        language: proposal.language === "es" ? "es" : "en",
        proposalPresentationId: proposal.id,
        presentationId: createdPresentation.id,
      })
      .returning();
    await tx.insert(pilotContactsTable).values({
      pilotId: createdPilot.id,
      name: confirmation.contactName,
      phone: confirmation.phone,
      isPrimary: true,
    });
    return [createdPilot, createdPresentation];
  });
  await addActivity(pilot.id, currentTeamMember(res).email, "pilot_created_from_proposal", {
    stage: "agreed",
    note: `${deviceLabel} pilot deck created from ${proposal.title}.`,
  });
  return res.status(201).json({ pilot: await getPilotDetail(pilot.id), presentation });
});

router.get("/internal/pilots/:id", requireTeamMember, async (req, res) => {
  const id = parsePilotId(req.params.id);
  if (!id) return res.status(400).json({ error: "Invalid pilot id" });
  const pilot = await getPilotDetail(id);
  if (!pilot) return res.status(404).json({ error: "Pilot not found" });
  return res.json({ pilot });
});

router.patch("/internal/pilots/:id", requireTeamMember, async (req, res) => {
  const id = parsePilotId(req.params.id);
  if (!id) return res.status(400).json({ error: "Invalid pilot id" });
  const parsed = updatePilotSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid pilot update" });
  if (Object.keys(parsed.data).length === 0) return res.status(400).json({ error: "No changes provided" });

  const patch = {
    ...parsed.data,
    website: asNullable(parsed.data.website),
    location: asNullable(parsed.data.location),
    notes: asNullable(parsed.data.notes),
    accountManagerName: asNullable(parsed.data.accountManagerName),
    dhlTrackingNumber: asNullable(parsed.data.dhlTrackingNumber),
  };
  const [pilot] = await db.update(pilotsTable).set(patch).where(eq(pilotsTable.id, id)).returning();
  if (!pilot) return res.status(404).json({ error: "Pilot not found" });
  await syncLinkedPresentation(pilot);
  return res.json({ pilot: await getPilotDetail(id) });
});

router.delete("/internal/pilots/:id", requireTeamAdmin, async (req, res) => {
  const id = parsePilotId(req.params.id);
  if (!id) return res.status(400).json({ error: "Invalid pilot id" });

  const [deletedPilot] = await db
    .delete(pilotsTable)
    .where(eq(pilotsTable.id, id))
    .returning({ id: pilotsTable.id });

  if (!deletedPilot) return res.status(404).json({ error: "Pilot not found" });
  req.log.info({ pilotId: id }, "Pilot deleted");
  return res.json({ ok: true });
});

router.post("/internal/pilots/:id/contacts", requireTeamMember, async (req, res) => {
  const pilotId = parsePilotId(req.params.id);
  if (!pilotId || !(await getPilotRow(pilotId))) return res.status(404).json({ error: "Pilot not found" });
  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid contact" });

  const contact = await db.transaction(async (tx) => {
    await tx.execute(sql`SELECT pg_advisory_xact_lock(${pilotId})`);
    const existing = await tx
      .select({ id: pilotContactsTable.id })
      .from(pilotContactsTable)
      .where(eq(pilotContactsTable.pilotId, pilotId));
    const isPrimary = parsed.data.isPrimary || existing.length === 0;
    if (isPrimary) {
      await tx
        .update(pilotContactsTable)
        .set({ isPrimary: false })
        .where(eq(pilotContactsTable.pilotId, pilotId));
    }
    const [created] = await tx
      .insert(pilotContactsTable)
      .values({
        pilotId,
        ...parsed.data,
        role: asNullable(parsed.data.role),
        email: asNullable(parsed.data.email),
        phone: asNullable(parsed.data.phone),
        isPrimary,
      })
      .returning();
    return created;
  });
  await addActivity(pilotId, currentTeamMember(res).email, "contact_added", {
    note: `${contact.name} was added as a customer contact.`,
  });
  return res.status(201).json({ contact, pilot: await getPilotDetail(pilotId) });
});

router.patch("/internal/pilots/:id/contacts/:contactId", requireTeamMember, async (req, res) => {
  const pilotId = parsePilotId(req.params.id);
  const contactId = parsePilotId(req.params.contactId);
  if (!pilotId || !contactId) return res.status(400).json({ error: "Invalid contact id" });
  const parsed = contactSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid contact update" });
  if (Object.keys(parsed.data).length === 0) return res.status(400).json({ error: "No changes provided" });
  const [existingContact] = await db
    .select()
    .from(pilotContactsTable)
    .where(and(eq(pilotContactsTable.id, contactId), eq(pilotContactsTable.pilotId, pilotId)))
    .limit(1);
  if (!existingContact) return res.status(404).json({ error: "Contact not found" });
  if (existingContact.isPrimary && parsed.data.isPrimary === false) {
    return res.status(409).json({ error: "Choose another contact as primary before unsetting this one." });
  }

  const { isPrimary, ...contactPatch } = parsed.data;
  const [contact] = await db
    .update(pilotContactsTable)
    .set({
      ...contactPatch,
      role: asNullable(contactPatch.role),
      email: asNullable(contactPatch.email),
      phone: asNullable(contactPatch.phone),
    })
    .where(and(eq(pilotContactsTable.id, contactId), eq(pilotContactsTable.pilotId, pilotId)))
    .returning();
  if (isPrimary) await setPrimaryContact(pilotId, contact.id);
  const updatedContact = isPrimary ? { ...contact, isPrimary: true } : contact;
  await addActivity(pilotId, currentTeamMember(res).email, "contact_updated", {
    note: `${updatedContact.name} was updated.`,
  });
  return res.json({ contact: updatedContact, pilot: await getPilotDetail(pilotId) });
});

router.delete("/internal/pilots/:id/contacts/:contactId", requireTeamMember, async (req, res) => {
  const pilotId = parsePilotId(req.params.id);
  const contactId = parsePilotId(req.params.contactId);
  if (!pilotId || !contactId) return res.status(400).json({ error: "Invalid contact id" });
  const deleted = await db.transaction(async (tx) => {
    await tx.execute(sql`SELECT pg_advisory_xact_lock(${pilotId})`);
    const [removed] = await tx
      .delete(pilotContactsTable)
      .where(and(eq(pilotContactsTable.id, contactId), eq(pilotContactsTable.pilotId, pilotId)))
      .returning();
    if (removed?.isPrimary) {
      const [replacement] = await tx
        .select({ id: pilotContactsTable.id })
        .from(pilotContactsTable)
        .where(eq(pilotContactsTable.pilotId, pilotId))
        .orderBy(asc(pilotContactsTable.createdAt))
        .limit(1);
      if (replacement) {
        await tx
          .update(pilotContactsTable)
          .set({ isPrimary: true })
          .where(eq(pilotContactsTable.id, replacement.id));
      }
    }
    return removed;
  });
  if (!deleted) return res.status(404).json({ error: "Contact not found" });
  await addActivity(pilotId, currentTeamMember(res).email, "contact_removed", {
    note: `${deleted.name} was removed from customer contacts.`,
  });
  return res.json({ pilot: await getPilotDetail(pilotId) });
});

router.post("/internal/pilots/:id/notes", requireTeamMember, async (req, res) => {
  const pilotId = parsePilotId(req.params.id);
  if (!pilotId || !(await getPilotRow(pilotId))) return res.status(404).json({ error: "Pilot not found" });
  const parsed = noteSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid note" });
  const activity = await addActivity(pilotId, currentTeamMember(res).email, "note_added", { note: parsed.data.note });
  return res.status(201).json({ activity });
});

router.post("/internal/pilots/:id/complete-stage", requireTeamMember, async (req, res) => {
  const pilotId = parsePilotId(req.params.id);
  if (!pilotId) return res.status(400).json({ error: "Invalid pilot id" });
  const parsed = completionSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid stage update" });
  const pilot = await getPilotRow(pilotId);
  if (!pilot) return res.status(404).json({ error: "Pilot not found" });

  const current = pilot.currentStage as PilotStage;
  const expected = nextStage(current);
  const target = parsed.data.stage ?? expected;
  if (!expected || target !== expected) {
    return res.status(409).json({ error: "Pilot stages must be completed in order." });
  }
  const contacts = await db
    .select()
    .from(pilotContactsTable)
    .where(eq(pilotContactsTable.pilotId, pilotId));
  const requirementError = completionError(pilot, contacts, target);
  if (requirementError) return res.status(400).json({ error: requirementError });

  const [updated] = await db
    .update(pilotsTable)
    .set({ currentStage: target })
    .where(eq(pilotsTable.id, pilotId))
    .returning();
  const activity = await addActivity(pilotId, currentTeamMember(res).email, "stage_completed", {
    stage: target,
    note: parsed.data.note,
  });
  return res.json({ pilot: await getPilotDetail(updated.id), activity });
});

router.post("/internal/pilots/:id/presentation", requireTeamMember, async (req, res) => {
  const pilotId = parsePilotId(req.params.id);
  if (!pilotId) return res.status(400).json({ error: "Invalid pilot id" });
  const parsed = presentationSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid presentation request" });
  const pilot = await getPilotRow(pilotId);
  if (!pilot) return res.status(404).json({ error: "Pilot not found" });

  let presentation;
  if (parsed.data.presentationId) {
    [presentation] = await db
      .select()
      .from(presentationsTable)
      .where(eq(presentationsTable.id, parsed.data.presentationId))
      .limit(1);
    if (!presentation) return res.status(404).json({ error: "Presentation not found" });
    const expectedComponentKey = componentForDeviceFamily(pilot.deviceFamily);
    if (!expectedComponentKey) {
      return res.status(400).json({ error: "Select Echo or Pulse before linking a presentation." });
    }
    if (presentation.componentKey !== expectedComponentKey) {
      return res.status(409).json({
        error: `This is a ${presentation.componentKey} deck. Select a ${pilot.deviceFamily} deck or update the pilot setup first.`,
      });
    }
    const [alreadyLinked] = await db
      .select({ id: pilotsTable.id })
      .from(pilotsTable)
      .where(and(eq(pilotsTable.presentationId, presentation.id), eq(pilotsTable.id, pilotId)))
      .limit(1);
    if (!alreadyLinked) {
      const [linkedElsewhere] = await db
        .select({ id: pilotsTable.id })
        .from(pilotsTable)
        .where(eq(pilotsTable.presentationId, presentation.id))
        .limit(1);
      if (linkedElsewhere) return res.status(409).json({ error: "This presentation is already linked to another pilot." });
    }

    const [linkedPilot] = await db
      .update(pilotsTable)
      .set({ presentationId: presentation.id })
      .where(eq(pilotsTable.id, pilotId))
      .returning();
    await syncLinkedPresentation(linkedPilot);
  } else {
    if (!pilot.deviceFamily) {
      return res.status(400).json({ error: "Select Echo or Pulse before creating a presentation." });
    }
    const slugBase = pilot.companyName
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 54) || "pilot";
    const slug = `${slugBase}-pilot-${randomBytes(3).toString("hex")}`;
    const [created] = await db
      .insert(presentationsTable)
      .values({
        slug,
        title: `${pilot.companyName} × Suply pilot`,
        password: randomBytes(4).toString("hex").toUpperCase(),
        componentKey: pilot.deviceFamily === "echo" ? "echo-pilot" : "pulse-pilot",
        deckType: "pilot",
        language: pilot.language,
        customerName: pilot.companyName,
        commodity: pilot.commodity,
        accountManagerName: pilot.accountManagerName,
        dhlTrackingNumber: pilot.dhlTrackingNumber,
        deviceCount: pilot.deviceCount,
        focusMode: focusModeForShipment(pilot.shipmentMode) ?? "air",
      })
      .returning();
    presentation = created;
    await db.update(pilotsTable).set({ presentationId: created.id }).where(eq(pilotsTable.id, pilotId));
  }

  await addActivity(pilotId, currentTeamMember(res).email, "presentation_linked");
  return res.json({ pilot: await getPilotDetail(pilotId), presentation });
});

router.post("/internal/pilots/:id/welcome-email", requireTeamMember, async (req, res) => {
  const pilotId = parsePilotId(req.params.id);
  if (!pilotId) return res.status(400).json({ error: "Invalid pilot id" });
  const parsed = welcomeEmailSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid email update" });
  const pilot = await getPilotRow(pilotId);
  if (!pilot) return res.status(404).json({ error: "Pilot not found" });
  if (!pilot.presentationId) return res.status(400).json({ error: "Link a presentation before preparing the welcome email." });

  const sentAt = parsed.data.sentAt ? new Date(parsed.data.sentAt) : null;
  if (sentAt && Number.isNaN(sentAt.valueOf())) return res.status(400).json({ error: "Invalid sent date" });
  const [updated] = await db
    .update(pilotsTable)
    .set({
      language: parsed.data.language ?? pilot.language,
      dhlTrackingNumber:
        parsed.data.dhlTrackingNumber === undefined
          ? pilot.dhlTrackingNumber
          : asNullable(parsed.data.dhlTrackingNumber),
      welcomeEmailPreparedAt: pilot.welcomeEmailPreparedAt ?? new Date(),
      welcomeEmailSentAt: sentAt ?? pilot.welcomeEmailSentAt,
    })
    .where(eq(pilotsTable.id, pilotId))
    .returning();
  await syncLinkedPresentation(updated);
  const activity = await addActivity(
    pilotId,
    currentTeamMember(res).email,
    sentAt ? "welcome_email_sent" : "welcome_email_prepared",
  );
  return res.json({ pilot: await getPilotDetail(pilotId), activity });
});

export default router;