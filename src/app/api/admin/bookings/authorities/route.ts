import { FieldValue } from "firebase-admin/firestore";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authorizeAdminPermission } from "@/lib/admin-rbac";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { auditAdminAction } from "@/lib/admin-audit";
import { getBookingAuthorities } from "@/lib/bookings/data";
import { readBoundedJson } from "@/lib/api-security";

export const runtime = "nodejs";
const schema = z
  .object({
    id: z.string().regex(/^[a-zA-Z0-9_-]{2,120}$/),
    displayName: z.string().trim().min(2).max(120),
    designation: z.string().trim().min(2).max(120),
    email: z.email().or(z.literal("")),
    topics: z.array(z.string().trim().min(1).max(100)).max(30),
    isActive: z.boolean(),
    publicVisible: z.boolean(),
    linkedUserUid: z.string().max(128).optional(),
    slotMinutes: z.number().int().min(10).max(180),
    bufferMinutes: z.number().int().min(0).max(120),
    maxPerDay: z.number().int().min(1).max(50),
    minLeadHours: z.number().int().min(0).max(720),
    maxAdvanceDays: z.number().int().min(1).max(365),
    weeklyAvailability: z.record(
      z.string(),
      z.array(
        z.object({
          start: z.string().regex(/^\d{2}:\d{2}$/),
          end: z.string().regex(/^\d{2}:\d{2}$/),
        }),
      ),
    ),
    blackoutDates: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).max(500),
    sortOrder: z.number().int().min(0).max(10000),
  })
  .strict();
export async function GET() {
  const auth = await authorizeAdminPermission("bookingHosts.view");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  return NextResponse.json(
    { authorities: await getBookingAuthorities() },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
export async function POST(request: NextRequest) {
  const auth = await authorizeAdminPermission("bookingHosts.manage");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  const parsed = schema.safeParse(
    await readBoundedJson(request).catch(() => null),
  );
  if (!parsed.success)
    return NextResponse.json(
      { error: "Authority details are invalid." },
      { status: 400 },
    );
  const { id, ...data } = parsed.data;
  const ref = getFirebaseAdminFirestore()
    .collection("bookingAuthorities")
    .doc(id);
  if ((await ref.get()).exists)
    return NextResponse.json(
      { error: "That authority already exists." },
      { status: 409 },
    );
  await ref.create({
    ...data,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });
  await auditAdminAction(auth.admin, "booking.authority.created", id, {
    isActive: data.isActive,
  });
  return NextResponse.json({ ok: true }, { status: 201 });
}
export async function PATCH(request: NextRequest) {
  const auth = await authorizeAdminPermission("bookingHosts.manage");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  const parsed = schema.safeParse(
    await readBoundedJson(request).catch(() => null),
  );
  if (!parsed.success)
    return NextResponse.json(
      { error: "Authority details are invalid." },
      { status: 400 },
    );
  const { id, ...data } = parsed.data;
  await getFirebaseAdminFirestore()
    .collection("bookingAuthorities")
    .doc(id)
    .set({ ...data, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  await auditAdminAction(auth.admin, "booking.authority.updated", id, {
    isActive: data.isActive,
  });
  return NextResponse.json({ ok: true });
}
