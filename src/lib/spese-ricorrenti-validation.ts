import { parseEuro } from "./money";
import { STRUMENTI, type Strumento } from "./movimenti-validation";

export type SpesaRicorrenteInput = {
  categoriaId: string | null;
  strumento: Strumento;
  importoCentesimi: number;
  giornoMese: number;
  descrizione: string;
  attiva: boolean;
};

export type SpesaRicorrenteErrors = Partial<
  Record<
    "categoriaId" | "strumento" | "importo" | "giornoMese" | "descrizione",
    string
  >
>;

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_DESCRIPTION = 200;

export function validateSpesaRicorrente(raw: {
  categoriaId: unknown;
  strumento: unknown;
  importo: unknown;
  giornoMese: unknown;
  descrizione: unknown;
  attiva: unknown;
}):
  | { ok: true; value: SpesaRicorrenteInput }
  | { ok: false; errors: SpesaRicorrenteErrors } {
  const errors: SpesaRicorrenteErrors = {};
  const strumento = STRUMENTI.find((value) => value === raw.strumento);
  if (!strumento) errors.strumento = "Strumento non valido";

  const importo = parseEuro(typeof raw.importo === "string" ? raw.importo : "");
  if (importo === null) errors.importo = "Importo non valido (es. 12,50)";

  const giornoRaw =
    typeof raw.giornoMese === "string" ? raw.giornoMese.trim() : "";
  const giornoMese = /^\d{1,2}$/.test(giornoRaw) ? Number(giornoRaw) : NaN;
  if (!Number.isInteger(giornoMese) || giornoMese < 1 || giornoMese > 31) {
    errors.giornoMese = "Inserisci un giorno tra 1 e 31";
  }

  const descrizione =
    typeof raw.descrizione === "string" ? raw.descrizione.trim() : "";
  if (!descrizione) errors.descrizione = "Inserisci una descrizione";
  else if (descrizione.length > MAX_DESCRIPTION)
    errors.descrizione = `Massimo ${MAX_DESCRIPTION} caratteri`;

  const categoria = typeof raw.categoriaId === "string" ? raw.categoriaId : "";
  if (categoria && !UUID_RE.test(categoria))
    errors.categoriaId = "Categoria non valida";

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    value: {
      categoriaId: categoria || null,
      strumento: strumento!,
      importoCentesimi: importo!,
      giornoMese,
      descrizione,
      attiva: raw.attiva === "on" || raw.attiva === true,
    },
  };
}
