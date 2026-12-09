const EURO = new Intl.NumberFormat("it-IT", {
  style: "currency",
  currency: "EUR",
});

export function formatEuro(centesimi: number): string {
  return EURO.format(centesimi / 100);
}

// Converte "12,50", "12.50" o "1.234,56" in centesimi interi. null se non valido o <= 0.
function parseEuroMagnitude(input: string): number | null {
  let s = input.trim().replace(/\s/g, "").replace(/€/g, "");
  if (!s) return null;

  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");

  const m = /^(\d+)(?:\.(\d{1,2}))?$/.exec(s);
  if (!m) return null;

  const cents = Number(m[1]) * 100 + Number((m[2] ?? "").padEnd(2, "0") || 0);
  return Number.isSafeInteger(cents) ? cents : null;
}

export function parseEuro(input: string): number | null {
  const cents = parseEuroMagnitude(input);
  if (cents === null || cents <= 0 || cents > 2_147_483_647) return null;
  return cents;
}

export function parseSaldoInizialeEuro(input: string): number | null {
  const normalized = input.trim();
  const negative = normalized.startsWith("-");
  const magnitude = parseEuroMagnitude(
    negative ? normalized.slice(1) : normalized,
  );
  if (magnitude === null) return null;

  const cents = negative ? -magnitude : magnitude;
  if (cents < -2_147_483_648 || cents > 2_147_483_647) return null;
  return cents;
}

// Per precompilare il campo importo in modifica
export function centesimiToInput(centesimi: number): string {
  const magnitude = Math.abs(centesimi);
  const euro = Math.floor(magnitude / 100);
  const cents = String(magnitude % 100).padStart(2, "0");
  return `${centesimi < 0 ? "-" : ""}${euro},${cents}`;
}
