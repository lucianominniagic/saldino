import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";
import { requireE2eDatabaseUrl } from "./scripts/e2e-database";

config({ path: ".env.e2e" });

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    url: requireE2eDatabaseUrl(process.env.DATABASE_URL_E2E),
  },
});
