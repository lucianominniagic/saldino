"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import AccountBalance from "@mui/icons-material/AccountBalance";
import AddIcon from "@mui/icons-material/Add";
import ChevronLeft from "@mui/icons-material/ChevronLeft";
import ChevronRight from "@mui/icons-material/ChevronRight";
import CreditCard from "@mui/icons-material/CreditCard";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import FilterList from "@mui/icons-material/FilterList";
import Payments from "@mui/icons-material/Payments";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import FormControlLabel from "@mui/material/FormControlLabel";
import IconButton from "@mui/material/IconButton";
import Pagination from "@mui/material/Pagination";
import PaginationItem from "@mui/material/PaginationItem";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { aggiungiSpeseRicorrenti } from "@/app/actions/spese-ricorrenti";
import { removeMovimento, toggleContabilizzato } from "@/app/actions/movimenti";
import { formatEuro } from "@/lib/money";
import { SaldoCard } from "@/app/saldo/saldo-card";
import { MovimentoDialog, STRUMENTO_LABEL } from "./movimento-dialog";
import type { Strumento } from "@/lib/movimenti-validation";
import type { MovimentoRow } from "./types";

type Props = {
  rows: MovimentoRow[];
  categorie: { id: string; nome: string }[];
  monthLabel: string;
  prevHref: string;
  nextHref: string;
  defaultDate: string;
  monthParam: string;
  strumento: Strumento | null;
  hasRecurringExpensesToAdd: boolean;
  page: number;
  totalPages: number;
  saldoCentesimi: number;
  saldoMeseCentesimi: number;
};

