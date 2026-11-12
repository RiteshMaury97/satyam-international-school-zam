import { NextRequest, NextResponse } from "next/server";
import { requirePermission } from "@/lib/admin-rbac";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { randomUUID } from "node:crypto";
import { notify } from "@/lib/notifications/service";
import {
  NOTIFICATION_TYPES,
  type NotificationTypeKey,
} from "@/lib/notifications/registry";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const auth = await requirePermission("notifications.view");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  const db = getFirebaseAdminFirestore();
  const uid = auth.admin.uid;
  const pageSize = Math.min(
    50,
    Math.max(1, Number(request.nextUrl.searchParams.get("limit") || 20)),
  );
  const type = request.nextUrl.searchParams.get("type");
  const state = request.nextUrl.searchParams.get("state") || "all";
  const items = db.collection("userNotifications").doc(uid).collection("items");
  let query: FirebaseFirestore.Query = items;
  if (type && type in NOTIFICATION_TYPES)
    query = query.where("type", "==", type);
  if (state === "unread")
    query = query.where("readAt", "==", null).orderBy("createdAt", "desc");
  else if (state === "archived")
    query = query
      .where("archivedAt", "!=", null)
      .orderBy("archivedAt", "asc")
      .orderBy("createdAt", "desc");
  else query = query.orderBy("createdAt", "desc");
  const cursor = request.nextUrl.searchParams.get("cursor");
  if (cursor) {
    const snapshot = await items.doc(cursor).get();
    if (snapshot.exists) query = query.startAfter(snapshot);
  }
  const page = await query.limit(pageSize + 1).get();
  const docs = page.docs.slice(0, pageSize);
  const summary = await db
    .collection("userNotifications")
    .doc(uid)
    .collection("meta")
    .doc("summary")
    .get();
  return NextResponse.json({
    items: docs.map((doc) => ({ id: doc.id, ...doc.data() })),
    nextCursor: page.docs.length > pageSize ? (docs.at(-1)?.id ?? null) : null,
    unreadCount: summary.data()?.unreadCount ?? 0,
  });
}

export async function POST(request: NextRequest) {
  const auth = await requirePermission("notifications.broadcast");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  void request;
  const referenceId = randomUUID();
  await notify({
    type: "broadcast.custom",
    referenceId,
    dedupeKey: `broadcast:${referenceId}`,
    actorUid: auth.admin.uid,
  });
  return NextResponse.json({ sent: true, referenceId }, { status: 201 });
}

export type NotificationType = NotificationTypeKey;
