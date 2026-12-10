import { describe, expect, it } from "vitest";
import { summarizeAnnualReport } from "./annual-report";
import { monthlyReportToCsv, annualReportToCsv } from "./report-csv";

describe("report CSV exports", () => {
  it("exports monthly totals and groupings in Excel-friendly Italian CSV", () => {
    const csv = monthlyReportToCsv(
      {
        entrate: 125050,
        uscite: 5000,
        saldo: 120050,
        entrateInSospeso: 0,
        usciteInSospeso: 10050,
        saldoInSospeso: -10050,
        perCategoria: [
          {
            id: "rent",
            nome: '=HYPERLINK("https://example.com")',
            entrate: 0,
            uscite: 5000,
            entrateInSospeso: 0,
            usciteInSospeso: 10050,
          },
        ],
        perStrumento: [
          {
            id: "amex",
            nome: "amex",
            entrate: 0,
            uscite: 5000,
            entrateInSospeso: 0,
            usciteInSospeso: 10050,
          },
        ],
      },
      "gennaio 2026",
    );

    expect(csv).toContain("\uFEFFPeriodo;Sezione;Voce;");
    expect(csv).toContain("gennaio 2026;Riepilogo;Totale;1250,50;50,00");
    expect(csv).toContain(
      `gennaio 2026;Categoria;"'=HYPERLINK(""https://example.com"")";0,00;50,00;-50,00`,
    );
    expect(csv).toContain("gennaio 2026;Strumento;Carta Amex;");
    expect(csv.endsWith("\r\n")).toBe(true);
  });

  it("exports all months and annual opening and closing balances", () => {
    const report = summarizeAnnualReport(
      [
        {
          month: 1,
          type: "entrata",
          amountCents: 50000,
          accounted: true,
        },
        {
          month: 1,
          type: "uscita",
          amountCents: 10000,
          accounted: true,
        },
        {
          month: 1,
          type: "entrata",
          amountCents: 25000,
          accounted: false,
        },
      ],
      100000,
    );

    const csv = annualReportToCsv(2026, report);
    const rows = csv.split("\r\n");

    expect(csv).toContain("\uFEFFMese;Entrate contabilizzate (€);");
    expect(rows).toContain("gennaio;500,00;100,00;400,00;;");
    expect(rows).toContain(
      "Totale anno 2026;500,00;100,00;400,00;1000,00;1400,00",
    );
    expect(rows).toHaveLength(15);
  });
});
