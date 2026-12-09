DELETE FROM "categorie" a USING "categorie" b
WHERE a."user_id" = b."user_id" AND a."nome" = b."nome" AND a."id" > b."id";--> statement-breakpoint
ALTER TABLE "categorie" ADD CONSTRAINT "categorie_user_nome_uq" UNIQUE("user_id","nome");
