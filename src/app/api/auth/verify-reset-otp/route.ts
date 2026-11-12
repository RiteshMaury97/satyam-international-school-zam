import { createHash, randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { readBoundedJson } from "@/lib/api-security";
import { compareOtpHash } from "@/lib/auth/security-core";
import { logActivity } from "@/lib/services/activityLog";
export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  const generic = "Verification code is invalid or expired.";
  try {
    const body = (await readBoundedJson(request)) as Record<string, unknown>;
    const code = typeof body.code === "string" ? body.code : "";
    const id = request.cookies.get("__Host-sis_reset_challenge")?.value ?? "";
    if (!/^\d{6}$/.test(code) || !id)
      return NextResponse.json({ error: generic }, { status: 401 });
    const db = getFirebaseAdminFirestore();
    const ref = db.collection("passwordResetChallenges").doc(id);
    const challenge = await db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(ref);
      const data = snapshot.data();
      if (
        !data ||
        data.used ||
        Number(data.expiresAt) <= Date.now() ||
        Number(data.attempts) >= 5
      )
        return null;
      if (!compareOtpHash(String(data.otpHash), id, code)) {
        const attempts = Number(data.attempts ?? 0) + 1;
        transaction.update(ref, {
          attempts,
          ...(attempts >= 5 ? { used: true } : {}),
        });
        return null;
      }
      transaction.update(ref, {
        used: true,
        verifiedAt: FieldValue.serverTimestamp(),
      });
      return data;
    });
    if (!challenge) {
      const failed = (await ref.get()).data();
      await logActivity({
        ...(typeof failed?.uid === "string"
          ? {
              actor: {
                uid: failed.uid,
                email: undefined,
                superadmin: false,
                roleId: null,
              },
              actorUsername: `attempt:${createHash("sha256").update(failed.uid).digest("hex").slice(0, 12)}`,
            }
          : {}),
        category: "auth",
        action: "otp.failed",
        summary: "Password reset verification failed",
        status: "failure",
        request,
      });
      return NextResponse.json({ error: generic }, { status: 401 });
    }
    const grantId = randomUUID();
    await db
      .collection("passwordResetGrants")
      .doc(grantId)
      .create({
        uid: challenge.uid,
        expiresAt: Date.now() + 10 * 60_000,
        used: false,
        createdAt: FieldValue.serverTimestamp(),
      });
    await logActivity({
      actor: {
        uid: String(challenge.uid),
        email: String(challenge.email),
        superadmin: false,
        roleId: null,
      },
      category: "auth",
      action: "otp.verified",
      summary: "Password reset email verified",
      request,
    });
    const response = NextResponse.json({ verified: true });
    response.cookies.set("__Host-sis_password_reset", grantId, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      path: "/",
      maxAge: 10 * 60,
    });
    response.cookies.set("__Host-sis_reset_challenge", "", {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      path: "/",
      maxAge: 0,
    });
    return response;
  } catch (error) {
    console.error(
      "Password reset OTP verification failed.",
      error instanceof Error ? error.name : "unknown",
    );
    return NextResponse.json({ error: generic }, { status: 401 });
  }
}
