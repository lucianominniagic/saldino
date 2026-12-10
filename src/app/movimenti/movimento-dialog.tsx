"use client";

import { useActionState } from "react";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControlLabel from "@mui/material/FormControlLabel";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import { saveMovimento, type MovimentoState } from "@/app/actions/movimenti";
import { centesimiToInput } from "@/lib/money";
import type { MovimentoRow } from "./types";

export const STRUMENTO_LABEL = {
  bancaria: "Bancaria",
  amex: "Carta Amex",
  mastercard: "Carta Mastercard",
} as const;

type Props = {
  open: boolean;
  movimento: MovimentoRow | null;
  categorie: { id: string; nome: string }[];
  defaultDate: string;
  onClose: () => void;
};

export function MovimentoDialog({
  open,
  movimento,
  categorie,
  defaultDate,
  onClose,
}: Props) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {movimento ? "Modifica movimento" : "Nuovo movimento"}
      </DialogTitle>
      {open && (
        <MovimentoForm
          key={movimento?.id ?? "new"}
          movimento={movimento}
          categorie={categorie}
          defaultDate={defaultDate}
          onClose={onClose}
        />
      )}
    </Dialog>
  );
}

function MovimentoForm({
  movimento,
  categorie,
  defaultDate,
  onClose,
}: Omit<Props, "open">) {
  const [state, action, pending] = useActionState<MovimentoState, FormData>(
    async (prev, formData) => {
      const result = await saveMovimento(prev, formData);
      if (result?.ok) onClose();
      return result;
    },
    undefined,
  );
  const errors = state?.errors;

  return (
    <form action={action} noValidate>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          {errors?.form && <Alert severity="error">{errors.form}</Alert>}
          {movimento && <input type="hidden" name="id" value={movimento.id} />}
          <TextField
            select
            name="tipo"
            label="Tipo"
            defaultValue={movimento?.tipo ?? "uscita"}
            error={!!errors?.tipo}
            helperText={errors?.tipo}
          >
            <MenuItem value="uscita">Uscita</MenuItem>
            <MenuItem value="entrata">Entrata</MenuItem>
          </TextField>
          <TextField
            name="importo"
            label="Importo (€)"
            defaultValue={
              movimento ? centesimiToInput(movimento.importoCentesimi) : ""
            }
            error={!!errors?.importo}
            helperText={errors?.importo}
            slotProps={{ htmlInput: { inputMode: "decimal" } }}
            autoFocus
            required
          />
          <TextField
            name="data"
            label="Data"
            type="date"
            defaultValue={movimento?.data ?? defaultDate}
            error={!!errors?.data}
            helperText={errors?.data}
            slotProps={{ inputLabel: { shrink: true } }}
            required
          />
          <TextField
            select
            name="strumento"
            label="Strumento"
            defaultValue={movimento?.strumento ?? "bancaria"}
            error={!!errors?.strumento}
            helperText={errors?.strumento}
          >
            {Object.entries(STRUMENTO_LABEL).map(([value, label]) => (
              <MenuItem key={value} value={value}>
                {label}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            name="categoriaId"
            label="Categoria"
            defaultValue={movimento?.categoriaId ?? ""}
            error={!!errors?.categoriaId}
            helperText={errors?.categoriaId}
          >
            <MenuItem value="">Nessuna</MenuItem>
            {categorie.map((c) => (
              <MenuItem key={c.id} value={c.id}>
                {c.nome}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            name="descrizione"
            label="Descrizione"
            defaultValue={movimento?.descrizione ?? ""}
            error={!!errors?.descrizione}
            helperText={errors?.descrizione}
          />
          <FormControlLabel
            control={
              <Switch
                name="contabilizzato"
                defaultChecked={movimento?.contabilizzato ?? true}
              />
            }
            label="Contabilizzato"
          />
        </Stack>
      </DialogContent>
      <DialogActions
        sx={{
          flexDirection: { xs: "column-reverse", sm: "row" },
          alignItems: { xs: "stretch", sm: "center" },
          gap: 1,
          "& > :not(style) ~ :not(style)": { ml: 0 },
        }}
      >
        <Button onClick={onClose} sx={{ width: { xs: "100%", sm: "auto" } }}>
          Annulla
        </Button>
        <Button
          type="submit"
          variant="contained"
          disabled={pending}
          sx={{ width: { xs: "100%", sm: "auto" } }}
        >
          Salva
        </Button>
      </DialogActions>
    </form>
  );
}
