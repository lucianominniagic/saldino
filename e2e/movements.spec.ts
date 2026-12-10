import { expect, test } from "@playwright/test";
import { createMovement, register, uniqueEmail } from "./helpers";

test("user can create, edit, account, delete, and paginate movements", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await register(page, uniqueEmail());

  for (let index = 1; index <= 11; index += 1) {
    await createMovement(page, {
      description: `e2e-movement-${String(index).padStart(2, "0")}`,
      amount: "10,00",
    });
  }

  const movementRows = page
    .getByRole("row")
    .filter({ hasText: /e2e-movement-\d{2}/ });
  await expect(movementRows).toHaveCount(10);

  const pagination = page.getByRole("navigation", {
    name: "Pagine dei movimenti",
  });
  await pagination.getByRole("link", { name: "2" }).click();
  await expect(movementRows).toHaveCount(1);
  await pagination.getByRole("link", { name: "1" }).click();
  await expect(movementRows).toHaveCount(10);

  const row = movementRows.first();
  await row.getByRole("button", { name: "Modifica movimento" }).click();
  const editDialog = page.getByRole("dialog");
  await editDialog.getByLabel("Descrizione").fill("e2e-movement-edited");
  await editDialog.getByRole("button", { name: "Salva" }).click();

  const editedRow = page
    .getByRole("row")
    .filter({ hasText: "e2e-movement-edited" });
  await expect(editedRow).toBeVisible();
  const accountedCheckbox = editedRow.getByRole("checkbox", {
    name: "Contabilizzato",
  });
  await expect(accountedCheckbox).toBeChecked();
  await accountedCheckbox.click();
  await expect(accountedCheckbox).not.toBeChecked();

  await editedRow.getByRole("button", { name: "Elimina movimento" }).click();
  const deleteDialog = page.getByRole("dialog");
  await expect(
    deleteDialog.getByRole("heading", { name: "Eliminare il movimento?" }),
  ).toBeVisible();
  await deleteDialog.getByRole("button", { name: "Elimina" }).click();
  await expect(editedRow).toHaveCount(0);
});
