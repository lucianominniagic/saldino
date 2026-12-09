CREATE TYPE "public"."strumento_pagamento" AS ENUM('bancaria', 'amex', 'mastercard');--> statement-breakpoint
CREATE TYPE "public"."tipo_movimento" AS ENUM('entrata', 'uscita');--> statement-breakpoint
CREATE TABLE "categorie" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"nome" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "movimenti" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"categoria_id" uuid,
	"tipo" "tipo_movimento" NOT NULL,
	"strumento" "strumento_pagamento" NOT NULL,
	"importo_centesimi" integer NOT NULL,
	"data" date NOT NULL,
	"descrizione" text DEFAULT '' NOT NULL,
	"contabilizzato" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"password_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "categorie" ADD CONSTRAINT "categorie_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "movimenti" ADD CONSTRAINT "movimenti_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "movimenti" ADD CONSTRAINT "movimenti_categoria_id_categorie_id_fk" FOREIGN KEY ("categoria_id") REFERENCES "public"."categorie"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "categorie_user_idx" ON "categorie" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "movimenti_user_data_idx" ON "movimenti" USING btree ("user_id","data");