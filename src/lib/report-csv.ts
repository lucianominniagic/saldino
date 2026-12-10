import type { AnnualReport } from "./annual-report";
import type { RiepilogoGruppo, RiepilogoMensile } from "./report";
import { strumentoLabel } from "./strumento-label";

type CsvCell = {
  value: string;
  isText: boolean;
};

const text = (value: string): CsvCell => ({ value, isText: true });

const amount = (valueInCents: number): CsvCell => ({
  value: formatCents(valueInCents),
  isText: false,
});

export function monthlyReportToCsv(
  report: RiepilogoMensile,
  monthLabel: string,
): string {
  const rows: CsvCell[][] = [
    [
      text("Periodo"),
      text("Sezione"),
      text("Voce"),
      text("Entrate contabilizzate (€)"),
      text("Uscite contabilizzate (€)"),
      text("Saldo contabilizzato (€)"),
      text("Entrate in sospeso (€)"),
      text("Uscite in sospeso (€)"),
      text("Saldo in sospeso (€)"),
    ],
    [
      text(monthLabel),
      text("Riepilogo"),
      text("Totale"),
      amount(report.entrate),
      amount(report.uscite),
      amount(report.saldo),
      amount(report.entrateInSospeso),
      amount(report.usciteInSospeso),
      amount(report.saldoInSospeso),
    ],
    ...report.perCategoria.map((row) =>
      groupToCsvRow(monthLabel, "Categoria", row),
    ),
    ...report.perStrumento.map((row) =>
      groupToCsvRow(monthLabel, "Strumento", row, strumentoLabel(row.id)),
    ),
  ];

  return serializeCsv(rows);
}

export function annualReportToCsv(year: number, report: AnnualReport): string {
  const monthNames = Array.from({ length: 12 }, (_, index) =>
    new Intl.DateTimeFormat("it-IT", { month: "long" }).format(
      new Date(2024, index, 1),
    ),
  );
  const rows: CsvCell[][] = [
    [
      text("Mese"),
      text("Entrate contabilizzate (€)"),
      text("Uscite contabilizzate (€)"),
      text("Differenza (€)"),
      text("Saldo a inizio anno (€)"),
      text("Saldo a fine anno (€)"),
    ],
    ...report.months.map((month) => [
      text(monthNames[month.month - 1]),
      amount(month.income),
      amount(month.expenses),
      amount(month.difference),
      text(""),
      text(""),
    ]),
    [
      text(`Totale anno ${year}`),
      amount(report.totalIncome),
      amount(report.totalExpenses),
      amount(report.totalDifference),
      amount(report.openingBalance),
      amount(report.closingBalance),
    ],
  ];

  return serializeCsv(rows);
}

function groupToCsvRow(
  monthLabel: string,
  section: string,
  group: RiepilogoGruppo,
  label = group.nome,
): CsvCell[] {
  return [
    text(monthLabel),
    text(section),
    text(label),
    amount(group.entrate),
    amount(group.uscite),
    amount(group.entrate - group.uscite),
    amount(group.entrateInSospeso),
    amount(group.usciteInSospeso),
    amount(group.entrateInSospeso - group.usciteInSospeso),
  ];
}

function serializeCsv(rows: CsvCell[][]): string {
  return (
    "\uFEFF" +
    rows.map((row) => row.map(serializeCell).join(";")).join("\r\n") +
    "\r\n"
  );
}

function serializeCell(cell: CsvCell): string {
  const value =
    cell.isText && /^[\t\r ]*[=+\-@]/.test(cell.value)
      ? `'${cell.value}`
      : cell.value;
  const escaped = value.replaceAll('"', '""');
  return /[;"\r\n]/.test(value) ? `"${escaped}"` : escaped;
}

function formatCents(valueInCents: number): string {
  const sign = valueInCents < 0 ? "-" : "";
  const absoluteValue = Math.abs(valueInCents);
  const units = Math.floor(absoluteValue / 100);
  const cents = String(absoluteValue % 100).padStart(2, "0");

  return `${sign}${units},${cents}`;
}
