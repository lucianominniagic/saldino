export type Credentials = { email: string; password: string };
export type PasswordChangeErrors = {
  currentPassword?: string;
  newPassword?: string;
  confirmPassword?: string;
};

export type ValidationResult =
  | { ok: true; value: Credentials }
  | { ok: false; errors: { email?: string; password?: string } };

export type PasswordChangeValidationResult =
  | {
      ok: true;
      value: { currentPassword: string; newPassword: string };
    }
  | { ok: false; errors: PasswordChangeErrors };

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

export function validatePasswordChange(
  currentPassword: unknown,
  newPassword: unknown,
  confirmPassword: unknown,
): PasswordChangeValidationResult {
  const current = typeof currentPassword === "string" ? currentPassword : "";
  const next = typeof newPassword === "string" ? newPassword : "";
  const confirmation =
    typeof confirmPassword === "string" ? confirmPassword : "";
  const errors: PasswordChangeErrors = {};

  if (!current) errors.currentPassword = "Inserisci la password attuale";
  if (!next) errors.newPassword = "Inserisci la nuova password";
  else if (next.length < MIN_PASSWORD_LENGTH)
    errors.newPassword = `Almeno ${MIN_PASSWORD_LENGTH} caratteri`;
  if (!confirmation) errors.confirmPassword = "Conferma la nuova password";
  else if (next !== confirmation)
    errors.confirmPassword = "Le password non coincidono";
  if (current && next && current === next)
    errors.newPassword = "Scegli una password diversa da quella attuale";

  if (errors.currentPassword || errors.newPassword || errors.confirmPassword) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    value: { currentPassword: current, newPassword: next },
  };
}
