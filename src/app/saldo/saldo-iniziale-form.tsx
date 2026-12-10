"use client";

import { useActionState } from "react";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import { saveSaldoIniziale, type SaldoState } from "@/app/actions/saldo";
import { centesimiToInput } from "@/lib/money";

export function SaldoInizialeForm({
  saldoInizialeCentesimi,
}: {
  saldoInizialeCentesimi: number;
}) {
  const [state, action, pending] = useActionState<SaldoState, FormData>(
    saveSaldoIniziale,
    undefined,
  );

  return (
    <form action={action} noValidate>
      <Stack spacing={2}>
        {state?.error && <Alert severity="error">{state.error}</Alert>}
        {state?.ok && (
          <Alert severity="success">Saldo iniziale aggiornato</Alert>
        )}
        <TextField
          name="saldoIniziale"
          label="Saldo bancario iniziale (€)"
          fullWidth
          defaultValue={centesimiToInput(saldoInizialeCentesimi)}
          slotProps={{ htmlInput: { inputMode: "decimal" } }}
          helperText="Valore di partenza; puoi usare anche un saldo negativo."
          required
        />
        <Button type="submit" variant="contained" disabled={pending}>
          Salva saldo iniziale
        </Button>
      </Stack>
    </form>
  );
}
