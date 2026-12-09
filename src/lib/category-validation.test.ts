import { describe, expect, it } from "vitest";
import { validateCategoryName } from "./category-validation";

describe("validateCategoryName", () => {
  it("trimma e accetta un nome valido", () => {
    expect(validateCategoryName("  Spesa alimentare  ")).toEqual({
      ok: true,
      name: "Spesa alimentare",
    });
  });

  it.each([undefined, "", "   ", "x".repeat(41)])("rifiuta %j", (value) => {
    expect(validateCategoryName(value).ok).toBe(false);
  });
});
