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
  const timeZone = options.timeZone ?? "Asia/Kolkata";
  const parts = new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone,
  }).formatToParts(date);
  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );
  const formattedDate = `${values.day}-${values.month}-${values.year}`;
  if (!options.timeStyle) return formattedDate;
  const formattedTime = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone,
  }).format(date);
  return `${formattedDate}, ${formattedTime}`;
}

export function formatSchoolDateTime(value: string | Date): string {
  return formatSchoolDate(value, { timeStyle: "short" });
}
