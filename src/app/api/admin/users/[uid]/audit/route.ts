import { NextResponse } from "next/server";
import { authorizeAnyAdminPermission } from "@/lib/admin-rbac";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";

export async function GET(
  _request: Request,
  context: { params: Promise<{ uid: string }> },
) {
  const auth = await authorizeAnyAdminPermission([
    "users.view",
    "users.manage",
  ]);
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { uid } = await context.params;
  try {
    const db = getFirebaseAdminFirestore();
    const [snapshot, profileSnapshot] = await Promise.all([
      db
        .collection("auditLogs")
        .where("targetId", "==", uid)
        .orderBy("createdAt", "desc")
        .limit(10)
        .get(),
      db.collection("users").doc(uid).get(),
    ]);
    const teacherId = profileSnapshot.data()?.teacherId;
    const teacher =
      typeof teacherId === "string"
        ? await db.collection("teachers").doc(teacherId).get()
        : null;
    return NextResponse.json(
      {
        teacher: teacher?.exists
          ? {
              id: teacher.id,
              name: String(teacher.get("name") ?? ""),
              email: String(teacher.get("email") ?? ""),
              phone: String(teacher.get("phone") ?? ""),
              designation: String(teacher.get("designation") ?? ""),
            }
          : null,
        events: snapshot.docs.map((doc) => {
          const data = doc.data();
          return {
            id: doc.id,
            action: String(data.action ?? ""),
            actorEmail: String(data.actorEmail ?? ""),
            createdAt: data.createdAt?.toDate?.()?.toISOString?.() ?? "",
          };
        }),
      },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    console.error("User audit history could not be loaded:", error);
    return NextResponse.json(
      { error: "Audit history could not be loaded." },
      { status: 500 },
    );
  }
}
