import "server-only";
import { and, eq, gte, lt, sql } from "drizzle-orm";
import { db } from "@/db";
import { movimenti, users } from "@/db/schema";
import { monthRange, type Month } from "@/lib/month";

export async function getSaldoBancario(userId: string) {
  const [row] = await db
    .select({
      saldoInizialeCentesimi: users.saldoInizialeCentesimi,
      variazioneCentesimi: sql<string>`coalesce(sum(case when ${movimenti.tipo} = 'entrata' then ${movimenti.importoCentesimi} else -${movimenti.importoCentesimi} end), 0)`,
    })
    .from(users)
    .leftJoin(
      movimenti,
      and(eq(movimenti.userId, users.id), eq(movimenti.contabilizzato, true)),
    )
    .where(eq(users.id, userId))
    .groupBy(users.id);

  if (!row) throw new Error("Utente non trovato durante il calcolo del saldo");
  return {
    saldoInizialeCentesimi: row.saldoInizialeCentesimi,
    saldoCentesimi:
      row.saldoInizialeCentesimi + Number(row.variazioneCentesimi),
  };
}

export async function getSaldoBancarioPrimaDi(
  userId: string,
  dataEsclusiva: string,
) {
  const [row] = await db
    .select({
      saldoInizialeCentesimi: users.saldoInizialeCentesimi,
      variazioneCentesimi: sql<string>`coalesce(sum(case when ${movimenti.tipo} = 'entrata' then ${movimenti.importoCentesimi} else -${movimenti.importoCentesimi} end), 0)`,
    })
    .from(users)
    .leftJoin(
      movimenti,
      and(
        eq(movimenti.userId, users.id),
        eq(movimenti.contabilizzato, true),
        lt(movimenti.data, dataEsclusiva),
      ),
    )
    .where(eq(users.id, userId))
    .groupBy(users.id);

  if (!row) throw new Error("Utente non trovato durante il calcolo del saldo");
  return row.saldoInizialeCentesimi + Number(row.variazioneCentesimi);
}

export async function getSaldoMovimentiMese(userId: string, month: Month) {
  const { start, end } = monthRange(month);
  const [row] = await db
    .select({
      saldoCentesimi:
        sql<number>`coalesce(sum(case when ${movimenti.tipo} = 'entrata' then ${movimenti.importoCentesimi} else -${movimenti.importoCentesimi} end), 0)`.mapWith(
          Number,
        ),
    })
    .from(movimenti)
    .where(
      and(
        eq(movimenti.userId, userId),
        eq(movimenti.contabilizzato, true),
        gte(movimenti.data, start),
        lt(movimenti.data, end),
      ),
    );

  return row?.saldoCentesimi ?? 0;
}

export async function setSaldoIniziale(
  userId: string,
  saldoInizialeCentesimi: number,
) {
  const [updated] = await db
    .update(users)
    .set({ saldoInizialeCentesimi })
    .where(eq(users.id, userId))
    .returning({ id: users.id });
  return !!updated;
}
