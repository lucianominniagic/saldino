"use client";

import { useState } from "react";
import EditIcon from "@mui/icons-material/Edit";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import { formatEuro } from "@/lib/money";
import { SaldoInizialeDialog } from "./saldo-iniziale-dialog";

export function SaldoCard({
  saldoCentesimi,
  saldoInizialeCentesimi,
}: {
  saldoCentesimi: number;
  saldoInizialeCentesimi: number;
}) {
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <>
      <Paper
        variant="outlined"
        sx={{
          mb: 2,
          p: 2,
          display: "flex",
          alignItems: "center",
          gap: 2,
        }}
      >
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="body2" color="text.secondary">
            Saldo bancario
          </Typography>
          <Typography
            variant="h5"
            component="p"
            sx={{ fontWeight: 600, fontVariantNumeric: "tabular-nums" }}
          >
            {formatEuro(saldoCentesimi)}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Aggiornato con tutti i movimenti contabilizzati
          </Typography>
        </Box>
        <Button
          startIcon={<EditIcon />}
          onClick={() => setDialogOpen(true)}
          aria-label="Modifica saldo iniziale"
        >
          Saldo iniziale
        </Button>
      </Paper>
      <SaldoInizialeDialog
        open={dialogOpen}
        saldoInizialeCentesimi={saldoInizialeCentesimi}
        onClose={() => setDialogOpen(false)}
      />
    </>
  );
}
