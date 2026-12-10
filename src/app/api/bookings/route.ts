import { randomBytes } from "node:crypto";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { NextRequest, NextResponse } from "next/server";
import { bookingCreateSchema } from "@/lib/booking-schemas";
import {
  getBookingAuthority,
  getBookingSettings,
  getBookingBlackoutDates,
  afterSchoolAvailability,
} from "@/lib/bookings/data";
import {
  createBookingSlotKey,
  createManageToken,
  generateFreeSlots,
  istDateTimeToUtc,
} from "@/lib/bookings/engine";
import { sendBookingEmails } from "@/lib/email/booking-notifications";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { notifyPublicForm } from "@/lib/notifications/service";
import { verifyAdminCaptcha } from "@/lib/auth/captcha";
import { readBoundedJson } from "@/lib/api-security";
import { getClientIp, sha256Hex } from "@/lib/server/request";
import { logActivity } from "@/lib/services/activityLog";

export const runtime = "nodejs";
const WINDOW_MS = 60 * 60 * 1000;

async function reserveRateLimit(
  ipHash: string,
  emailHash: string,
): Promise<boolean> {
  const db = getFirebaseAdminFirestore();
  const refs = [
    db.collection("bookingRateLimits").doc(`ip_${ipHash}`),
    db.collection("bookingRateLimits").doc(`email_${emailHash}`),
  ];
  const now = Date.now();
  return db.runTransaction(async (transaction) => {
    const docs = await Promise.all(refs.map((ref) => transaction.get(ref)));
    const next = docs.map((doc, index) => {
      const previous = doc.data() ?? {};
      const validWindow = now - Number(previous.windowStart ?? 0) < WINDOW_MS;
      const count = validWindow ? Number(previous.count ?? 0) : 0;
      const limit = index === 0 ? 5 : 3;
      return {
        ref: refs[index],
        windowStart: validWindow ? Number(previous.windowStart) : now,
        count: count + 1,
        allowed: count < limit,
      };
    });
    if (next.some((row) => !row.allowed)) return false;
    for (const row of next)
      transaction.set(row.ref, {
        windowStart: row.windowStart,
        count: row.count,
        updatedAt: now,
      });
    return true;
  });
}

