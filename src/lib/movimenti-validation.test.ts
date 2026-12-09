import { describe, expect, it } from "vitest";
import { validateMovimento } from "./movimenti-validation";

const valid = {
  tipo: "uscita",
  strumento: "amex",
  importo: "12,50",
  data: "2026-12-09",
  descrizione: "  Spesa  ",
  categoriaId: "",
  contabilizzato: "on",
};

describe("validateMovimento", () => {
  it("accetta un movimento valido e normalizza i campi", () => {
    expect(validateMovimento(valid)).toEqual({
      ok: true,
      value: {
        tipo: "uscita",
        strumento: "amex",
        importoCentesimi: 1250,
        data: "2026-12-09",
        descrizione: "Spesa",
        categoriaId: null,
        contabilizzato: true,
      },
    });
  });

  it("senza switch il movimento è non contabilizzato", () => {
    const r = validateMovimento({ ...valid, contabilizzato: undefined });
    expect(r.ok && r.value.contabilizzato).toBe(false);
  });

  it("segnala i campi non validi", () => {
    const r = validateMovimento({
      ...valid,
      tipo: "x",
      importo: "0",
      data: "2026-02-30",
    });
    expect(r.ok).toBe(false);
    if (!r.ok)
      expect(Object.keys(r.errors)).toEqual(["tipo", "importo", "data"]);
  });
});
