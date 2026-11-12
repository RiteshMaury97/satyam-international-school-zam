import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { requirePermission } from "@/lib/admin-rbac";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import {
  NOTIFICATION_TYPES,
  type NotificationTypeKey,
} from "@/lib/notifications/registry";

export const runtime = "nodejs";
export async function GET() {
  const auth = await requirePermission("notifications.view");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  const profile = await getFirebaseAdminFirestore()
    .collection("users")
    .doc(auth.admin.uid)
    .get();
  return NextResponse.json({ prefs: profile.data()?.notificationPrefs ?? {} });
}
export async function PUT(request: NextRequest) {
  const auth = await requirePermission("notifications.view");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  const body = (await request.json().catch(() => ({}))) as {
    prefs?: Record<string, boolean>;
  };
  if (!body.prefs || typeof body.prefs !== "object")
    return NextResponse.json(
      { error: "Invalid preferences." },
      { status: 400 },
    );
  const prefs = Object.fromEntries(
    Object.entries(body.prefs).filter(
      ([key, value]) =>
        key in NOTIFICATION_TYPES &&
        typeof value === "boolean" &&
        !NOTIFICATION_TYPES[key as NotificationTypeKey].mandatory,
    ),
  );
  await getFirebaseAdminFirestore()
    .collection("users")
    .doc(auth.admin.uid)
    .set(
      { notificationPrefs: prefs, updatedAt: FieldValue.serverTimestamp() },
      { merge: true },
    );
  return NextResponse.json({ saved: true, prefs });
}
