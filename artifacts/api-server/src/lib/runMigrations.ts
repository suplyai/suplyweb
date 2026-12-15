import { pool } from "@workspace/db";
import { logger } from "./logger";

/**
 * Idempotent DDL migrations that run on every startup.
 * Each statement must be safe to re-run (IF NOT EXISTS / IF EXISTS guards).
 * Add new migrations at the bottom; never remove or edit existing ones.
 */
const migrations: { name: string; sql: string }[] = [
  {
    name: "add_presentations_language",
    sql: `ALTER TABLE presentations ADD COLUMN IF NOT EXISTS language text NOT NULL DEFAULT 'en'`,
  },
  {
    name: "add_presentations_deck_type",
    sql: `ALTER TABLE presentations ADD COLUMN IF NOT EXISTS deck_type text NOT NULL DEFAULT 'custom'`,
  },
  {
    name: "add_presentations_customer_name",
    sql: `ALTER TABLE presentations ADD COLUMN IF NOT EXISTS customer_name text`,
  },
  {
    name: "add_presentations_logo_url",
    sql: `ALTER TABLE presentations ADD COLUMN IF NOT EXISTS logo_url text`,
  },
  {
    name: "add_presentations_cover_image_url",
    sql: `ALTER TABLE presentations ADD COLUMN IF NOT EXISTS cover_image_url text`,
  },
  {
    name: "add_presentations_device_count",
    sql: `ALTER TABLE presentations ADD COLUMN IF NOT EXISTS device_count integer`,
  },
  {
    name: "add_presentations_focus_mode",
    sql: `ALTER TABLE presentations ADD COLUMN IF NOT EXISTS focus_mode text`,
  },
  {
    name: "add_presentations_account_manager_name",
    sql: `ALTER TABLE presentations ADD COLUMN IF NOT EXISTS account_manager_name text`,
  },
  {
    name: "add_presentations_dhl_tracking_number",
    sql: `ALTER TABLE presentations ADD COLUMN IF NOT EXISTS dhl_tracking_number text`,
  },
  {
    name: "create_internal_team_members",
    sql: `CREATE TABLE IF NOT EXISTS internal_team_members (
      id serial PRIMARY KEY,
      clerk_user_id text UNIQUE,
      email text NOT NULL UNIQUE,
      role text NOT NULL DEFAULT 'member',
      active boolean NOT NULL DEFAULT true,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now(),
      last_signed_in_at timestamptz
    )`,
  },
  {
    name: "create_pilots",
    sql: `CREATE TABLE IF NOT EXISTS pilots (
      id serial PRIMARY KEY,
      company_name text NOT NULL,
      website text,
      industry text,
      location text,
      agreement_date date,
      internal_owner text NOT NULL,
      notes text,
      current_stage text NOT NULL DEFAULT 'agreed',
      device_family text,
      shipment_mode text,
      device_count integer,
      account_manager_name text,
      language text NOT NULL DEFAULT 'en',
      dhl_tracking_number text,
      presentation_id integer UNIQUE REFERENCES presentations(id) ON DELETE SET NULL,
      welcome_email_prepared_at timestamptz,
      welcome_email_sent_at timestamptz,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    )`,
  },
  {
    name: "create_pilot_contacts",
    sql: `CREATE TABLE IF NOT EXISTS pilot_contacts (
      id serial PRIMARY KEY,
      pilot_id integer NOT NULL REFERENCES pilots(id) ON DELETE CASCADE,
      name text NOT NULL,
      role text,
      email text,
      phone text,
      is_primary boolean NOT NULL DEFAULT false,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    )`,
  },
  {
    name: "create_pilot_activities",
    sql: `CREATE TABLE IF NOT EXISTS pilot_activities (
      id serial PRIMARY KEY,
      pilot_id integer NOT NULL REFERENCES pilots(id) ON DELETE CASCADE,
      type text NOT NULL,
      stage text,
      note text,
      actor_email text NOT NULL,
      occurred_at timestamptz NOT NULL DEFAULT now()
    )`,
  },
  {
    name: "index_pilot_contacts",
    sql: `CREATE INDEX IF NOT EXISTS pilot_contacts_pilot_id_idx ON pilot_contacts(pilot_id)`,
  },
  {
    name: "pilot_contacts_one_primary_per_pilot",
    sql: `CREATE UNIQUE INDEX IF NOT EXISTS pilot_contacts_one_primary_per_pilot
      ON pilot_contacts(pilot_id) WHERE is_primary`,
  },
  {
    name: "index_pilot_activities",
    sql: `CREATE INDEX IF NOT EXISTS pilot_activities_pilot_id_occurred_at_idx ON pilot_activities(pilot_id, occurred_at DESC)`,
  },
  {
    name: "add_presentations_industry",
    sql: `ALTER TABLE presentations ADD COLUMN IF NOT EXISTS industry text`,
  },
  {
    name: "add_pilots_proposal_presentation",
    sql: `ALTER TABLE pilots ADD COLUMN IF NOT EXISTS proposal_presentation_id integer REFERENCES presentations(id) ON DELETE SET NULL`,
  },
  {
    name: "pilots_proposal_presentation_unique",
    sql: `CREATE UNIQUE INDEX IF NOT EXISTS pilots_proposal_presentation_id_unique ON pilots(proposal_presentation_id)`,
  },
  {
    name: "create_proposal_pilot_confirmations",
    sql: `CREATE TABLE IF NOT EXISTS proposal_pilot_confirmations (
      id serial PRIMARY KEY,
      presentation_id integer NOT NULL UNIQUE REFERENCES presentations(id) ON DELETE CASCADE,
      contact_name text NOT NULL,
      delivery_address text NOT NULL,
      phone text NOT NULL,
      language text NOT NULL DEFAULT 'en',
      confirmed_at timestamptz NOT NULL DEFAULT now(),
      notification_status text NOT NULL DEFAULT 'pending',
      notification_message_id text
    )`,
  },
  {
    name: "add_presentations_commodity",
    sql: `ALTER TABLE presentations ADD COLUMN IF NOT EXISTS commodity text`,
  },
  {
    name: "add_pilots_commodity",
    sql: `ALTER TABLE pilots ADD COLUMN IF NOT EXISTS commodity text`,
  },
  {
    name: "create_company_lookups",
    sql: `CREATE TABLE IF NOT EXISTS company_lookups (
      domain text PRIMARY KEY,
      profile jsonb NOT NULL,
      researched_at timestamptz NOT NULL DEFAULT now(),
      first_seen_at timestamptz NOT NULL DEFAULT now(),
      last_seen_at timestamptz NOT NULL DEFAULT now(),
      lookups integer NOT NULL DEFAULT 1,
      return_visits integer NOT NULL DEFAULT 0
    )`,
  },
  {
    name: "add_company_lookups_corrections",
    sql: `ALTER TABLE company_lookups ADD COLUMN IF NOT EXISTS corrections jsonb`,
  },
  {
    name: "create_website_leads",
    sql: `CREATE TABLE IF NOT EXISTS website_leads (
      id serial PRIMARY KEY,
      kind text NOT NULL,
      domain text NOT NULL,
      company_name text,
      name text,
      email text NOT NULL,
      role text,
      language text NOT NULL DEFAULT 'en',
      details jsonb NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    )`,
  },
  {
    name: "create_website_leads_domain_idx",
    sql: `CREATE INDEX IF NOT EXISTS website_leads_domain_idx ON website_leads (domain)`,
  },
  {
    name: "create_website_activity",
    sql: `CREATE TABLE IF NOT EXISTS website_activity (
      domain text NOT NULL,
      session text NOT NULL,
      data jsonb NOT NULL,
      seconds integer NOT NULL DEFAULT 0,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY (domain, session)
    )`,
  },
  {
    name: "create_website_backdrops",
    sql: `CREATE TABLE IF NOT EXISTS website_backdrops (
      subject text NOT NULL,
      version integer NOT NULL,
      mime text NOT NULL,
      image bytea NOT NULL,
      model text,
      created_at timestamptz NOT NULL DEFAULT now(),
      CONSTRAINT website_backdrops_subject_version_pk PRIMARY KEY (subject, version)
    )`,
  },
  {
    name: "create_outbound_prospects",
    sql: `CREATE TABLE IF NOT EXISTS outbound_prospects (
      id serial PRIMARY KEY,
      domain text NOT NULL,
      input text NOT NULL,
      language text NOT NULL DEFAULT 'en',
      status text NOT NULL DEFAULT 'queued',
      error text,
      company_name text,
      created_by text,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now(),
      researched_at timestamptz,
      opens integer NOT NULL DEFAULT 0,
      first_opened_at timestamptz,
      last_opened_at timestamptz,
      CONSTRAINT outbound_prospects_domain_unique UNIQUE (domain)
    )`,
  },
  {
    name: "create_outbound_prospects_status_idx",
    sql: `CREATE INDEX IF NOT EXISTS outbound_prospects_status_idx ON outbound_prospects (status)`,
  },
  // Partners' tailored links (lib/db/src/schema/partner-links.ts). The schema push only reaches the development
  // database, so the published site creates the table here.
  {
    name: "create_partner_prospect_links",
    sql: `CREATE TABLE IF NOT EXISTS partner_prospect_links (
      id serial PRIMARY KEY,
      partner_id text NOT NULL,
      partner_name text,
      partner_ref text NOT NULL,
      domain text NOT NULL,
      input text NOT NULL,
      language text NOT NULL DEFAULT 'en',
      created_at timestamptz NOT NULL DEFAULT now(),
      opens integer NOT NULL DEFAULT 0,
      first_opened_at timestamptz,
      last_opened_at timestamptz
    )`,
  },
  {
    name: "create_partner_prospect_links_partner_domain_idx",
    sql: `CREATE UNIQUE INDEX IF NOT EXISTS partner_prospect_links_partner_domain_idx ON partner_prospect_links (partner_id, domain)`,
  },
  {
    name: "create_partner_prospect_links_domain_idx",
    sql: `CREATE INDEX IF NOT EXISTS partner_prospect_links_domain_idx ON partner_prospect_links (domain)`,
  },
];

export async function runMigrations(): Promise<void> {
  const client = await pool.connect();
  try {
    for (const m of migrations) {
      try {
        await client.query(m.sql);
        logger.info({ migration: m.name }, "Migration applied");
      } catch (err) {
        // Non-fatal: log and continue so other migrations still run.
        logger.error({ err, migration: m.name }, "Migration failed");
      }
    }
  } finally {
    client.release();
  }
}
