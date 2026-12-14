import { expect, test } from "@playwright/test";
import { logout, register, uniqueEmail } from "./helpers";

test("registration link is hidden when registration is disabled", async ({
  page,
}) => {
  await page.goto("/login");

  await expect(page.getByRole("link", { name: "Registrati" })).toHaveCount(0);
});

test("registration page is unavailable when registration is disabled", async ({
  page,
}) => {
  await page.goto("/register");

  await expect(page).toHaveURL("/login");
});

test("a user can register, log out, and log in", async ({ page }) => {
  const email = uniqueEmail();
  const password = "e2e-initial-password";

  await register(page, email, password);
  await logout(page);

  await page.getByLabel("Email").fill(email);
  await page.getByRole("textbox", { name: "Password" }).fill(password);
  await page.getByRole("button", { name: "Accedi" }).click();

  await expect(page).toHaveURL("/");
  await expect(page.getByRole("button", { name: "Nuovo" })).toBeVisible();
});

test("protected profile redirects unauthenticated users to login", async ({
  page,
}) => {
  await page.goto("/profilo");

  await expect(page).toHaveURL("/login");
  await expect(page.getByRole("heading", { name: "Accedi" })).toBeVisible();
});

test("invalid credentials do not create an authenticated session", async ({
  page,
}) => {
  const email = uniqueEmail();

  await register(page, email);
  await logout(page);
  await page.getByLabel("Email").fill(email);
  await page.getByRole("textbox", { name: "Password" }).fill("wrong-password");
  await page.getByRole("button", { name: "Accedi" }).click();

  await expect(page.getByText("Credenziali non valide")).toBeVisible();
  await expect(page).toHaveURL("/login");
});
