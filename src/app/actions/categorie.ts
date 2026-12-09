"use server";

import { revalidatePath } from "next/cache";
import {
  createCategoria,
  deleteCategoria,
  updateCategoria,
} from "@/db/categorie";
import { verifySession } from "@/lib/dal";
import { validateCategoryName } from "@/lib/category-validation";

export type CategoriaState =
  { error?: string; ok?: boolean; ts?: number } | undefined;

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "23505"
  );
}

export async function saveCategoria(
  _prev: CategoriaState,
  formData: FormData,
): Promise<CategoriaState> {
  const { userId } = await verifySession();
  const validation = validateCategoryName(formData.get("nome"));
  if (!validation.ok) return { error: validation.error };

  const id = formData.get("id");
  try {
    if (typeof id === "string" && id) {
      if (!UUID_RE.test(id)) return { error: "Categoria non valida" };
      const updated = await updateCategoria(userId, id, validation.name);
      if (!updated) return { error: "Categoria non trovata" };
    } else {
      const created = await createCategoria(userId, validation.name);
      if (!created)
        return { error: "Esiste già una categoria con questo nome" };
    }
  } catch (error) {
    if (isUniqueViolation(error))
      return { error: "Esiste già una categoria con questo nome" };
    throw error;
  }

  revalidatePath("/");
  revalidatePath("/categorie");
  return { ok: true, ts: Date.now() };
}

export async function removeCategoria(id: string): Promise<CategoriaState> {
  const { userId } = await verifySession();
  if (!UUID_RE.test(id)) return { error: "Categoria non valida" };

  const result = await deleteCategoria(userId, id);
  if (result === "last-category")
    return { error: "Deve rimanere almeno una categoria" };
  if (result === "not-found") return { error: "Categoria non trovata" };

  revalidatePath("/");
  revalidatePath("/categorie");
  return { ok: true, ts: Date.now() };
}
