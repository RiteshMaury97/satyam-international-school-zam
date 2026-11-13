import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { authorizeAdminPermission } from "@/lib/admin-rbac";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { auditAdminAction } from "@/lib/admin-audit";
export const runtime = "nodejs";
export async function POST(
  _request: Request,
  context: { params: Promise<{ uid: string }> },
) {
  const auth = await authorizeAdminPermission("users.manage");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { uid } = await context.params;
  await getFirebaseAdminFirestore().collection("users").doc(uid).set(
    {
      failedLoginCount: 0,
      lockedUntil: 0,
      lockCount: 0,
      unlockedAt: FieldValue.serverTimestamp(),
      unlockedBy: auth.admin.uid,
    },
    { merge: true },
  );
  await auditAdminAction(auth.admin, "user.unlocked", uid);
  return NextResponse.json({ unlocked: true });
}
