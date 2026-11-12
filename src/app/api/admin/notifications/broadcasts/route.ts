import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/admin-rbac";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";

export const runtime = "nodejs";

export async function GET() {
  const auth = await requirePermission("notifications.view");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });

  const page = await getFirebaseAdminFirestore()
    .collection("adminBroadcasts")
    .orderBy("sentAt", "desc")
    .limit(100)
    .get();
  return NextResponse.json({
    broadcasts: page.docs.map((doc) => ({ id: doc.id, ...doc.data() })),
  });
}
