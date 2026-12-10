import { integer, pgTable, serial, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const presentationsTable = pgTable("presentations", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  password: text("password").notNull(),
  componentKey: text("component_key").notNull(),
  language: text("language").notNull().default("en"),
  // Pilot deck config fields (null for custom / code-driven decks)
  deckType: text("deck_type").notNull().default("custom"),
  customerName: text("customer_name"),
  commodity: text("commodity"),
  industry: text("industry"),
  accountManagerName: text("account_manager_name"),
  dhlTrackingNumber: text("dhl_tracking_number"),
  logoUrl: text("logo_url"),
  coverImageUrl: text("cover_image_url"),
  deviceCount: integer("device_count"),
  focusMode: text("focus_mode"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const presentationViewsTable = pgTable("presentation_views", {
  id: serial("id").primaryKey(),
  presentationId: integer("presentation_id")
    .notNull()
    .references(() => presentationsTable.id, { onDelete: "cascade" }),
  openedAt: timestamp("opened_at", { withTimezone: true }).notNull().defaultNow(),
  country: text("country"),
  city: text("city"),
  ip: text("ip"),
  userAgent: text("user_agent"),
});

/**
 * Private delivery details submitted by a customer after accepting a proposal.
 * This table must never be included in public presentation metadata responses.
 */
export const proposalPilotConfirmationsTable = pgTable(
  "proposal_pilot_confirmations",
  {
    id: serial("id").primaryKey(),
    presentationId: integer("presentation_id")
      .notNull()
      .references(() => presentationsTable.id, { onDelete: "cascade" }),
    contactName: text("contact_name").notNull(),
    deliveryAddress: text("delivery_address").notNull(),
    phone: text("phone").notNull(),
    language: text("language").notNull().default("en"),
    confirmedAt: timestamp("confirmed_at", { withTimezone: true }).notNull().defaultNow(),
    notificationStatus: text("notification_status").notNull().default("pending"),
    notificationMessageId: text("notification_message_id"),
  },
  (table) => [uniqueIndex("proposal_pilot_confirmations_presentation_id_unique").on(table.presentationId)],
);

export const insertPresentationSchema = createInsertSchema(presentationsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertPresentation = z.infer<typeof insertPresentationSchema>;
export type Presentation = typeof presentationsTable.$inferSelect;
export type PresentationView = typeof presentationViewsTable.$inferSelect;
export type ProposalPilotConfirmation = typeof proposalPilotConfirmationsTable.$inferSelect;
