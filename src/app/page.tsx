import { Suspense } from "react";
import Container from "@mui/material/Container";
import { AppNavigation } from "@/app/app-navigation";
import { listCategorie } from "@/db/categorie";
import { countMovimentiNelMese, listMovimenti } from "@/db/movimenti";
import { hasSpeseRicorrentiDaAggiungere } from "@/db/spese-ricorrenti";
import { getSaldoBancario, getSaldoMovimentiMese } from "@/db/saldo";
import { verifySession } from "@/lib/dal";
import { STRUMENTI } from "@/lib/movimenti-validation";
import {
  currentMonth,
  formatMonthParam,
  monthLabel,
  parseMonth,
  shiftMonth,
} from "@/lib/month";
import { resolvePagination } from "@/lib/pagination";
import { MovimentiView } from "./movimenti/movimenti-view";

const MOVIMENTI_PER_PAGINA = 10;

async function Movimenti({
  searchParams,
}: {
  searchParams: PageProps<"/">["searchParams"];
}) {
  const { userId } = await verifySession();
  const { m, p, strumento: strumentoParam } = await searchParams;
  const strumento =
    typeof strumentoParam === "string"
      ? (STRUMENTI.find((candidate) => candidate === strumentoParam) ?? null)
      : null;
  const month = parseMonth(typeof m === "string" ? m : undefined);

  const [
    totalCount,
    categorie,
    saldo,
    saldoMeseCentesimi,
    hasRecurringExpensesToAdd,
  ] = await Promise.all([
    countMovimentiNelMese(userId, month, strumento ?? undefined),
    listCategorie(userId),
    getSaldoBancario(userId),
    getSaldoMovimentiMese(userId, month),
    hasSpeseRicorrentiDaAggiungere(userId, month),
  ]);
  const { page, totalPages } = resolvePagination(
    typeof p === "string" ? p : undefined,
    totalCount,
    MOVIMENTI_PER_PAGINA,
  );
  const rows = await listMovimenti(
    userId,
    month,
    MOVIMENTI_PER_PAGINA,
    (page - 1) * MOVIMENTI_PER_PAGINA,
    strumento ?? undefined,
  );

  const now = currentMonth();
  const isCurrent = month.year === now.year && month.month === now.month;
  const today = new Date();
  const defaultDate = isCurrent
    ? `${formatMonthParam(month)}-${String(today.getDate()).padStart(2, "0")}`
    : `${formatMonthParam(month)}-01`;

  return (
    <MovimentiView
      rows={rows}
      categorie={categorie}
      saldoCentesimi={saldo.saldoCentesimi}
      saldoMeseCentesimi={saldoMeseCentesimi}
      monthLabel={monthLabel(month)}
      prevHref={`/?m=${formatMonthParam(shiftMonth(month, -1))}${strumento ? `&strumento=${strumento}` : ""}`}
      nextHref={`/?m=${formatMonthParam(shiftMonth(month, 1))}${strumento ? `&strumento=${strumento}` : ""}`}
      defaultDate={defaultDate}
      monthParam={formatMonthParam(month)}
      strumento={strumento}
      hasRecurringExpensesToAdd={hasRecurringExpensesToAdd}
      page={page}
      totalPages={totalPages}
    />
  );
}

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <Container sx={{ py: { xs: 2, sm: 4 }, pb: { xs: 11, sm: 4 } }}>
      <AppNavigation current="movimenti" />
      <Suspense fallback={null}>
        <Movimenti searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}
