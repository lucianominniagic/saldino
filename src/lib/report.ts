import type { Strumento } from "./movimenti-validation";

export type Movimento = {
  tipo: "entrata" | "uscita";
  importoCentesimi: number;
  contabilizzato: boolean;
  strumento?: Strumento;
  categoriaId?: string | null;
  categoriaNome?: string | null;
};

export type RiepilogoGruppo = {
  id: string;
  nome: string;
  entrate: number;
  uscite: number;
  entrateInSospeso: number;
  usciteInSospeso: number;
};

export type RiepilogoMensile = {
  entrate: number;
  uscite: number;
  saldo: number;
  entrateInSospeso: number;
  usciteInSospeso: number;
  saldoInSospeso: number;
  perCategoria: RiepilogoGruppo[];
  perStrumento: RiepilogoGruppo[];
};

export function riepilogaMovimenti(movimenti: Movimento[]): RiepilogoMensile {
  const r: RiepilogoMensile = {
    entrate: 0,
    uscite: 0,
    saldo: 0,
    entrateInSospeso: 0,
    usciteInSospeso: 0,
    saldoInSospeso: 0,
    perCategoria: [],
    perStrumento: [],
  };

  const categorie = new Map<string, RiepilogoGruppo>();
  const strumenti = new Map<Strumento, RiepilogoGruppo>();

  for (const m of movimenti) {
    const entrata = m.tipo === "entrata";
    if (m.contabilizzato) {
      if (entrata) r.entrate += m.importoCentesimi;
      else r.uscite += m.importoCentesimi;
    } else if (entrata) {
      r.entrateInSospeso += m.importoCentesimi;
    } else {
      r.usciteInSospeso += m.importoCentesimi;
    }

    const addToGroup = (group: RiepilogoGruppo) => {
      if (m.contabilizzato) {
        if (entrata) group.entrate += m.importoCentesimi;
        else group.uscite += m.importoCentesimi;
      } else if (entrata) {
        group.entrateInSospeso += m.importoCentesimi;
      } else {
        group.usciteInSospeso += m.importoCentesimi;
      }
    };

    if (m.strumento) {
      let group = strumenti.get(m.strumento);
      if (!group) {
        group = createGroup(m.strumento, m.strumento);
        strumenti.set(m.strumento, group);
      }
      addToGroup(group);
    }

    if (m.categoriaId !== undefined) {
      const id = m.categoriaId ?? "senza-categoria";
      let group = categorie.get(id);
      if (!group) {
        group = createGroup(id, m.categoriaNome ?? "Senza categoria");
        categorie.set(id, group);
      }
      addToGroup(group);
    }
  }

  r.saldo = r.entrate - r.uscite;
  r.saldoInSospeso = r.entrateInSospeso - r.usciteInSospeso;
  r.perCategoria = sortGroups(categorie.values());
  r.perStrumento = sortGroups(strumenti.values());
  return r;
}

function createGroup(id: string, nome: string): RiepilogoGruppo {
  return {
    id,
    nome,
    entrate: 0,
    uscite: 0,
    entrateInSospeso: 0,
    usciteInSospeso: 0,
  };
}

function sortGroups(groups: Iterable<RiepilogoGruppo>): RiepilogoGruppo[] {
  return [...groups].sort(
    (a, b) =>
      b.entrate +
      b.uscite +
      b.entrateInSospeso +
      b.usciteInSospeso -
      (a.entrate + a.uscite + a.entrateInSospeso + a.usciteInSospeso),
  );
}
