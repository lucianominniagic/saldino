"use server";

import { revalidatePath } from "next/cache";
import { setSaldoIniziale } from "@/db/saldo";
import { verifySession } from "@/lib/dal";
import { parseSaldoInizialeEuro } from "@/lib/money";

export type SaldoState =
  { error?: string; ok?: boolean; ts?: number } | undefined;

export async function saveSaldoIniziale(
  _prev: SaldoState,
  formData: FormData,
): Promise<SaldoState> {
  const { userId } = await verifySession();
  const rawValue = formData.get("saldoIniziale");
  if (typeof rawValue !== "string")
    return { error: "Inserisci un saldo valido" };

  const saldoInizialeCentesimi = parseSaldoInizialeEuro(rawValue);
  if (saldoInizialeCentesimi === null)
    return { error: "Importo non valido (es. 1.250,00 o -50,00)" };

  const updated = await setSaldoIniziale(userId, saldoInizialeCentesimi);
  if (!updated) return { error: "Utente non trovato" };

  revalidatePath("/");
  revalidatePath("/report/annuale");
  revalidatePath("/profilo");
  return { ok: true, ts: Date.now() };
}
