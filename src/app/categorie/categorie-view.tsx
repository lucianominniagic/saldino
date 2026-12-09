"use client";

import { useActionState, useState, useTransition } from "react";
import Link from "next/link";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import {
  removeCategoria,
  saveCategoria,
  type CategoriaState,
} from "@/app/actions/categorie";

type Categoria = { id: string; nome: string; movimentiCount: number };

export function CategorieView({ categorie }: { categorie: Categoria[] }) {
  const [editing, setEditing] = useState<Categoria | null | undefined>();
  const [deleting, setDeleting] = useState<Categoria | null>(null);
  const [deleteError, setDeleteError] = useState<string>();
  const [pending, startTransition] = useTransition();

  function deleteSelected() {
    if (!deleting) return;
    startTransition(async () => {
      const result = await removeCategoria(deleting.id);
      if (result?.error) setDeleteError(result.error);
      else {
        setDeleting(null);
        setDeleteError(undefined);
      }
    });
  }

  return (
    <>
      <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
        <Typography variant="h5" component="h2" sx={{ flexGrow: 1 }}>
          Categorie
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setEditing(null)}
        >
          Nuova categoria
        </Button>
      </Box>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Nome</TableCell>
              <TableCell align="right">Movimenti associati</TableCell>
              <TableCell align="right">Azioni</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {categorie.map((categoria) => (
              <TableRow key={categoria.id} hover>
                <TableCell>{categoria.nome}</TableCell>
                <TableCell align="right">{categoria.movimentiCount}</TableCell>
                <TableCell align="right">
                  <Tooltip title="Rinomina">
                    <IconButton
                      aria-label={`Rinomina ${categoria.nome}`}
                      onClick={() => setEditing(categoria)}
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Elimina">
                    <IconButton
                      aria-label={`Elimina ${categoria.nome}`}
                      disabled={categorie.length <= 1}
                      onClick={() => {
                        setDeleteError(undefined);
                        setDeleting(categoria);
                      }}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Box sx={{ mt: 2 }}>
        <Button component={Link} href="/">
          Torna ai movimenti
        </Button>
      </Box>

      <CategoriaDialog
        categoria={editing ?? null}
        open={editing !== undefined}
        onClose={() => setEditing(undefined)}
      />

      <Dialog
        open={deleting !== null}
        onClose={() => {
          if (!pending) setDeleting(null);
        }}
      >
        <DialogTitle>Eliminare la categoria?</DialogTitle>
        <DialogContent>
          {deleteError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {deleteError}
            </Alert>
          )}
          <DialogContentText>
            {deleting?.movimentiCount
              ? `${deleting.movimentiCount} movimenti perderanno questa categoria, ma resteranno nell'elenco.`
              : "La categoria verrà rimossa definitivamente."}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleting(null)} disabled={pending}>
            Annulla
          </Button>
          <Button
            color="error"
            variant="contained"
            onClick={deleteSelected}
            disabled={pending}
          >
            Elimina
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

function CategoriaDialog({
  categoria,
  open,
  onClose,
}: {
  categoria: Categoria | null;
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>
        {categoria ? "Rinomina categoria" : "Nuova categoria"}
      </DialogTitle>
      {open && (
        <CategoriaForm
          key={categoria?.id ?? "new"}
          categoria={categoria}
          onClose={onClose}
        />
      )}
    </Dialog>
  );
}

function CategoriaForm({
  categoria,
  onClose,
}: {
  categoria: Categoria | null;
  onClose: () => void;
}) {
  const [state, action, pending] = useActionState<CategoriaState, FormData>(
    async (prev, formData) => {
      const result = await saveCategoria(prev, formData);
      if (result?.ok) onClose();
      return result;
    },
    undefined,
  );

  return (
    <form action={action} noValidate>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          {state?.error && <Alert severity="error">{state.error}</Alert>}
          {categoria && <input type="hidden" name="id" value={categoria.id} />}
          <TextField
            name="nome"
            label="Nome"
            defaultValue={categoria?.nome ?? ""}
            slotProps={{ htmlInput: { maxLength: 40 } }}
            helperText="Massimo 40 caratteri"
            autoFocus
            required
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Annulla</Button>
        <Button type="submit" variant="contained" disabled={pending}>
          Salva
        </Button>
      </DialogActions>
    </form>
  );
}
