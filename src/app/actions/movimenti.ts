"use server";

import { revalidatePath } from "next/cache";
import {
  categoriaAppartieneA,
  createMovimento,
  deleteMovimento,
  setContabilizzato,
  updateMovimento,
} from "@/db/movimenti";
import { verifySession } from "@/lib/dal";
import {
  validateMovimento,
  type MovimentoErrors,
} from "@/lib/movimenti-validation";

export type MovimentoState =
  | { errors?: MovimentoErrors & { form?: string }; ok?: boolean; ts?: number }
  | undefined;

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function saveMovimento(
  _prev: MovimentoState,
  formData: FormData,
): Promise<MovimentoState> {
  const { userId } = await verifySession();

  const v = validateMovimento({
    tipo: formData.get("tipo"),
    strumento: formData.get("strumento"),
    importo: formData.get("importo"),
    data: formData.get("data"),
    descrizione: formData.get("descrizione"),
    categoriaId: formData.get("categoriaId"),
    contabilizzato: formData.get("contabilizzato"),
  });
  if (!v.ok) return { errors: v.errors };

  if (
    v.value.categoriaId &&
    !(await categoriaAppartieneA(userId, v.value.categoriaId))
  )
    return { errors: { categoriaId: "Categoria non valida" } };

  const id = formData.get("id");
  if (typeof id === "string" && id) {
    if (!UUID_RE.test(id)) return { errors: { form: "Movimento non valido" } };
    await updateMovimento(userId, id, v.value);
  } else {
    await createMovimento(userId, v.value);
  }

  revalidatePath("/");
  revalidatePath("/report");
  return { ok: true, ts: Date.now() };
}

export async function removeMovimento(id: string) {
  const { userId } = await verifySession();
  if (!UUID_RE.test(id)) return;
  await deleteMovimento(userId, id);
  revalidatePath("/");
  revalidatePath("/report");
}

export async function toggleContabilizzato(id: string, value: boolean) {
  const { userId } = await verifySession();
  if (!UUID_RE.test(id)) return;
  await setContabilizzato(userId, id, value);
  revalidatePath("/");
  revalidatePath("/report");
}
