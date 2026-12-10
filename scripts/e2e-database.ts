export function requireE2eDatabaseUrl(databaseUrl: string | undefined): string {
  if (!databaseUrl) {
    throw new Error(
      "DATABASE_URL_E2E is required; configure a separate E2E database.",
    );
  }

  let databaseName: string;
  try {
    databaseName = decodeURIComponent(new URL(databaseUrl).pathname.slice(1));
  } catch {
    throw new Error("DATABASE_URL_E2E must be a valid PostgreSQL URL.");
  }

  if (!databaseName.endsWith("_e2e")) {
    throw new Error(
      "DATABASE_URL_E2E must target a database whose name ends with _e2e.",
    );
  }

  return databaseUrl;
}
