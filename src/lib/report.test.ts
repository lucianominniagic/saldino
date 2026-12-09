import { describe, expect, it } from "vitest";
import { riepilogaMovimenti } from "./report";

describe("riepilogaMovimenti", () => {
  it("calcola il saldo sui soli movimenti contabilizzati", () => {
    const r = riepilogaMovimenti([
      { tipo: "entrata", importoCentesimi: 200000, contabilizzato: true },
      { tipo: "uscita", importoCentesimi: 5050, contabilizzato: true },
      { tipo: "uscita", importoCentesimi: 10000, contabilizzato: false },
    ]);
    expect(r).toEqual({
      entrate: 200000,
      uscite: 5050,
      saldo: 194950,
      nonContabilizzato: 10000,
    });
  });
});
