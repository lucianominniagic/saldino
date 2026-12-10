export type AnnualMovement = {
  month: number;
  type: "entrata" | "uscita";
  amountCents: number;
  accounted: boolean;
};

export type AnnualMonthSummary = {
  month: number;
  income: number;
  expenses: number;
  difference: number;
};

export type AnnualReport = {
  openingBalance: number;
  closingBalance: number;
  totalIncome: number;
  totalExpenses: number;
  totalDifference: number;
  months: AnnualMonthSummary[];
};

export function summarizeAnnualReport(
  movements: AnnualMovement[],
  openingBalance: number,
): AnnualReport {
  const months = Array.from({ length: 12 }, (_, index) => ({
    month: index + 1,
    income: 0,
    expenses: 0,
    difference: 0,
  }));

  for (const movement of movements) {
    const summary = months[movement.month - 1];
    if (!summary) continue;

    if (movement.accounted) {
      if (movement.type === "entrata") summary.income += movement.amountCents;
      else summary.expenses += movement.amountCents;
    }
  }

  for (const month of months) {
    month.difference = month.income - month.expenses;
  }

  const totalIncome = months.reduce((total, month) => total + month.income, 0);
  const totalExpenses = months.reduce(
    (total, month) => total + month.expenses,
    0,
  );
  const totalDifference = totalIncome - totalExpenses;

  return {
    openingBalance,
    closingBalance: openingBalance + totalDifference,
    totalIncome,
    totalExpenses,
    totalDifference,
    months,
  };
}
