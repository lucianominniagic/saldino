const EURO = new Intl.NumberFormat("it-IT", {
  style: "currency",
  currency: "EUR",
});

export function formatEuro(centesimi: number): string {
  return EURO.format(centesimi / 100);
}

// Converte "12,50", "12.50" o "1.234,56" in centesimi interi. null se non valido o <= 0.
export function parseEuro(input: string): number | null {
  let s = input.trim().replace(/\s/g, "").replace(/€/g, "");
  if (!s) return null;

  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");

  const m = /^(\d+)(?:\.(\d{1,2}))?$/.exec(s);
  if (!m) return null;

  const cents = Number(m[1]) * 100 + Number((m[2] ?? "").padEnd(2, "0") || 0);
  if (!Number.isSafeInteger(cents) || cents <= 0 || cents > 2_147_483_647)
    return null;
  return cents;
}

// Per precompilare il campo importo in modifica
export function centesimiToInput(centesimi: number): string {
  const euro = Math.floor(centesimi / 100);
  const cents = String(centesimi % 100).padStart(2, "0");
  return `${euro},${cents}`;
}
