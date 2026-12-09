import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as { pgPool?: Pool };

function createPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL non impostata");
  return new Pool({ connectionString });
}

const pool = (globalForDb.pgPool ??= createPool());

export const db = drizzle(pool, { schema });
