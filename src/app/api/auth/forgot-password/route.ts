import { createHash, randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import {
  getFirebaseAdminFirestore,
  getFirebaseAdminAuth,
} from "@/lib/firebase-admin";
import { readBoundedJson, consumeAdminAuthAttempt } from "@/lib/api-security";
import { createOtp, hashOtp } from "@/lib/auth/security-core";
import { getLoginAccount } from "@/lib/auth/username";
import { normalizeEmail } from "@/lib/auth/username-core";
import { verifyAdminCaptcha } from "@/lib/auth/captcha";
import { sendSecurityCode } from "@/lib/auth/mailer";
import { getClientIp } from "@/lib/server/request";
import { logActivity } from "@/lib/services/activityLog";
export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  const cookieId = randomUUID();
  try {
    const body = (await readBoundedJson(request)) as Record<string, unknown>;
    const identifier =
      typeof body.identifier === "string"
        ? normalizeEmail(body.identifier)
        : typeof body.username === "string"
          ? normalizeEmail(body.username)
          : "";
    const ip = getClientIp(request);
    if (
      !(await consumeAdminAuthAttempt(ip, `forgot:${identifier || "unknown"}`))
    )
      return NextResponse.json({ sent: true });
    if (!(await verifyAdminCaptcha(body.captchaToken, ip)))
      return NextResponse.json({ sent: true });
    const account = await getLoginAccount(identifier);
    await logActivity({
      actorUsername: `reset:${createHash("sha256")
        .update(identifier || "unknown")
        .digest("hex")
        .slice(0, 12)}`,
      category: "auth",
      action: "password.reset_requested",
      summary: "Administrator password reset was requested",
      status: "success",
      request,
    });
    if (account) {
      const authUser = await getFirebaseAdminAuth().getUser(account.uid);
      if (
        !authUser.disabled &&
        (authUser.customClaims?.admin === true ||
          authUser.customClaims?.superadmin === true)
      ) {
        const code = createOtp();
        await getFirebaseAdminFirestore()
          .collection("passwordResetChallenges")
          .doc(cookieId)
          .create({
            uid: account.uid,
            email: account.email,
            otpHash: hashOtp(cookieId, code),
            attempts: 0,
            expiresAt: Date.now() + 10 * 60_000,
            used: false,
            createdAt: FieldValue.serverTimestamp(),
          });
        await sendSecurityCode(
          account.email,
          code,
          "administrator password reset. Google-only users can use this verification to set an administrator password.",
        );
      }
    }
    const response = NextResponse.json({ sent: true });
    response.cookies.set("__Host-sis_reset_challenge", cookieId, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      path: "/",
      maxAge: 10 * 60,
    });
    return response;
  } catch (error) {
    console.error(
      "Password reset request failed.",
      error instanceof Error ? error.name : "unknown",
    );
    const response = NextResponse.json({ sent: true });
    response.cookies.set("__Host-sis_reset_challenge", cookieId, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      path: "/",
      maxAge: 10 * 60,
    });
    return response;
  }
}
