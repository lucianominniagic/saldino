import { AuthForm } from "../auth-form";
import { isRegistrationAllowed } from "@/lib/registration";
import { connection } from "next/server";

export const instant = false;

export default async function LoginPage() {
  await connection();
  return (
    <AuthForm mode="login" registrationAllowed={isRegistrationAllowed()} />
  );
}
