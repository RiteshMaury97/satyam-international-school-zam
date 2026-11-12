import { NextRequest, NextResponse } from "next/server";
import { createHash, randomUUID } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import {
  getFirebaseAdminAuth,
  getFirebaseAdminFirestore,
} from "@/lib/firebase-admin";
import { readBoundedJson } from "@/lib/api-security";
import { compareOtpHash, otpLimits } from "@/lib/auth/otp";
import { isOtpChallengeId } from "@/lib/auth/security-core";
import { logActivity } from "@/lib/services/activityLog";
import { getClientIp } from "@/lib/server/request";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_ID_COOKIE,
} from "@/lib/admin-auth";
import { getAdminSecuritySettings } from "@/lib/auth/settings";
import { notify } from "@/lib/notifications/service";
import { getFirebaseWebApiKey } from "@/lib/auth/firebase-web-api-key";

export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  const generic = "Verification code is invalid or expired.";
  try {
    const body = (await readBoundedJson(request)) as Record<string, unknown>;
    const challengeId =
      typeof body.challengeId === "string" ? body.challengeId : "";
    const code = typeof body.code === "string" ? body.code : "";
    if (
      !/^[0-9]{6}$/.test(code) ||
      !isOtpChallengeId(challengeId) ||
      request.cookies.get("__Host-sis_pending_2fa")?.value !== challengeId
    )
      return NextResponse.json({ error: generic }, { status: 401 });
    const db = getFirebaseAdminFirestore();
    const ref = db.collection("authChallenges").doc(challengeId);
    const outcome = await db.runTransaction(async (transaction) => {
      const doc = await transaction.get(ref);
      const data = doc.data();
      if (
        !data ||
        data.used ||
        Number(data.expiresAt) <= Date.now() ||
        Number(data.attempts) >= otpLimits.MAX_ATTEMPTS
      )
        return null;
      if (!compareOtpHash(String(data.otpHash), challengeId, code)) {
        const attempts = Number(data.attempts ?? 0) + 1;
        transaction.update(ref, {
          attempts,
          ...(attempts >= otpLimits.MAX_ATTEMPTS ? { used: true } : {}),
        });
        return null;
      }
      transaction.update(ref, {
        used: true,
        verifiedAt: FieldValue.serverTimestamp(),
      });
      return data;
    });
    if (!outcome) {
      const failedChallenge = await ref.get();
      const failedData = failedChallenge.data();
      if (
        failedData &&
        Number(failedData.attempts ?? 0) >= otpLimits.MAX_ATTEMPTS &&
        typeof failedData.uid === "string"
      ) {
        const profileRef = db.collection("users").doc(failedData.uid);
        const profile = await profileRef.get();
        const lockCount = Number(profile.data()?.lockCount ?? 0);
        await profileRef.set(
          {
            lockedUntil:
              Date.now() +
              Math.min(15 * 60_000 * 2 ** lockCount, 24 * 60 * 60_000),
            lockCount: lockCount + 1,
          },
          { merge: true },
        );
        void notify({
          type: "auth.failed_logins",
          referenceId: createHash("sha256")
            .update(failedData.uid)
            .digest("hex")
            .slice(0, 12),
          dedupeKey: `otp-lock:${failedData.uid}:${Math.floor(Date.now() / 900000)}`,
        });
      }
      await logActivity({
        ...(typeof failedData?.uid === "string"
          ? {
              actor: {
                uid: failedData.uid,
                email: undefined,
                superadmin: false,
                roleId: null,
              },
              actorUsername: `attempt:${createHash("sha256").update(failedData.uid).digest("hex").slice(0, 12)}`,
            }
          : {}),
        category: "auth",
        action: "otp.failed",
        summary: "Administrator verification failed",
        status: "failure",
        request,
      });
      return NextResponse.json({ error: generic }, { status: 401 });
    }
    const auth = getFirebaseAdminAuth();
    const user = await auth.getUser(String(outcome.uid));
    const customToken = await auth.createCustomToken(
      user.uid,
      user.customClaims ?? {},
    );
    const apiKey = getFirebaseWebApiKey();
    if (!apiKey) throw new Error("Server authentication is not configured.");
    const tokenResponse = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: customToken, returnSecureToken: true }),
        cache: "no-store",
      },
    );
    if (!tokenResponse.ok) throw new Error("Session exchange failed.");
    const tokenResult = (await tokenResponse.json()) as { idToken?: string };
    if (!tokenResult.idToken) throw new Error("Session exchange failed.");
    const idToken = tokenResult.idToken;
    const decoded = await auth.verifyIdToken(idToken, true);
    if (decoded.uid !== outcome.uid)
      return NextResponse.json({ error: generic }, { status: 401 });
    const profileRef = db.collection("users").doc(decoded.uid);
    const profileSnap = await profileRef.get();
    const profile = profileSnap.data() ?? {};
    if (
      user.disabled ||
      profile.isActive !== true ||
      (user.customClaims?.admin !== true &&
        user.customClaims?.superadmin !== true)
    )
      return NextResponse.json({ error: generic }, { status: 401 });
    const now = Date.now();
    const settings = await getAdminSecuritySettings();
    const sessionId = randomUUID();
    const sessionCookie = await auth.createSessionCookie(idToken, {
      expiresIn: settings.absoluteTimeoutMs,
    });
    const ua = String(
      outcome.userAgent ?? request.headers.get("user-agent") ?? "",
    );
    const deviceLabel = /mobile|android|iphone/i.test(ua)
      ? "Mobile browser"
      : /edg\//i.test(ua)
        ? "Edge on desktop"
        : /firefox\//i.test(ua)
          ? "Firefox on desktop"
          : /chrome\//i.test(ua)
            ? "Chrome on desktop"
            : "Browser";
    await db
      .collection("adminSessions")
      .doc(sessionId)
      .create({
        uid: decoded.uid,
        createdAt: now,
        lastActiveAt: now,
        expiresAt: now + settings.absoluteTimeoutMs,
        idleExpiresAt: now + settings.idleTimeoutMs,
        ip: getClientIp(request),
        userAgent: ua.slice(0, 300),
        deviceLabel,
        revokedAt: null,
        mfaVerifiedAt: FieldValue.serverTimestamp(),
      });
    const existing = await db
      .collection("adminSessions")
      .where("uid", "==", decoded.uid)
      .get();
    const active = existing.docs
      .filter(
        (doc) =>
          doc.id !== sessionId &&
          Number(doc.data().expiresAt ?? 0) > now &&
          !doc.data().revokedAt,
      )
      .sort((a, b) => Number(a.data().createdAt) - Number(b.data().createdAt));
    const revokedSessions = active.slice(
      0,
      Math.max(0, active.length + 1 - settings.maxSessions),
    );
    for (const old of revokedSessions) {
      await old.ref.update({ revokedAt: now, revokeReason: "session_limit" });
      await logActivity({
        actor: {
          uid: decoded.uid,
          email: user.email,
          superadmin: user.customClaims?.superadmin === true,
          roleId: null,
        },
        category: "session",
        action: "session.revoked",
        targetType: "session",
        targetId: old.id,
        summary:
          "Old administrator session revoked to enforce the session limit",
        request,
      });
    }
    await profileRef.set(
      { failedLoginCount: 0, lastLoginAt: FieldValue.serverTimestamp() },
      { merge: true },
    );
    await logActivity({
      actor: {
        uid: decoded.uid,
        email: user.email,
        superadmin: user.customClaims?.superadmin === true,
        roleId:
          typeof user.customClaims?.roleId === "string"
            ? user.customClaims.roleId
            : null,
      },
      category: "auth",
      action: "login.success",
      summary: "Administrator signed in with email verification",
      request,
      sessionId,
      metadata: {
        method:
          outcome.method === "email" || outcome.method === "google"
            ? outcome.method
            : "username",
      },
    });
    await logActivity({
      actor: {
        uid: decoded.uid,
        email: user.email,
        superadmin: user.customClaims?.superadmin === true,
        roleId:
          typeof user.customClaims?.roleId === "string"
            ? user.customClaims.roleId
            : null,
      },
      category: "session",
      action: "session.created",
      targetType: "session",
      targetId: sessionId,
      summary: "Administrator session created after email OTP",
      request,
      sessionId,
    });
    const response = NextResponse.json({
      ok: true,
      mustChangePassword: profile.mustChangePassword === true,
    });
    const cookieOptions = {
      httpOnly: true,
      secure: true,
      sameSite: "strict" as const,
      path: "/",
      maxAge: settings.absoluteTimeoutMs / 1000,
    };
    response.cookies.set(ADMIN_SESSION_COOKIE, sessionCookie, cookieOptions);
    response.cookies.set(ADMIN_SESSION_ID_COOKIE, sessionId, cookieOptions);
    response.cookies.set("__Host-sis_pending_2fa", "", {
      ...cookieOptions,
      maxAge: 0,
    });
    return response;
  } catch (error) {
    console.error(
      "Administrator OTP verification failed.",
      error instanceof Error ? error.name : "unknown",
    );
    return NextResponse.json(
      { error: "Verification code is invalid or expired." },
      { status: 401 },
    );
  }
}
