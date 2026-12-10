import { index, integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

/**
 * Companies the team researched for outbound: each gets a tailored link to
 * send (suply.ai/?for=domain&via=out). The research itself is stored with the
 * website's other lookups (company_lookups), by domain.
 */
export const outboundProspectsTable = pgTable(
  "outbound_prospects",
  {
    id: serial("id").primaryKey(),
    domain: text("domain").notNull().unique(),
    input: text("input").notNull(),
    language: text("language").notNull().default("en"),
    /** queued, researching, ready or failed. */
    status: text("status").notNull().default("queued"),
    error: text("error"),
    companyName: text("company_name"),
    createdBy: text("created_by"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    researchedAt: timestamp("researched_at", { withTimezone: true }),
    opens: integer("opens").notNull().default(0),
    firstOpenedAt: timestamp("first_opened_at", { withTimezone: true }),
    lastOpenedAt: timestamp("last_opened_at", { withTimezone: true }),
  },
  (t) => [index("outbound_prospects_status_idx").on(t.status)],
);

export type OutboundProspect = typeof outboundProspectsTable.$inferSelect;
