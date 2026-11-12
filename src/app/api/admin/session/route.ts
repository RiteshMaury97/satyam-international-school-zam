import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { cookies } from "next/headers";
import { getFirebaseAdminAuth, getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { ADMIN_SESSION_COOKIE, getAdminSessionMaxAge, verifyAdminSession } from "@/lib/admin-auth";
import { consumeAdminAuthAttempt, readBoundedJson } from "@/lib/api-security";
import { auditAdminAction } from "@/lib/admin-audit";
import { getClientIp } from "@/lib/server/request";
import { adminSessionRequestSchema } from "@/lib/validation/api-inputs";

export const runtime = "nodejs";

const cookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "strict" as const,
  path: "/",
  maxAge: getAdminSessionMaxAge() / 1000,
};
const SESSION_ID_COOKIE = "__sis_admin_session_id";

function deviceLabel(userAgent: string): string {
  const device = /ipad|tablet/i.test(userAgent) ? "Tablet" : /mobile|android|iphone/i.test(userAgent) ? "Mobile device" : "Desktop";
  const browser = /edg\//i.test(userAgent) ? "Edge" : /firefox\//i.test(userAgent) ? "Firefox" : /chrome\//i.test(userAgent) ? "Chrome" : /safari\//i.test(userAgent) ? "Safari" : "Browser";
  return `${browser} on ${device}`;
}

async function verifyTurnstile(token: string, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) throw new Error("Turnstile server secret is not configured.");
  const response = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token, remoteip: ip }),
      cache: "no-store",
    },
  );
  if (!response.ok) return false;
  const result: { success?: boolean } = await response.json();
  return result.success === true;
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  try {
    if (!(await consumeAdminAuthAttempt(ip))) {
      return NextResponse.json(
        { error: "Too many sign-in attempts. Please try again in 15 minutes." },
        { status: 429, headers: { "Retry-After": "900" } },
      );
    }
  } catch (error) {
    console.error("Admin sign-in rate limit could not be checked:", error);
    return NextResponse.json(
      { error: "Sign in is temporarily unavailable. Please try again." },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await readBoundedJson(request);
  } catch (error) {
    if (error instanceof Error && error.message === "too-large") {
      return NextResponse.json({ error: "Sign-in request is too large." }, { status: 413 });
    }
    return NextResponse.json(
      { error: "Invalid sign in request." },
      { status: error instanceof Error && error.message === "content-type" ? 415 : 400 },
    );
  }

  const parsedBody = adminSessionRequestSchema.safeParse(body);
  if (!parsedBody.success) {
    return NextResponse.json(
      { error: "Complete the sign in form and security check." },
      { status: 400 },
    );
  }
  const { idToken, turnstileToken } = parsedBody.data;

  try {
    if (!(await verifyTurnstile(turnstileToken, getClientIp(request)))) {
      return NextResponse.json(
        {
          error:
            "The security check was not verified. Please complete it again.",
        },
        { status: 400 },
      );
    }

    const auth = getFirebaseAdminAuth();
    const decoded = await auth.verifyIdToken(idToken, true);
    const currentUser = await auth.getUser(decoded.uid);
    const profile = await getFirebaseAdminFirestore().collection("users").doc(decoded.uid).get();
    if (currentUser.disabled || profile.data()?.isActive === false || (currentUser.customClaims?.admin !== true && currentUser.customClaims?.superadmin !== true)) {
      return NextResponse.json(
        { error: "This account is not authorised for school administration." },
        { status: 403 },
      );
    }

    const sessionCookie = await auth.createSessionCookie(idToken, {
      expiresIn: getAdminSessionMaxAge(),
    });
    const db = getFirebaseAdminFirestore();
    const oldSessions = await db.collection("adminSessions").where("uid", "==", decoded.uid).get();
    const expired = oldSessions.docs.filter((doc) => {
      const expiry = doc.data().expiresAt;
      const expiryMs = expiry && typeof expiry.toMillis === "function" ? expiry.toMillis() : expiry instanceof Date ? expiry.getTime() : 0;
      return expiryMs <= Date.now();
    });
    for (let offset = 0; offset < expired.length; offset += 450) {
      const batch = db.batch();
      expired.slice(offset, offset + 450).forEach((doc) => batch.delete(doc.ref));
      await batch.commit();
    }
    const sessionId = randomUUID();
    await db.collection("adminSessions").doc(sessionId).set({
      uid: decoded.uid,
      device: deviceLabel(request.headers.get("user-agent") ?? ""),
      createdAt: FieldValue.serverTimestamp(),
      expiresAt: new Date(Date.now() + getAdminSessionMaxAge()),
    });
    await auditAdminAction({
      uid: decoded.uid,
      email: decoded.email,
      superadmin: decoded.superadmin === true,
      roleId: typeof decoded.roleId === "string" ? decoded.roleId : null,
    }, "session.created", decoded.uid);
    const response = NextResponse.json({ authenticated: true });
    response.cookies.set(ADMIN_SESSION_COOKIE, sessionCookie, cookieOptions);
    response.cookies.set(SESSION_ID_COOKIE, sessionId, cookieOptions);
    return response;
  } catch (error) {
    console.error("Admin session creation failed:", error);
    return NextResponse.json(
      {
        error:
          "Your sign in session could not be verified. Please sign in again.",
      },
      { status: 401 },
    );
  }
}

export async function DELETE() {
  const admin = await verifyAdminSession();
  if (admin) await auditAdminAction(admin, "session.signed_out", admin.uid);
  const sessionId = (await cookies()).get(SESSION_ID_COOKIE)?.value;
  if (sessionId) await getFirebaseAdminFirestore().collection("adminSessions").doc(sessionId).delete().catch(() => undefined);
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set(ADMIN_SESSION_COOKIE, "", {
    ...cookieOptions,
    maxAge: 0,
  });
  response.cookies.set(SESSION_ID_COOKIE, "", { ...cookieOptions, maxAge: 0 });
  return response;
}
