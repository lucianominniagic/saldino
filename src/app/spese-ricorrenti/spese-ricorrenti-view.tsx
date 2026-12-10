"use client";

import { useActionState, useState } from "react";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControlLabel from "@mui/material/FormControlLabel";
import IconButton from "@mui/material/IconButton";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import {
  saveSpesaRicorrente,
  type SpesaRicorrenteState,
} from "@/app/actions/spese-ricorrenti";
import { formatEuro } from "@/lib/money";
import { centesimiToInput } from "@/lib/money";
import { STRUMENTO_LABEL } from "@/app/movimenti/movimento-dialog";

type Categoria = { id: string; nome: string };
type SpesaRicorrente = {
  id: string;
  categoriaId: string | null;
  categoriaNome: string | null;
  strumento: keyof typeof STRUMENTO_LABEL;
  importoCentesimi: number;
  giornoMese: number;
  descrizione: string;
  attiva: boolean;
};

export function SpeseRicorrentiView({
  categorie,
  spese,
}: {
  categorie: Categoria[];
  spese: SpesaRicorrente[];
}) {
  const [editing, setEditing] = useState<SpesaRicorrente | null | undefined>();

  return (
    <>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 1,
          mb: 2,
        }}
      >
        <Typography
          variant="h5"
          component="h1"
          sx={{ flexGrow: 1, width: { xs: "100%", sm: "auto" } }}
        >
          Spese ricorrenti
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          sx={{ width: { xs: "100%", sm: "auto" } }}
          onClick={() => setEditing(null)}
        >
          Nuova spesa ricorrente
        </Button>
      </Box>

      {spese.length === 0 ? (
        <Paper variant="outlined" sx={{ p: 2, textAlign: "center" }}>
          Nessuna spesa ricorrente impostata
        </Paper>
      ) : (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, minmax(0, 1fr))",
              lg: "repeat(3, minmax(0, 1fr))",
            },
            gap: 1.5,
          }}
        >
          {spese.map((spesa) => (
            <Paper key={spesa.id} variant="outlined" sx={{ p: 1.5 }}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "flex-start",
                  justifyContent: "space-between",
                  gap: 1,
                }}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    sx={{ fontWeight: 600, overflowWrap: "anywhere" }}
                  >
                    {spesa.descrizione}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {spesa.giornoMese} del mese ·{" "}
                    {spesa.categoriaNome ?? "Senza categoria"}
                  </Typography>
                </Box>
                <Tooltip title="Modifica">
                  <IconButton
                    aria-label={`Modifica ${spesa.descrizione}`}
                    onClick={() => setEditing(spesa)}
                  >
                    <EditIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Box>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 0.75,
                  mt: 1,
                }}
              >
                <Typography sx={{ fontWeight: 600 }}>
                  {formatEuro(spesa.importoCentesimi)}
                </Typography>
                <Chip label={STRUMENTO_LABEL[spesa.strumento]} size="small" />
                <Chip
                  label={spesa.attiva ? "Attiva" : "Disattivata"}
                  size="small"
                  color={spesa.attiva ? "success" : "default"}
                />
              </Box>
            </Paper>
          ))}
        </Box>
      )}

      <SpesaRicorrenteDialog
        spesa={editing ?? null}
        open={editing !== undefined}
        categorie={categorie}
        onClose={() => setEditing(undefined)}
      />
    </>
  );
}

function SpesaRicorrenteDialog({
  spesa,
  open,
  categorie,
  onClose,
}: {
  spesa: SpesaRicorrente | null;
  open: boolean;
  categorie: Categoria[];
  onClose: () => void;
}) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {spesa ? "Modifica spesa ricorrente" : "Nuova spesa ricorrente"}
      </DialogTitle>
      {open && (
        <SpesaRicorrenteForm
          key={spesa?.id ?? "new"}
          spesa={spesa}
          categorie={categorie}
          onClose={onClose}
        />
      )}
    </Dialog>
  );
}

function SpesaRicorrenteForm({
  spesa,
  categorie,
  onClose,
}: {
  spesa: SpesaRicorrente | null;
  categorie: Categoria[];
  onClose: () => void;
}) {
  const [state, action, pending] = useActionState<
    SpesaRicorrenteState,
    FormData
  >(async (prev, formData) => {
    const result = await saveSpesaRicorrente(prev, formData);
    if (result?.ok) onClose();
    return result;
  }, undefined);
  const errors = state?.errors;

  return (
    <form action={action} noValidate>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          {errors?.form && <Alert severity="error">{errors.form}</Alert>}
          {spesa && <input type="hidden" name="id" value={spesa.id} />}
          <TextField
            name="descrizione"
            label="Descrizione"
            defaultValue={spesa?.descrizione ?? ""}
            error={!!errors?.descrizione}
            helperText={errors?.descrizione}
            autoFocus
            required
          />
          <TextField
            name="importo"
            label="Importo (€)"
            defaultValue={spesa ? centesimiToInput(spesa.importoCentesimi) : ""}
            error={!!errors?.importo}
            helperText={errors?.importo}
            slotProps={{ htmlInput: { inputMode: "decimal" } }}
            required
          />
          <TextField
            name="giornoMese"
            label="Giorno del mese"
            type="number"
            defaultValue={spesa?.giornoMese ?? 1}
            error={!!errors?.giornoMese}
            helperText={
              errors?.giornoMese ??
              "Da 1 a 31; nei mesi più corti si usa l'ultimo giorno"
            }
            slotProps={{ htmlInput: { min: 1, max: 31, step: 1 } }}
            required
          />
          <TextField
            select
            name="strumento"
            label="Strumento"
            defaultValue={spesa?.strumento ?? "bancaria"}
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
            defaultValue={spesa?.categoriaId ?? ""}
            error={!!errors?.categoriaId}
            helperText={errors?.categoriaId}
          >
            <MenuItem value="">Nessuna</MenuItem>
            {categorie.map((categoria) => (
              <MenuItem key={categoria.id} value={categoria.id}>
                {categoria.nome}
              </MenuItem>
            ))}
          </TextField>
          <FormControlLabel
            control={
              <Switch name="attiva" defaultChecked={spesa?.attiva ?? true} />
            }
            label="Attiva"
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
