import { Suspense } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import { logout } from "@/app/actions/auth";
import { getCurrentUser } from "@/lib/dal";

async function UserBar() {
  const user = await getCurrentUser();
  return (
    <>
      <Typography variant="body2">{user.email}</Typography>
      <form action={logout}>
        <Button type="submit" size="small">
          Esci
        </Button>
      </form>
    </>
  );
}

export default function Home() {
  return (
    <Container sx={{ py: 4 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
        <Typography variant="h4" component="h1" sx={{ flexGrow: 1 }}>
          Saldino
        </Typography>
        <Suspense fallback={null}>
          <UserBar />
        </Suspense>
      </Box>
    </Container>
  );
}
