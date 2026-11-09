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
    await getFirebaseAdminFirestore()
      .collection("adminAuditLogs")
      .add({
        actorUid: actor.uid,
        actorEmail: actor.email ?? "",
        action: action.slice(0, 80),
        target: target.slice(0, 180),
        details,
        createdAt: FieldValue.serverTimestamp(),
      });
  } catch (error) {
    console.error("Admin action audit log write failed:", error);
  }
}
