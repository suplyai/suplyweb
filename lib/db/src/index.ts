import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema";

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

export const pool = new Pool({ connectionString: process.env.DATABASE_URL });
// An idle connection the database closes (a restart, a network blip) must not
// take the whole server down: the pool drops it and opens a new one when needed.
pool.on("error", (err) => {
  console.error(`Database connection dropped; the pool will reconnect. ${err.message}`);
});
export const db = drizzle(pool, { schema });

export * from "./schema";
