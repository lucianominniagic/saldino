import "server-only";
import { and, desc, eq, gte, lt, sql } from "drizzle-orm";
import { db } from "@/db";
import { categorie, movimenti } from "@/db/schema";
import { monthRange, type Month } from "@/lib/month";
import type { MovimentoInput, Strumento } from "@/lib/movimenti-validation";

// Ogni dato è sempre filtrato per userId: un utente non vede mai dati altrui.

export async function listMovimenti(
  userId: string,
  month: Month,
  limit: number,
  offset: number,
  strumento?: Strumento,
) {
  const { start, end } = monthRange(month);
  return db
    .select({
      id: movimenti.id,
      tipo: movimenti.tipo,
      strumento: movimenti.strumento,
      importoCentesimi: movimenti.importoCentesimi,
      data: movimenti.data,
      descrizione: movimenti.descrizione,
      contabilizzato: movimenti.contabilizzato,
      categoriaId: movimenti.categoriaId,
      categoriaNome: categorie.nome,
    })
    .from(movimenti)
    .leftJoin(categorie, eq(movimenti.categoriaId, categorie.id))
    .where(
      and(
        eq(movimenti.userId, userId),
        gte(movimenti.data, start),
        lt(movimenti.data, end),
        strumento ? eq(movimenti.strumento, strumento) : undefined,
      ),
    )
    .orderBy(
      desc(movimenti.data),
      desc(movimenti.createdAt),
      desc(movimenti.id),
    )
    .limit(limit)
    .offset(offset);
}

export async function countMovimentiNelMese(
  userId: string,
  month: Month,
  strumento?: Strumento,
) {
  const { start, end } = monthRange(month);
  const [row] = await db
    .select({
      count: sql<number>`count(*)`.mapWith(Number),
    })
    .from(movimenti)
    .where(
      and(
        eq(movimenti.userId, userId),
        gte(movimenti.data, start),
        lt(movimenti.data, end),
        strumento ? eq(movimenti.strumento, strumento) : undefined,
      ),
    );

  return row?.count ?? 0;
}

export async function listMovimentiReport(userId: string, month: Month) {
  const { start, end } = monthRange(month);
  return db
    .select({
      tipo: movimenti.tipo,
      strumento: movimenti.strumento,
      categoriaId: movimenti.categoriaId,
      categoriaNome: categorie.nome,
      contabilizzato: movimenti.contabilizzato,
      importoCentesimi: sql<number>`sum(${movimenti.importoCentesimi})`.mapWith(
        Number,
      ),
    })
    .from(movimenti)
    .leftJoin(categorie, eq(movimenti.categoriaId, categorie.id))
    .where(
      and(
        eq(movimenti.userId, userId),
        gte(movimenti.data, start),
        lt(movimenti.data, end),
      ),
    )
    .groupBy(
      movimenti.tipo,
      movimenti.strumento,
      movimenti.categoriaId,
      categorie.nome,
      movimenti.contabilizzato,
    );
}

export async function listMovimentiReportAnnuale(userId: string, year: number) {
  const start = `${year}-01-01`;
  const end = `${year + 1}-01-01`;
  const monthExpression =
    sql<number>`extract(month from ${movimenti.data})::int`.mapWith(Number);

  return db
    .select({
      month: monthExpression,
      type: movimenti.tipo,
      accounted: movimenti.contabilizzato,
      amountCents: sql<number>`sum(${movimenti.importoCentesimi})`.mapWith(
        Number,
      ),
    })
    .from(movimenti)
    .where(
      and(
        eq(movimenti.userId, userId),
        gte(movimenti.data, start),
        lt(movimenti.data, end),
      ),
    )
    .groupBy(monthExpression, movimenti.tipo, movimenti.contabilizzato);
}

export async function categoriaAppartieneA(
  userId: string,
  categoriaId: string,
) {
  const [row] = await db
    .select({ id: categorie.id })
    .from(categorie)
    .where(and(eq(categorie.id, categoriaId), eq(categorie.userId, userId)))
    .limit(1);
  return !!row;
}

export async function createMovimento(userId: string, input: MovimentoInput) {
  await db.insert(movimenti).values({ userId, ...input });
}

export async function updateMovimento(
  userId: string,
  id: string,
  input: MovimentoInput,
) {
  await db
    .update(movimenti)
    .set(input)
    .where(and(eq(movimenti.id, id), eq(movimenti.userId, userId)));
}

export async function deleteMovimento(userId: string, id: string) {
  await db
    .delete(movimenti)
    .where(and(eq(movimenti.id, id), eq(movimenti.userId, userId)));
}

export async function setContabilizzato(
  userId: string,
  id: string,
  contabilizzato: boolean,
) {
  await db
    .update(movimenti)
    .set({ contabilizzato })
    .where(and(eq(movimenti.id, id), eq(movimenti.userId, userId)));
}
