import ChevronLeft from "@mui/icons-material/ChevronLeft";
import ChevronRight from "@mui/icons-material/ChevronRight";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import { AppNavigation } from "@/app/app-navigation";
import { formatEuro } from "@/lib/money";
import type { AnnualReport } from "@/lib/annual-report";
import { annualReportToCsv } from "@/lib/report-csv";
import { CsvDownloadButton } from "../csv-download-button";

const MONTHS = Array.from({ length: 12 }, (_, index) =>
  new Intl.DateTimeFormat("it-IT", { month: "long" }).format(
    new Date(2024, index, 1),
  ),
);

export function AnnualReportView({
  year,
  report,
  previousYearHref,
  nextYearHref,
  monthlyReportHref,
  movementsHref,
}: {
  year: number;
  report: AnnualReport;
  previousYearHref: string;
  nextYearHref: string;
  monthlyReportHref: string;
  movementsHref: string;
}) {
  return (
    <Box>
      <AppNavigation
        current="report-annuale"
        hrefs={{ movimenti: movementsHref, report: monthlyReportHref }}
      />
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 1,
          mb: 2,
        }}
      >
        <Typography
          variant="h5"
          component="h1"
          sx={{ flexGrow: 1, width: { xs: "100%", sm: "auto" } }}
        >
          Report annuale
        </Typography>
        <CsvDownloadButton
          filename={`report-annuale-${year}.csv`}
          content={annualReportToCsv(year, report)}
        />
      </Box>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 1,
          mb: 3,
        }}
      >
        <IconButton href={previousYearHref} aria-label="Anno precedente">
          <ChevronLeft />
        </IconButton>
        <Typography
          variant="h5"
          component="p"
          sx={{ minWidth: 96, textAlign: "center" }}
        >
          {year}
        </Typography>
        <IconButton href={nextYearHref} aria-label="Anno successivo">
          <ChevronRight />
        </IconButton>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, minmax(0, 1fr))",
            lg: "repeat(3, minmax(0, 1fr))",
          },
          gap: 2,
          mb: 3,
        }}
      >
        <SummaryCard
          title="Saldo a inizio anno"
          value={report.openingBalance}
        />
        <SummaryCard title="Saldo a fine anno" value={report.closingBalance} />
        <SummaryCard
          title="Entrate contabilizzate"
          value={report.totalIncome}
        />
        <SummaryCard
          title="Uscite contabilizzate"
          value={report.totalExpenses}
        />
        <SummaryCard
          title="Differenza annuale"
          value={report.totalDifference}
          signed
        />
      </Box>

      <Typography variant="h6" component="h2" sx={{ mb: 1 }}>
        Entrate e uscite mese per mese
      </Typography>
      <Box sx={{ display: { xs: "grid", md: "none" }, gap: 1 }}>
        {report.months.map((month) => (
          <Paper key={month.month} variant="outlined" sx={{ p: 1.5 }}>
            <Typography
              variant="subtitle1"
              sx={{ fontWeight: 600, textTransform: "capitalize", mb: 1 }}
            >
              {MONTHS[month.month - 1]}
            </Typography>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                columnGap: 0.75,
              }}
            >
              <MonthAmount
                label="Entrate"
                value={month.income}
                color="success.main"
              />
              <MonthAmount
                label="Uscite"
                value={month.expenses}
                color="error.main"
              />
              <MonthAmount
                label="Differenza"
                value={month.difference}
                signed
                color={
                  month.difference > 0
                    ? "success.main"
                    : month.difference < 0
                      ? "error.main"
                      : undefined
                }
              />
            </Box>
          </Paper>
        ))}
      </Box>
      <TableContainer
        component={Paper}
        variant="outlined"
        sx={{ display: { xs: "none", md: "block" } }}
      >
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Mese</TableCell>
              <TableCell align="right">Entrate contabilizzate</TableCell>
              <TableCell align="right">Uscite contabilizzate</TableCell>
              <TableCell align="right">Differenza</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {report.months.map((month) => (
              <TableRow key={month.month} hover>
                <TableCell sx={{ textTransform: "capitalize" }}>
                  {MONTHS[month.month - 1]}
                </TableCell>
                <TableCell
                  align="right"
                  sx={{ color: "success.main", whiteSpace: "nowrap" }}
                >
                  {formatEuro(month.income)}
                </TableCell>
                <TableCell
                  align="right"
                  sx={{ color: "error.main", whiteSpace: "nowrap" }}
                >
                  {formatEuro(month.expenses)}
                </TableCell>
                <TableCell
                  align="right"
                  sx={{
                    color:
                      month.difference > 0
                        ? "success.main"
                        : month.difference < 0
                          ? "error.main"
                          : undefined,
                    fontWeight: 600,
                    whiteSpace: "nowrap",
                  }}
                >
                  {month.difference > 0 ? "+" : ""}
                  {formatEuro(month.difference)}
                </TableCell>
              </TableRow>
            ))}
            <TableRow>
              <TableCell sx={{ fontWeight: 700 }}>Totale anno</TableCell>
              <TableCell
                align="right"
                sx={{
                  color: "success.main",
                  fontWeight: 700,
                  whiteSpace: "nowrap",
                }}
              >
                {formatEuro(report.totalIncome)}
              </TableCell>
              <TableCell
                align="right"
                sx={{
                  color: "error.main",
                  fontWeight: 700,
                  whiteSpace: "nowrap",
                }}
              >
                {formatEuro(report.totalExpenses)}
              </TableCell>
              <TableCell
                align="right"
                sx={{
                  color:
                    report.totalDifference > 0
                      ? "success.main"
                      : report.totalDifference < 0
                        ? "error.main"
                        : undefined,
                  fontWeight: 700,
                  whiteSpace: "nowrap",
                }}
              >
                {report.totalDifference > 0 ? "+" : ""}
                {formatEuro(report.totalDifference)}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}

function SummaryCard({
  title,
  value,
  signed = false,
}: {
  title: string;
  value: number;
  signed?: boolean;
}) {
  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Typography variant="body2" color="text.secondary">
        {title}
      </Typography>
      <Typography
        variant="h6"
        component="p"
        sx={{
          fontWeight: 600,
          fontVariantNumeric: "tabular-nums",
          color:
            signed && value > 0
              ? "success.main"
              : signed && value < 0
                ? "error.main"
                : "text.primary",
        }}
      >
        {signed && value > 0 ? "+" : ""}
        {formatEuro(value)}
      </Typography>
    </Paper>
  );
}

function MonthAmount({
  label,
  value,
  color,
  signed = false,
}: {
  label: string;
  value: number;
  color?: string;
  signed?: boolean;
}) {
  return (
    <Box sx={{ minWidth: 0, display: "grid", gap: 0.25 }}>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography
        variant="caption"
        sx={{
          fontWeight: 600,
          fontVariantNumeric: "tabular-nums",
          whiteSpace: "nowrap",
          fontSize: "clamp(0.68rem, 3.2vw, 0.875rem)",
          color,
        }}
      >
        {signed && value > 0 ? "+" : ""}
        {formatEuro(value)}
      </Typography>
    </Box>
  );
}
