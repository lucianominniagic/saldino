export const MAX_CATEGORY_NAME_LENGTH = 40;

export function validateCategoryName(
  value: unknown,
): { ok: true; name: string } | { ok: false; error: string } {
  if (typeof value !== "string")
    return { ok: false, error: "Nome categoria non valido" };

  const name = value.trim();
  if (!name) return { ok: false, error: "Inserisci un nome" };
  if (name.length > MAX_CATEGORY_NAME_LENGTH)
    return {
      ok: false,
      error: `Massimo ${MAX_CATEGORY_NAME_LENGTH} caratteri`,
    };
  return { ok: true, name };
}
