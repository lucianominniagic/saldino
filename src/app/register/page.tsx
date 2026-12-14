import { AuthForm } from "../auth-form";
import { isRegistrationAllowed } from "@/lib/registration";
import { connection } from "next/server";
import { redirect } from "next/navigation";

export const instant = false;

export default async function RegisterPage() {
  await connection();
  if (!isRegistrationAllowed()) redirect("/login");

  return <AuthForm mode="register" />;
}
