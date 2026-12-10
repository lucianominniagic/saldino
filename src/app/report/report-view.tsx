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
import type { RiepilogoGruppo, RiepilogoMensile } from "@/lib/report";

const STRUMENTO_LABEL = {
  bancaria: "Bancaria",
  amex: "Carta Amex",
  mastercard: "Carta Mastercard",
} as const;

export function ReportView({
  report,
  monthLabel,
  prevHref,
  nextHref,
  movementsHref,
  annualReportHref,
}: {
  report: RiepilogoMensile;
  monthLabel: string;
  prevHref: string;
  nextHref: string;
  movementsHref: string;
  annualReportHref: string;
}) {
  return (
    <Box>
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
          variant="h4"
          component="h1"
          sx={{ flexGrow: 1, width: { xs: "100%", sm: "auto" } }}
        >
          Report mensile
        </Typography>
      </Box>
      <AppNavigation
        current="report"
        hrefs={{ movimenti: movementsHref, "report-annuale": annualReportHref }}
      />

      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 1,
          mb: 3,
        }}
      >
        <IconButton href={prevHref} aria-label="Mese precedente">
          <ChevronLeft />
        </IconButton>
        <Typography
          variant="h6"
          sx={{
            minWidth: 160,
            textAlign: "center",
            textTransform: "capitalize",
          }}
        >
          {monthLabel}
        </Typography>
        <IconButton href={nextHref} aria-label="Mese successivo">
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
        <SummaryCard title="Entrate contabilizzate" value={report.entrate} />
        <SummaryCard title="Uscite contabilizzate" value={report.uscite} />
        <SummaryCard title="Saldo contabilizzato" value={report.saldo} signed />
        <SummaryCard
          title="Entrate in sospeso"
          value={report.entrateInSospeso}
        />
        <SummaryCard title="Uscite in sospeso" value={report.usciteInSospeso} />
        <SummaryCard
          title="Saldo in sospeso"
          value={report.saldoInSospeso}
          signed
        />
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", xl: "repeat(2, minmax(0, 1fr))" },
          gap: 2,
        }}
      >
        <ReportTable
          title="Per categoria"
          firstColumnLabel="Categoria"
          rows={report.perCategoria}
        />
        <ReportTable
          title="Per strumento"
          firstColumnLabel="Strumento"
          rows={report.perStrumento.map((row) => ({
            ...row,
            nome: strumentoLabel(row.id),
          }))}
        />
      </Box>
    </Box>
  );
}

function strumentoLabel(id: string): string {
  switch (id) {
    case "bancaria":
      return STRUMENTO_LABEL.bancaria;
    case "amex":
      return STRUMENTO_LABEL.amex;
    case "mastercard":
      return STRUMENTO_LABEL.mastercard;
    default:
      return id;
  }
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

function ReportTable({
  title,
  firstColumnLabel,
  rows,
}: {
  title: string;
  firstColumnLabel: string;
  rows: RiepilogoGruppo[];
}) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography variant="h6" component="h2" sx={{ mb: 1 }}>
        {title}
      </Typography>
      <Box sx={{ display: { xs: "grid", md: "none" }, gap: 1 }}>
        {rows.length === 0 ? (
          <Paper variant="outlined" sx={{ p: 2, textAlign: "center" }}>
            Nessun movimento nel mese
          </Paper>
        ) : (
          rows.map((row) => (
            <Paper key={row.id} variant="outlined" sx={{ p: 1.5 }}>
              <Typography
                sx={{ fontWeight: 600, mb: 1, overflowWrap: "anywhere" }}
              >
                {row.nome}
              </Typography>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  columnGap: 2,
                  rowGap: 0.75,
                }}
              >
                <ReportAmount label="Entrate" value={row.entrate} />
                <ReportAmount label="Uscite" value={row.uscite} />
                <ReportAmount
                  label="Entrate sospese"
                  value={row.entrateInSospeso}
                />
                <ReportAmount
                  label="Uscite sospese"
                  value={row.usciteInSospeso}
                />
              </Box>
            </Paper>
          ))
        )}
      </Box>
      <TableContainer
        component={Paper}
        variant="outlined"
        sx={{ display: { xs: "none", md: "block" } }}
      >
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>{firstColumnLabel}</TableCell>
              <TableCell align="right">Entrate</TableCell>
              <TableCell align="right">Uscite</TableCell>
              <TableCell align="right">Entrate sospese</TableCell>
              <TableCell align="right">Uscite sospese</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center">
                  Nessun movimento nel mese
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow key={row.id} hover>
                  <TableCell>{row.nome}</TableCell>
                  <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                    {formatEuro(row.entrate)}
                  </TableCell>
                  <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                    {formatEuro(row.uscite)}
                  </TableCell>
                  <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                    {formatEuro(row.entrateInSospeso)}
                  </TableCell>
                  <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                    {formatEuro(row.usciteInSospeso)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}

function ReportAmount({ label, value }: { label: string; value: number }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography
        variant="body2"
        sx={{ fontWeight: 500, whiteSpace: "nowrap" }}
      >
        {formatEuro(value)}
      </Typography>
    </Box>
  );
}
