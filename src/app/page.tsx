import { Suspense } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import { logout } from "@/app/actions/auth";
import { listCategorie } from "@/db/categorie";
import { listMovimenti } from "@/db/movimenti";
import { getSaldoBancario } from "@/db/saldo";
import { getCurrentUser, verifySession } from "@/lib/dal";
import { riepilogaMovimenti } from "@/lib/report";
import {
  currentMonth,
  formatMonthParam,
  monthLabel,
  parseMonth,
  shiftMonth,
} from "@/lib/month";
import { MovimentiView } from "./movimenti/movimenti-view";

async function UserBar() {
  const user = await getCurrentUser();
  return (
    <>
      <Typography variant="body2">{user.email}</Typography>
      <Button href="/categorie" size="small">
        Categorie
      </Button>
      <Button href="/report" size="small">
        Report
      </Button>
      <form action={logout}>
        <Button type="submit" size="small">
          Esci
        </Button>
      </form>
    </>
  );
}

async function Movimenti({
  searchParams,
}: {
  searchParams: PageProps<"/">["searchParams"];
}) {
  const { userId } = await verifySession();
  const { m } = await searchParams;
  const month = parseMonth(typeof m === "string" ? m : undefined);

  const [rows, categorie, saldo] = await Promise.all([
    listMovimenti(userId, month),
    listCategorie(userId),
    getSaldoBancario(userId),
  ]);
  const saldoMeseCentesimi = riepilogaMovimenti(rows).saldo;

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
      saldoInizialeCentesimi={saldo.saldoInizialeCentesimi}
      saldoMeseCentesimi={saldoMeseCentesimi}
      monthLabel={monthLabel(month)}
      prevHref={`/?m=${formatMonthParam(shiftMonth(month, -1))}`}
      nextHref={`/?m=${formatMonthParam(shiftMonth(month, 1))}`}
      defaultDate={defaultDate}
    />
  );
}

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <Container sx={{ py: 4 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3 }}>
        <Typography variant="h4" component="h1" sx={{ flexGrow: 1 }}>
          Saldino
        </Typography>
        <Suspense fallback={null}>
          <UserBar />
        </Suspense>
      </Box>
      <Suspense fallback={null}>
        <Movimenti searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}
