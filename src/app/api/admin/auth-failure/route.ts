import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { getClientIp, sha256Hex } from "@/lib/server/request";
import { notify } from "@/lib/notifications/service";

export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  try {
    const db = getFirebaseAdminFirestore();
    const window = new Date().toISOString().slice(0, 13);
    const key = sha256Hex(`${getClientIp(request)}:${window}`);
    const ref = db.collection("adminAuthFailureBuckets").doc(key);
    const count = await db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(ref);
      const next = Number(snapshot.data()?.count || 0) + 1;
      transaction.set(
        ref,
        {
          count: next,
          window,
          updatedAt: FieldValue.serverTimestamp(),
          expiresAt: new Date(Date.now() + 48 * 3600000),
        },
        { merge: true },
      );
      return next;
    });
    if (count === 5)
      void notify({
        type: "auth.failed_logins",
        referenceId: key.slice(0, 12),
        dedupeKey: `failed-login:${key}:${window}`,
      });
  } catch (error) {
    console.error("Failed sign-in event could not be recorded:", error);
  }
  return NextResponse.json({ ok: true });
}
