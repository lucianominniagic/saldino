import { Suspense } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import { AppNavigation } from "@/app/app-navigation";
import { logout } from "@/app/actions/auth";
import { getSaldoBancario } from "@/db/saldo";
import { getCurrentUser } from "@/lib/dal";
import { ProfileSettings } from "./profile-settings";

async function ProfileContent() {
  const user = await getCurrentUser();
  const saldo = await getSaldoBancario(user.id);

  return (
    <>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 1,
          mb: 2,
        }}
      >
        <Box>
          <Typography variant="h4" component="h1">
            Profilo
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {user.email}
          </Typography>
        </Box>
        <form action={logout}>
          <Button type="submit">Esci</Button>
        </form>
      </Box>
      <ProfileSettings saldoInizialeCentesimi={saldo.saldoInizialeCentesimi} />
    </>
  );
}

export default function ProfilePage() {
  return (
    <Container sx={{ py: { xs: 2, sm: 4 }, pb: { xs: 11, sm: 4 } }}>
      <AppNavigation current="profilo" />
      <Suspense fallback={<Typography>Caricamento profilo...</Typography>}>
        <ProfileContent />
      </Suspense>
    </Container>
  );
}
