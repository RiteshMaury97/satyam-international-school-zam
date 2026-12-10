import { FieldValue } from "firebase-admin/firestore";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authorizeAdminPermission } from "@/lib/admin-rbac";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { auditAdminAction } from "@/lib/admin-audit";
import { getBookingAuthorities } from "@/lib/bookings/data";
import { listMasterData } from "@/lib/services/masterDataService";
import { getAcademicsData } from "@/lib/academics-data";
import { readBoundedJson } from "@/lib/api-security";

export const runtime = "nodejs";
const schema = z
  .object({
    id: z.string().regex(/^[a-zA-Z0-9_-]{2,120}$/),
    displayName: z.string().trim().min(2).max(120),
    designation: z.string().trim().min(2).max(120),
    department: z.string().trim().min(1).max(120),
    email: z.email().or(z.literal("")),
    topics: z.array(z.string().trim().min(1).max(100)).max(30),
    isActive: z.boolean(),
    publicVisible: z.boolean(),
    linkedUserUid: z.string().max(128).optional(),
    linkedUserEmail: z.email().or(z.literal("")).optional(),
    linkedTeacherId: z.string().max(128).optional(),
    slotMinutes: z.number().int().min(10).max(180),
    bufferMinutes: z.number().int().min(0).max(120),
    maxPerDay: z.number().int().min(1).max(50),
    minLeadHours: z.number().int().min(0).max(720),
    maxAdvanceDays: z.number().int().min(1).max(365),
    weeklyAvailability: z.record(
      z.string(),
      z
        .array(
          z
            .object({
              start: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
              end: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
            })
            .refine((window) => window.start < window.end, {
              message: "End time must be later than start time.",
            }),
        )
        .max(12),
    ).superRefine((availability, context) => {
      for (const [day, windows] of Object.entries(availability)) {
        const sorted = [...windows].sort((a, b) =>
          a.start.localeCompare(b.start),
        );
        for (let index = 1; index < sorted.length; index += 1) {
          if (sorted[index - 1].end > sorted[index].start) {
            context.addIssue({
              code: "custom",
              message: `${day} appointment windows cannot overlap.`,
            });
            break;
          }
        }
      }
    }),
    blackoutDates: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).max(500),
    sortOrder: z.number().int().min(0).max(10000),
  })
  .strict();
export async function GET() {
  const auth = await authorizeAdminPermission("bookingHosts.view");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  const [authorities, academics] = await Promise.all([
    getBookingAuthorities(),
    getAcademicsData(),
  ]);
  return NextResponse.json(
    {
      authorities,
      teachers: academics.teachers.map(({ id, name, email, designation }) => ({
        id,
        name,
        email,
        designation,
      })),
    },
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
  const departments = await listMasterData("departments", false);
  if (!departments.some((item) => item.name === data.department))
    return NextResponse.json(
      { error: "Choose an active department from Master Data." },
      { status: 400 },
    );
  if (data.department.trim().toLowerCase() === "class teacher") {
    const teacher = data.linkedTeacherId
      ? await getFirebaseAdminFirestore().collection("teachers").doc(data.linkedTeacherId).get()
      : null;
    if (!teacher?.exists || teacher.data()?.isActive === false)
      return NextResponse.json(
        { error: "Choose an active teacher from the teacher directory." },
        { status: 400 },
      );
    data.displayName = String(teacher.data()?.name ?? data.displayName);
    data.designation = String(teacher.data()?.designation || data.designation);
    data.email = data.email || String(teacher.data()?.email ?? "");
  }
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
  const departments = await listMasterData("departments", false);
  if (!departments.some((item) => item.name === data.department))
    return NextResponse.json(
      { error: "Choose an active department from Master Data." },
      { status: 400 },
    );
  if (data.department.trim().toLowerCase() === "class teacher") {
    const teacher = data.linkedTeacherId
      ? await getFirebaseAdminFirestore().collection("teachers").doc(data.linkedTeacherId).get()
      : null;
    if (!teacher?.exists || teacher.data()?.isActive === false)
      return NextResponse.json(
        { error: "Choose an active teacher from the teacher directory." },
        { status: 400 },
      );
    data.displayName = String(teacher.data()?.name ?? data.displayName);
    data.designation = String(teacher.data()?.designation || data.designation);
    data.email = data.email || String(teacher.data()?.email ?? "");
  }
  await getFirebaseAdminFirestore()
    .collection("bookingAuthorities")
    .doc(id)
    .set({ ...data, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  await auditAdminAction(auth.admin, "booking.authority.updated", id, {
    isActive: data.isActive,
  });
  return NextResponse.json({ ok: true });
}
