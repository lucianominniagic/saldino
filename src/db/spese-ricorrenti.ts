import "server-only";
import { and, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { categorie, movimenti, speseRicorrenti } from "@/db/schema";
import { formatMonthParam, type Month } from "@/lib/month";
import type { SpesaRicorrenteInput } from "@/lib/spese-ricorrenti-validation";

export async function listSpeseRicorrenti(userId: string) {
  return db
    .select({
      id: speseRicorrenti.id,
      categoriaId: speseRicorrenti.categoriaId,
      categoriaNome: categorie.nome,
      strumento: speseRicorrenti.strumento,
      importoCentesimi: speseRicorrenti.importoCentesimi,
      giornoMese: speseRicorrenti.giornoMese,
      descrizione: speseRicorrenti.descrizione,
      attiva: speseRicorrenti.attiva,
    })
    .from(speseRicorrenti)
    .leftJoin(categorie, eq(speseRicorrenti.categoriaId, categorie.id))
    .where(eq(speseRicorrenti.userId, userId))
    .orderBy(desc(speseRicorrenti.attiva), speseRicorrenti.descrizione);
}

export async function createSpesaRicorrente(
  userId: string,
  input: SpesaRicorrenteInput,
) {
  await db.insert(speseRicorrenti).values({ userId, ...input });
}

export async function updateSpesaRicorrente(
  userId: string,
  id: string,
  input: SpesaRicorrenteInput,
) {
  const [updated] = await db
    .update(speseRicorrenti)
    .set(input)
    .where(and(eq(speseRicorrenti.id, id), eq(speseRicorrenti.userId, userId)))
    .returning({ id: speseRicorrenti.id });
  return !!updated;
}

async function findMissingSpeseRicorrenti(userId: string, month: Month) {
  const period = `${formatMonthParam(month)}-01`;
  const recurring = await db
    .select({
      id: speseRicorrenti.id,
      categoriaId: speseRicorrenti.categoriaId,
      strumento: speseRicorrenti.strumento,
      importoCentesimi: speseRicorrenti.importoCentesimi,
      giornoMese: speseRicorrenti.giornoMese,
      descrizione: speseRicorrenti.descrizione,
    })
    .from(speseRicorrenti)
    .where(
      and(eq(speseRicorrenti.userId, userId), eq(speseRicorrenti.attiva, true)),
    );

  if (recurring.length === 0) return { period, missing: recurring };

  const generated = await db
    .select({ id: movimenti.spesaRicorrenteId })
    .from(movimenti)
    .where(
      and(
        eq(movimenti.userId, userId),
        eq(movimenti.periodoRicorrenza, period),
        inArray(
          movimenti.spesaRicorrenteId,
          recurring.map(({ id }) => id),
        ),
      ),
    );
  const generatedIds = new Set(generated.map(({ id }) => id));

  return {
    period,
    missing: recurring.filter(({ id }) => !generatedIds.has(id)),
  };
}

export async function hasSpeseRicorrentiDaAggiungere(
  userId: string,
  month: Month,
) {
  const { missing } = await findMissingSpeseRicorrenti(userId, month);
  return missing.length > 0;
}

export async function addSpeseRicorrentiMancanti(userId: string, month: Month) {
  const { period, missing } = await findMissingSpeseRicorrenti(userId, month);
  if (missing.length === 0) return;

  await db
    .insert(movimenti)
    .values(
      missing.map((spesa) => ({
        userId,
        categoriaId: spesa.categoriaId,
        tipo: "uscita" as const,
        strumento: spesa.strumento,
        importoCentesimi: spesa.importoCentesimi,
        data: recurringExpenseDate(month.year, month.month, spesa.giornoMese),
        descrizione: spesa.descrizione,
        contabilizzato: false,
        spesaRicorrenteId: spesa.id,
        periodoRicorrenza: period,
      })),
    )
    .onConflictDoNothing({
      target: [movimenti.spesaRicorrenteId, movimenti.periodoRicorrenza],
    });
}

function recurringExpenseDate(year: number, month: number, day: number) {
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const date = Math.min(day, lastDay);
  return `${formatMonthParam({ year, month })}-${String(date).padStart(2, "0")}`;
}
