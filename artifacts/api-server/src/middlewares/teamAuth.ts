import type { NextFunction, Request, Response } from "express";
import { clerkClient, getAuth } from "@clerk/express";
import { and, eq } from "drizzle-orm";
import { db } from "@workspace/db";
import {
  internalTeamMembersTable,
  type InternalTeamMember,
} from "@workspace/db/schema";

export type TeamRole = "admin" | "member";

export type TeamMemberIdentity = Pick<
  InternalTeamMember,
  "id" | "email" | "role" | "active" | "clerkUserId"
>;

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function initialAdminEmails() {
  return new Set(
    (process.env.SUPLY_INITIAL_ADMIN_EMAILS ?? "")
      .split(",")
      .map(normalizeEmail)
      .filter(Boolean),
  );
}

async function findOrCreateTeamMember(clerkUserId: string): Promise<TeamMemberIdentity | null> {
  const user = await clerkClient.users.getUser(clerkUserId);
  const primaryEmail = user.primaryEmailAddress;
  if (!primaryEmail || primaryEmail.verification?.status !== "verified") {
    return null;
  }
  const email = normalizeEmail(primaryEmail.emailAddress);

  const [byClerkId] = await db
    .select()
    .from(internalTeamMembersTable)
    .where(eq(internalTeamMembersTable.clerkUserId, clerkUserId))
    .limit(1);
  if (byClerkId) {
    // A team identity stays valid only while the current verified Clerk email
    // matches the email that an administrator approved.
    return byClerkId.email === email ? byClerkId : null;
  }

  let [member] = await db
    .select()
    .from(internalTeamMembersTable)
    .where(eq(internalTeamMembersTable.email, email))
    .limit(1);

  if (!member && initialAdminEmails().has(email)) {
    await db
      .insert(internalTeamMembersTable)
      .values({ email, role: "admin", active: true, clerkUserId })
      .onConflictDoNothing({ target: internalTeamMembersTable.email });
    [member] = await db
      .select()
      .from(internalTeamMembersTable)
      .where(eq(internalTeamMembersTable.email, email))
      .limit(1);
  }

  if (!member || (member.clerkUserId && member.clerkUserId !== clerkUserId)) {
    return null;
  }
  if (!member.clerkUserId) {
    const [linkedMember] = await db
      .update(internalTeamMembersTable)
      .set({ clerkUserId })
      .where(eq(internalTeamMembersTable.id, member.id))
      .returning();
    return linkedMember ?? null;
  }

  return member;
}

export async function requireTeamMember(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const { userId } = getAuth(req);
  if (!userId) {
    res.status(401).json({ error: "Sign in is required." });
    return;
  }

  try {
    const member = await findOrCreateTeamMember(userId);
    if (!member || !member.active) {
      if (!member && initialAdminEmails().size === 0 && (await countActiveAdmins()) === 0) {
        res.status(503).json({
          error: "Team access setup is incomplete. An initial administrator must be configured.",
        });
        return;
      }
      res.status(403).json({ error: "Your account is not approved for the Suply team portal." });
      return;
    }
    if (member.role !== "admin" && member.role !== "member") {
      req.log.warn({ memberId: member.id }, "Unknown team member role");
      res.status(403).json({ error: "Your account does not have a valid team role." });
      return;
    }
    res.locals.teamMember = member;
    next();
  } catch (err) {
    req.log.error({ err }, "Unable to verify team member access");
    res.status(503).json({ error: "Team access is temporarily unavailable. Please try again." });
  }
}

export async function requireTeamAdmin(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  await requireTeamMember(req, res, () => {
    const member = res.locals.teamMember as TeamMemberIdentity | undefined;
    if (!member) return;
    if (member.role !== "admin") {
      res.status(403).json({ error: "Administrator access is required." });
      return;
    }
    next();
  });
}

export function currentTeamMember(res: Response): TeamMemberIdentity {
  return res.locals.teamMember as TeamMemberIdentity;
}

export async function countActiveAdmins() {
  const admins = await db
    .select({ id: internalTeamMembersTable.id })
    .from(internalTeamMembersTable)
    .where(
      and(
        eq(internalTeamMembersTable.role, "admin"),
        eq(internalTeamMembersTable.active, true),
      ),
    );
  return admins.length;
}