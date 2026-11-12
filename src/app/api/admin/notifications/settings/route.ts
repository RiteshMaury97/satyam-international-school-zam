import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { requirePermission } from "@/lib/admin-rbac";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { auditAdminAction } from "@/lib/admin-audit";
import {
  NOTIFICATION_TYPES,
  type NotificationTypeKey,
} from "@/lib/notifications/registry";
import { SYSTEM_ROLE_DEFAULTS } from "@/lib/permissions";

export const runtime = "nodejs";
export async function GET() {
  const auth = await requirePermission("notifications.settings");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  const db = getFirebaseAdminFirestore();
  const [snapshot, customRoles, legacyRoles] = await Promise.all([
    db.collection("notificationSettings").get(),
    db.collection("roles").get(),
    db.collection("adminRoles").get(),
  ]);
  const settings = Object.fromEntries(
    snapshot.docs.map((doc) => [doc.id, doc.data()]),
  );
  const roles = [
    ...Object.entries(SYSTEM_ROLE_DEFAULTS).map(([id, role]) => ({
      id,
      name: role.name,
    })),
    ...customRoles.docs.map((doc) => ({
      id: doc.id,
      name: String(doc.data().name || doc.id),
    })),
    ...legacyRoles.docs
      .filter(
        (doc) => !customRoles.docs.some((current) => current.id === doc.id),
      )
      .map((doc) => ({ id: doc.id, name: String(doc.data().name || doc.id) })),
  ];
  return NextResponse.json({ settings, roles });
}
export async function PUT(request: NextRequest) {
  const auth = await requirePermission("notifications.settings");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  const body = (await request.json().catch(() => ({}))) as {
    type?: string;
    roleId?: string;
    enabled?: boolean;
  };
  if (
    !body.type ||
    !(body.type in NOTIFICATION_TYPES) ||
    !body.roleId ||
    typeof body.enabled !== "boolean"
  )
    return NextResponse.json(
      { error: "Invalid notification setting." },
      { status: 400 },
    );
  const type = body.type as NotificationTypeKey;
  if (NOTIFICATION_TYPES[type].mandatory && !body.enabled)
    return NextResponse.json(
      { error: "Mandatory notifications cannot be disabled." },
      { status: 400 },
    );
  const db = getFirebaseAdminFirestore();
  if (!(body.roleId in SYSTEM_ROLE_DEFAULTS)) {
    const [role, legacyRole] = await Promise.all([
      db.collection("roles").doc(body.roleId).get(),
      db.collection("adminRoles").doc(body.roleId).get(),
    ]);
    if (!role.exists && !legacyRole.exists)
      return NextResponse.json(
        { error: "Unknown recipient role." },
        { status: 400 },
      );
  }
  await db
    .collection("notificationSettings")
    .doc(type)
    .set(
      {
        roles: { [body.roleId]: body.enabled },
        updatedAt: FieldValue.serverTimestamp(),
        updatedBy: auth.admin.uid,
      },
      { merge: true },
    );
  await auditAdminAction(
    auth.admin,
    "notification.setting_changed",
    `${type}:${body.roleId}`,
    { enabled: body.enabled },
  );
  return NextResponse.json({ saved: true });
}
