import { expect, test } from "@playwright/test";
import { createMovement, downloadCsv, register, uniqueEmail } from "./helpers";

test("monthly and annual reports show and export accounted amounts correctly", async ({
  page,
}) => {
  await register(page, uniqueEmail());
  await createMovement(page, {
    description: "e2e-salary",
    amount: "1200,00",
    type: "entrata",
  });
  await createMovement(page, {
    description: "e2e-paid-expense",
    amount: "50,00",
  });
  await createMovement(page, {
    description: "e2e-pending-expense",
    amount: "12,34",
    accounted: false,
  });

  await page.goto("/report");
  await expect(
    page
      .getByText("Entrate contabilizzate", { exact: true })
      .first()
      .locator(".."),
  ).toContainText(/1200,00\s*€/);
  await expect(
    page
      .getByText("Uscite contabilizzate", { exact: true })
      .first()
      .locator(".."),
  ).toContainText(/50,00\s*€/);
  await expect(
    page.getByText("Uscite in sospeso", { exact: true }).locator(".."),
  ).toContainText(/12,34\s*€/);

  const monthlyCsv = await downloadCsv(page);
  expect(monthlyCsv).toContain(
    ";Riepilogo;Totale;1200,00;50,00;1150,00;0,00;12,34;-12,34",
  );

  const year = new Date().getFullYear();
  await page.goto(`/report/annuale?y=${year}`);
  await expect(
    page
      .getByText("Entrate contabilizzate", { exact: true })
      .first()
      .locator(".."),
  ).toContainText(/1200,00\s*€/);
  await expect(
    page
      .getByText("Uscite contabilizzate", { exact: true })
      .first()
      .locator(".."),
  ).toContainText(/50,00\s*€/);
  await expect(
    page.getByText("Differenza annuale", { exact: true }).locator(".."),
  ).toContainText(/1150,00\s*€/);

  const annualCsv = await downloadCsv(page);
  expect(annualCsv).toContain(
    `Totale anno ${year};1200,00;50,00;1150,00;0,00;1150,00`,
  );
  expect(annualCsv).not.toContain("12,34");
});
