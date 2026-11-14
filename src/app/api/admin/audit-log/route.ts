import { NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/admin-auth";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { getAdminAccess } from "@/lib/admin-rbac";

export const runtime = "nodejs";

export async function GET() {
  const admin = await verifyAdminSession();
  if (!admin)
    return NextResponse.json(
      { error: "Your session has expired." },
      { status: 401 },
    );
  try {
    const access = await getAdminAccess(admin);
    if (!access.superadmin && access.permissions.length === 0)
      return NextResponse.json(
        { error: "Your role does not allow viewing activity logs." },
        { status: 403 },
      );
    const collection = getFirebaseAdminFirestore().collection("activityLogs");
    const snapshot = await collection
      .where("actorUid", "==", admin.uid)
      .limit(200)
      .get();
    const entries = snapshot.docs
      .map((doc) => {
        const data = doc.data();
        const createdAt =
          data.createdAt && typeof data.createdAt.toDate === "function"
            ? data.createdAt.toDate().toISOString()
            : "";
        return {
          id: doc.id,
          action: String(data.action ?? ""),
          targetType: String(data.targetType ?? ""),
          category: String(data.category ?? "account"),
          summary: String(data.summary ?? ""),
          status: String(data.status ?? "success"),
          createdAt,
        };
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 100);
    return NextResponse.json({ entries });
  } catch (error) {
    console.error("Admin audit log could not be loaded:", error);
    return NextResponse.json(
      { error: "The activity log could not be loaded." },
      { status: 500 },
    );
  }
}
