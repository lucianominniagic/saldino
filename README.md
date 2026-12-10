# Saldino

Gestione spese di famiglia: Next.js + MUI + Postgres (Drizzle).

## Funzionalità

- Movimenti di entrata e uscita, con importi mostrati in euro.
- Report mensile con saldo contabilizzato e riepiloghi per categoria e strumento, distinguendo gli importi in sospeso.
- Report annuale con entrate e uscite mese per mese e saldi a inizio e fine anno.
- Esportazione CSV dei report mensile e annuale, compatibile con Excel.
- Conferma tramite finestra di dialogo prima di eliminare un movimento.
- Profilo con modifica della password e del saldo iniziale.
- Tema scuro predefinito.
- Gestione categorie personali da `/categorie`: aggiunta, rinomina ed eliminazione.
- Eliminando una categoria, i movimenti restano salvati ma non avranno categoria.
- Saldo iniziale configurabile; il saldo bancario somma le entrate e sottrae le uscite contabilizzate, indipendentemente dallo strumento. La home mostra anche il saldo netto contabilizzato del mese.

## Setup locale

1. Avvia il container Postgres (`pg-docker`, porta 5433) e crea il database: `CREATE DATABASE saldino;`
2. Copia `.env.example` in `.env.local` e imposta la password.
3. `npm install`
4. `npm run db:migrate`
5. `npm run dev`

## Script

`dev`, `build`, `lint`, `typecheck`, `test`, `format`, `db:generate`, `db:migrate`, `db:studio`.
