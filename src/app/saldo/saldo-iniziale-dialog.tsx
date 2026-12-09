"use client";

import { useActionState } from "react";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import { saveSaldoIniziale, type SaldoState } from "@/app/actions/saldo";
import { centesimiToInput } from "@/lib/money";

export function SaldoInizialeDialog({
  open,
  saldoInizialeCentesimi,
  onClose,
}: {
  open: boolean;
  saldoInizialeCentesimi: number;
  onClose: () => void;
}) {
  const [state, action, pending] = useActionState<SaldoState, FormData>(
    async (prev, formData) => {
      const result = await saveSaldoIniziale(prev, formData);
      if (result?.ok) onClose();
      return result;
    },
    undefined,
  );

  return (
    <Dialog
      open={open}
      onClose={() => {
        if (!pending) onClose();
      }}
      fullWidth
      maxWidth="xs"
    >
      <DialogTitle>Imposta saldo iniziale</DialogTitle>
      <form action={action} noValidate>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {state?.error && <Alert severity="error">{state.error}</Alert>}
            <TextField
              name="saldoIniziale"
              label="Saldo bancario iniziale (€)"
              defaultValue={centesimiToInput(saldoInizialeCentesimi)}
              slotProps={{ htmlInput: { inputMode: "decimal" } }}
              helperText="Valore di partenza; puoi usare anche un saldo negativo."
              autoFocus
              required
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={pending}>
            Annulla
          </Button>
          <Button type="submit" variant="contained" disabled={pending}>
            Salva
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
