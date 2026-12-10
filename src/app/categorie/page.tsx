import { Suspense } from "react";
import Container from "@mui/material/Container";
import { AppNavigation } from "@/app/app-navigation";
import { listCategorie, listCategorieConUtilizzo } from "@/db/categorie";
import { verifySession } from "@/lib/dal";
import { CategorieView } from "./categorie-view";

async function CategoryData() {
  const { userId } = await verifySession();
  await listCategorie(userId);
  const categorie = await listCategorieConUtilizzo(userId);

  return <CategorieView categorie={categorie} />;
}

export default function CategoriePage() {
  return (
    <Container sx={{ py: { xs: 2, sm: 4 }, pb: { xs: 11, sm: 4 } }}>
      <AppNavigation current="categorie" />
      <Suspense fallback={null}>
        <CategoryData />
      </Suspense>
    </Container>
  );
}
