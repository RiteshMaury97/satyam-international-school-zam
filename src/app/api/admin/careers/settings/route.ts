import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { authorizeAdminPermission } from "@/lib/admin-rbac";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { auditAdminAction } from "@/lib/admin-audit";
import { careerSettingsSchema } from "@/lib/validation/admin-careers";
import { validationErrorResponse } from "@/lib/validation/api-errors";
import { notify } from "@/lib/notifications/service";

export const runtime = "nodejs";
export async function GET() {
  const auth = await authorizeAdminPermission("careers.view");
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
  const auth = await authorizeAdminPermission("careers.manage");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ ok: false, message: "Provide valid JSON settings.", errors: {} }, { status: 400 }); }
  const parsed = careerSettingsSchema.safeParse(body);
  if (!parsed.success) return validationErrorResponse(parsed.error);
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
  void notify({ type: "settings.changed", referenceId: "recruitment", dedupeKey: `settings:career:${Date.now()}`, actorUid: auth.admin.uid });
  return NextResponse.json({ ok: true });
}
