import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { authorizeAdminPermission } from "@/lib/admin-rbac";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { logActivity } from "@/lib/services/activityLog";
export const runtime = "nodejs";
export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ uid: string }> },
) {
  const auth = await authorizeAdminPermission("users.manage");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { uid } = await context.params;
  const snapshot = await getFirebaseAdminFirestore()
    .collection("adminSessions")
    .where("uid", "==", uid)
    .get();
  return NextResponse.json({
    sessions: snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })),
  });
}
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ uid: string }> },
) {
  const auth = await authorizeAdminPermission("users.manage");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { uid } = await context.params;
  const body = (await request.json().catch(() => null)) as {
    sessionId?: unknown;
  } | null;
  const sessionId = typeof body?.sessionId === "string" ? body.sessionId : "";
  if (!sessionId)
    return NextResponse.json(
      { error: "A session ID is required." },
      { status: 400 },
    );
  const ref = getFirebaseAdminFirestore()
    .collection("adminSessions")
    .doc(sessionId);
  const session = await ref.get();
  if (!session.exists || session.data()?.uid !== uid)
    return NextResponse.json({ error: "Session not found." }, { status: 404 });
  await ref.update({
    revokedAt: Date.now(),
    revokedBy: auth.admin.uid,
    revokeReason: "revoked_by_superadmin",
    updatedAt: FieldValue.serverTimestamp(),
  });
  await logActivity({
    actor: auth.admin,
    category: "session",
    action: "session.revoked_by_admin",
    targetType: "session",
    targetId: sessionId,
    summary: "Super admin revoked an administrator session",
    request,
    metadata: { targetUid: uid },
  });
  return NextResponse.json({ revoked: true });
}
