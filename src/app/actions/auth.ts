"use server";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { db } from "@/db";
import { users } from "@/db/schema";
import { validateCredentials } from "@/lib/auth-validation";
import { createSession, deleteSession } from "@/lib/session";

export type AuthState =
  | {
      errors?: { email?: string; password?: string; form?: string };
      email?: string;
    }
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
  if (process.env.ALLOW_REGISTRATION === "false")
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
