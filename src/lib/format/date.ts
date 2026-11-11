export type SchoolDateOptions = Pick<
  Intl.DateTimeFormatOptions,
  "dateStyle" | "timeStyle" | "timeZone" | "day" | "month" | "year"
>;

export function formatSchoolDate(
  value: string | Date,
  options: SchoolDateOptions = {},
): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-IN", options).format(date);
}
