CREATE TABLE "spese_ricorrenti" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"categoria_id" uuid,
	"strumento" "strumento_pagamento" NOT NULL,
	"importo_centesimi" integer NOT NULL,
	"giorno_mese" integer NOT NULL,
	"descrizione" text NOT NULL,
	"attiva" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "spese_ricorrenti_importo_positive" CHECK ("spese_ricorrenti"."importo_centesimi" > 0),
	CONSTRAINT "spese_ricorrenti_giorno_range" CHECK ("spese_ricorrenti"."giorno_mese" BETWEEN 1 AND 31)
);
--> statement-breakpoint
ALTER TABLE "movimenti" ADD COLUMN "spesa_ricorrente_id" uuid;--> statement-breakpoint
ALTER TABLE "movimenti" ADD COLUMN "periodo_ricorrenza" date;--> statement-breakpoint
ALTER TABLE "spese_ricorrenti" ADD CONSTRAINT "spese_ricorrenti_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "spese_ricorrenti" ADD CONSTRAINT "spese_ricorrenti_categoria_id_categorie_id_fk" FOREIGN KEY ("categoria_id") REFERENCES "public"."categorie"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "spese_ricorrenti_user_idx" ON "spese_ricorrenti" USING btree ("user_id");--> statement-breakpoint
ALTER TABLE "movimenti" ADD CONSTRAINT "movimenti_spesa_ricorrente_id_spese_ricorrenti_id_fk" FOREIGN KEY ("spesa_ricorrente_id") REFERENCES "public"."spese_ricorrenti"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "movimenti" ADD CONSTRAINT "movimenti_spesa_ricorrente_periodo_uq" UNIQUE("spesa_ricorrente_id","periodo_ricorrenza");--> statement-breakpoint
ALTER TABLE "movimenti" ADD CONSTRAINT "movimenti_spesa_ricorrente_periodo_pair" CHECK (("movimenti"."spesa_ricorrente_id" IS NULL) = ("movimenti"."periodo_ricorrenza" IS NULL));