import { describe, expect, it } from "vitest";
import { monthRange, parseMonth, shiftMonth } from "./month";

describe("month", () => {
  it("parseMonth usa il mese corrente se il valore non è valido", () => {
    const now = new Date(2026, 11, 9);
    expect(parseMonth("2026-03", now)).toEqual({ year: 2026, month: 3 });
    expect(parseMonth("2026-13", now)).toEqual({ year: 2026, month: 12 });
    expect(parseMonth(undefined, now)).toEqual({ year: 2026, month: 12 });
  });

  it("shiftMonth attraversa gli anni", () => {
    expect(shiftMonth({ year: 2026, month: 12 }, 1)).toEqual({
      year: 2027,
      month: 1,
    });
    expect(shiftMonth({ year: 2026, month: 1 }, -1)).toEqual({
      year: 2025,
      month: 12,
    });
  });

  it("monthRange è un intervallo semiaperto", () => {
    expect(monthRange({ year: 2026, month: 12 })).toEqual({
      start: "2026-12-01",
      end: "2027-01-01",
    });
  });
});
