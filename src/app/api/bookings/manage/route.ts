import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { NextRequest, NextResponse } from "next/server";
import { bookingManageSchema } from "@/lib/booking-schemas";
import {
  getBookingAuthority,
  afterSchoolAvailability,
  getBookingSettings,
  getBookingBlackoutDates,
} from "@/lib/bookings/data";
import {
  canTransitionBooking,
  generateFreeSlots,
  istDateTimeToUtc,
  matchesManageToken,
} from "@/lib/bookings/engine";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { sendBookingStatusEmails } from "@/lib/email/booking-notifications";
import { readBoundedJson } from "@/lib/api-security";
import { logActivity } from "@/lib/services/activityLog";

export const runtime = "nodejs";
const genericFailure = () =>
  NextResponse.json(
    { error: "This secure appointment link is invalid or has expired." },
    { status: 404 },
  );

async function loadValid(id: string, token: string) {
  if (
    !/^[A-Za-z0-9_-]{1,128}$/.test(id) ||
    !/^[A-Za-z0-9_-]{40,200}$/.test(token)
  )
    return null;
  const ref = getFirebaseAdminFirestore().collection("bookings").doc(id);
  const snapshot = await ref.get();
  if (!snapshot.exists) return null;
  const data = snapshot.data() ?? {};
  if (
    typeof data.manageTokenHash !== "string" ||
    !matchesManageToken(token, data.manageTokenHash)
  )
    return null;
  const expiresAt = data.manageTokenExpiresAt as Timestamp | undefined;
  if (!expiresAt || expiresAt.toMillis() < Date.now()) return null;
  return { ref, data };
}

