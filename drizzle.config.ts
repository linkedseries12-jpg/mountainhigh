import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

// drizzle-kit runs outside Next.js, so load the variables pulled from Vercel
// (`npx vercel env pull .env.local`). Migrations use the direct (unpooled)
// connection when Neon provides one.
config({ path: ".env.local", quiet: true });

const url = process.env.NEON_DATABASE_URL_UNPOOLED || process.env.NEON_DATABASE_URL;
if (!url) {
  throw new Error(
    "NEON_DATABASE_URL is not set. Run `npx vercel env pull .env.local` first."
  );
}

export default defineConfig({
  schema: "./db/schema/index.ts",
  out: "./db/migrations",
  dialect: "postgresql",
  dbCredentials: { url },
  strict: true,
  verbose: true,
});
