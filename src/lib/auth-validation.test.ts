import { describe, expect, it } from "vitest";
import { validateCredentials, validatePasswordChange } from "./auth-validation";

describe("validateCredentials", () => {
  it("normalizza l'email", () => {
    const r = validateCredentials(" Foo@Bar.IT ", "password1", {
      checkPasswordLength: true,
    });
    expect(r).toEqual({
      ok: true,
      value: { email: "foo@bar.it", password: "password1" },
    });
  });

  describe("validatePasswordChange", () => {
    it("requires a correct confirmation and a new password of sufficient length", () => {
      const result = validatePasswordChange(
        "old-password",
        "short",
        "different",
      );

      expect(result).toEqual({
        ok: false,
        errors: {
          newPassword: "Almeno 8 caratteri",
          confirmPassword: "Le password non coincidono",
        },
      });
    });

    it("accepts the current password and matching new password fields", () => {
      expect(
        validatePasswordChange("old-password", "new-password", "new-password"),
      ).toEqual({
        ok: true,
        value: {
          currentPassword: "old-password",
          newPassword: "new-password",
        },
      });
    });
  });

  it("rifiuta email non valida e password corta in registrazione", () => {
    const r = validateCredentials("nope", "123", { checkPasswordLength: true });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.errors)).toEqual(["email", "password"]);
  });

  it("al login non impone la lunghezza minima", () => {
    const r = validateCredentials("a@b.it", "x", {
      checkPasswordLength: false,
    });
    expect(r.ok).toBe(true);
  });
});
