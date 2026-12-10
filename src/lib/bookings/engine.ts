import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import type { BookingStatus } from "@/lib/booking-schemas";

export type AvailabilityWindow = { start: string; end: string };
export type BookingAuthorityAvailability = {
  id: string;
  isActive: boolean;
  slotMinutes: number;
  bufferMinutes: number;
  maxPerDay: number;
  minLeadHours: number;
  maxAdvanceDays: number;
  weeklyAvailability: Record<string, AvailabilityWindow[]>;
  blackoutDates: string[];
};

const IST_OFFSET_MINUTES = 330;
const dayNames = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export function istDateTimeToUtc(date: string, time: string): Date {
  const matchDate = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  const matchTime = /^(\d{2}):(\d{2})$/.exec(time);
  if (!matchDate || !matchTime)
    throw new Error("Invalid India local date or time.");
  const [, year, month, day] = matchDate.map(Number);
  const [, hour, minute] = matchTime.map(Number);
  if (
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31 ||
    hour > 23 ||
    minute > 59
  )
    throw new Error("Invalid India local date or time.");
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  )
    throw new Error("Invalid India local date or time.");
  return new Date(
    Date.UTC(year, month - 1, day, hour, minute) - IST_OFFSET_MINUTES * 60000,
  );
}

export function utcToIstDateTime(value: Date): { date: string; time: string } {
  const shifted = new Date(value.getTime() + IST_OFFSET_MINUTES * 60000);
  return {
    date: `${shifted.getUTCFullYear()}-${String(shifted.getUTCMonth() + 1).padStart(2, "0")}-${String(shifted.getUTCDate()).padStart(2, "0")}`,
    time: `${String(shifted.getUTCHours()).padStart(2, "0")}:${String(shifted.getUTCMinutes()).padStart(2, "0")}`,
  };
}

export function createBookingSlotKey(authorityId: string, start: Date): string {
  return `${authorityId}_${start.toISOString().replace(/[:.]/g, "-")}`;
}

export function generateFreeSlots(input: {
  authority: BookingAuthorityAvailability;
  date: string;
  now: Date;
  blackoutDates?: readonly string[];
  occupiedSlotStarts?: readonly number[];
  existingBookingCount?: number;
}): Array<{ start: Date; end: Date; slotKey: string }> {
  const { authority, date, now } = input;
  if (!authority.isActive || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return [];
  if ((input.existingBookingCount ?? 0) >= authority.maxPerDay) return [];
  if (
    authority.blackoutDates.includes(date) ||
    input.blackoutDates?.includes(date)
  )
    return [];
  const localNoon = istDateTimeToUtc(date, "12:00");
  const weekday =
    dayNames[
      new Date(localNoon.getTime() + IST_OFFSET_MINUTES * 60000).getUTCDay()
    ];
  const windows = authority.weeklyAvailability[weekday] ?? [];
  const today = utcToIstDateTime(now).date;
  const todayStart = istDateTimeToUtc(today, "00:00").getTime();
  const requestedStart = istDateTimeToUtc(date, "00:00").getTime();
  const maxStart = todayStart + (authority.maxAdvanceDays + 1) * 86400000;
  if (requestedStart < todayStart || requestedStart >= maxStart) return [];
  const duration = authority.slotMinutes * 60000;
  const step = (authority.slotMinutes + authority.bufferMinutes) * 60000;
  const leadBoundary = now.getTime() + authority.minLeadHours * 3600000;
  const occupied = new Set(input.occupiedSlotStarts ?? []);
  const slots: Array<{ start: Date; end: Date; slotKey: string }> = [];
  for (const window of windows) {
    const windowStart = istDateTimeToUtc(date, window.start).getTime();
    const windowEnd = istDateTimeToUtc(date, window.end).getTime();
    for (
      let start = windowStart;
      start + duration <= windowEnd;
      start += step
    ) {
      const end = start + duration;
      if (start < leadBoundary || occupied.has(start)) continue;
      slots.push({
        start: new Date(start),
        end: new Date(end),
        slotKey: createBookingSlotKey(authority.id, new Date(start)),
      });
    }
  }
  return slots;
}

const transitions: Record<BookingStatus, readonly BookingStatus[]> = {
  pending: ["confirmed", "declined", "rescheduled", "cancelled"],
  confirmed: ["rescheduled", "cancelled", "completed", "no_show"],
  rescheduled: [
    "confirmed",
    "declined",
    "rescheduled",
    "cancelled",
    "completed",
    "no_show",
  ],
  declined: [],
  cancelled: [],
  completed: [],
  no_show: [],
};

export function canTransitionBooking(
  from: BookingStatus,
  to: BookingStatus,
): boolean {
  return transitions[from].includes(to);
}

export function createManageToken(): { token: string; hash: string } {
  const token = randomBytes(32).toString("base64url");
  return { token, hash: createHash("sha256").update(token).digest("hex") };
}

export function matchesManageToken(
  token: string,
  expectedHash: string,
): boolean {
  const actual = createHash("sha256").update(token).digest();
  const expected = Buffer.from(expectedHash, "hex");
  return expected.length === actual.length && timingSafeEqual(actual, expected);
}
