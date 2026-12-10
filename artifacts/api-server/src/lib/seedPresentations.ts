import { db, presentationsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { logger } from "./logger";

/**
 * Built-in presentations that must exist in any environment (development and
 * production). Inserted if the slug is missing. Admin-created pilot decks
 * must not be added here, so deleting one from the admin stays permanent.
 * A legacy seed title can be upgraded safely without overwriting later edits.
 */
type SeedPresentation = {
  slug: string;
  title: string;
  password: string;
  componentKey: string;
  language?: string;
  legacyTitle?: string;
};

/**
 * ── Adding a new pilot deck in minutes ──────────────────────────────────────
 * Copy the commented-out example below, fill in the four fields, and restart
 * the server. The presentation is immediately live and appears in the admin.
 *
 * Fields:
 *   slug         — URL path (suply.ai/<slug>). Lowercase, no spaces.
 *   title        — Human-readable title shown in the admin dashboard.
 *   password     — 4-digit access code given to the client.
 *   componentKey — Must match the key registered in registry.ts.
 *
 * Example (uncomment and customise):
 *
 * {
 *   slug: "acmeproduce",
 *   title: "Suply × Acme Produce — Welcome to Your Suply Pilot",
 *   password: "5842",
 *   componentKey: "acme-produce",
 * },
 * ────────────────────────────────────────────────────────────────────────────
 */
const SEED_PRESENTATIONS: SeedPresentation[] = [
  {
    slug: "palmar-review",
    title: "Suply + Palmar — Pilot Review",
    password: "1234",
    componentKey: "palmar-review",
    language: "en",
  },
  {
    slug: "investors",
    title: "Suply — Investor Presentation",
    password: "1471",
    componentKey: "fundraising",
    language: "en",
  },
  {
    slug: "kuehnenagel",
    title:
      "Suply × Kuehne + Nagel — The Intelligence Layer for Perishable Supply Chains",
    password: "1471",
    componentKey: "kuehne-nagel",
    language: "en",
  },
  {
    slug: "palmar",
    title:
      "Suply × Palmar — El futuro de la inteligencia en la cadena de suministro del banano",
    password: "2607",
    componentKey: "palmar",
    language: "es",
    legacyTitle:
      "Suply × Palmar — Building the Future of Banana Supply Chain Intelligence",
  },
];

export async function seedPresentations(): Promise<void> {
  for (const seed of SEED_PRESENTATIONS) {
    try {
      const existing = await db
        .select({
          id: presentationsTable.id,
          title: presentationsTable.title,
          language: presentationsTable.language,
        })
        .from(presentationsTable)
        .where(eq(presentationsTable.slug, seed.slug))
        .limit(1);
      if (existing.length === 0) {
        const { legacyTitle: _legacyTitle, ...values } = seed;
        await db.insert(presentationsTable).values(values);
        logger.info({ slug: seed.slug }, "Seeded presentation");
      } else {
        const changes: { title?: string; language?: string } = {};
        if (seed.legacyTitle && existing[0].title === seed.legacyTitle) {
          changes.title = seed.title;
        }
        if (seed.language && existing[0].language !== seed.language) {
          changes.language = seed.language;
        }
        if (Object.keys(changes).length === 0) continue;

        await db
          .update(presentationsTable)
          .set(changes)
          .where(eq(presentationsTable.id, existing[0].id));
        logger.info(
          { slug: seed.slug, fields: Object.keys(changes) },
          "Updated seeded presentation metadata",
        );
      }
    } catch (err) {
      logger.error({ err, slug: seed.slug }, "Failed to seed presentation");
    }
  }
}
