import {
  boolean,
  date,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { presentationsTable } from "./presentations";

export const pilotStages = ["agreed", "setup", "materials_ready", "email_sent", "live"] as const;
export type PilotStage = (typeof pilotStages)[number];

export const pilotsTable = pgTable(
  "pilots",
  {
    id: serial("id").primaryKey(),
    companyName: text("company_name").notNull(),
    website: text("website"),
    commodity: text("commodity"),
    industry: text("industry"),
    location: text("location"),
    agreementDate: date("agreement_date"),
    internalOwner: text("internal_owner").notNull(),
    notes: text("notes"),
    currentStage: text("current_stage").notNull().default("agreed"),
    deviceFamily: text("device_family"),
    shipmentMode: text("shipment_mode"),
    deviceCount: integer("device_count"),
    accountManagerName: text("account_manager_name"),
    language: text("language").notNull().default("en"),
    dhlTrackingNumber: text("dhl_tracking_number"),
    proposalPresentationId: integer("proposal_presentation_id").references(() => presentationsTable.id, {
      onDelete: "set null",
    }),
    presentationId: integer("presentation_id").references(() => presentationsTable.id, {
      onDelete: "set null",
    }),
    welcomeEmailPreparedAt: timestamp("welcome_email_prepared_at", { withTimezone: true }),
    welcomeEmailSentAt: timestamp("welcome_email_sent_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    uniqueIndex("pilots_presentation_id_unique").on(table.presentationId),
    uniqueIndex("pilots_proposal_presentation_id_unique").on(table.proposalPresentationId),
  ],
);

export const pilotContactsTable = pgTable(
  "pilot_contacts",
  {
    id: serial("id").primaryKey(),
    pilotId: integer("pilot_id")
      .notNull()
      .references(() => pilotsTable.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    role: text("role"),
    email: text("email"),
    phone: text("phone"),
    isPrimary: boolean("is_primary").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    uniqueIndex("pilot_contacts_one_primary_per_pilot")
      .on(table.pilotId)
      .where(sql`${table.isPrimary}`),
  ],
);

export const pilotActivitiesTable = pgTable("pilot_activities", {
  id: serial("id").primaryKey(),
  pilotId: integer("pilot_id")
    .notNull()
    .references(() => pilotsTable.id, { onDelete: "cascade" }),
  type: text("type").notNull(),
  stage: text("stage"),
  note: text("note"),
  actorEmail: text("actor_email").notNull(),
  occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertPilotSchema = createInsertSchema(pilotsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export const insertPilotContactSchema = createInsertSchema(pilotContactsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export const insertPilotActivitySchema = createInsertSchema(pilotActivitiesTable).omit({
  id: true,
  occurredAt: true,
});

export type Pilot = typeof pilotsTable.$inferSelect;
export type PilotContact = typeof pilotContactsTable.$inferSelect;
export type PilotActivity = typeof pilotActivitiesTable.$inferSelect;
export type InsertPilot = z.infer<typeof insertPilotSchema>;