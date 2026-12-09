import { parseEuro } from "./money";

export const TIPI = ["entrata", "uscita"] as const;
export const STRUMENTI = ["bancaria", "amex", "mastercard"] as const;

export type Tipo = (typeof TIPI)[number];
export type Strumento = (typeof STRUMENTI)[number];

export type MovimentoInput = {
  tipo: Tipo;
  strumento: Strumento;
  importoCentesimi: number;
  data: string;
  descrizione: string;
  categoriaId: string | null;
  contabilizzato: boolean;
};

export type MovimentoErrors = Partial<
  Record<
    "tipo" | "strumento" | "importo" | "data" | "descrizione" | "categoriaId",
    string
  >
>;

export type MovimentoValidation =
  { ok: true; value: MovimentoInput } | { ok: false; errors: MovimentoErrors };

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const MAX_DESCRIZIONE = 200;

function isRealDate(s: string) {
  if (!DATE_RE.test(s)) return false;
  const [y, m, d] = s.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function validateMovimento(raw: {
  tipo: unknown;
  strumento: unknown;
  importo: unknown;
  data: unknown;
  descrizione: unknown;
  categoriaId: unknown;
  contabilizzato: unknown;
}): MovimentoValidation {
  const errors: MovimentoErrors = {};

  const tipo = TIPI.find((t) => t === raw.tipo);
  if (!tipo) errors.tipo = "Tipo non valido";

  const strumento = STRUMENTI.find((s) => s === raw.strumento);
  if (!strumento) errors.strumento = "Strumento non valido";

  const importo = parseEuro(typeof raw.importo === "string" ? raw.importo : "");
  if (importo === null) errors.importo = "Importo non valido (es. 12,50)";

  const data = typeof raw.data === "string" ? raw.data : "";
  if (!isRealDate(data)) errors.data = "Data non valida";

  const descrizione =
    typeof raw.descrizione === "string" ? raw.descrizione.trim() : "";
  if (descrizione.length > MAX_DESCRIZIONE)
    errors.descrizione = `Massimo ${MAX_DESCRIZIONE} caratteri`;

  const cat = typeof raw.categoriaId === "string" ? raw.categoriaId : "";
  if (cat && !UUID_RE.test(cat)) errors.categoriaId = "Categoria non valida";

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    value: {
      tipo: tipo!,
      strumento: strumento!,
      importoCentesimi: importo!,
      data,
      descrizione,
      categoriaId: cat || null,
      // checkbox/switch HTML: presente solo se attivo
      contabilizzato:
        raw.contabilizzato === "on" || raw.contabilizzato === true,
    },
  };
}
