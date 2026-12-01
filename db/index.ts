import { neon } from "@neondatabase/serverless";
import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import * as schema from "./schema";

export type Database = NeonHttpDatabase<typeof schema>;

let db: Database | undefined;

/**
 * The Drizzle client, created on first use rather than at import time, so
 * importing any module that uses it never needs DATABASE_URL: lint,
 * type-check and module analysis keep working without the variable.
 *
 * Neon's HTTP driver is stateless (one HTTP request per query), which suits
 * serverless functions: nothing to pool, nothing left open between requests.
 * Use `db.batch([...])` when several writes must succeed or fail together.
 */
export function getDb(): Database {
  if (db) return db;
  // Neon is connected to the Vercel project with a NEON_ prefix, because the
  // older Supabase connection already owns the unprefixed POSTGRES_* names.
  const url = process.env.NEON_DATABASE_URL;
  if (!url) {
    throw new Error(
      "NEON_DATABASE_URL is not set. Run `npx vercel env pull .env.local` to fetch it from the Vercel project."
    );
  }
  db = drizzle({ client: neon(url), schema });
  return db;
}
