export type Movimento = {
  tipo: "entrata" | "uscita";
  importoCentesimi: number;
  contabilizzato: boolean;
};

export type RiepilogoMensile = {
  entrate: number;
  uscite: number;
  saldo: number;
  nonContabilizzato: number;
};

// Il saldo considera solo i movimenti contabilizzati;
// i non contabilizzati sono esposti a parte come "in sospeso".
export function riepilogaMovimenti(movimenti: Movimento[]): RiepilogoMensile {
  const r: RiepilogoMensile = {
    entrate: 0,
    uscite: 0,
    saldo: 0,
    nonContabilizzato: 0,
  };
  for (const m of movimenti) {
    if (!m.contabilizzato) {
      r.nonContabilizzato += m.importoCentesimi;
      continue;
    }
    if (m.tipo === "entrata") r.entrate += m.importoCentesimi;
    else r.uscite += m.importoCentesimi;
  }
  r.saldo = r.entrate - r.uscite;
  return r;
}
