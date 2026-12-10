"use client";

import { useActionState } from "react";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { changePassword, type ChangePasswordState } from "@/app/actions/auth";
import { SaldoInizialeForm } from "@/app/saldo/saldo-iniziale-form";

export function ProfileSettings({
  saldoInizialeCentesimi,
}: {
  saldoInizialeCentesimi: number;
}) {
  const [passwordState, passwordAction, passwordPending] = useActionState<
    ChangePasswordState,
    FormData
  >(changePassword, undefined);

  return (
    <Stack spacing={2}>
      <Paper component="section" variant="outlined" sx={{ p: 2 }}>
        <Typography variant="h6" component="h2" sx={{ mb: 2 }}>
          Cambia password
        </Typography>
        <form action={passwordAction} noValidate>
          <Stack spacing={2}>
            {passwordState?.errors?.form && (
              <Alert severity="error">{passwordState.errors.form}</Alert>
            )}
            {passwordState?.ok && (
              <Alert severity="success">Password aggiornata</Alert>
            )}
            <TextField
              name="currentPassword"
              label="Password attuale"
              type="password"
              autoComplete="current-password"
              fullWidth
              error={!!passwordState?.errors?.currentPassword}
              helperText={passwordState?.errors?.currentPassword}
              required
            />
            <TextField
              name="newPassword"
              label="Nuova password"
              type="password"
              autoComplete="new-password"
              fullWidth
              error={!!passwordState?.errors?.newPassword}
              helperText={
                passwordState?.errors?.newPassword ?? "Almeno 8 caratteri"
              }
              required
            />
            <TextField
              name="confirmPassword"
              label="Conferma nuova password"
              type="password"
              autoComplete="new-password"
              fullWidth
              error={!!passwordState?.errors?.confirmPassword}
              helperText={passwordState?.errors?.confirmPassword}
              required
            />
            <Button
              type="submit"
              variant="contained"
              disabled={passwordPending}
              sx={{ alignSelf: { xs: "stretch", sm: "flex-start" } }}
            >
              Aggiorna password
            </Button>
          </Stack>
        </form>
      </Paper>

      <Paper component="section" variant="outlined" sx={{ p: 2 }}>
        <Typography variant="h6" component="h2" sx={{ mb: 2 }}>
          Saldo iniziale
        </Typography>
        <SaldoInizialeForm saldoInizialeCentesimi={saldoInizialeCentesimi} />
      </Paper>
    </Stack>
  );
}
