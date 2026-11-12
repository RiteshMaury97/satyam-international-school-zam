import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { requirePermission } from "@/lib/admin-rbac";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { randomUUID } from "node:crypto";
import { notify, resolveNotificationRecipients } from "@/lib/notifications/service";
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
  const body = (await request.json().catch(() => ({}))) as {
    title?: unknown;
    message?: unknown;
    category?: unknown;
  };
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const category = typeof body.category === "string" ? body.category.trim() : "General Announcement";
  const allowedCategories = new Set(["General Announcement", "Academic", "Examinations", "Careers", "Admissions", "Notices"]);
  if (!title || title.length > 120 || !message || message.length > 2000 || !allowedCategories.has(category))
    return NextResponse.json({ error: "Enter a title and a message (up to 2,000 characters)." }, { status: 400 });
  const referenceId = randomUUID();
  const recipients = await resolveNotificationRecipients("notifications.view", auth.admin.uid);
  const recipientCount = recipients.filter((recipient) => recipient.prefs?.["broadcast.custom"] !== false).length;
  await getFirebaseAdminFirestore().collection("adminBroadcasts").doc(referenceId).set({
    title,
    message,
    category,
    audience: "Administrators with notification access",
    recipientCount,
    status: "sent",
    sentAt: FieldValue.serverTimestamp(),
    sentBy: auth.admin.uid,
  });
  await notify({
    type: "broadcast.custom",
    referenceId,
    dedupeKey: `broadcast:${referenceId}`,
    actorUid: auth.admin.uid,
    titleOverride: title,
    bodyOverride: message,
  });
  return NextResponse.json({ sent: true, referenceId, recipientCount }, { status: 201 });
}

export type NotificationType = NotificationTypeKey;
