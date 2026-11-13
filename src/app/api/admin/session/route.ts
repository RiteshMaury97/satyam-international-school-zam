import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  getFirebaseAdminAuth,
  getFirebaseAdminFirestore,
} from "@/lib/firebase-admin";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_ID_COOKIE,
  verifyAdminSession,
} from "@/lib/admin-auth";
import { logActivity } from "@/lib/services/activityLog";
import { getAdminSecuritySettings } from "@/lib/auth/settings";

export const runtime = "nodejs";
const options = {
  httpOnly: true,
  secure: true,
  sameSite: "strict" as const,
  path: "/",
  maxAge: 12 * 60 * 60,
};
export async function POST() {
  const session = await verifyAdminSession();
  if (!session)
    return NextResponse.json(
      { error: "Your session has expired." },
      { status: 401 },
    );
  const record = await getFirebaseAdminFirestore()
    .collection("adminSessions")
    .doc(session.sessionId ?? "")
    .get();
  return NextResponse.json({
    authenticated: true,
    idleExpiresAt: Number(record.data()?.idleExpiresAt ?? 0),
    absoluteExpiresAt: Number(record.data()?.expiresAt ?? 0),
  });
}
export async function GET() {
  try {
    const cookieStore = await cookies();
    const cookie = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
    const id = cookieStore.get(ADMIN_SESSION_ID_COOKIE)?.value;
    if (!cookie || !id)
      return NextResponse.json(
        { error: "Your session has expired." },
        { status: 401 },
      );
    const decoded = await getFirebaseAdminAuth().verifySessionCookie(
      cookie,
      true,
    );
    if (decoded.admin !== true && decoded.superadmin !== true)
      return NextResponse.json(
        { error: "Your session has expired." },
        { status: 401 },
      );
    const db = getFirebaseAdminFirestore();
    const [record, profile, authUser] = await Promise.all([
      db.collection("adminSessions").doc(id).get(),
      db.collection("users").doc(decoded.uid).get(),
      getFirebaseAdminAuth().getUser(decoded.uid),
    ]);
    const data = record.data();
    const now = Date.now();
    const settings = await getAdminSecuritySettings();
    if (
      !data ||
      data.uid !== decoded.uid ||
      data.revokedAt ||
      !data.mfaVerifiedAt ||
      Number(data.idleExpiresAt) <= now ||
      Number(data.expiresAt) <= now ||
      !profile.exists ||
      profile.data()?.isActive !== true ||
      authUser.disabled
    )
      return NextResponse.json(
        { error: "Your session has expired." },
        { status: 401 },
      );
    return NextResponse.json(
      {
        idleExpiresAt: Number(data.idleExpiresAt),
        absoluteExpiresAt: Number(data.expiresAt),
        warningMs: Math.min(2 * 60_000, settings.idleTimeoutMs / 4),
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    const code =
      typeof error === "object" && error !== null && "code" in error
        ? String(error.code)
        : "";
    if (
      [
        "auth/invalid-session-cookie",
        "auth/session-cookie-expired",
        "auth/session-cookie-revoked",
        "auth/user-disabled",
      ].includes(code)
    )
      return NextResponse.json(
        { error: "Your session has expired." },
        { status: 401, headers: { "Cache-Control": "no-store" } },
      );
    console.error("Admin session status check failed:", error);
    return NextResponse.json(
      { error: "Session status is temporarily unavailable." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
export async function DELETE(request: Request) {
  const session = await verifyAdminSession();
  const id = (await cookies()).get(ADMIN_SESSION_ID_COOKIE)?.value;
  if (id)
    await getFirebaseAdminFirestore()
      .collection("adminSessions")
      .doc(id)
      .update({ revokedAt: Date.now(), revokeReason: "logout" })
      .catch(() => undefined);
  if (session)
    await logActivity({
      actor: session,
      category: "session",
      action: "logout",
      targetType: "session",
      targetId: id,
      summary: "Administrator signed out",
      request,
      sessionId: id,
    });
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set(ADMIN_SESSION_COOKIE, "", { ...options, maxAge: 0 });
  response.cookies.set(ADMIN_SESSION_ID_COOKIE, "", { ...options, maxAge: 0 });
  return response;
}
