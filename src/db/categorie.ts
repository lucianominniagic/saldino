import "server-only";
import { and, count, eq } from "drizzle-orm";
import { db } from "@/db";
import { categorie, movimenti } from "@/db/schema";

const CATEGORIE_DEFAULT = [
  "Stipendio",
  "Casa",
  "Spesa alimentare",
  "Auto e trasporti",
  "Salute",
  "Svago",
  "Abbonamenti",
  "Altro",
];

export async function listCategorie(userId: string) {
  const rows = await db
    .select({ id: categorie.id, nome: categorie.nome })
    .from(categorie)
    .where(eq(categorie.userId, userId))
    .orderBy(categorie.nome);
  if (rows.length > 0) return rows;

  await db
    .insert(categorie)
    .values(CATEGORIE_DEFAULT.map((nome) => ({ userId, nome })))
    .onConflictDoNothing();
  return db
    .select({ id: categorie.id, nome: categorie.nome })
    .from(categorie)
    .where(eq(categorie.userId, userId))
    .orderBy(categorie.nome);
}

export async function listCategorieConUtilizzo(userId: string) {
  return db
    .select({
      id: categorie.id,
      nome: categorie.nome,
      movimentiCount: count(movimenti.id),
    })
    .from(categorie)
    .leftJoin(movimenti, eq(movimenti.categoriaId, categorie.id))
    .where(eq(categorie.userId, userId))
    .groupBy(categorie.id)
    .orderBy(categorie.nome);
}

export async function createCategoria(userId: string, nome: string) {
  const [created] = await db
    .insert(categorie)
    .values({ userId, nome })
    .onConflictDoNothing()
    .returning({ id: categorie.id });
  return !!created;
}

export async function updateCategoria(
  userId: string,
  id: string,
  nome: string,
) {
  const [updated] = await db
    .update(categorie)
    .set({ nome })
    .where(and(eq(categorie.id, id), eq(categorie.userId, userId)))
    .returning({ id: categorie.id });
  return !!updated;
}

export async function deleteCategoria(userId: string, id: string) {
  const [existing] = await db
    .select({ id: categorie.id })
    .from(categorie)
    .where(and(eq(categorie.id, id), eq(categorie.userId, userId)))
    .limit(1);
  if (!existing) return "not-found";

  const [categoryCount] = await db
    .select({ value: count() })
    .from(categorie)
    .where(eq(categorie.userId, userId));

  if (Number(categoryCount.value) <= 1) return "last-category" as const;

  const [deleted] = await db
    .delete(categorie)
    .where(and(eq(categorie.id, id), eq(categorie.userId, userId)))
    .returning({ id: categorie.id });
  return deleted ? "deleted" : "not-found";
}
