import { integer, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";

/**
 * Companies researched through the website's personalisation form, kept so a
 * returning visitor's page is tailored straight away and Suply can see who
 * came back. Company facts only: no visitor details are stored.
 */
export const companyLookupsTable = pgTable("company_lookups", {
  domain: text("domain").primaryKey(),
  profile: jsonb("profile").notNull(),
  researchedAt: timestamp("researched_at", { withTimezone: true }).notNull().defaultNow(),
  firstSeenAt: timestamp("first_seen_at", { withTimezone: true }).notNull().defaultNow(),
  lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).notNull().defaultNow(),
  lookups: integer("lookups").notNull().default(1),
  returnVisits: integer("return_visits").notNull().default(0),
});

export type CompanyLookup = typeof companyLookupsTable.$inferSelect;
