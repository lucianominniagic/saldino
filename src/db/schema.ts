import {
  boolean,
  date,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

export const tipoMovimento = pgEnum("tipo_movimento", ["entrata", "uscita"]);
export const strumentoPagamento = pgEnum("strumento_pagamento", [
  "bancaria",
  "amex",
  "mastercard",
]);

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  saldoInizialeCentesimi: integer("saldo_iniziale_centesimi")
    .notNull()
    .default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const categorie = pgTable(
  "categorie",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    nome: text("nome").notNull(),
  },
  (t) => [
    index("categorie_user_idx").on(t.userId),
    unique("categorie_user_nome_uq").on(t.userId, t.nome),
  ],
);

export const movimenti = pgTable(
  "movimenti",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    categoriaId: uuid("categoria_id").references(() => categorie.id, {
      onDelete: "set null",
    }),
    tipo: tipoMovimento("tipo").notNull(),
    strumento: strumentoPagamento("strumento").notNull(),
    // importo in centesimi, sempre positivo: il segno è dato da `tipo`
    importoCentesimi: integer("importo_centesimi").notNull(),
    data: date("data", { mode: "string" }).notNull(),
    descrizione: text("descrizione").notNull().default(""),
    contabilizzato: boolean("contabilizzato").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("movimenti_user_data_idx").on(t.userId, t.data)],
);
