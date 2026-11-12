import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { readBoundedJson } from "@/lib/api-security";
import { createOtp, hashOtp, otpLimits } from "@/lib/auth/otp";
import { sendLoginOtp } from "@/lib/auth/mailer";
import { verifyAdminCaptcha } from "@/lib/auth/captcha";
import { consumeAdminAuthAttempt } from "@/lib/api-security";
import { getClientIp } from "@/lib/server/request";
import { createHash } from "node:crypto";
export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  try {
    const body = (await readBoundedJson(request)) as Record<string, unknown>;
    const id = typeof body.challengeId === "string" ? body.challengeId : "";
    const ip = getClientIp(request);
    if (
      !(await consumeAdminAuthAttempt(
        ip,
        `resend:${createHash("sha256")
          .update(id || "missing")
          .digest("hex")}`,
      ))
    )
      return NextResponse.json(
        { error: "A new sign-in attempt is required." },
        { status: 401 },
      );
    if (!(await verifyAdminCaptcha(body.captchaToken, ip)))
      return NextResponse.json(
        { error: "A new sign-in attempt is required." },
        { status: 401 },
      );
    if (!id || request.cookies.get("__Host-sis_pending_2fa")?.value !== id)
      return NextResponse.json(
        { error: "A new sign-in attempt is required." },
        { status: 401 },
      );
    const db = getFirebaseAdminFirestore();
    const ref = db.collection("authChallenges").doc(id);
    const code = createOtp();
    const allowed = await db.runTransaction(async (transaction) => {
      const snap = await transaction.get(ref);
      const data = snap.data();
      const now = Date.now();
      if (
        !data ||
        data.used ||
        Number(data.expiresAt) <= now ||
        Number(data.resends) >= otpLimits.MAX_RESENDS ||
        now - Number(data.lastSentAt) < otpLimits.RESEND_MS
      )
        return false;
      transaction.update(ref, {
        otpHash: hashOtp(id, code),
        attempts: 0,
        resends: FieldValue.increment(1),
        lastSentAt: now,
      });
      return true;
    });
    if (!allowed)
      return NextResponse.json(
        { error: "Please wait before requesting another code." },
        { status: 429 },
      );
    const snap = await ref.get();
    const data = snap.data();
    await sendLoginOtp(String(data?.email), code, {
      device: String(data?.userAgent ?? "Browser"),
      ip: String(data?.ip ?? ""),
    });
    return NextResponse.json({ sent: true });
  } catch (error) {
    console.error(
      "OTP resend failed.",
      error instanceof Error ? error.name : "unknown",
    );
    return NextResponse.json(
      { error: "A new code could not be sent." },
      { status: 503 },
    );
  }
}
