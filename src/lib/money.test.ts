import { describe, expect, it } from "vitest";
import { centesimiToInput, parseEuro, parseSaldoInizialeEuro } from "./money";

describe("parseEuro", () => {
  it.each([
    ["12,50", 1250],
    ["12.50", 1250],
    ["12,5", 1250],
    ["1.234,56", 123456],
    ["1.234", 123400],
    ["1234", 123400],
    ["0,01", 1],
    ["€ 7", 700],
    ["19.99", 1999],
  ])("%s -> %i", (input, expected) => {
    expect(parseEuro(input)).toBe(expected);
  });

  it.each(["", "abc", "0", "0,00", "-5", "12,345", "1,2,3", "99999999999"])(
    "rifiuta %j",
    (input) => {
      expect(parseEuro(input)).toBeNull();
    },
  );
});

describe("centesimiToInput", () => {
  it("formatta per il campo di input", () => {
    expect(centesimiToInput(1250)).toBe("12,50");
    expect(centesimiToInput(5)).toBe("0,05");
    expect(centesimiToInput(-123450)).toBe("-1234,50");
  });
});

describe("parseSaldoInizialeEuro", () => {
  it.each([
    ["0", 0],
    ["1.234,56", 123456],
    ["-12,50", -1250],
    ["-1.234,56", -123456],
  ])("%s -> %i", (input, expected) => {
    expect(parseSaldoInizialeEuro(input)).toBe(expected);
  });

  it.each(["", "abc", "12,345", "21474836,48", "-21474836,49"])(
    "rifiuta %j",
    (input) => {
      expect(parseSaldoInizialeEuro(input)).toBeNull();
    },
  );
});
