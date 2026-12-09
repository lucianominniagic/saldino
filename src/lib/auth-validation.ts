export type Credentials = { email: string; password: string };

export type ValidationResult =
  | { ok: true; value: Credentials }
  | { ok: false; errors: { email?: string; password?: string } };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MIN_PASSWORD_LENGTH = 8;

export function validateCredentials(
  email: unknown,
  password: unknown,
  { checkPasswordLength }: { checkPasswordLength: boolean },
): ValidationResult {
  const errors: { email?: string; password?: string } = {};
  const e = typeof email === "string" ? email.trim().toLowerCase() : "";
  const p = typeof password === "string" ? password : "";

  if (!EMAIL_RE.test(e)) errors.email = "Email non valida";
  if (!p) errors.password = "Password obbligatoria";
  else if (checkPasswordLength && p.length < MIN_PASSWORD_LENGTH)
    errors.password = `Almeno ${MIN_PASSWORD_LENGTH} caratteri`;

  if (errors.email || errors.password) return { ok: false, errors };
  return { ok: true, value: { email: e, password: p } };
}
