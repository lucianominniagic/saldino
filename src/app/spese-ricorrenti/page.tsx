import { Suspense } from "react";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import { AppNavigation } from "@/app/app-navigation";
import { listCategorie } from "@/db/categorie";
import { listSpeseRicorrenti } from "@/db/spese-ricorrenti";
import { verifySession } from "@/lib/dal";
import { SpeseRicorrentiView } from "./spese-ricorrenti-view";

async function SpeseRicorrentiData() {
  const { userId } = await verifySession();
  const [categorie, spese] = await Promise.all([
    listCategorie(userId),
    listSpeseRicorrenti(userId),
  ]);

  return <SpeseRicorrentiView categorie={categorie} spese={spese} />;
}

export default function SpeseRicorrentiPage() {
  return (
    <Container sx={{ py: { xs: 2, sm: 4 }, pb: { xs: 11, sm: 4 } }}>
      <AppNavigation current="spese-ricorrenti" />
      <Suspense
        fallback={<Typography>Caricamento spese ricorrenti...</Typography>}
      >
        <SpeseRicorrentiData />
      </Suspense>
    </Container>
  );
}
