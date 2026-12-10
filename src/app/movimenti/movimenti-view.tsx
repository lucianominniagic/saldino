"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import AddIcon from "@mui/icons-material/Add";
import ChevronLeft from "@mui/icons-material/ChevronLeft";
import ChevronRight from "@mui/icons-material/ChevronRight";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { removeMovimento, toggleContabilizzato } from "@/app/actions/movimenti";
import { formatEuro } from "@/lib/money";
import { SaldoCard } from "@/app/saldo/saldo-card";
import { MovimentoDialog, STRUMENTO_LABEL } from "./movimento-dialog";
import type { MovimentoRow } from "./types";

type Props = {
  rows: MovimentoRow[];
  categorie: { id: string; nome: string }[];
  monthLabel: string;
  prevHref: string;
  nextHref: string;
  defaultDate: string;
  saldoCentesimi: number;
  saldoInizialeCentesimi: number;
  saldoMeseCentesimi: number;
};

export function MovimentiView({
  rows,
  categorie,
  monthLabel,
  prevHref,
  nextHref,
  defaultDate,
  saldoCentesimi,
  saldoInizialeCentesimi,
  saldoMeseCentesimi,
}: Props) {
  const [dialog, setDialog] = useState<
    { open: false } | { open: true; movimento: MovimentoRow | null }
  >({ open: false });
  const [pending, startTransition] = useTransition();

  return (
    <>
      <SaldoCard
        saldoCentesimi={saldoCentesimi}
        saldoInizialeCentesimi={saldoInizialeCentesimi}
        saldoMeseCentesimi={saldoMeseCentesimi}
      />
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
        <IconButton
          component={Link}
          href={prevHref}
          aria-label="Mese precedente"
        >
          <ChevronLeft />
        </IconButton>
        <Typography
          variant="h6"
          sx={{
            minWidth: 160,
            textAlign: "center",
            textTransform: "capitalize",
          }}
        >
          {monthLabel}
        </Typography>
        <IconButton
          component={Link}
          href={nextHref}
          aria-label="Mese successivo"
        >
          <ChevronRight />
        </IconButton>
        <Box sx={{ flexGrow: 1 }} />
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setDialog({ open: true, movimento: null })}
        >
          Nuovo
        </Button>
      </Box>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Data</TableCell>
              <TableCell>Descrizione</TableCell>
              <TableCell>Categoria</TableCell>
              <TableCell>Strumento</TableCell>
              <TableCell align="right">Importo</TableCell>
              <TableCell align="center">Contabilizzato</TableCell>
              <TableCell />
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  Nessun movimento in questo mese
                </TableCell>
              </TableRow>
            )}
            {rows.map((r) => (
              <TableRow key={r.id} hover>
                <TableCell>
                  {new Date(r.data + "T00:00:00").toLocaleDateString("it-IT")}
                </TableCell>
                <TableCell>
                  {r.descrizione}
                  {!r.contabilizzato && (
                    <Chip
                      label="in sospeso"
                      size="small"
                      color="warning"
                      sx={{ ml: 1 }}
                    />
                  )}
                </TableCell>
                <TableCell>{r.categoriaNome ?? "—"}</TableCell>
                <TableCell>{STRUMENTO_LABEL[r.strumento]}</TableCell>
                <TableCell
                  align="right"
                  sx={{
                    color: r.tipo === "entrata" ? "success.main" : "error.main",
                    whiteSpace: "nowrap",
                  }}
                >
                  {r.tipo === "entrata" ? "+" : "−"}
                  {formatEuro(r.importoCentesimi)}
                </TableCell>
                <TableCell align="center">
                  <Checkbox
                    checked={r.contabilizzato}
                    disabled={pending}
                    onChange={(e) =>
                      startTransition(() =>
                        toggleContabilizzato(r.id, e.target.checked),
                      )
                    }
                    slotProps={{ input: { "aria-label": "Contabilizzato" } }}
                  />
                </TableCell>
                <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                  <Tooltip title="Modifica">
                    <IconButton
                      size="small"
                      onClick={() => setDialog({ open: true, movimento: r })}
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Elimina">
                    <IconButton
                      size="small"
                      disabled={pending}
                      onClick={() => {
                        if (confirm("Eliminare questo movimento?"))
                          startTransition(() => removeMovimento(r.id));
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

      <MovimentoDialog
        open={dialog.open}
        movimento={dialog.open ? dialog.movimento : null}
        categorie={categorie}
        defaultDate={defaultDate}
        onClose={() => setDialog({ open: false })}
      />
    </>
  );
}
