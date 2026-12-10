"use client";

import Download from "@mui/icons-material/Download";
import Button from "@mui/material/Button";

export function CsvDownloadButton({
  filename,
  content,
}: {
  filename: string;
  content: string;
}) {
  function downloadCsv() {
    const blob = new Blob([content], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <Button
      variant="outlined"
      size="small"
      startIcon={<Download />}
      onClick={downloadCsv}
    >
      Esporta CSV
    </Button>
  );
}
