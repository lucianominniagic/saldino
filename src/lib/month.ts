export type Month = { year: number; month: number };

const MONTH_RE = /^(\d{4})-(0[1-9]|1[0-2])$/;

export function currentMonth(now = new Date()): Month {
  return { year: now.getFullYear(), month: now.getMonth() + 1 };
}

export function parseMonth(value: string | undefined, now = new Date()): Month {
  const m = value ? MONTH_RE.exec(value) : null;
  return m ? { year: Number(m[1]), month: Number(m[2]) } : currentMonth(now);
}

export function formatMonthParam({ year, month }: Month): string {
  return `${year}-${String(month).padStart(2, "0")}`;
}

export function shiftMonth({ year, month }: Month, delta: number): Month {
  const idx = year * 12 + (month - 1) + delta;
  return { year: Math.floor(idx / 12), month: (idx % 12) + 1 };
}

// Intervallo [start, end) in formato YYYY-MM-DD
export function monthRange(m: Month): { start: string; end: string } {
  return {
    start: `${formatMonthParam(m)}-01`,
    end: `${formatMonthParam(shiftMonth(m, 1))}-01`,
  };
}

export function monthLabel({ year, month }: Month): string {
  return new Intl.DateTimeFormat("it-IT", {
    month: "long",
    year: "numeric",
  }).format(new Date(year, month - 1, 1));
}
