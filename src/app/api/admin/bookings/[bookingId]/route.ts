import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  authorizeAdminPermission,
  getAdminScopeContext,
} from "@/lib/admin-rbac";
import { getFirebaseAdminAuth, getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { auditAdminAction } from "@/lib/admin-audit";
import { requireScopedAccess } from "@/lib/workspace/scope";
import {
  getBookingAuthority,
  afterSchoolAvailability,
  getBookingBlackoutDates,
  getBookingSettings,
} from "@/lib/bookings/data";
import {
  canTransitionBooking,
  createBookingSlotKey,
  createManageToken,
  generateFreeSlots,
  istDateTimeToUtc,
  utcToIstDateTime,
} from "@/lib/bookings/engine";
import { sendBookingStatusEmails } from "@/lib/email/booking-notifications";
import { readBoundedJson } from "@/lib/api-security";
import type { BookingStatus } from "@/lib/booking-schemas";

export const runtime = "nodejs";
const schema = z
  .object({
    action: z.enum([
      "confirm",
      "decline",
      "cancel",
      "complete",
      "no_show",
      "reschedule",
      "reassign",
      "note",
      "resend",
    ]),
    reason: z.string().trim().max(500).optional(),
    slotStart: z.string().datetime({ offset: true }).optional(),
    authorityId: z.string().max(120).optional(),
    note: z.string().trim().min(1).max(2000).optional(),
  })
  .strict();
const targetStatus: Partial<
  Record<z.infer<typeof schema>["action"], BookingStatus>
> = {
  confirm: "confirmed",
  decline: "declined",
  cancel: "cancelled",
  complete: "completed",
  no_show: "no_show",
  reschedule: "rescheduled",
};
const neededPermission = (action: z.infer<typeof schema>["action"]) =>
  action === "cancel"
    ? "bookings.cancel"
    : action === "reassign"
      ? "bookings.assign"
      : action === "resend" || action === "note"
        ? "bookings.respond"
        : "bookings.respond";
const dateOf = (value: unknown) =>
  value instanceof Timestamp ? value.toDate() : new Date(String(value));

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ bookingId: string }> },
) {
  const body: unknown = await readBoundedJson(request).catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success)
    return NextResponse.json(
      { error: "The booking action is invalid." },
      { status: 400 },
    );
  const input = parsed.data;
  const auth = await authorizeAdminPermission(neededPermission(input.action));
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { bookingId } = await params;
  const db = getFirebaseAdminFirestore();
  const ref = db.collection("bookings").doc(bookingId);
  const snapshot = await ref.get();
  if (!snapshot.exists)
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  const data = snapshot.data() ?? {};
  const scope = await getAdminScopeContext(auth.admin);
  if (!requireScopedAccess(scope, "bookings", data, "ownerUid", "B"))
    return NextResponse.json(
      { error: "Your role does not allow this action." },
      { status: 403 },
    );
  if (
    input.action !== "cancel" &&
    input.action !== "reassign" &&
    scope.permissions.includes("bookings.respond.own") &&
    !scope.permissions.includes("bookings.manage") &&
    !(
      Array.isArray(data.assignedToUid) &&
      data.assignedToUid.includes(auth.admin.uid)
    )
  )
    return NextResponse.json(
      {
        error:
          "Your role only allows responding to appointments assigned to you.",
      },
      { status: 403 },
    );
  if (input.action === "note") {
    await ref.update({
      internalNotes: FieldValue.arrayUnion({
        text: input.note,
        by: auth.admin.uid,
        at: new Date(),
      }),
      updatedAt: FieldValue.serverTimestamp(),
    });
    await auditAdminAction(auth.admin, "booking.note.added", bookingId, {
      action: "note_added",
    });
    return NextResponse.json({ ok: true });
  }
  if (input.action === "resend") {
    const base = (
      process.env.NEXT_PUBLIC_SITE_URL || "https://sischool.in"
    ).replace(/\/$/, "");
    const manageToken = createManageToken();
    await ref.update({
      manageTokenHash: manageToken.hash,
      manageTokenExpiresAt: Timestamp.fromDate(
        new Date(dateOf(data.slotEnd).getTime() + 24 * 3600000),
      ),
      updatedAt: FieldValue.serverTimestamp(),
    });
    await sendBookingStatusEmails({
      id: bookingId,
      referenceCode: String(data.referenceCode),
      requester: data.requester,
      authority: data.authority,
      topic: String(data.topic),
      message: String(data.message ?? ""),
      mode: String(data.mode),
      slotStart: dateOf(data.slotStart),
      slotEnd: dateOf(data.slotEnd),
      status: String(data.status),
      manageUrl: `${base}/contact/book-appointment/manage?id=${encodeURIComponent(bookingId)}&token=${encodeURIComponent(manageToken.token)}`,
      reason: "A school administrator resent this notification.",
      notifyAuthority: true,
    });
    await auditAdminAction(auth.admin, "booking.email.resent", bookingId, {
      action: "email_resent",
    });
    return NextResponse.json({ ok: true });
  }
  let authority = input.authorityId
    ? await getBookingAuthority(input.authorityId)
    : null;
  if (authority) authority = await afterSchoolAvailability(authority);
  if (input.action === "reassign" && (!authority?.isActive || !authority.email))
    return NextResponse.json(
      { error: "Choose an active authority with a configured email." },
      { status: 400 },
    );
  let resolvedAuthorityUid = authority?.linkedUserUid || "";
  if (input.action === "reassign" && !resolvedAuthorityUid && authority?.linkedUserEmail) {
    try {
      resolvedAuthorityUid = (await getFirebaseAdminAuth().getUserByEmail(authority.linkedUserEmail)).uid;
    } catch {
      // The Gmail address can be saved before its admin account is created.
    }
  }
  const nextStatus = targetStatus[input.action];
  if (
    nextStatus &&
    !canTransitionBooking(data.status as BookingStatus, nextStatus)
  )
    return NextResponse.json(
      { error: "That status change is not allowed." },
      { status: 409 },
    );
  if (["decline", "cancel"].includes(input.action) && !input.reason)
    return NextResponse.json(
      { error: "Add a reason for this action." },
      { status: 400 },
    );
  const oldSlotKey = String(data.slotKey ?? "");
  const nextStart = input.slotStart
    ? new Date(input.slotStart)
    : dateOf(data.slotStart);
  let nextEnd = dateOf(data.slotEnd);
  const movesSlot =
    input.action === "reschedule" || input.action === "reassign";
  let availabilityQuery: FirebaseFirestore.Query | null = null;
  let maxPerDay = 0;
  if (movesSlot) {
    authority =
      input.action === "reassign"
        ? authority
        : await getBookingAuthority(String(data.authorityId));
    if (authority) authority = await afterSchoolAvailability(authority);
    if (!authority)
      return NextResponse.json(
        { error: "The booking authority is unavailable." },
        { status: 409 },
      );
    const localDate = utcToIstDateTime(nextStart).date;
    const dayStart = Timestamp.fromDate(istDateTimeToUtc(localDate, "00:00"));
    const dayEnd = Timestamp.fromDate(istDateTimeToUtc(localDate, "23:59"));
    availabilityQuery = db
      .collection("bookings")
      .where("authorityId", "==", authority.id)
      .where("slotStart", ">=", dayStart)
      .where("slotStart", "<=", dayEnd);
    maxPerDay = authority.maxPerDay;
    const bookings = await availabilityQuery.get();
    const active = bookings.docs.filter(
      (row) =>
        row.id !== bookingId &&
        !["cancelled", "declined", "completed", "no_show"].includes(
          String(row.data().status),
        ),
    );
    const settings = await getBookingSettings();
    const freeSlots = generateFreeSlots({
      authority,
      date: localDate,
      now: new Date(),
      blackoutDates: await getBookingBlackoutDates(settings),
      occupiedSlotStarts: active.map((row) =>
        dateOf(row.data().slotStart).getTime(),
      ),
      existingBookingCount: active.length,
    });
    const selected = freeSlots.find(
      (slot) => slot.start.getTime() === nextStart.getTime(),
    );
    if (!selected)
      return NextResponse.json(
        { error: "That authority is unavailable at the selected time." },
        { status: 409 },
      );
    nextEnd = selected.end;
  }
  const newSlotKey =
    movesSlot && authority
      ? createBookingSlotKey(authority.id, nextStart)
      : oldSlotKey;
  const oldLockRef = db.collection("bookingSlotLocks").doc(oldSlotKey);
  const newLockRef = db.collection("bookingSlotLocks").doc(newSlotKey);
  try {
    await db.runTransaction(async (transaction) => {
      const [current, oldLock, newLock, dailyBookings] = await Promise.all([
        transaction.get(ref),
        transaction.get(oldLockRef),
        movesSlot ? transaction.get(newLockRef) : Promise.resolve(null),
        movesSlot && availabilityQuery
          ? transaction.get(availabilityQuery)
          : Promise.resolve(null),
      ]);
      if (!current.exists) throw new Error("NOT_FOUND");
      if (
        movesSlot &&
        newLock?.exists &&
        newLock.data()?.bookingId !== bookingId
      )
        throw new Error("SLOT_TAKEN");
      if (movesSlot && dailyBookings) {
        const count = dailyBookings.docs.filter(
          (row) =>
            row.id !== bookingId &&
            !["cancelled", "declined", "completed", "no_show"].includes(
              String(row.data().status),
            ),
        ).length;
        if (count >= maxPerDay) throw new Error("DAILY_CAP");
      }
      if (movesSlot && oldSlotKey !== newSlotKey) {
        transaction.create(newLockRef, {
          bookingId,
          authorityId: authority?.id,
          slotStart: Timestamp.fromDate(nextStart),
          createdAt: new Date(),
        });
        if (oldLock.exists) transaction.delete(oldLockRef);
      }
      if (["cancel", "decline"].includes(input.action) && oldLock.exists)
        transaction.delete(oldLockRef);
      const previous = current.data() ?? {};
      const history = Array.isArray(previous.statusHistory)
        ? previous.statusHistory
        : [];
      const patch: Record<string, unknown> = {
        updatedAt: FieldValue.serverTimestamp(),
      };
      if (nextStatus) {
        patch.status = nextStatus;
        patch.statusHistory = [
          ...history,
          {
            status: nextStatus,
            by: auth.admin.uid,
            at: new Date(),
            reason: input.reason ?? "",
          },
        ];
      }
      if (movesSlot && oldSlotKey !== newSlotKey) {
        patch.slotStart = Timestamp.fromDate(nextStart);
        patch.slotEnd = Timestamp.fromDate(nextEnd);
        patch.slotKey = newSlotKey;
      }
      if (input.action === "reassign" && authority) {
        patch.authorityId = authority.id;
        patch.authority = {
          name: authority.displayName,
          designation: authority.designation,
          email: authority.email,
        };
        patch.assignedToUid = resolvedAuthorityUid ? [resolvedAuthorityUid] : [];
        patch.ownerUid = resolvedAuthorityUid || "public";
      }
      transaction.update(ref, patch);
    });
  } catch (error) {
    if (error instanceof Error && error.message === "SLOT_TAKEN")
      return NextResponse.json(
        { error: "That time was just taken." },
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
    console.error(
      "Admin booking update failed:",
      error instanceof Error ? error.name : "unknown",
    );
    return NextResponse.json(
      { error: "The booking could not be updated." },
      { status: 500 },
    );
  }
  const status = nextStatus ?? String(data.status);
  await auditAdminAction(auth.admin, `booking.${input.action}`, bookingId, {
    status,
    ...(authority ? { authorityId: authority.id } : {}),
  });
  if (nextStatus || input.action === "reassign") {
    const manageToken = createManageToken();
    const base = (
      process.env.NEXT_PUBLIC_SITE_URL || "https://sischool.in"
    ).replace(/\/$/, "");
    await ref.update({
      manageTokenHash: manageToken.hash,
      manageTokenExpiresAt: Timestamp.fromDate(
        new Date(nextEnd.getTime() + 24 * 3600000),
      ),
      updatedAt: FieldValue.serverTimestamp(),
    });
    await sendBookingStatusEmails({
      id: bookingId,
      referenceCode: String(data.referenceCode),
      requester: data.requester,
      authority: authority
        ? {
            name: authority.displayName,
            designation: authority.designation,
            email: authority.email,
          }
        : data.authority,
      topic: String(data.topic),
      message: String(data.message ?? ""),
      mode: String(data.mode),
      slotStart: nextStart,
      slotEnd: nextEnd,
      status,
      manageUrl: `${base}/contact/book-appointment/manage?id=${encodeURIComponent(bookingId)}&token=${encodeURIComponent(manageToken.token)}`,
      reason: input.reason || `Appointment ${status}.`,
      notifyAuthority: input.action === "reassign",
    });
  }
  return NextResponse.json({ ok: true, status });
}
