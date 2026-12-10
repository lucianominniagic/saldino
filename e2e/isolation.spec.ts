import { expect, test } from "@playwright/test";
import { createMovement, downloadCsv, register, uniqueEmail } from "./helpers";

test("user data stays isolated in movements, reports, and CSV exports", async ({
  browser,
}) => {
  const description = `private-e2e-${uniqueEmail()}`;
  const amount = "9876,54";
  const firstContext = await browser.newContext({ acceptDownloads: true });
  const firstPage = await firstContext.newPage();

  await register(firstPage, uniqueEmail());
  await createMovement(firstPage, { description, amount });
  await expect(
    firstPage.getByRole("cell", { name: description }),
  ).toBeVisible();
  await firstPage.goto("/report");
  const ownMonthlyCsv = await downloadCsv(firstPage);
  expect(ownMonthlyCsv).toContain(amount);

  const secondContext = await browser.newContext({ acceptDownloads: true });
  const secondPage = await secondContext.newPage();
  await register(secondPage, uniqueEmail());
  await expect(secondPage.getByRole("cell", { name: description })).toHaveCount(
    0,
  );

  await secondPage.goto("/report");
  await expect(
    secondPage.getByText("Nessun movimento nel mese").last(),
  ).toBeVisible();
  const otherMonthlyCsv = await downloadCsv(secondPage);
  expect(otherMonthlyCsv).not.toContain(description);
  expect(otherMonthlyCsv).not.toContain(amount);
  expect(otherMonthlyCsv).toContain(";Riepilogo;Totale;0,00;0,00;");

  await secondPage.goto(`/report/annuale?y=${new Date().getFullYear()}`);
  const otherAnnualCsv = await downloadCsv(secondPage);
  expect(otherAnnualCsv).not.toContain(description);
  expect(otherAnnualCsv).not.toContain(amount);
  expect(otherAnnualCsv).toContain(
    `Totale anno ${new Date().getFullYear()};0,00;0,00;0,00;0,00;0,00`,
  );

  await firstContext.close();
  await secondContext.close();
});
