"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { db } from "@/db";
import { users } from "@/db/schema";
import { isRegistrationAllowed } from "@/lib/registration";
import {
  validateCredentials,
  validatePasswordChange,
  type PasswordChangeErrors,
} from "@/lib/auth-validation";
import { verifySession } from "@/lib/dal";
import { createSession, deleteSession } from "@/lib/session";

export type AuthState =
  | {
      errors?: { email?: string; password?: string; form?: string };
      email?: string;
    }
  | undefined;

export type ChangePasswordState =
  | { errors?: PasswordChangeErrors & { form?: string }; ok?: boolean }
  | undefined;

// Hash valido ma fittizio: tiene simile il tempo di risposta se l'utente non esiste
let dummyHash: string | undefined;
async function getDummyHash() {
  return (dummyHash ??= await bcrypt.hash("dummy-password", 12));
}

export async function register(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  if (!isRegistrationAllowed())
    return { errors: { form: "Registrazioni disabilitate" } };

  const v = validateCredentials(
    formData.get("email"),
    formData.get("password"),
    { checkPasswordLength: true },
  );
  if (!v.ok)
    return { errors: v.errors, email: String(formData.get("email") ?? "") };

  const passwordHash = await bcrypt.hash(v.value.password, 12);
  const [created] = await db
    .insert(users)
    .values({ email: v.value.email, passwordHash })
    .onConflictDoNothing()
    .returning({ id: users.id });

  if (!created)
    return { errors: { email: "Email già registrata" }, email: v.value.email };

  await createSession(created.id);
  redirect("/");
}

export async function login(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const v = validateCredentials(
    formData.get("email"),
    formData.get("password"),
    { checkPasswordLength: false },
  );
  if (!v.ok)
    return { errors: v.errors, email: String(formData.get("email") ?? "") };

  const [user] = await db
    .select({ id: users.id, passwordHash: users.passwordHash })
    .from(users)
    .where(eq(users.email, v.value.email))
    .limit(1);

  const ok = await bcrypt.compare(
    v.value.password,
    user?.passwordHash ?? (await getDummyHash()),
  );
  if (!user || !ok)
    return {
      errors: { form: "Credenziali non valide" },
      email: v.value.email,
    };

  await createSession(user.id);
  redirect("/");
}

export async function logout() {
  await deleteSession();
  redirect("/login");
}

export async function changePassword(
  _prev: ChangePasswordState,
  formData: FormData,
): Promise<ChangePasswordState> {
  const { userId } = await verifySession();
  const validation = validatePasswordChange(
    formData.get("currentPassword"),
    formData.get("newPassword"),
    formData.get("confirmPassword"),
  );
  if (!validation.ok) return { errors: validation.errors };

  const [user] = await db
    .select({ passwordHash: users.passwordHash })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  if (!user) return { errors: { form: "Utente non trovato" } };

  const currentPasswordMatches = await bcrypt.compare(
    validation.value.currentPassword,
    user.passwordHash,
  );
  if (!currentPasswordMatches)
    return { errors: { currentPassword: "Password attuale non corretta" } };

  const passwordHash = await bcrypt.hash(validation.value.newPassword, 12);
  const [updated] = await db
    .update(users)
    .set({ passwordHash })
    .where(eq(users.id, userId))
    .returning({ id: users.id });
  if (!updated)
    return { errors: { form: "Impossibile aggiornare la password" } };

  revalidatePath("/profilo");
  return { ok: true };
}
