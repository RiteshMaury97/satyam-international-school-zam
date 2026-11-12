import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { requirePermission } from "@/lib/admin-rbac";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";

export const runtime = "nodejs";
export async function POST() {
  const auth = await requirePermission("notifications.view");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  const db = getFirebaseAdminFirestore();
  const ref = db.collection("userNotifications").doc(auth.admin.uid);
  const snapshot = await ref
    .collection("items")
    .where("readAt", "==", null)
    .get();
  for (let i = 0; i < snapshot.docs.length; i += 400) {
    const batch = db.batch();
    snapshot.docs
      .slice(i, i + 400)
      .forEach((item) =>
        batch.update(item.ref, { readAt: FieldValue.serverTimestamp() }),
      );
    await batch.commit();
  }
  await ref
    .collection("meta")
    .doc("summary")
    .set(
      { unreadCount: 0, updatedAt: FieldValue.serverTimestamp() },
      { merge: true },
    );
  return NextResponse.json({ updated: snapshot.size });
}
