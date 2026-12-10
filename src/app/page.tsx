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
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: { xs: "space-between", sm: "flex-end" },
        flexWrap: "wrap",
        gap: { xs: 0.5, sm: 1 },
        width: { xs: "100%", sm: "auto" },
      }}
    >
      <Typography
        variant="body2"
        sx={{ display: { xs: "none", sm: "block" }, mr: 1 }}
      >
        {user.email}
      </Typography>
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
    </Box>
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
    <Container sx={{ py: { xs: 2, sm: 4 } }}>
      <Box
        sx={{
          display: "flex",
          alignItems: { xs: "flex-start", sm: "center" },
          flexWrap: "wrap",
          columnGap: 2,
          rowGap: 1,
          mb: 3,
        }}
      >
        <Typography
          variant="h4"
          component="h1"
          sx={{ flexGrow: 1, width: { xs: "100%", sm: "auto" } }}
        >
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
