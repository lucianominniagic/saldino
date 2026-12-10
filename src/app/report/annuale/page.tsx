import { Suspense } from "react";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import { listMovimentiReportAnnuale } from "@/db/movimenti";
import { getSaldoBancarioPrimaDi } from "@/db/saldo";
import { verifySession } from "@/lib/dal";
import { summarizeAnnualReport } from "@/lib/annual-report";
import { parseYear } from "@/lib/year";
import { AnnualReportView } from "./report-view";

async function AnnualReportContent({
  searchParams,
}: {
  searchParams: PageProps<"/report/annuale">["searchParams"];
}) {
  const { userId } = await verifySession();
  const { y } = await searchParams;
  const year = parseYear(typeof y === "string" ? y : undefined);

  const [movements, openingBalance] = await Promise.all([
    listMovimentiReportAnnuale(userId, year),
    getSaldoBancarioPrimaDi(userId, `${year}-01-01`),
  ]);

  return (
    <AnnualReportView
      year={year}
      report={summarizeAnnualReport(movements, openingBalance)}
      previousYearHref={`/report/annuale?y=${year - 1}`}
      nextYearHref={`/report/annuale?y=${year + 1}`}
      monthlyReportHref={`/report?m=${year}-01`}
      movementsHref={`/?m=${year}-01`}
    />
  );
}

export default function AnnualReportPage({
  searchParams,
}: PageProps<"/report/annuale">) {
  return (
    <Container sx={{ py: { xs: 2, sm: 4 }, pb: { xs: 11, sm: 4 } }}>
      <Suspense
        fallback={<Typography>Caricamento report annuale...</Typography>}
      >
        <AnnualReportContent searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}
