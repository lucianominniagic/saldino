import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

const drizzleEnvFile = process.env.DRIZZLE_ENV_FILE;
config({
  path: drizzleEnvFile ?? ".env.local",
  override: Boolean(drizzleEnvFile),
});

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: { url: process.env.DATABASE_URL! },
});