export function MovimentiView({
  rows,
  categorie,
  monthLabel,
  prevHref,
  nextHref,
  defaultDate,
  monthParam,
  strumento,
  hasRecurringExpensesToAdd,
  page,
  totalPages,
  saldoCentesimi,
  saldoMeseCentesimi,
}: Props) {
  const [dialog, setDialog] = useState<
    { open: false } | { open: true; movimento: MovimentoRow | null }
  >({ open: false });
  const [deleting, setDeleting] = useState<MovimentoRow | null>(null);
  const [pending, startTransition] = useTransition();

  function deleteSelected() {
    if (!deleting) return;
    startTransition(async () => {
      await removeMovimento(deleting.id);
      setDeleting(null);
    });
  }

  function pageHref(targetPage: number) {
    const strumentoParam = strumento ? `&strumento=${strumento}` : "";
    return `/?m=${monthParam}${strumentoParam}${targetPage === 1 ? "" : `&p=${targetPage}`}`;
  }

  function strumentoHref(targetStrumento: Strumento | null) {
    return `/?m=${monthParam}${targetStrumento ? `&strumento=${targetStrumento}` : ""}`;
  }

  return (
    <>
      <SaldoCard
        saldoCentesimi={saldoCentesimi}
        saldoMeseCentesimi={saldoMeseCentesimi}
      />
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 1,
          mb: 2,
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: { xs: "center", sm: "flex-start" },
            flex: { xs: "1 1 100%", sm: "0 0 auto" },
          }}
        >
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
              minWidth: { xs: 140, sm: 160 },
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
        </Box>
        <Box sx={{ flexGrow: 1, display: { xs: "none", sm: "block" } }} />
        {hasRecurringExpensesToAdd && (
          <Button
            variant="outlined"
            disabled={pending}
            sx={{ width: { xs: "100%", sm: "auto" } }}
            onClick={() =>
              startTransition(async () => {
                await aggiungiSpeseRicorrenti(monthParam);
              })
            }
          >
            Aggiungi spese ricorrenti
          </Button>
        )}
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          sx={{ width: { xs: "100%", sm: "auto" } }}
          onClick={() => setDialog({ open: true, movimento: null })}
        >
          Nuovo
        </Button>
      </Box>

      <Box
        role="group"
        aria-label="Filtra movimenti per strumento"
        sx={{
          display: "flex",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 1,
          mb: 2,
        }}
      >
        <Typography variant="body2" color="text.secondary">
          Strumento
        </Typography>
        <Tooltip title="Tutte">
          <IconButton
            component={Link}
            href={strumentoHref(null)}
            aria-label="Tutte"
            aria-current={strumento === null ? "page" : undefined}
            size="small"
            sx={{
              border: 1,
              borderColor: strumento === null ? "primary.main" : "divider",
              color: strumento === null ? "primary.main" : "text.secondary",
              borderRadius: 1,
            }}
          >
            <FilterList fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title="Hello bank">
          <IconButton
            component={Link}
            href={strumentoHref("bancaria")}
            aria-label="Hello bank"
            aria-current={strumento === "bancaria" ? "page" : undefined}
            size="small"
            sx={{
              border: 1,
              borderColor:
                strumento === "bancaria" ? "success.main" : "divider",
              color: "success.main",
              bgcolor:
                strumento === "bancaria" ? "action.selected" : "transparent",
              borderRadius: 1,
            }}
          >
            <AccountBalance fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title="Amex">
          <IconButton
            component={Link}
            href={strumentoHref("amex")}
            aria-label="Amex"
            aria-current={strumento === "amex" ? "page" : undefined}
            size="small"
            sx={{
              border: 1,
              borderColor: strumento === "amex" ? "#006FCF" : "divider",
              color: "#006FCF",
              bgcolor: strumento === "amex" ? "action.selected" : "transparent",
              borderRadius: 1,
            }}
          >
            <CreditCard fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title="Mastercard">
          <IconButton
            component={Link}
            href={strumentoHref("mastercard")}
            aria-label="Mastercard"
            aria-current={strumento === "mastercard" ? "page" : undefined}
            size="small"
            sx={{
              border: 1,
              borderColor: strumento === "mastercard" ? "#EB001B" : "divider",
              color: "#EB001B",
              bgcolor:
                strumento === "mastercard" ? "action.selected" : "transparent",
              borderRadius: 1,
            }}
          >
            <Payments fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>

      <Box sx={{ display: { xs: "grid", md: "none" }, gap: 1 }}>
        {rows.length === 0 && (
          <Paper variant="outlined" sx={{ p: 2, textAlign: "center" }}>
            Nessun movimento in questo mese
          </Paper>
        )}
        {rows.map((r) => (
          <Paper key={r.id} variant="outlined" sx={{ p: 1.5 }}>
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
                  variant="subtitle1"
                  sx={{ fontWeight: 600, overflowWrap: "anywhere" }}
                >
                  {r.descrizione || "Senza descrizione"}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {new Date(r.data + "T00:00:00").toLocaleDateString("it-IT")}
                </Typography>
              </Box>
              <Typography
                variant="subtitle1"
                sx={{
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                  color: r.tipo === "entrata" ? "success.main" : "error.main",
                }}
              >
                {r.tipo === "entrata" ? "+" : "−"}
                {formatEuro(r.importoCentesimi)}
              </Typography>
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
              <Chip label={r.categoriaNome ?? "Senza categoria"} size="small" />
              <Chip
                label={STRUMENTO_LABEL[r.strumento]}
                size="small"
                sx={
                  r.strumento === "amex"
                    ? { bgcolor: "#006FCF", color: "#fff" }
                    : r.strumento === "mastercard"
                      ? { bgcolor: "#F79E1B", color: "#1a1a1a" }
                      : undefined
                }
              />
              {!r.contabilizzato && (
                <Chip label="In sospeso" size="small" color="warning" />
              )}
            </Box>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                mt: 0.5,
              }}
            >
              <FormControlLabel
                control={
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
                }
                label="Contabilizzato"
                sx={{ mr: 0 }}
              />
              <Box>
                <Tooltip title="Modifica">
                  <IconButton
                    aria-label="Modifica movimento"
                    onClick={() => setDialog({ open: true, movimento: r })}
                  >
                    <EditIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Elimina">
                  <IconButton
                    aria-label="Elimina movimento"
                    disabled={pending}
                    onClick={() => setDeleting(r)}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Box>
            </Box>
          </Paper>
        ))}
      </Box>

      <TableContainer
        component={Paper}
        variant="outlined"
        sx={{ display: { xs: "none", md: "block" } }}
      >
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
                      aria-label="Modifica movimento"
                      onClick={() => setDialog({ open: true, movimento: r })}
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Elimina">
                    <IconButton
                      size="small"
                      disabled={pending}
                      aria-label="Elimina movimento"
                      onClick={() => setDeleting(r)}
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

      {totalPages > 1 && (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
          <Pagination
            aria-label="Pagine dei movimenti"
            count={totalPages}
            page={page}
            renderItem={(item) => {
              if (
                item.type === "start-ellipsis" ||
                item.type === "end-ellipsis"
              ) {
                return <PaginationItem {...item} />;
              }

              return (
                <PaginationItem
                  {...item}
                  component={Link}
                  href={pageHref(item.page ?? page)}
                />
              );
            }}
          />
        </Box>
      )}

      <MovimentoDialog
        open={dialog.open}
        movimento={dialog.open ? dialog.movimento : null}
        categorie={categorie}
        defaultDate={defaultDate}
        onClose={() => setDialog({ open: false })}
      />
      <Dialog
        open={deleting !== null}
        onClose={() => {
          if (!pending) setDeleting(null);
        }}
      >
        <DialogTitle>Eliminare il movimento?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Vuoi eliminare definitivamente &ldquo;
            {deleting?.descrizione || "Senza descrizione"}&rdquo;? Questa
            operazione non può essere annullata.
          </DialogContentText>
        </DialogContent>
        <DialogActions
          sx={{
            flexDirection: { xs: "column-reverse", sm: "row" },
            alignItems: { xs: "stretch", sm: "center" },
            gap: 1,
            "& > :not(style) ~ :not(style)": { ml: 0 },
          }}
        >
          <Button
            onClick={() => setDeleting(null)}
            disabled={pending}
            sx={{ width: { xs: "100%", sm: "auto" } }}
          >
            Annulla
          </Button>
          <Button
            color="error"
            variant="contained"
            onClick={deleteSelected}
            disabled={pending}
            sx={{ width: { xs: "100%", sm: "auto" } }}
          >
            Elimina
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
