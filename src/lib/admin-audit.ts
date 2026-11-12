import "server-only";
import { FieldValue } from "firebase-admin/firestore";
import type { AdminSession } from "@/lib/admin-auth";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";

export async function auditAdminAction(
  actor: AdminSession,
  action: string,
  target: string,
  details: Record<string, string | number | boolean> = {},
) {
  try {
    const db = getFirebaseAdminFirestore();
    const targetType = action.split(".")[0] || "admin";
    const before = Object.fromEntries(Object.entries(details).filter(([key]) => key.startsWith("before")));
    const after = Object.fromEntries(Object.entries(details).filter(([key]) => !key.startsWith("before")));
    await Promise.all([
      db.collection("auditLogs").add({
        actorId: actor.uid,
        actorEmail: actor.email ?? "",
        action: action.slice(0, 80),
        targetType: targetType.slice(0, 80),
        targetId: target.slice(0, 180),
        before: Object.keys(before).length ? before : null,
        after,
        createdAt: FieldValue.serverTimestamp(),
      }),
      db
      .collection("adminAuditLogs")
      .add({
        actorUid: actor.uid,
        actorEmail: actor.email ?? "",
        action: action.slice(0, 80),
        target: target.slice(0, 180),
        details,
        createdAt: FieldValue.serverTimestamp(),
      }),
    ]);
  } catch (error) {
    console.error("Admin action audit log write failed:", error);
  }
}
