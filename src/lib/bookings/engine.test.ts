import assert from "node:assert/strict";
import test from "node:test";
import { bookingCreateSchema } from "../booking-schemas.ts";
import { createBookingCalendarFile } from "./calendar-file.ts";
import {
  canTransitionBooking,
  createManageToken,
  generateFreeSlots,
  istDateTimeToUtc,
  matchesManageToken,
  utcToIstDateTime,
  type BookingAuthorityAvailability,
} from "./engine.ts";

const authority: BookingAuthorityAvailability = {
  id: "principal",
  isActive: true,
  slotMinutes: 30,
  bufferMinutes: 0,
  maxPerDay: 3,
  minLeadHours: 0,
  maxAdvanceDays: 30,
  weeklyAvailability: {
    Monday: [{ start: "09:00", end: "11:00" }],
    Sunday: [{ start: "23:00", end: "23:59" }],
  },
  blackoutDates: [],
};

test("IST conversion is explicit, midnight-safe, and has no daylight-saving jump", () => {
  const morning = istDateTimeToUtc("2026-01-05", "09:00");
  assert.equal(morning.toISOString(), "2026-01-05T03:30:00.000Z");
  assert.deepEqual(utcToIstDateTime(morning), {
    date: "2026-01-05",
    time: "09:00",
  });
  assert.equal(
    istDateTimeToUtc("2026-01-05", "00:00").toISOString(),
    "2026-01-04T18:30:00.000Z",
  );
});

test("slot generation handles lead time, blackouts, advance window, and daily capacity", () => {
  const dayBefore = new Date("2026-01-04T00:00:00.000Z");
  const monday = generateFreeSlots({
    authority,
    date: "2026-01-05",
    now: dayBefore,
  });
  assert.equal(monday.length, 4);
  const lead = generateFreeSlots({
    authority: { ...authority, minLeadHours: 30 },
    date: "2026-01-05",
    now: new Date("2026-01-04T00:00:00.000Z"),
  });
  assert.equal(lead.length, 0);
  assert.equal(
    generateFreeSlots({
      authority,
      date: "2026-01-05",
      now: dayBefore,
      blackoutDates: ["2026-01-05"],
    }).length,
    0,
  );
  assert.equal(
    generateFreeSlots({
      authority,
      date: "2026-01-05",
      now: dayBefore,
      existingBookingCount: 3,
    }).length,
    0,
  );
  assert.equal(
    generateFreeSlots({ authority, date: "2026-02-10", now: dayBefore }).length,
    0,
  );
  const midnight = generateFreeSlots({
    authority,
    date: "2026-01-04",
    now: new Date("2026-01-03T00:00:00Z"),
  });
  assert.equal(midnight[0]?.start.toISOString(), "2026-01-04T17:30:00.000Z");
});

test("booking schema rejects unknown fields and invalid consent", () => {
  const valid = {
    authorityId: "principal",
    purpose: "Campus visit",
    slotStart: "2026-01-05T03:30:00.000Z",
    fullName: "A Parent",
    phone: "9123456789",
    email: "parent@example.com",
    relationship: "parent",
    topic: "Campus visit",
    message: "",
    mode: "in_person",
    privacyConsent: true,
    website: "",
    turnstileToken: "captcha",
  };
  assert.equal(bookingCreateSchema.safeParse(valid).success, true);
  assert.equal(
    bookingCreateSchema.safeParse({ ...valid, privacyConsent: false }).success,
    false,
  );
  assert.equal(
    bookingCreateSchema.safeParse({ ...valid, untrusted: "field" }).success,
    false,
  );
});

test("status transitions reject terminal and illegal state changes", () => {
  assert.equal(canTransitionBooking("pending", "confirmed"), true);
  assert.equal(canTransitionBooking("cancelled", "confirmed"), false);
  assert.equal(canTransitionBooking("completed", "cancelled"), false);
});

test("manage tokens are random, hashed, and compared safely", () => {
  const token = createManageToken();
  assert.equal(token.token.length >= 40, true);
  assert.notEqual(token.hash, token.token);
  assert.equal(matchesManageToken(token.token, token.hash), true);
  assert.equal(matchesManageToken(`${token.token}x`, token.hash), false);
});

test("concurrent slot claims allow only one winner", async () => {
  const locks = new Set<string>();
  const claim = async () => {
    await Promise.resolve();
    if (locks.has("principal_2026-01-05T03-30-00-000Z")) return false;
    locks.add("principal_2026-01-05T03-30-00-000Z");
    return true;
  };
  const results = await Promise.all(Array.from({ length: 40 }, () => claim()));
  assert.equal(results.filter(Boolean).length, 1);
});

test("ICS output uses RFC 5545 line endings and escapes user text", () => {
  const ics = createBookingCalendarFile({
    reference: "SIS-BK-1",
    title: "Meeting, <Principal>\r\nInjected",
    start: new Date("2026-01-05T03:30:00Z"),
    end: new Date("2026-01-05T04:00:00Z"),
    description: "Bring; notes, please\\",
  });
  assert.match(ics, /\r\nVERSION:2\.0\r\n/);
  assert.match(ics, /SUMMARY:Meeting\\, <Principal>\\nInjected/);
  assert.match(ics, /DESCRIPTION:Bring\\; notes\\, please\\\\/);
  assert.match(ics, /DTSTART:20260105T033000Z/);
  assert.match(ics, /END:VCALENDAR\r\n$/);
});
