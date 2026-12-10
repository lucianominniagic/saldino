import { describe, expect, it } from "vitest";
import { summarizeAnnualReport } from "./annual-report";

describe("summarizeAnnualReport", () => {
  it("computes monthly differences and opening and closing balances from accounted movements", () => {
    const report = summarizeAnnualReport(
      [
        {
          month: 1,
          type: "entrata",
          amountCents: 250000,
          accounted: true,
        },
        {
          month: 1,
          type: "uscita",
          amountCents: 50000,
          accounted: true,
        },
        {
          month: 12,
          type: "uscita",
          amountCents: 10000,
          accounted: false,
        },
        {
          month: 2,
          type: "entrata",
          amountCents: 30000,
          accounted: false,
        },
        {
          month: 13,
          type: "entrata",
          amountCents: 999999,
          accounted: true,
        },
      ],
      120000,
    );

    expect(report.openingBalance).toBe(120000);
    expect(report.closingBalance).toBe(320000);
    expect(report.totalIncome).toBe(250000);
    expect(report.totalExpenses).toBe(50000);
    expect(report.totalDifference).toBe(200000);
    expect(report.months).toHaveLength(12);
    expect(report.months[0]).toEqual({
      month: 1,
      income: 250000,
      expenses: 50000,
      difference: 200000,
    });
    expect(report.months[11]).toEqual({
      month: 12,
      income: 0,
      expenses: 0,
      difference: 0,
    });
    expect(report.months[1].difference).toBe(0);
  });
});
