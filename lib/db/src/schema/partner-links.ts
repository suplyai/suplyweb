import { index, integer, pgTable, serial, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

/**
 * Tailored links a partner made in the partner portal, one per partner and
 * company. The research is shared with the team's outbound list
 * (outbound_prospects, by domain); this row says which partner sent it, so
 * opens are credited to them. The link carries the partner's reference:
 * suply.co/?for=domain&via=partner&p=ref.
 */
export const partnerProspectLinksTable = pgTable(
  "partner_prospect_links",
  {
    id: serial("id").primaryKey(),
    /** The partner's id in the partner portal. */
    partnerId: text("partner_id").notNull(),
    partnerName: text("partner_name"),
    /** Short reference in the link, derived from the partner id. */
    partnerRef: text("partner_ref").notNull(),
    domain: text("domain").notNull(),
    input: text("input").notNull(),
    language: text("language").notNull().default("en"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    opens: integer("opens").notNull().default(0),
    firstOpenedAt: timestamp("first_opened_at", { withTimezone: true }),
    lastOpenedAt: timestamp("last_opened_at", { withTimezone: true }),
  },
  (t) => [
    uniqueIndex("partner_prospect_links_partner_domain_idx").on(t.partnerId, t.domain),
    index("partner_prospect_links_domain_idx").on(t.domain),
  ],
);

export type PartnerProspectLink = typeof partnerProspectLinksTable.$inferSelect;
