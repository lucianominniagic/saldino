const YEAR_RE = /^\d{4}$/;

export function parseYear(value: string | undefined, now = new Date()): number {
  if (!value || !YEAR_RE.test(value)) return now.getFullYear();
  const year = Number(value);
  return year >= 1 && year <= 9998 ? year : now.getFullYear();
}
