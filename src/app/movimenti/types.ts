import type { Strumento, Tipo } from "@/lib/movimenti-validation";

export type MovimentoRow = {
  id: string;
  tipo: Tipo;
  strumento: Strumento;
  importoCentesimi: number;
  data: string;
  descrizione: string;
  contabilizzato: boolean;
  categoriaId: string | null;
  categoriaNome: string | null;
};
