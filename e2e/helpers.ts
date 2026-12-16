import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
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

export async function createMovement(
  page: Page,
  {
    description,
    amount,
    type = "uscita",
    strumento = "bancaria",
    accounted = true,
  }: {
    description: string;
    amount: string;
    type?: "entrata" | "uscita";
    strumento?: "bancaria" | "amex" | "mastercard";
    accounted?: boolean;
  },
) {
  await page.getByRole("button", { name: "Nuovo" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Importo (€)").fill(amount);
  await dialog.getByLabel("Descrizione").fill(description);

  if (type !== "uscita") {
    await dialog.getByLabel("Tipo").click();
    await page.getByRole("option", { name: "Entrata" }).click();
  }
  if (strumento !== "bancaria") {
    const strumentoLabel =
      strumento === "amex" ? "Carta Amex" : "Carta Mastercard";
    await dialog.getByLabel("Strumento").click();
    await page.getByRole("option", { name: strumentoLabel }).click();
  }
  if (!accounted) {
    await dialog.getByRole("switch", { name: "Contabilizzato" }).click();
  }

  await dialog.getByRole("button", { name: "Salva" }).click();
  await expect(dialog).toBeHidden();
  await expect(
    page.getByRole("row").filter({ hasText: description }),
  ).toBeVisible();
}

export async function downloadCsv(page: Page): Promise<string> {
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Esporta CSV" }).click();
  const download = await downloadPromise;
  const path = await download.path();

  if (!path) throw new Error("CSV download did not produce a file.");
  return readFile(path, "utf8");
}
