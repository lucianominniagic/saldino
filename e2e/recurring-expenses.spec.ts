import { expect, test } from "@playwright/test";
import { register, uniqueEmail } from "./helpers";

async function createRecurringExpense(
  page: import("@playwright/test").Page,
  description: string,
) {
  await page.getByRole("link", { name: "Spese ricorrenti" }).click();
  await page.getByRole("button", { name: "Nuova spesa ricorrente" }).click();

  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Descrizione").fill(description);
  await dialog.getByLabel("Importo (€)").fill("45,00");
  await dialog.getByLabel("Giorno del mese").fill("31");
  await dialog.getByRole("button", { name: "Salva" }).click();
  await expect(dialog).toBeHidden();
}

test("monthly recurring expenses are generated once and only missing ones are added", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await register(page, uniqueEmail());

  await createRecurringExpense(page, "e2e-recurring-first");
  await page.goto("/?m=2026-02");

  const addButton = page.getByRole("button", {
    name: "Aggiungi spese ricorrenti",
  });
  await expect(addButton).toBeVisible();
  await addButton.click();

  const firstMovement = page
    .getByRole("row")
    .filter({ hasText: "e2e-recurring-first" });
  await expect(firstMovement).toHaveCount(1);
  await expect(firstMovement).toContainText("28/02/2026");
  await expect(firstMovement).toContainText("in sospeso");
  await expect(
    firstMovement.getByRole("checkbox", { name: "Contabilizzato" }),
  ).not.toBeChecked();
  await expect(addButton).toHaveCount(0);

  await createRecurringExpense(page, "e2e-recurring-second");
  await page.goto("/?m=2026-02");
  await expect(addButton).toBeVisible();
  await addButton.click();

  await expect(firstMovement).toHaveCount(1);
  await expect(
    page.getByRole("row").filter({ hasText: "e2e-recurring-second" }),
  ).toHaveCount(1);
  await expect(addButton).toHaveCount(0);
});
