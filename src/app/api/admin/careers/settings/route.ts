import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";
import { authorizeAdminPermission } from "@/lib/admin-rbac";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { auditAdminAction } from "@/lib/admin-audit";

export const runtime = "nodejs";
const schema = z.object({
  notificationEmail: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  retentionMonths: z.number().int().min(1).max(120),
}).strict();
export async function GET() {
  const auth = await authorizeAdminPermission("careers");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  const doc = await getFirebaseAdminFirestore()
    .collection("careerSettings")
    .doc("recruitment")
    .get();
  const data = doc.data();
  return NextResponse.json({
    settings: {
      notificationEmail:
        data?.notificationEmail || process.env.CAREER_NOTIFICATION_EMAIL || "",
      retentionMonths: data?.retentionMonths || 24,
    },
  });
}
export async function PATCH(request: NextRequest) {
  const auth = await authorizeAdminPermission("careers");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success)
    return NextResponse.json(
      { error: "Enter a valid recruitment email and retention period." },
      { status: 400 },
    );
  await getFirebaseAdminFirestore()
    .collection("careerSettings")
    .doc("recruitment")
    .set(
      {
        ...parsed.data,
        updatedBy: auth.admin.uid,
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );
  await auditAdminAction(auth.admin, "career.settings.updated", "recruitment");
  return NextResponse.json({ ok: true });
}
