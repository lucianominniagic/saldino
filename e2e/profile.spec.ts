import { expect, test } from "@playwright/test";
import { logout, register, uniqueEmail } from "./helpers";

test("user changes password with the current password and signs in with the new one", async ({
  page,
}) => {
  const email = uniqueEmail();
  const currentPassword = "e2e-initial-password";
  const newPassword = "e2e-updated-password";

  await register(page, email, currentPassword);
  await page.getByRole("link", { name: "Profilo" }).click();
  await expect(page).toHaveURL("/profilo");

  await page.getByLabel("Password attuale").fill("wrong-current-password");
  const newPasswordField = page.getByRole("textbox", {
    name: "Nuova password",
    description: "Almeno 8 caratteri",
  });
  await newPasswordField.fill(newPassword);
  await page.getByLabel("Conferma nuova password").fill(newPassword);
  await page.getByRole("button", { name: "Aggiorna password" }).click();
  await expect(page.getByText("Password attuale non corretta")).toBeVisible();

  await page.getByLabel("Password attuale").fill(currentPassword);
  await newPasswordField.fill(newPassword);
  await page.getByLabel("Conferma nuova password").fill("different-password");
  await page.getByRole("button", { name: "Aggiorna password" }).click();
  await expect(page.getByText("Le password non coincidono")).toBeVisible();

  await page.getByLabel("Password attuale").fill(currentPassword);
  await newPasswordField.fill(newPassword);
  await page.getByLabel("Conferma nuova password").fill(newPassword);
  await page.getByRole("button", { name: "Aggiorna password" }).click();
  await expect(page.getByText("Password aggiornata")).toBeVisible();
  await logout(page);

  await page.getByLabel("Email").fill(email);
  await page.getByRole("textbox", { name: "Password" }).fill(newPassword);
  await page.getByRole("button", { name: "Accedi" }).click();

  await expect(page).toHaveURL("/");
  await expect(page.getByRole("button", { name: "Nuovo" })).toBeVisible();
});
