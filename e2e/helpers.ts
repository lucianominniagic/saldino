import { randomUUID } from "node:crypto";
import { expect, type Page } from "@playwright/test";

export function uniqueEmail(): string {
  return `e2e-${randomUUID()}@example.test`;
}

export async function register(
  page: Page,
  email: string,
  password = "e2e-initial-password",
) {
  await page.goto("/register");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Crea account" }).click();
  await expect(page).toHaveURL("/");
  await expect(
    page.getByRole("link", { name: "Vai alla home Saldino" }),
  ).toBeVisible();
}

export async function logout(page: Page) {
  await page.getByRole("link", { name: "Profilo" }).click();
  await expect(page).toHaveURL("/profilo");
  await page.getByRole("button", { name: "Esci" }).click();
  await expect(page).toHaveURL("/login");
}
