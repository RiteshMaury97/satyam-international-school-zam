import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ADMIN_SESSION_COOKIE, verifyAdminSession } from "@/lib/admin-auth";
import {
  getFirebaseAdminAuth,
  getFirebaseAdminFirestore,
} from "@/lib/firebase-admin";
import { auditAdminAction } from "@/lib/admin-audit";

export const runtime = "nodejs";
const SESSION_ID_COOKIE = "__Host-sis_admin_session_id";

function displayIp(value: unknown): string {
  const ip = String(value ?? '');
  return ip || 'Unavailable';
}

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
      .where("expiresAt", ">", Date.now())
      .limit(25)
      .get();
    const sessions = snapshot.docs
      .filter((doc) => !doc.data().revokedAt)
      .map((doc) => {
        const data = doc.data();
        const createdAt =
          data.createdAt && typeof data.createdAt.toDate === "function"
            ? data.createdAt.toDate().toISOString()
            : typeof data.createdAt === "number"
              ? new Date(data.createdAt).toISOString()
              : "";
        const expiresAt =
          data.expiresAt && typeof data.expiresAt.toDate === "function"
            ? data.expiresAt.toDate().toISOString()
            : typeof data.expiresAt === "number"
              ? new Date(data.expiresAt).toISOString()
              : "";
        return {
          id: doc.id,
          device: String(data.deviceLabel ?? data.device ?? "Browser session"),
          ip: displayIp(data.ip),
          lastActiveAt:
            typeof data.lastActiveAt === "number"
              ? new Date(data.lastActiveAt).toISOString()
              : createdAt,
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

export async function DELETE(request: Request) {
  const admin = await verifyAdminSession();
  if (!admin)
    return NextResponse.json(
      { error: "Your session has expired." },
      { status: 401 },
    );
  try {
    const currentId = (await cookies()).get(SESSION_ID_COOKIE)?.value ?? "";
    const targetId = new URL(request.url).searchParams.get("id");
    if (targetId) {
      const target = await getFirebaseAdminFirestore()
        .collection("adminSessions")
        .doc(targetId)
        .get();
      if (!target.exists || target.data()?.uid !== admin.uid)
        return NextResponse.json(
          { error: "Session not found." },
          { status: 404 },
        );
      await target.ref.update({
        revokedAt: Date.now(),
        revokedBy: admin.uid,
        revokeReason: "user_revoked",
      });
      await auditAdminAction(admin, "session.revoked", targetId);
      const response = NextResponse.json({ revoked: true });
      if (targetId === currentId) {
        for (const cookie of [ADMIN_SESSION_COOKIE, SESSION_ID_COOKIE])
          response.cookies.set(cookie, "", {
            httpOnly: true,
            secure: true,
            sameSite: "strict",
            path: "/",
            maxAge: 0,
          });
      }
      return response;
    }
    const db = getFirebaseAdminFirestore();
    const snapshot = await db
      .collection("adminSessions")
      .where("uid", "==", admin.uid)
      .get();
    const revokeOthers =
      new URL(request.url).searchParams.get("others") === "1";
    const targets = snapshot.docs.filter(
      (doc) => !revokeOthers || doc.id !== currentId,
    );
    if (!revokeOthers)
      await getFirebaseAdminAuth().revokeRefreshTokens(admin.uid);
    for (let offset = 0; offset < targets.length; offset += 450) {
      const batch = db.batch();
      targets.slice(offset, offset + 450).forEach((doc) =>
        batch.update(doc.ref, {
          revokedAt: Date.now(),
          revokedBy: admin.uid,
          revokeReason: "logout_everywhere",
        }),
      );
      await batch.commit();
    }
    await auditAdminAction(
      admin,
      revokeOthers ? "sessions.revoked_others" : "sessions.revoked_all",
      admin.uid,
      {
        count: targets.length,
      },
    );
    if (revokeOthers)
      return NextResponse.json({ revoked: true, count: targets.length });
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
