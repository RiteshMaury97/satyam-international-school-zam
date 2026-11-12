import { FieldValue } from "firebase-admin/firestore";
import { NextRequest, NextResponse } from "next/server";
import {
  getFirebaseAdminAuth,
  getFirebaseAdminFirestore,
} from "@/lib/firebase-admin";
import { readBoundedJson, isGoogleAuthLocked, recordGoogleAuthFailure, clearGoogleAuthFailures } from "@/lib/api-security";
import { createLoginChallenge } from "@/lib/auth/otp";
import { getAdminSecuritySettings } from "@/lib/auth/settings";
import { sendLoginOtp } from "@/lib/auth/mailer";
import { getClientIp } from "@/lib/server/request";
import { logActivity } from "@/lib/services/activityLog";
import { createHash } from "node:crypto";
import { genericAuthError } from "@/lib/auth/username-core";

export const runtime = "nodejs";
const generic = genericAuthError("google");

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  let stage = "read-request";
  let email = "";
  try {
    if (await isGoogleAuthLocked(ip)) {
      await logActivity({ actorUsername: "attempt:google", category: "auth", action: "login.failed", summary: "Google administrator sign-in temporarily locked", status: "failure", request, metadata: { method: "google" } });
      return NextResponse.json({ error: generic }, { status: 401 });
    }
    const body = (await readBoundedJson(request)) as Record<string, unknown>;
    const token = typeof body.idToken === "string" ? body.idToken : "";
    stage = "verify-google-token";
    const decoded = token
      ? await getFirebaseAdminAuth().verifyIdToken(token, true)
      : null;
    email = String(decoded?.email ?? "")
      .trim()
      .toLowerCase();
    if (
      !decoded ||
      decoded.email_verified !== true ||
      decoded.firebase?.sign_in_provider !== "google.com" ||
      !email ||
      email.length > 254
    ) {
      console.warn(
        "Google admin sign-in rejected: invalid verified Google token.",
      );
      await recordGoogleAuthFailure(ip);
      await logActivity({ actorUsername: "attempt:google", category: "auth", action: "login.failed", summary: "Google administrator sign-in rejected", status: "failure", request, metadata: { method: "google" } });
      return NextResponse.json({ error: generic }, { status: 401 });
    }
    if (await isGoogleAuthLocked(ip, email)) {
      await logActivity({ actorUsername: `attempt:${createHash("sha256").update(email).digest("hex").slice(0, 12)}`, category: "auth", action: "login.failed", summary: "Google administrator sign-in temporarily locked", status: "failure", request, metadata: { method: "google" } });
      return NextResponse.json({ error: generic }, { status: 401 });
    }

    const db = getFirebaseAdminFirestore();
    stage = "security-settings";
    const settings = await getAdminSecuritySettings();
    if (!settings.googleLoginEnabled) {
      console.warn("Google admin sign-in rejected: Google method disabled.");
      await recordGoogleAuthFailure(ip, email);
      await logActivity({ actorUsername: `attempt:${createHash("sha256").update(email).digest("hex").slice(0, 12)}`, category: "auth", action: "login.failed", summary: "Google administrator sign-in rejected", status: "failure", request, metadata: { method: "google" } });
      return NextResponse.json({ error: generic }, { status: 401 });
    }
    stage = "profile-lookup";
    const mapping = await db.collection("userEmails").doc(email).get();
    let uid = String(mapping.data()?.uid ?? "");
    let profileSnap = uid ? await db.collection("users").doc(uid).get() : null;
    // Repair the email index on first verified Google sign-in for legacy profiles.
    // More than one profile with the same email is ambiguous and must be rejected.
    if (!profileSnap?.exists && !uid) {
      const matches = await db
        .collection("users")
        .where("email", "==", email)
        .limit(2)
        .get();
      if (matches.size === 1) {
        const candidateUid = matches.docs[0].id;
        const candidateAuth = await getFirebaseAdminAuth()
          .getUser(candidateUid)
          .catch(() => null);
        if (
          candidateAuth?.customClaims?.admin !== true &&
          candidateAuth?.customClaims?.superadmin !== true
        ) {
          // This email belongs to a non-admin profile; do not reserve it in the admin email index.
          profileSnap = await db.collection("users").doc(decoded.uid).get();
        } else {
          const emailRef = db.collection("userEmails").doc(email);
          uid = await db.runTransaction(async (transaction) => {
            const existing = await transaction.get(emailRef);
            const existingUid = existing.data()?.uid;
            if (typeof existingUid === "string") return existingUid;
            transaction.create(emailRef, {
              uid: candidateUid,
              createdAt: FieldValue.serverTimestamp(),
              migratedAt: FieldValue.serverTimestamp(),
            });
            return candidateUid;
          });
          profileSnap = await db.collection("users").doc(uid).get();
        }
      } else if (matches.size > 1) {
        console.warn(
          "Google admin sign-in rejected: duplicate administrator email profiles.",
        );
        await recordGoogleAuthFailure(ip, email);
        await logActivity({ actorUsername: `attempt:${createHash("sha256").update(email).digest("hex").slice(0, 12)}`, category: "auth", action: "login.failed", summary: "Google administrator sign-in rejected", status: "failure", request, metadata: { method: "google" } });
        return NextResponse.json({ error: generic }, { status: 401 });
      }
    }
    if (!profileSnap?.exists && decoded.uid) {
      const sameUidProfile = await db
        .collection("users")
        .doc(decoded.uid)
        .get();
      if (
        sameUidProfile.exists &&
        String(sameUidProfile.data()?.email ?? "")
          .trim()
          .toLowerCase() === email
      ) {
        uid = decoded.uid;
        profileSnap = sameUidProfile;
      }
    }
    if (!profileSnap?.exists) {
      console.warn("Google admin sign-in rejected: no matching admin profile.");
      const googleUser = await getFirebaseAdminAuth().getUser(decoded.uid);
      if (
        googleUser.providerData.some(
          (provider) => provider.providerId === "google.com",
        )
      ) {
        await getFirebaseAdminAuth()
          .deleteUser(decoded.uid)
          .catch(() => undefined);
      }
      await logActivity({
        actorUsername: `attempt:${createHash("sha256").update(email).digest("hex").slice(0, 12)}`,
        category: "auth",
        action: "login.failed",
        summary: "Google administrator sign-in rejected",
        status: "failure",
        request,
        metadata: { method: "google" },
      });
      await recordGoogleAuthFailure(ip, email);
      return NextResponse.json({ error: generic }, { status: 401 });
    }
    const profile = profileSnap.data() ?? {};
    const targetUid = uid || decoded.uid;
    stage = "admin-account-check";
    const adminProfile = await getFirebaseAdminAuth().getUser(targetUid);
    if (
      profile.isActive !== true ||
      Number(profile.lockedUntil ?? 0) > Date.now() ||
      adminProfile.disabled ||
      (adminProfile.customClaims?.admin !== true &&
        adminProfile.customClaims?.superadmin !== true)
    ) {
      console.warn(
        "Google admin sign-in rejected: profile inactive, locked, or not an administrator.",
      );
      await recordGoogleAuthFailure(ip, email);
      await logActivity({ actorUsername: `attempt:${createHash("sha256").update(email).digest("hex").slice(0, 12)}`, category: "auth", action: "login.failed", summary: "Google administrator sign-in rejected", status: "failure", request, metadata: { method: "google" } });
      return NextResponse.json({ error: generic }, { status: 401 });
    }

    const profileRef = db.collection("users").doc(targetUid);
    const linkedNow = await db.runTransaction(async (transaction) => {
      const current = await transaction.get(profileRef);
      const linkedProviders = Array.isArray(current.data()?.linkedProviders)
        ? (current.data()?.linkedProviders as unknown[])
        : [];
      transaction.set(
        profileRef,
        {
          linkedProviders: FieldValue.arrayUnion("google.com"),
          ...(decoded.uid !== targetUid
            ? { linkedGoogleUids: FieldValue.arrayUnion(decoded.uid) }
            : {}),
          ...(!linkedProviders.includes("google.com")
            ? { googleLinkedAt: FieldValue.serverTimestamp() }
            : {}),
        },
        { merge: true },
      );
      return !linkedProviders.includes("google.com");
    });
    if (linkedNow)
      await logActivity({
        actor: {
          uid: targetUid,
          email,
          superadmin: adminProfile.customClaims?.superadmin === true,
          roleId: null,
        },
        category: "user",
        action: "user.google_linked",
        targetType: "user",
        targetId: targetUid,
        summary:
          "Verified Google identity linked to existing administrator profile",
        request,
        metadata: { method: "google", linkedUid: decoded.uid },
      });

    stage = "create-otp";
    const challenge = await createLoginChallenge({
      uid: targetUid,
      email,
      ip,
      userAgent: request.headers.get("user-agent") ?? "",
      method: "google",
    });
    stage = "send-otp";
    try {
      await sendLoginOtp(email, challenge.code, {
        device: request.headers.get("user-agent") ?? "Browser",
        ip,
      });
    } catch (error) {
      await db
        .collection("authChallenges")
        .doc(challenge.id)
        .delete()
        .catch(() => undefined);
      throw error;
    }
    const [name, domain] = email.split("@");
    await clearGoogleAuthFailures(ip, email);
    const response = NextResponse.json({
      challengeId: challenge.id,
      maskedEmail: `${name.slice(0, 1)}***@${domain}`,
    });
    response.cookies.set("__Host-sis_pending_2fa", challenge.id, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      path: "/",
      maxAge: Math.ceil((challenge.expiresAt - Date.now()) / 1000),
    });
    return response;
  } catch (error) {
    console.error("Google administrator sign-in failed.", {
      stage,
      errorName: error instanceof Error ? error.name : "unknown",
    });
    await logActivity({
      actorUsername: "attempt:google",
      category: "auth",
      action: "login.failed",
      summary: "Google administrator sign-in failed",
      status: "failure",
      request,
      metadata: { method: "google" },
    });
    await recordGoogleAuthFailure(ip, email || undefined).catch(() => undefined);
    if (stage === "verify-google-token" || stage === "read-request")
      return NextResponse.json({ error: generic }, { status: 401 });
    return NextResponse.json(
      { error: "Sign-in could not be completed. Please try again." },
      { status: 503 },
    );
  }
}
