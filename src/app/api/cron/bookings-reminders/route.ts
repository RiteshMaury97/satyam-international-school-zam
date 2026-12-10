import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { NextRequest, NextResponse } from "next/server";
import { getBookingSettings } from "@/lib/bookings/data";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { sendBookingReminderEmails } from "@/lib/email/booking-notifications";
import { notify } from "@/lib/notifications/service";
import { runWithCronCpuBudget } from "@/lib/server/cron-cpu-budget";

export const runtime = "nodejs";
export const maxDuration = 60;

async function runReminders() {
  try {
    const settings = await getBookingSettings();
    const now = Date.now();
    const target = now + settings.reminderHours * 3600000;
    const db = getFirebaseAdminFirestore();
    // Hobby plans run this once daily, so cover the full day since the prior run.
    // The extra two hours allow a delayed invocation to catch up; claim state
    // and reminderSentAt prevent duplicate sends.
    const due = await db
      .collection("bookings")
      .where("slotStart", ">=", Timestamp.fromMillis(target - 26 * 3600000))
      .where("slotStart", "<=", Timestamp.fromMillis(target))
      .limit(500)
      .get();
    let sent = 0;
    for (const doc of due.docs) {
      const data = doc.data();
      if (
        !["confirmed", "rescheduled"].includes(String(data.status)) ||
        data.reminderSentAt
      )
        continue;
      const reserved = await db.runTransaction(async (transaction) => {
        const latest = await transaction.get(doc.ref);
        const current = latest.data();
        const claimedAt = current?.reminderClaimedAt as Timestamp | undefined;
        if (
          !latest.exists ||
          current?.reminderSentAt ||
          (claimedAt && Date.now() - claimedAt.toMillis() < 30 * 60 * 1000) ||
          !["confirmed", "rescheduled"].includes(String(current?.status))
        )
          return false;
        transaction.update(doc.ref, {
          reminderClaimedAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp(),
        });
        return true;
      });
      if (!reserved) continue;
      const toDate = (value: unknown) =>
        value &&
        typeof value === "object" &&
        "toDate" in value &&
        typeof value.toDate === "function"
          ? (value.toDate as () => Date)()
          : new Date(String(value));
      const delivered = await sendBookingReminderEmails({
        id: doc.id,
        referenceCode: String(data.referenceCode),
        requester: data.requester,
        authority: data.authority,
        topic: String(data.topic),
        message: String(data.message ?? ""),
        mode: String(data.mode),
        slotStart: toDate(data.slotStart),
        slotEnd: toDate(data.slotEnd),
        status: String(data.status),
        manageUrl: "",
      });
      if (delivered) {
        await doc.ref.update({
          reminderSentAt: FieldValue.serverTimestamp(),
          reminderClaimedAt: FieldValue.delete(),
          updatedAt: FieldValue.serverTimestamp(),
        });
        await notify({
          type: "booking.reminder",
          referenceId: doc.id,
          sourceCollection: "bookings",
          dedupeKey: `booking-reminder:${doc.id}`,
        });
        sent += 1;
      } else {
        await doc.ref.update({
          reminderClaimedAt: FieldValue.delete(),
          updatedAt: FieldValue.serverTimestamp(),
        });
      }
    }
    return NextResponse.json({ ok: true, reminders: sent });
  } catch (error) {
    console.error(
      "Booking reminders cron failed:",
      error instanceof Error ? error.name : "unknown",
    );
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const guarded = await runWithCronCpuBudget("booking-reminders", runReminders);
  return guarded.allowed
    ? guarded.value
    : NextResponse.json(
        { error: "Monthly background CPU budget reached; reminders were skipped." },
        { status: 429 },
      );
}
