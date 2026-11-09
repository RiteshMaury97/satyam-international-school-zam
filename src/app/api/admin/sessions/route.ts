import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ADMIN_SESSION_COOKIE, verifyAdminSession } from "@/lib/admin-auth";
import {
  getFirebaseAdminAuth,
  getFirebaseAdminFirestore,
} from "@/lib/firebase-admin";
import { auditAdminAction } from "@/lib/admin-audit";

export const runtime = "nodejs";
const SESSION_ID_COOKIE = "__sis_admin_session_id";

export async function GET() {
  const admin = await verifyAdminSession();
  if (!admin)
    return NextResponse.json(
      { error: "Your session has expired." },
      { status: 401 },
    );
  try {
    const currentId = (await cookies()).get(SESSION_ID_COOKIE)?.value ?? "";
    const snapshot = await getFirebaseAdminFirestore()
      .collection("adminSessions")
      .where("uid", "==", admin.uid)
      .where("expiresAt", ">", new Date())
      .limit(25)
      .get();
    const sessions = snapshot.docs
      .map((doc) => {
        const data = doc.data();
        const createdAt =
          data.createdAt && typeof data.createdAt.toDate === "function"
            ? data.createdAt.toDate().toISOString()
            : "";
        const expiresAt =
          data.expiresAt && typeof data.expiresAt.toDate === "function"
            ? data.expiresAt.toDate().toISOString()
            : "";
        return {
          id: doc.id,
          device: String(data.device ?? "Browser session"),
          createdAt,
          expiresAt,
          current: doc.id === currentId,
        };
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return NextResponse.json({ sessions });
  } catch (error) {
    console.error("Administrator sessions could not be loaded:", error);
    return NextResponse.json(
      { error: "Active sessions could not be loaded." },
      { status: 500 },
    );
  }
}

export async function DELETE() {
  const admin = await verifyAdminSession();
  if (!admin)
    return NextResponse.json(
      { error: "Your session has expired." },
      { status: 401 },
    );
  try {
    await getFirebaseAdminAuth().revokeRefreshTokens(admin.uid);
    const db = getFirebaseAdminFirestore();
    const snapshot = await db
      .collection("adminSessions")
      .where("uid", "==", admin.uid)
      .get();
    for (let offset = 0; offset < snapshot.docs.length; offset += 450) {
      const batch = db.batch();
      snapshot.docs
        .slice(offset, offset + 450)
        .forEach((doc) => batch.delete(doc.ref));
      await batch.commit();
    }
    await auditAdminAction(admin, "sessions.revoked_all", admin.uid, {
      count: snapshot.size,
    });
    const response = NextResponse.json({ revoked: true });
    response.cookies.set(ADMIN_SESSION_COOKIE, "", {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      path: "/",
      maxAge: 0,
    });
    response.cookies.set(SESSION_ID_COOKIE, "", {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      path: "/",
      maxAge: 0,
    });
    return response;
  } catch (error) {
    console.error("Administrator sessions could not be revoked:", error);
    return NextResponse.json(
      { error: "Sessions could not be revoked. Please try again." },
      { status: 500 },
    );
  }
}
