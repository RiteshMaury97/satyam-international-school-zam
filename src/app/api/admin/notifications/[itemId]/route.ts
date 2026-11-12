import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { requirePermission } from "@/lib/admin-rbac";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";

export const runtime = "nodejs";
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ itemId: string }> },
) {
  const auth = await requirePermission("notifications.view");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { itemId } = await context.params;
  const body = (await request.json().catch(() => ({}))) as { action?: string };
  if (body.action !== "read" && body.action !== "archive")
    return NextResponse.json(
      { error: "Unsupported notification action." },
      { status: 400 },
    );
  const db = getFirebaseAdminFirestore();
  const ref = db
    .collection("userNotifications")
    .doc(auth.admin.uid)
    .collection("items")
    .doc(itemId);
  const snapshot = await ref.get();
  if (!snapshot.exists)
    return NextResponse.json(
      { error: "Notification not found." },
      { status: 404 },
    );
  const data = snapshot.data()!;
  const patch =
    body.action === "read"
      ? { readAt: data.readAt ?? FieldValue.serverTimestamp() }
      : {
          archivedAt: FieldValue.serverTimestamp(),
          readAt: data.readAt ?? FieldValue.serverTimestamp(),
        };
  await ref.update(patch);
  if (!data.readAt)
    await db
      .collection("userNotifications")
      .doc(auth.admin.uid)
      .collection("meta")
      .doc("summary")
      .set(
        {
          unreadCount: FieldValue.increment(-1),
          updatedAt: FieldValue.serverTimestamp(),
        },
        { merge: true },
      );
  return NextResponse.json({ updated: true });
}
