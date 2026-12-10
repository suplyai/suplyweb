import { Router, type IRouter, type Request, type Response } from "express";
import { asc, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@workspace/db";
import { internalTeamMembersTable } from "@workspace/db/schema";
import {
  currentTeamMember,
  requireTeamAdmin,
  requireTeamMember,
} from "../middlewares/teamAuth";

const router: IRouter = Router();

const memberSchema = z.object({
  email: z.string().trim().email().max(320).transform((email) => email.toLowerCase()),
  role: z.enum(["admin", "member"]).default("member"),
});

const memberPatchSchema = z.object({
  role: z.enum(["admin", "member"]).optional(),
  active: z.boolean().optional(),
});

router.get("/internal/session", requireTeamMember, async (_req: Request, res: Response): Promise<void> => {
  const member = currentTeamMember(res);
  const [updated] = await db
    .update(internalTeamMembersTable)
    .set({ lastSignedInAt: new Date() })
    .where(eq(internalTeamMembersTable.id, member.id))
    .returning();
  res.json({
    member: {
      id: updated?.id ?? member.id,
      email: updated?.email ?? member.email,
      role: updated?.role ?? member.role,
      active: updated?.active ?? member.active,
    },
  });
});

router.get("/internal/team-members", requireTeamAdmin, async (_req: Request, res: Response): Promise<void> => {
  const members = await db
    .select({
      id: internalTeamMembersTable.id,
      email: internalTeamMembersTable.email,
      role: internalTeamMembersTable.role,
      active: internalTeamMembersTable.active,
      createdAt: internalTeamMembersTable.createdAt,
      lastSignedInAt: internalTeamMembersTable.lastSignedInAt,
    })
    .from(internalTeamMembersTable)
    .orderBy(asc(internalTeamMembersTable.email));
  res.json({ members });
});

router.post("/internal/team-members", requireTeamAdmin, async (req: Request, res: Response): Promise<void> => {
  const parsed = memberSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Enter a valid work email and role." });
    return;
  }
  const [existing] = await db
    .select({ id: internalTeamMembersTable.id })
    .from(internalTeamMembersTable)
    .where(eq(internalTeamMembersTable.email, parsed.data.email))
    .limit(1);
  if (existing) {
    res.status(409).json({ error: "This email already has team access." });
    return;
  }
  const [member] = await db
    .insert(internalTeamMembersTable)
    .values({ ...parsed.data, active: true })
    .returning();
  res.status(201).json({ member });
});

router.patch("/internal/team-members/:id", requireTeamAdmin, async (req: Request, res: Response): Promise<void> => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ error: "Invalid team member." });
    return;
  }
  const parsed = memberPatchSchema.safeParse(req.body);
  if (!parsed.success || Object.keys(parsed.data).length === 0) {
    res.status(400).json({ error: "Choose a valid access change." });
    return;
  }

  const actingMember = currentTeamMember(res);
  const outcome = await db.transaction(async (tx) => {
    // Serialize access changes so concurrent admins cannot both remove the
    // final active administrator.
    await tx.execute(sql`SELECT pg_advisory_xact_lock(92024031)`);

    const [target] = await tx
      .select()
      .from(internalTeamMembersTable)
      .where(eq(internalTeamMembersTable.id, id))
      .limit(1);
    if (!target) return { status: 404, error: "Team member not found." } as const;

    if (target.id === actingMember.id && parsed.data.active === false) {
      return { status: 400, error: "You cannot remove your own access." } as const;
    }

    const removesAdminAccess =
      target.role === "admin" &&
      target.active &&
      (parsed.data.role === "member" || parsed.data.active === false);
    if (removesAdminAccess) {
      const activeAdmins = await tx
        .select({ id: internalTeamMembersTable.id })
        .from(internalTeamMembersTable)
        .where(
          sql`${internalTeamMembersTable.role} = 'admin' AND ${internalTeamMembersTable.active} = true`,
        );
      if (activeAdmins.length <= 1) {
        return { status: 400, error: "Keep at least one active administrator." } as const;
      }
    }

    const [member] = await tx
      .update(internalTeamMembersTable)
      .set(parsed.data)
      .where(eq(internalTeamMembersTable.id, id))
      .returning();
    return { status: 200, member } as const;
  });

  if ("error" in outcome) {
    res.status(outcome.status).json({ error: outcome.error });
    return;
  }
  res.json({ member: outcome.member });
});

export default router;