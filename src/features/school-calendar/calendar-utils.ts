import {
  CALENDAR_EVENT_TYPES,
  type CalendarEventType,
} from "./calendar-config.ts";

export type CalendarSession = { id: string; name: string };
export type CalendarEvent = {
  id: string;
  title: string;
  description: string;
  type: CalendarEventType;
  startDate: string;
  endDate: string;
  isAllDay: boolean;
  startTime: string;
  endTime: string;
  sessionId: string;
  sessionName: string;
  legacySessionText: string;
  classIds: string[];
  isPublished: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  legacy: boolean;
};

export function parseISODate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  const result = new Date(Date.UTC(year, month - 1, day));
  return result.getUTCFullYear() === year &&
    result.getUTCMonth() === month - 1 &&
    result.getUTCDate() === day
    ? result
    : null;
}

export function formatISODate(date: Date): string {
  return `${date.getUTCFullYear().toString().padStart(4, "0")}-${(date.getUTCMonth() + 1).toString().padStart(2, "0")}-${date.getUTCDate().toString().padStart(2, "0")}`;
}

export function parseStrictDDMMYYYY(value: string): string | null {
  if (!/^\d{2}-\d{2}-\d{4}$/.test(value)) return null;
  const [day, month, year] = value.split("-").map(Number);
  const iso = `${year.toString().padStart(4, "0")}-${month.toString().padStart(2, "0")}-${day.toString().padStart(2, "0")}`;
  return parseISODate(iso) ? iso : null;
}

export function formatDDMMYYYY(value: string): string {
  const date = parseISODate(value);
  return date
    ? `${value.slice(8, 10)}-${value.slice(5, 7)}-${value.slice(0, 4)}`
    : "";
}

/** Excel's 1900 date system uses 1899-12-30 as its serial zero for date conversion. */
export function excelSerialToISODate(value: number): string | null {
  if (!Number.isFinite(value) || value < 1 || value > 2958465) return null;
  const wholeDays = Math.floor(value);
  const date = new Date(Date.UTC(1899, 11, 30) + wholeDays * 86400000);
  return parseISODate(formatISODate(date)) ? formatISODate(date) : null;
}

export function isValidTime(value: string): boolean {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return false;
  return true;
}

export function dateRange(startDate: string, endDate: string): string[] {
  const start = parseISODate(startDate);
  const end = parseISODate(endDate);
  if (!start || !end || end < start) return [];
  const days: string[] = [];
  for (let day = start.getTime(); day <= end.getTime(); day += 86400000)
    days.push(formatISODate(new Date(day)));
  return days;
}

export function rangesOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string,
): boolean {
  return Boolean(
    parseISODate(aStart) &&
    parseISODate(aEnd) &&
    parseISODate(bStart) &&
    parseISODate(bEnd) &&
    aStart <= bEnd &&
    bStart <= aEnd,
  );
}

export function isDuplicateCalendarEvent(
  candidate: Pick<
    CalendarEvent,
    "title" | "startDate" | "endDate" | "sessionId"
  >,
  existing: CalendarEvent[],
  ignoreId?: string,
): boolean {
  const normalize = (value: string) => value.trim().toLocaleLowerCase();
  return existing.some(
    (event) =>
      event.id !== ignoreId &&
      normalize(event.title) === normalize(candidate.title) &&
      event.startDate === candidate.startDate &&
      event.endDate === candidate.endDate &&
      event.sessionId === candidate.sessionId,
  );
}

export function monthMatrix(year: number, monthIndex: number): string[][] {
  const first = new Date(Date.UTC(year, monthIndex, 1));
  const offset = first.getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const cells = Math.ceil((offset + daysInMonth) / 7) * 7;
  return Array.from({ length: cells / 7 }, (_, week) =>
    Array.from({ length: 7 }, (_, day) => {
      const date = new Date(
        Date.UTC(year, monthIndex, week * 7 + day - offset + 1),
      );
      return formatISODate(date);
    }),
  );
}

export function todayInAsiaKolkata(now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const values = Object.fromEntries(
    parts.map(({ type, value }) => [type, value]),
  );
  return `${values.year}-${values.month}-${values.day}`;
}

/** Return contiguous event segments in each calendar week, so range bars wrap cleanly. */
export function rangeBarSegments(
  startDate: string,
  endDate: string,
  weeks: string[][],
) {
  return weeks.flatMap((week, row) => {
    const visible = week.filter((date) => date >= startDate && date <= endDate);
    if (!visible.length) return [];
    return [
      {
        row,
        startColumn: week.indexOf(visible[0]),
        endColumn: week.indexOf(visible[visible.length - 1]),
      },
    ];
  });
}

function normalizeSessionKey(value: string): string | null {
  const years = value.match(/\d{2,4}/g);
  if (!years || years.length !== 2) return null;
  const start = Number(years[0]);
  let end = Number(years[1]);
  const fullStart = start < 100 ? 2000 + start : start;
  if (end < 100) end += Math.floor(fullStart / 100) * 100;
  if (end < fullStart) end += 100;
  if (end !== fullStart + 1) return null;
  return `${fullStart}-${end}`;
}

export function normalizeCalendarEvent(
  raw: Record<string, unknown>,
  sessions: CalendarSession[] = [],
): CalendarEvent {
  const legacy = typeof raw.startDate !== "string";
  const date = typeof raw.date === "string" ? raw.date : "";
  const startDate = (
    typeof raw.startDate === "string" ? raw.startDate : date
  ).trim();
  const endDate =
    (typeof raw.endDate === "string" ? raw.endDate : date).trim() || startDate;
  const rawType = String(raw.type ?? "other")
    .trim()
    .toLowerCase();
  const type = (CALENDAR_EVENT_TYPES as readonly string[]).includes(rawType)
    ? (rawType as CalendarEventType)
    : "other";
  const academicYear =
    typeof raw.academicYear === "string" ? raw.academicYear.trim() : "";
  let sessionId = typeof raw.sessionId === "string" ? raw.sessionId : "";
  let sessionName =
    sessions.find((session) => session.id === sessionId)?.name || "";
  let legacySessionText = "";
  if (!sessionName && academicYear) {
    const key = normalizeSessionKey(academicYear);
    const matches = key
      ? sessions.filter((session) => normalizeSessionKey(session.name) === key)
      : [];
    if (matches.length === 1) {
      sessionId = matches[0].id;
      sessionName = matches[0].name;
    } else {
      sessionName = "Legacy / unassigned session";
      legacySessionText = academicYear;
    }
  }
  if (legacy && !sessionId && !sessionName) {
    sessionName = "Legacy / unassigned session";
    legacySessionText = academicYear;
  }
  return {
    id: String(raw.id ?? ""),
    title: String(raw.title ?? "").trim(),
    description: String(raw.description ?? "").trim(),
    type,
    startDate,
    endDate,
    isAllDay: typeof raw.isAllDay === "boolean" ? raw.isAllDay : true,
    startTime: typeof raw.startTime === "string" ? raw.startTime : "",
    endTime: typeof raw.endTime === "string" ? raw.endTime : "",
    sessionId,
    sessionName,
    legacySessionText,
    classIds: Array.isArray(raw.classIds)
      ? raw.classIds.filter((id): id is string => typeof id === "string")
      : [],
    isPublished:
      typeof raw.isPublished === "boolean"
        ? raw.isPublished
        : raw.published === true,
    isActive: raw.isActive !== false,
    createdAt: typeof raw.createdAt === "string" ? raw.createdAt : "",
    updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt : "",
    createdBy: typeof raw.createdBy === "string" ? raw.createdBy : "",
    legacy,
  };
}