export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id") ?? "";
  const token = request.nextUrl.searchParams.get("token") ?? "";
  const record = await loadValid(id, token);
  if (!record) return genericFailure();
  const d = record.data;
  return NextResponse.json(
    {
      referenceCode: d.referenceCode,
      status: d.status,
      requester: d.requester,
      authorityId: d.authorityId,
      authority: d.authority,
      topic: d.topic,
      mode: d.mode,
      slotStart: (d.slotStart as Timestamp).toDate().toISOString(),
      slotEnd: (d.slotEnd as Timestamp).toDate().toISOString(),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function PATCH(request: NextRequest) {
  let body: unknown;
  try {
    body = await readBoundedJson(request);
  } catch {
    return genericFailure();
  }
  const parsed = bookingManageSchema.safeParse(body);
  if (!parsed.success) return genericFailure();
  const input = parsed.data;
  const record = await loadValid(input.id, input.token);
  if (!record) return genericFailure();
  const db = getFirebaseAdminFirestore();
  const d = record.data;
  if (!["pending", "confirmed", "rescheduled"].includes(String(d.status)))
    return NextResponse.json(
      { error: "This appointment can no longer be changed." },
      { status: 409 },
    );
  const settings = await getBookingSettings();
  const oldStart = (d.slotStart as Timestamp).toDate();
  if (Date.now() > oldStart.getTime() - settings.cancelCutoffHours * 3600000)
    return NextResponse.json(
      { error: "The change window has closed. Please call the school." },
      { status: 409 },
    );
  const oldSlotKey = String(d.slotKey);
  let nextStart = oldStart;
  let nextEnd = (d.slotEnd as Timestamp).toDate();
  let newSlotKey = oldSlotKey;
  let rescheduleQuery: FirebaseFirestore.Query | null = null;
  let rescheduleMaxPerDay = 0;
  if (input.action === "reschedule") {
    const requested = new Date(input.slotStart!);
    if (requested.getTime() === oldStart.getTime())
      return NextResponse.json(
        { error: "Choose a different available time." },
        { status: 400 },
      );
    const localDate = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(requested);
    const storedAuthority = await getBookingAuthority(String(d.authorityId));
    if (!storedAuthority) return genericFailure();
    const authority = await afterSchoolAvailability(storedAuthority);
    const dateStart = Timestamp.fromDate(istDateTimeToUtc(localDate, "00:00"));
    const dateEnd = Timestamp.fromDate(istDateTimeToUtc(localDate, "23:59"));
    rescheduleQuery = db
      .collection("bookings")
      .where("authorityId", "==", authority.id)
      .where("slotStart", ">=", dateStart)
      .where("slotStart", "<=", dateEnd);
    rescheduleMaxPerDay = authority.maxPerDay;
    const rows = await rescheduleQuery.get();
    const active = rows.docs.filter(
      (row) =>
        row.id !== input.id &&
        !["cancelled", "declined", "completed", "no_show"].includes(
          String(row.data().status),
        ),
    );
    const blackoutDates = await getBookingBlackoutDates(settings);
    const slots = generateFreeSlots({
      authority,
      date: localDate,
      now: new Date(),
      blackoutDates,
      occupiedSlotStarts: active.map((row) =>
        (row.data().slotStart as Timestamp).toMillis(),
      ),
      existingBookingCount: active.length,
    });
    const selected = slots.find(
      (slot) => slot.start.getTime() === requested.getTime(),
    );
    if (!selected)
      return NextResponse.json(
        { error: "That time is unavailable. Choose another available time." },
        { status: 409 },
      );
    nextStart = selected.start;
    nextEnd = selected.end;
    newSlotKey = selected.slotKey;
  }
  const lockRef = db
    .collection("bookingSlotLocks")
    .doc(input.action === "cancel" ? oldSlotKey : newSlotKey);
  const oldLockRef = db.collection("bookingSlotLocks").doc(oldSlotKey);
  const status = input.action === "cancel" ? "cancelled" : "rescheduled";
  if (!canTransitionBooking(d.status, status))
    return NextResponse.json(
      { error: "This appointment cannot be changed to that status." },
      { status: 409 },
    );
  const reason =
    input.reason ||
    (input.action === "cancel"
      ? "Cancelled by requester."
      : "Rescheduled by requester.");
  try {
    await db.runTransaction(async (transaction) => {
      const [bookingSnapshot, currentLock, nextLock, dailyBookings] =
        await Promise.all([
          transaction.get(record.ref),
          transaction.get(oldLockRef),
          input.action === "reschedule"
            ? transaction.get(lockRef)
            : Promise.resolve(null),
          input.action === "reschedule" && rescheduleQuery
            ? transaction.get(rescheduleQuery)
            : Promise.resolve(null),
        ]);
      const current = bookingSnapshot.data();
      if (!current || current.manageTokenHash !== d.manageTokenHash)
        throw new Error("INVALID_LINK");
      if (
        input.action === "reschedule" &&
        nextLock?.exists &&
        lockRef.path !== oldLockRef.path
      )
        throw new Error("SLOT_TAKEN");
      if (input.action === "reschedule" && dailyBookings) {
        const activeCount = dailyBookings.docs.filter(
          (row) =>
            row.id !== input.id &&
            !["cancelled", "declined", "completed", "no_show"].includes(
              String(row.data().status),
            ),
        ).length;
        if (activeCount >= rescheduleMaxPerDay) throw new Error("DAILY_CAP");
      }
      if (input.action === "reschedule" && newSlotKey !== oldSlotKey)
        transaction.create(lockRef, {
          bookingId: input.id,
          authorityId: d.authorityId,
          slotStart: Timestamp.fromDate(nextStart),
          createdAt: new Date(),
        });
      if (input.action === "cancel" || newSlotKey !== oldSlotKey) {
        if (currentLock.exists) transaction.delete(oldLockRef);
      }
      const history = Array.isArray(current.statusHistory)
        ? current.statusHistory
        : [];
      transaction.update(record.ref, {
        status,
        statusHistory: [
          ...history,
          { status, by: "requester", at: new Date(), reason },
        ],
        ...(input.action === "reschedule"
          ? {
              slotStart: Timestamp.fromDate(nextStart),
              slotEnd: Timestamp.fromDate(nextEnd),
              slotKey: newSlotKey,
            }
          : {}),
        updatedAt: FieldValue.serverTimestamp(),
      });
    });
  } catch (error) {
    if (error instanceof Error && error.message === "SLOT_TAKEN")
      return NextResponse.json(
        { error: "That time was just taken. Choose another available time." },
        { status: 409 },
      );
    if (error instanceof Error && error.message === "DAILY_CAP")
      return NextResponse.json(
        {
          error:
            "That authority has reached the appointment limit for the day.",
        },
        { status: 409 },
      );
    if (error instanceof Error && error.message === "INVALID_LINK")
      return genericFailure();
    console.error(
      "Booking manage action failed:",
      error instanceof Error ? error.name : "unknown",
    );
    return NextResponse.json(
      { error: "The appointment could not be updated." },
      { status: 500 },
    );
  }
  try {
    await sendBookingStatusEmails({
      id: input.id,
      referenceCode: String(d.referenceCode),
      requester: d.requester,
      authority: d.authority,
      topic: String(d.topic),
      message: String(d.message ?? ""),
      mode: String(d.mode),
      slotStart: nextStart,
      slotEnd: nextEnd,
      status,
      manageUrl: `${(process.env.NEXT_PUBLIC_SITE_URL || "https://sischool.in").replace(/\/$/, "")}/contact/book-appointment/manage?id=${encodeURIComponent(input.id)}&token=${encodeURIComponent(input.token)}`,
      reason,
      notifyAuthority: true,
    });
  } catch (error) {
    console.error(
      "Booking changed but status email failed:",
      error instanceof Error ? error.name : "unknown",
    );
  }
  void logActivity({
    category: "submission",
    action: `booking.${input.action}_by_requester`,
    targetType: "booking",
    targetId: input.id,
    summary: `Appointment ${input.action} by requester`,
  });
  return NextResponse.json({
    status,
    slotStart: nextStart.toISOString(),
    slotEnd: nextEnd.toISOString(),
  });
}
