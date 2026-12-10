import { FieldValue } from "firebase-admin/firestore";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authorizeAdminPermission } from "@/lib/admin-rbac";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { auditAdminAction } from "@/lib/admin-audit";
import { getBookingSettings } from "@/lib/bookings/data";
import { readBoundedJson } from "@/lib/api-security";

export const runtime = "nodejs";
const schema = z
  .object({
    autoConfirm: z.boolean(),
    cancelCutoffHours: z.number().int().min(0).max(720),
    reminderHours: z.number().int().min(1).max(720),
    officeCopyEnabled: z.boolean(),
    officeEmail: z.email().or(z.literal("")),
    whatToBring: z.string().trim().max(1000),
    topics: z.array(z.string().trim().min(1).max(100)).max(40),
    blackoutDates: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).max(1000),
    retentionDays: z.number().int().min(0).max(3650),
  })
  .strict();
export async function GET() {
  const auth = await authorizeAdminPermission("bookingSettings.view");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  return NextResponse.json(await getBookingSettings(), {
    headers: { "Cache-Control": "private, no-store" },
  });
}
export async function PATCH(request: NextRequest) {
  const auth = await authorizeAdminPermission("bookingSettings.manage");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  const parsed = schema.safeParse(
    await readBoundedJson(request).catch(() => null),
  );
  if (!parsed.success)
    return NextResponse.json(
      { error: "Booking settings are invalid." },
      { status: 400 },
    );
  await getFirebaseAdminFirestore()
    .collection("bookingSettings")
    .doc("main")
    .set(
      {
        ...parsed.data,
        timezone: "Asia/Kolkata",
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );
  await auditAdminAction(auth.admin, "booking.settings.updated", "main", {
    autoConfirm: parsed.data.autoConfirm,
    officeCopyEnabled: parsed.data.officeCopyEnabled,
  });
  return NextResponse.json({ ok: true });
}
