import { boolean, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const internalTeamMembersTable = pgTable("internal_team_members", {
  id: serial("id").primaryKey(),
  clerkUserId: text("clerk_user_id").unique(),
  email: text("email").notNull().unique(),
  role: text("role").notNull().default("member"),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
  lastSignedInAt: timestamp("last_signed_in_at", { withTimezone: true }),
});

export const insertInternalTeamMemberSchema = createInsertSchema(internalTeamMembersTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  lastSignedInAt: true,
});
export type InsertInternalTeamMember = z.infer<typeof insertInternalTeamMemberSchema>;
export type InternalTeamMember = typeof internalTeamMembersTable.$inferSelect;