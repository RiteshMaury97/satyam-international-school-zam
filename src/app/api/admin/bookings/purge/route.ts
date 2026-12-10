import { Timestamp } from "firebase-admin/firestore";
import { NextRequest, NextResponse } from "next/server";
import { authorizeAdminPermission } from "@/lib/admin-rbac";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { getBookingSettings } from "@/lib/bookings/data";
import { auditAdminAction } from "@/lib/admin-audit";
import { readBoundedJson } from "@/lib/api-security";
import { z } from "zod";

export const runtime = "nodejs";
const schema = z.object({ confirm: z.literal(true) }).strict();
export async function POST(request: NextRequest) {
  const auth = await authorizeAdminPermission("bookingSettings.manage");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  const parsed = schema.safeParse(
    await readBoundedJson(request).catch(() => null),
  );
  if (!parsed.success)
    return NextResponse.json(
      { error: "Confirm the retention purge first." },
      { status: 400 },
    );
  const settings = await getBookingSettings();
  if (settings.retentionDays <= 0)
    return NextResponse.json(
      {
        error:
          "Retention purge is disabled. Set a retention period in Booking Settings first.",
      },
      { status: 409 },
    );
  const db = getFirebaseAdminFirestore();
  const cutoff = Timestamp.fromDate(
    new Date(Date.now() - settings.retentionDays * 86400000),
  );
  try {
    const candidates = await db
      .collection("bookings")
      .where("status", "in", ["completed", "cancelled"])
      .where("updatedAt", "<=", cutoff)
      .limit(500)
      .get();
    let deleted = 0;
    for (const booking of candidates.docs) {
      const emails = await db
        .collection("bookingEmailLogs")
        .where("bookingId", "==", booking.id)
        .get();
      for (let offset = 0; offset < emails.docs.length; offset += 400) {
        const batch = db.batch();
        emails.docs
          .slice(offset, offset + 400)
          .forEach((email) => batch.delete(email.ref));
        await batch.commit();
      }
      await booking.ref.delete();
      deleted += 1;
    }
    await auditAdminAction(auth.admin, "booking.retention.purged", "bookings", {
      deleted,
      retentionDays: settings.retentionDays,
    });
    return NextResponse.json({
      deleted,
      cutoff: cutoff.toDate().toISOString(),
    });
  } catch (error) {
    console.error(
      "Booking retention purge failed:",
      error instanceof Error ? error.name : "unknown",
    );
    return NextResponse.json(
      { error: "Eligible bookings could not be purged." },
      { status: 500 },
    );
  }
}
