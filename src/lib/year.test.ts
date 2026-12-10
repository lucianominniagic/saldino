import { describe, expect, it } from "vitest";
import { parseYear } from "./year";

describe("parseYear", () => {
  const now = new Date(2026, 11, 10);

  it("accepts a valid year", () => {
    expect(parseYear("2024", now)).toBe(2024);
    expect(parseYear("0001", now)).toBe(1);
  });

  it("falls back to the current year for invalid values", () => {
    expect(parseYear("26", now)).toBe(2026);
    expect(parseYear("9999", now)).toBe(2026);
    expect(parseYear(undefined, now)).toBe(2026);
  });
});
