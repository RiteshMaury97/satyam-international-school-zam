import { NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/admin-auth";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";

export const runtime = "nodejs";

export async function GET() {
  const admin = await verifyAdminSession();
  if (!admin)
    return NextResponse.json(
      { error: "Your session has expired." },
      { status: 401 },
    );
  try {
    const collection = getFirebaseAdminFirestore().collection("adminAuditLogs");
    const snapshot = admin.superadmin
      ? await collection.orderBy("createdAt", "desc").limit(50).get()
      : await collection
          .where("actorUid", "==", admin.uid)
          .orderBy("createdAt", "desc")
          .limit(50)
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
          actorEmail: String(data.actorEmail ?? ""),
          action: String(data.action ?? ""),
          target: String(data.target ?? ""),
          details: data.details ?? {},
          createdAt,
        };
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return NextResponse.json({ entries });
  } catch (error) {
    console.error("Admin audit log could not be loaded:", error);
    return NextResponse.json(
      { error: "The activity log could not be loaded." },
      { status: 500 },
    );
  }
}
