import { NextRequest, NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { consumeAdminAuthAttempt, readBoundedJson } from "@/lib/api-security";
import { createLoginChallenge } from "@/lib/auth/otp";
import { getLoginAccount, getLoginAccountUid } from "@/lib/auth/username";
import {
  classifyLoginIdentifier,
  genericAuthError,
  loginRateLimitKey,
  normalizeEmail,
} from "@/lib/auth/username-core";
import { verifyAdminCaptcha } from "@/lib/auth/captcha";
import { sendLoginOtp } from "@/lib/auth/mailer";
import { getClientIp } from "@/lib/server/request";
import { logActivity } from "@/lib/services/activityLog";
import { getFirebaseAdminAuth } from "@/lib/firebase-admin";
import { notify } from "@/lib/notifications/service";
import { getAdminSecuritySettings } from "@/lib/auth/settings";
import { getFirebaseWebApiKey } from "@/lib/auth/firebase-web-api-key";

export const runtime = "nodejs";
const generic = genericAuthError("login");
async function verifyPassword(email: string, password: string) {
  const apiKey = getFirebaseWebApiKey();
  if (!apiKey) throw new Error("Server authentication is not configured.");
  return fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
      cache: "no-store",
    },
  );
}
export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  try {
    const raw = await readBoundedJson(request);
    if (!raw || typeof raw !== "object")
      return NextResponse.json({ error: generic }, { status: 401 });
    const body = raw as Record<string, unknown>;
    const identifier =
      typeof body.identifier === "string"
        ? normalizeEmail(body.identifier)
        : typeof body.username === "string"
          ? normalizeEmail(body.username)
          : "";
    const password = typeof body.password === "string" ? body.password : "";
    const method = classifyLoginIdentifier(identifier);
    const account = await getLoginAccount(identifier);
    const rateUid = account?.uid ?? (await getLoginAccountUid(identifier));
    const sharedRateKey = loginRateLimitKey(identifier, rateUid);
    if (!(await consumeAdminAuthAttempt(ip, sharedRateKey))) {
      await logActivity({
        ...(account
          ? {
              actor: {
                uid: account.uid,
                email: account.email,
                superadmin: false,
                roleId: null,
              },
            }
          : {
              actorUsername: `attempt:${createHash("sha256")
                .update(identifier || "unknown")
                .digest("hex")
                .slice(0, 12)}`,
            }),
        category: "auth",
        action: "login.failed",
        summary: "Administrator login throttled",
        status: "failure",
        request,
        metadata: { method },
      });
      return NextResponse.json({ error: generic }, { status: 401 });
    }
    if (!(await verifyAdminCaptcha(body.captchaToken, ip))) {
      await logActivity({
        ...(account
          ? {
              actor: {
                uid: account.uid,
                email: account.email,
                superadmin: false,
                roleId: null,
              },
            }
          : {
              actorUsername: `attempt:${createHash("sha256")
                .update(identifier || "unknown")
                .digest("hex")
                .slice(0, 12)}`,
            }),
        category: "auth",
        action: "login.failed",
        summary: "Administrator login captcha validation failed",
        status: "failure",
        request,
        metadata: { method },
      });
      return NextResponse.json({ error: generic }, { status: 401 });
    }
    const userRef = account
      ? getFirebaseAdminFirestore().collection("users").doc(account.uid)
      : null;
    const profile = account?.profile;
    const lockedUntil = Number(profile?.lockedUntil ?? 0);
    if (
      !identifier ||
      identifier.length > 254 ||
      !password ||
      password.length > 200 ||
      !account ||
      lockedUntil > Date.now()
    ) {
      if (password && password.length <= 200)
        await verifyPassword(
          method === "email"
            ? identifier
            : `no-account-${createHash("sha256")
                .update(identifier || "unknown")
                .digest("hex")
                .slice(0, 16)}@invalid.local`,
          password,
        ).catch(() => undefined);
      if (identifier)
        await logActivity({
          actorUsername: `attempt:${createHash("sha256").update(identifier).digest("hex").slice(0, 12)}`,
          category: "auth",
          action: "login.failed",
          metadata: { method },
          summary: "Administrator login failed",
          status: "failure",
          request,
        });
      return NextResponse.json({ error: generic }, { status: 401 });
    }
    const response = await verifyPassword(account.email, password);
    const result = (await response.json()) as {
      idToken?: string;
      localId?: string;
      error?: unknown;
    };
    if (!response.ok || !result.idToken || result.localId !== account.uid) {
      let failureCount = 0;
      const securitySettings = await getAdminSecuritySettings();
      await getFirebaseAdminFirestore().runTransaction(async (transaction) => {
        const current = await transaction.get(userRef!);
        const data = current.data() ?? {};
        failureCount = Number(data.failedLoginCount ?? 0) + 1;
        const priorLocks = Number(data.lockCount ?? 0);
        const shouldLock =
          failureCount >= securitySettings.failedLoginThreshold;
        transaction.set(
          userRef!,
          {
            failedLoginCount: failureCount,
            ...(shouldLock
              ? {
                  lockedUntil:
                    Date.now() +
                    Math.min(15 * 60_000 * 2 ** priorLocks, 24 * 60 * 60_000),
                  lockCount: priorLocks + 1,
                  failedLoginCount: 0,
                }
              : {}),
            updatedAt: FieldValue.serverTimestamp(),
          },
          { merge: true },
        );
      });
      await logActivity({
        actor: {
          uid: account.uid,
          email: account.email,
          superadmin: false,
          roleId: null,
        },
        actorUsername: `attempt:${createHash("sha256").update(identifier).digest("hex").slice(0, 12)}`,
        category: "auth",
        action: "login.failed",
        metadata: { method },
        summary: "Administrator login failed",
        status: "failure",
        request,
      });
      if (failureCount >= securitySettings.failedLoginThreshold)
        void notify({
          type: "auth.failed_logins",
          referenceId: createHash("sha256")
            .update(account.uid)
            .digest("hex")
            .slice(0, 12),
          dedupeKey: `login-failure:${account.uid}:${Math.floor(Date.now() / 900000)}`,
        });
      return NextResponse.json({ error: generic }, { status: 401 });
    }
    const adminUser = await getFirebaseAdminAuth().getUser(account.uid);
    if (
      adminUser.disabled ||
      (adminUser.customClaims?.admin !== true &&
        adminUser.customClaims?.superadmin !== true)
    )
      return NextResponse.json({ error: generic }, { status: 401 });
    const challenge = await createLoginChallenge({
      uid: account.uid,
      email: account.email,
      ip,
      userAgent: request.headers.get("user-agent") ?? "",
      method,
    });
    try {
      await sendLoginOtp(account.email, challenge.code, {
        device: request.headers.get("user-agent") ?? "Browser",
        ip,
      });
    } catch (error) {
      await getFirebaseAdminFirestore()
        .collection("authChallenges")
        .doc(challenge.id)
        .delete()
        .catch(() => undefined);
      throw error;
    }
    const [emailName, emailDomain] = account.email.split("@");
    const maskedEmail = `${emailName.slice(0, 1)}***@${emailDomain}`;
    const responseBody = NextResponse.json({
      challengeId: challenge.id,
      maskedEmail,
    });
    responseBody.cookies.set("__Host-sis_pending_2fa", challenge.id, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      path: "/",
      maxAge: Math.ceil((challenge.expiresAt - Date.now()) / 1000),
    });
    await logActivity({
      actor: {
        uid: account.uid,
        email: account.email,
        superadmin: false,
        roleId: null,
      },
      category: "auth",
      action: "login.otp_sent",
      summary: "Administrator sign-in verification code sent",
      request,
      metadata: { method },
    });
    return responseBody;
  } catch (error) {
    console.error(
      "Administrator login could not be completed.",
      error instanceof Error ? error.name : "unknown",
    );
    return NextResponse.json({ error: generic }, { status: 401 });
  }
}
