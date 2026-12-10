"use server";

import { revalidatePath } from "next/cache";
import {
  addSpeseRicorrentiMancanti,
  createSpesaRicorrente,
  updateSpesaRicorrente,
} from "@/db/spese-ricorrenti";
import { categoriaAppartieneA } from "@/db/movimenti";
import { verifySession } from "@/lib/dal";
import type { Month } from "@/lib/month";
import {
  validateSpesaRicorrente,
  type SpesaRicorrenteErrors,
} from "@/lib/spese-ricorrenti-validation";

export type SpesaRicorrenteState =
  | { errors?: SpesaRicorrenteErrors & { form?: string }; ok?: boolean }
  | undefined;

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function saveSpesaRicorrente(
  _prev: SpesaRicorrenteState,
  formData: FormData,
): Promise<SpesaRicorrenteState> {
  const { userId } = await verifySession();
  const validation = validateSpesaRicorrente({
    categoriaId: formData.get("categoriaId"),
    strumento: formData.get("strumento"),
    importo: formData.get("importo"),
    giornoMese: formData.get("giornoMese"),
    descrizione: formData.get("descrizione"),
    attiva: formData.get("attiva"),
  });
  if (!validation.ok) return { errors: validation.errors };

  if (
    validation.value.categoriaId &&
    !(await categoriaAppartieneA(userId, validation.value.categoriaId))
  ) {
    return { errors: { categoriaId: "Categoria non valida" } };
  }

  const id = formData.get("id");
  if (typeof id === "string" && id) {
    if (!UUID_RE.test(id))
      return { errors: { form: "Spesa ricorrente non valida" } };
    const updated = await updateSpesaRicorrente(userId, id, validation.value);
    if (!updated) return { errors: { form: "Spesa ricorrente non trovata" } };
  } else {
    await createSpesaRicorrente(userId, validation.value);
  }

  revalidatePath("/spese-ricorrenti");
  revalidatePath("/");
  return { ok: true };
}

export async function aggiungiSpeseRicorrenti(monthParam: string) {
  const { userId } = await verifySession();
  const month = parseMonthParam(monthParam);
  if (!month) throw new Error("Periodo non valido");

  await addSpeseRicorrentiMancanti(userId, month);
  revalidatePath("/");
  revalidatePath("/report");
  revalidatePath("/report/annuale");
}

function parseMonthParam(value: unknown): Month | null {
  if (typeof value !== "string") return null;
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(value);
  if (!match) return null;

  const year = Number(match[1]);
  if (year < 1 || year > 9998) return null;

  return { year, month: Number(match[2]) };
}
