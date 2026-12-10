import { customType, index, integer, jsonb, pgTable, primaryKey, serial, text, timestamp } from "drizzle-orm/pg-core";

const bytea = customType<{ data: Buffer; driverData: Buffer }>({ dataType: () => "bytea" });

/** Brief and pilot requests from the tailored home page. */
export const websiteLeadsTable = pgTable(
  "website_leads",
  {
    id: serial("id").primaryKey(),
    kind: text("kind").notNull(),
    domain: text("domain").notNull(),
    companyName: text("company_name"),
    name: text("name"),
    email: text("email").notNull(),
    role: text("role"),
    language: text("language").notNull().default("en"),
    details: jsonb("details").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("website_leads_domain_idx").on(t.domain)],
);

/** What visitors did on a company's tailored page, one row per browser session. */
export const websiteActivityTable = pgTable(
  "website_activity",
  {
    domain: text("domain").notNull(),
    session: text("session").notNull(),
    data: jsonb("data").notNull(),
    seconds: integer("seconds").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.domain, t.session] })],
);

/** Generated background pictures, one per product and version, shared by every visitor. */
export const websiteBackdropsTable = pgTable(
  "website_backdrops",
  {
    subject: text("subject").notNull(),
    version: integer("version").notNull(),
    mime: text("mime").notNull(),
    image: bytea("image").notNull(),
    model: text("model"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.subject, t.version] })],
);

export type WebsiteLead = typeof websiteLeadsTable.$inferSelect;
