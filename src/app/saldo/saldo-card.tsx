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
  saldoMeseCentesimi,
}: {
  saldoCentesimi: number;
  saldoInizialeCentesimi: number;
  saldoMeseCentesimi: number;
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
          alignItems: { xs: "flex-start", sm: "center" },
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexGrow: 1,
            flexWrap: "wrap",
            columnGap: { xs: 2, sm: 4 },
            rowGap: 1,
          }}
        >
          <Box>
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
          <Box>
            <Typography variant="body2" color="text.secondary">
              Saldo del mese
            </Typography>
            <Typography
              variant="h5"
              component="p"
              sx={{
                fontWeight: 600,
                fontVariantNumeric: "tabular-nums",
                color:
                  saldoMeseCentesimi > 0
                    ? "success.main"
                    : saldoMeseCentesimi < 0
                      ? "error.main"
                      : "text.primary",
              }}
            >
              {saldoMeseCentesimi > 0 ? "+" : ""}
              {formatEuro(saldoMeseCentesimi)}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Entrate − uscite contabilizzate nel mese
            </Typography>
          </Box>
        </Box>
        <Button
          startIcon={<EditIcon />}
          onClick={() => setDialogOpen(true)}
          aria-label="Modifica saldo iniziale"
          sx={{ width: { xs: "100%", sm: "auto" } }}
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
