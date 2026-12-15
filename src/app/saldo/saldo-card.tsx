"use client";

import { useState } from "react";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import { formatEuro } from "@/lib/money";

export function SaldoCard({
  saldoCentesimi,
  saldoMeseCentesimi,
}: {
  saldoCentesimi: number;
  saldoMeseCentesimi: number;
}) {
  const [saldoVisibile, setSaldoVisibile] = useState(false);

  return (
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
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
            <Typography
              variant="h5"
              component="p"
              sx={{ fontWeight: 600, fontVariantNumeric: "tabular-nums" }}
            >
              {saldoVisibile ? formatEuro(saldoCentesimi) : "••••••"}
            </Typography>
            <IconButton
              size="small"
              aria-label={
                saldoVisibile
                  ? "Nascondi saldo bancario"
                  : "Mostra saldo bancario"
              }
              aria-pressed={saldoVisibile}
              onClick={() => setSaldoVisibile((visible) => !visible)}
            >
              {saldoVisibile ? <VisibilityOff /> : <Visibility />}
            </IconButton>
          </Box>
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
    </Paper>
  );
}
