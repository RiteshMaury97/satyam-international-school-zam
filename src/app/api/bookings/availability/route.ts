import { NextRequest, NextResponse } from "next/server";
import { Timestamp } from "firebase-admin/firestore";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import {
  getBookingAuthority,
  getBookingBlackoutDates,
  getBookingHolidayForDate,
  afterSchoolAvailability,
} from "@/lib/bookings/data";
import { generateFreeSlots, istDateTimeToUtc } from "@/lib/bookings/engine";
import { getBookingSettings } from "@/lib/bookings/data";

export const runtime = "nodejs";
export async function GET(request: NextRequest) {
  const authorityId = request.nextUrl.searchParams.get("authorityId") ?? "";
  const date = request.nextUrl.searchParams.get("date") ?? "";
  if (
    !/^[a-zA-Z0-9_-]{1,120}$/.test(authorityId) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date)
  )
    return NextResponse.json(
      { error: "Choose a valid authority and date." },
      { status: 400 },
    );
  try {
    const [storedAuthority, settings] = await Promise.all([
      getBookingAuthority(authorityId),
      getBookingSettings(),
    ]);
    const authority = storedAuthority
      ? await afterSchoolAvailability(storedAuthority)
      : null;
    if (!authority?.isActive || !authority.publicVisible)
      return NextResponse.json(
        { error: "No appointments are available for that choice." },
        { status: 404 },
      );
    const db = getFirebaseAdminFirestore();
    const start = Timestamp.fromDate(istDateTimeToUtc(date, "00:00"));
    const end = Timestamp.fromDate(istDateTimeToUtc(date, "23:59"));
    const rows = await db
      .collection("bookings")
      .where("authorityId", "==", authorityId)
      .where("slotStart", ">=", start)
      .where("slotStart", "<=", end)
      .get();
    const active = rows.docs.filter(
      (row) =>
        !["cancelled", "declined", "completed", "no_show"].includes(
          String(row.data().status),
        ),
    );
    const occupied = active.map((row) =>
      (row.data().slotStart as Timestamp).toMillis(),
    );
    const [blackoutDates, holiday] = await Promise.all([
      getBookingBlackoutDates(settings),
      getBookingHolidayForDate(date),
    ]);
    const slots = generateFreeSlots({
      authority,
      date,
      now: new Date(),
      blackoutDates,
      occupiedSlotStarts: occupied,
      existingBookingCount: active.length,
    });
    return NextResponse.json(
      {
        holiday: holiday
          ? {
              title: holiday.title,
              startDate: holiday.startDate,
              endDate: holiday.endDate || holiday.startDate,
            }
          : null,
        slots: slots.map(({ start: slotStart, end: slotEnd }) => ({
          start: slotStart.toISOString(),
          end: slotEnd.toISOString(),
        })),
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error(
      "Booking availability lookup failed:",
      error instanceof Error ? error.name : "unknown",
    );
    return NextResponse.json(
      { error: "Appointment times are temporarily unavailable." },
      { status: 503 },
    );
  }
}
