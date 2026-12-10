import { Suspense } from "react";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import { listMovimentiReport } from "@/db/movimenti";
import { verifySession } from "@/lib/dal";
import {
  formatMonthParam,
  monthLabel,
  parseMonth,
  shiftMonth,
} from "@/lib/month";
import { riepilogaMovimenti } from "@/lib/report";
import { parseYear } from "@/lib/year";
import { ReportView } from "./report-view";

async function ReportContent({
  searchParams,
}: {
  searchParams: PageProps<"/report">["searchParams"];
}) {
  const { userId } = await verifySession();
  const { m } = await searchParams;
  const month = parseMonth(typeof m === "string" ? m : undefined);
  const year = parseYear(String(month.year));
  const rows = await listMovimentiReport(userId, month);

  return (
    <ReportView
      report={riepilogaMovimenti(rows)}
      monthLabel={monthLabel(month)}
      monthKey={formatMonthParam(month)}
      prevHref={`/report?m=${formatMonthParam(shiftMonth(month, -1))}`}
      nextHref={`/report?m=${formatMonthParam(shiftMonth(month, 1))}`}
      movementsHref={`/?m=${formatMonthParam(month)}`}
      annualReportHref={`/report/annuale?y=${year}`}
    />
  );
}

export default function ReportPage({ searchParams }: PageProps<"/report">) {
  return (
    <Container sx={{ py: { xs: 2, sm: 4 }, pb: { xs: 11, sm: 4 } }}>
      <Suspense fallback={<Typography>Caricamento report...</Typography>}>
        <ReportContent searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}
