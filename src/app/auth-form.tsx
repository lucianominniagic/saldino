"use client";

import { useActionState } from "react";
import Link from "next/link";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { login, register, type AuthState } from "@/app/actions/auth";

export function AuthForm({
  mode,
  registrationAllowed = true,
}: {
  mode: "login" | "register";
  registrationAllowed?: boolean;
}) {
  const isLogin = mode === "login";
  const [state, action, pending] = useActionState<AuthState, FormData>(
    isLogin ? login : register,
    undefined,
  );

  return (
    <Container maxWidth="xs" sx={{ py: 8 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        {isLogin ? "Accedi" : "Registrati"}
      </Typography>
      <Box component="form" action={action} noValidate>
        {state?.errors?.form && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {state.errors.form}
          </Alert>
        )}
        <TextField
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          defaultValue={state?.email}
          error={!!state?.errors?.email}
          helperText={state?.errors?.email}
          fullWidth
          margin="normal"
          required
        />
        <TextField
          name="password"
          label="Password"
          type="password"
          autoComplete={isLogin ? "current-password" : "new-password"}
          error={!!state?.errors?.password}
          helperText={state?.errors?.password}
          fullWidth
          margin="normal"
          required
        />
        <Button
          type="submit"
          variant="contained"
          fullWidth
          disabled={pending}
          sx={{ mt: 2 }}
        >
          {isLogin ? "Accedi" : "Crea account"}
        </Button>
        {(!isLogin || registrationAllowed) && (
          <Typography variant="body2" sx={{ mt: 2 }}>
            {isLogin ? (
              <>
                Non hai un account? <Link href="/register">Registrati</Link>
              </>
            ) : (
              <>
                Hai già un account? <Link href="/login">Accedi</Link>
              </>
            )}
          </Typography>
        )}
      </Box>
    </Container>
  );
}
