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
      entrateInSospeso: 0,
      usciteInSospeso: 10000,
      saldoInSospeso: -10000,
      perCategoria: [],
      perStrumento: [],
    });
  });

  it("raggruppa importi per categoria e strumento separando quelli in sospeso", () => {
    const r = riepilogaMovimenti([
      {
        tipo: "entrata",
        importoCentesimi: 150000,
        contabilizzato: true,
        strumento: "bancaria",
        categoriaId: "stipendio",
        categoriaNome: "Stipendio",
      },
      {
        tipo: "uscita",
        importoCentesimi: 25000,
        contabilizzato: false,
        strumento: "amex",
        categoriaId: "spesa",
        categoriaNome: "Spesa",
      },
      {
        tipo: "entrata",
        importoCentesimi: 5000,
        contabilizzato: false,
        strumento: "mastercard",
        categoriaId: "rimborso",
        categoriaNome: "Rimborso",
      },
      {
        tipo: "uscita",
        importoCentesimi: 10000,
        contabilizzato: true,
        strumento: "amex",
        categoriaId: null,
        categoriaNome: null,
      },
    ]);

    expect(r.entrate).toBe(150000);
    expect(r.uscite).toBe(10000);
    expect(r.entrateInSospeso).toBe(5000);
    expect(r.usciteInSospeso).toBe(25000);
    expect(r.saldoInSospeso).toBe(-20000);
    expect(r.perCategoria).toEqual(
      expect.arrayContaining([
        {
          id: "spesa",
          nome: "Spesa",
          entrate: 0,
          uscite: 0,
          entrateInSospeso: 0,
          usciteInSospeso: 25000,
        },
        {
          id: "senza-categoria",
          nome: "Senza categoria",
          entrate: 0,
          uscite: 10000,
          entrateInSospeso: 0,
          usciteInSospeso: 0,
        },
      ]),
    );
    expect(r.perStrumento).toEqual(
      expect.arrayContaining([
        {
          id: "bancaria",
          nome: "bancaria",
          entrate: 150000,
          uscite: 0,
          entrateInSospeso: 0,
          usciteInSospeso: 0,
        },
        {
          id: "amex",
          nome: "amex",
          entrate: 0,
          uscite: 10000,
          entrateInSospeso: 0,
          usciteInSospeso: 25000,
        },
      ]),
    );
  });
});
