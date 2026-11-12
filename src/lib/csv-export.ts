export const DEFAULT_CSV_EXPORT_MAX_ROWS = 5_000;
export const HARD_CSV_EXPORT_MAX_ROWS = 50_000;

export function csvExportRowLimit(raw = process.env.ADMIN_CSV_EXPORT_MAX_ROWS) {
  const value = Number(raw);
  return Number.isSafeInteger(value) && value > 0
    ? Math.min(value, HARD_CSV_EXPORT_MAX_ROWS)
    : DEFAULT_CSV_EXPORT_MAX_ROWS;
}

export function csvCell(value: unknown): string {
  const text = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}