function referenceCode() {
  const day = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "2-digit",
    month: "2-digit",
    day: "2-digit",
  })
    .format(new Date())
    .replace(/-/g, "");
  return `SIS-BK-${day}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

export async function POST(request: NextRequest) {
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > 20 * 1024)
    return NextResponse.json(
      { error: "The booking form is too large." },
      { status: 413 },
    );
  let body: unknown;
  try {
    body = await readBoundedJson(request);
  } catch {
    return NextResponse.json(
      { error: "The booking form could not be read." },
      { status: 400 },
    );
  }
  const parsed = bookingCreateSchema.safeParse(body);
  if (!parsed.success)
    return NextResponse.json(
      {
        error: "Check the required details and try again.",
        issues: parsed.error.issues.map(({ path, message }) => ({
          field: path.join("."),
          message,
        })),
      },
      { status: 400 },
    );
  const input = parsed.data;
  if (input.website)
    return NextResponse.json(
      { error: "The booking request could not be accepted." },
      { status: 400 },
    );
  const ip = getClientIp(request);
  if (!(await verifyAdminCaptcha(input.turnstileToken, ip)))
    return NextResponse.json(
      { error: "Complete the security check and try again." },
      { status: 400 },
    );

  const db = getFirebaseAdminFirestore();
  const [storedAuthority, settings] = await Promise.all([
    getBookingAuthority(input.authorityId),
    getBookingSettings(),
  ]);
  const authority = storedAuthority
    ? await afterSchoolAvailability(storedAuthority)
    : null;
  if (!authority?.isActive || !authority.publicVisible || !authority.email)
    return NextResponse.json(
      { error: "That authority is not accepting online appointments." },
      { status: 400 },
    );
  if (String(authority.department ?? "") !== input.topic)
    return NextResponse.json(
      { error: "Choose an appointment host from the selected department." },
      { status: 400 },
    );
  // Purpose and department are public form choices; authority topic labels are
  // legacy admin metadata and do not use the same vocabulary.
  const slotStart = new Date(input.slotStart);
  const local = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(slotStart);
  const startOfDay = Timestamp.fromDate(istDateTimeToUtc(local, "00:00"));
  const endOfDay = Timestamp.fromDate(istDateTimeToUtc(local, "23:59"));
  const dailyRows = await db
    .collection("bookings")
    .where("authorityId", "==", authority.id)
    .where("slotStart", ">=", startOfDay)
    .where("slotStart", "<=", endOfDay)
    .get();
  const activeRows = dailyRows.docs.filter(
    (row) =>
      !["cancelled", "declined", "completed", "no_show"].includes(
        String(row.data().status),
      ),
  );
  const blackoutDates = await getBookingBlackoutDates(settings);
  const validSlots = generateFreeSlots({
    authority,
    date: local,
    now: new Date(),
    blackoutDates,
    occupiedSlotStarts: activeRows.map((row) =>
      (row.data().slotStart as Timestamp).toMillis(),
    ),
    existingBookingCount: activeRows.length,
  });
  const chosen = validSlots.find(
    (slot) => slot.start.getTime() === slotStart.getTime(),
  );
  if (!chosen)
    return NextResponse.json(
      { error: "That time is no longer available. Choose a fresh time." },
      { status: 409 },
    );
  const hashedIp = sha256Hex(ip);
  if (!(await reserveRateLimit(hashedIp, sha256Hex(input.email.toLowerCase()))))
    return NextResponse.json(
      { error: "Too many booking requests. Please try again later." },
      { status: 429 },
    );

  const token = createManageToken();
  const ref = db.collection("bookings").doc();
  const slotKey = createBookingSlotKey(authority.id, chosen.start);
  const lockRef = db.collection("bookingSlotLocks").doc(slotKey);
  const status = settings.autoConfirm ? "confirmed" : "pending";
  const now = new Date();
  const code = referenceCode();
  const booking = {
    referenceCode: code,
    status,
    statusHistory: [{ status, by: "public", at: now, reason: "" }],
    internalNotes: [],
    requester: {
      name: input.fullName,
      phone: input.phone,
      email: input.email.toLowerCase(),
      relationship: input.relationship,
      ...(input.studentName ? { studentName: input.studentName } : {}),
      ...(input.classLevel ? { classLevel: input.classLevel } : {}),
      ...(input.studentRegistrationNumber
        ? { studentRegistrationNumber: input.studentRegistrationNumber }
        : {}),
    },
    topic: input.topic,
    purpose: input.purpose,
    purposeDetails: input.purposeDetails,
    preferredStaff: input.preferredStaff ?? "",
    flexible: input.flexible,
    message: input.message,
    additionalInfo: input.additionalInfo,
    mode: input.mode,
    authorityId: authority.id,
    authority: {
      name: authority.displayName,
      designation: authority.designation,
      email: authority.email,
    },
    slotStart: Timestamp.fromDate(chosen.start),
    slotEnd: Timestamp.fromDate(chosen.end),
    slotKey,
    assignedToUid: authority.linkedUserUid ? [authority.linkedUserUid] : [],
    ownerUid: authority.linkedUserUid || "public",
    createdBy: "public",
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
    hashedIp,
    privacyConsent: {
      granted: true,
      purpose: "arrange-school-appointment",
      policyPath: "/privacy-policy",
      policyVersion: "2026-12-10",
      recordedAt: now,
    },
    manageTokenHash: token.hash,
    manageTokenExpiresAt: Timestamp.fromDate(
      new Date(chosen.end.getTime() + 24 * 3600000),
    ),
    reminderSentAt: null,
  };
  try {
    await db.runTransaction(async (transaction) => {
      const dailyQuery = db
        .collection("bookings")
        .where("authorityId", "==", authority.id)
        .where("slotStart", ">=", startOfDay)
        .where("slotStart", "<=", endOfDay);
      const [lock, host, dailyBookings] = await Promise.all([
        transaction.get(lockRef),
        transaction.get(db.collection("bookingAuthorities").doc(authority.id)),
        transaction.get(dailyQuery),
      ]);
      if (lock.exists || !host.exists || host.data()?.isActive !== true)
        throw new Error("SLOT_TAKEN");
      const activeCount = dailyBookings.docs.filter(
        (row) =>
          !["cancelled", "declined", "completed", "no_show"].includes(
            String(row.data().status),
          ),
      ).length;
      if (activeCount >= authority.maxPerDay) throw new Error("DAILY_CAP");
      transaction.create(lockRef, {
        bookingId: ref.id,
        authorityId: authority.id,
        slotStart: booking.slotStart,
        createdAt: now,
      });
      transaction.create(ref, booking);
    });
  } catch (error) {
    if (error instanceof Error && error.message === "SLOT_TAKEN")
      return NextResponse.json(
        {
          error:
            "That time was just taken. Refresh the available times and choose another.",
        },
        { status: 409 },
      );
    if (error instanceof Error && error.message === "DAILY_CAP")
      return NextResponse.json(
        {
          error:
            "This authority has reached the appointment limit for that day. Choose another date.",
        },
        { status: 409 },
      );
    console.error(
      "Booking save failed:",
      error instanceof Error ? error.name : "unknown",
    );
    return NextResponse.json(
      { error: "We could not save your appointment. Please try again." },
      { status: 500 },
    );
  }
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://sischool.in"
  ).replace(/\/$/, "");
  const manageUrl = `${baseUrl}/contact/book-appointment/manage?id=${encodeURIComponent(ref.id)}&token=${encodeURIComponent(token.token)}`;
  try {
    await sendBookingEmails({
      id: ref.id,
      referenceCode: code,
      requester: booking.requester,
      authority: booking.authority,
      topic: input.topic,
      purpose: input.purpose,
      preferredStaff: input.preferredStaff,
      additionalInfo: input.additionalInfo,
      flexible: input.flexible,
      message: input.message,
      mode: input.mode,
      slotStart: chosen.start,
      slotEnd: chosen.end,
      status,
      manageUrl,
    });
  } catch (error) {
    console.error(
      "Booking saved but email delivery setup failed:",
      error instanceof Error ? error.name : "unknown",
    );
  }
  void notifyPublicForm({ type: "booking.requested", submissionId: ref.id });
  void logActivity({
    category: "submission",
    action: "booking.requested",
    targetType: "booking",
    targetId: ref.id,
    summary: "Public appointment request received",
  });
  return NextResponse.json(
    {
      referenceCode: code,
      status,
      authority: booking.authority,
      slotStart: chosen.start.toISOString(),
      slotEnd: chosen.end.toISOString(),
    },
    { status: 201 },
  );
}
