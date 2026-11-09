import { NextRequest, NextResponse } from "next/server";
import { getFirebaseAdminAuth } from "@/lib/firebase-admin";
import { ADMIN_SESSION_COOKIE, getAdminSessionMaxAge } from "@/lib/admin-auth";

export const runtime = "nodejs";

const cookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "strict" as const,
  path: "/",
  maxAge: getAdminSessionMaxAge() / 1000,
};

function getClientIp(request: NextRequest): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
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
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid sign in request." },
      { status: 400 },
    );
  }

  if (
    typeof body !== "object" ||
    body === null ||
    !("idToken" in body) ||
    typeof body.idToken !== "string" ||
    !("turnstileToken" in body) ||
    typeof body.turnstileToken !== "string"
  ) {
    return NextResponse.json(
      { error: "Complete the sign in form and security check." },
      { status: 400 },
    );
  }

  try {
    if (!(await verifyTurnstile(body.turnstileToken, getClientIp(request)))) {
      return NextResponse.json(
        {
          error:
            "The security check was not verified. Please complete it again.",
        },
        { status: 400 },
      );
    }

    const auth = getFirebaseAdminAuth();
    const decoded = await auth.verifyIdToken(body.idToken, true);
    const currentUser = await auth.getUser(decoded.uid);
    if (currentUser.customClaims?.admin !== true && currentUser.customClaims?.superadmin !== true) {
      return NextResponse.json(
        { error: "This account is not authorised for school administration." },
        { status: 403 },
      );
    }

    const sessionCookie = await auth.createSessionCookie(body.idToken, {
      expiresIn: getAdminSessionMaxAge(),
    });
    const response = NextResponse.json({ authenticated: true });
    response.cookies.set(ADMIN_SESSION_COOKIE, sessionCookie, cookieOptions);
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
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set(ADMIN_SESSION_COOKIE, "", {
    ...cookieOptions,
    maxAge: 0,
  });
  return response;
}
