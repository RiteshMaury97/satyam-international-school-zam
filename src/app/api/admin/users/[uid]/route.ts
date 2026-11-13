import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";
import {
  authorizeAdminPermission,
  authorizeSuperadmin,
} from "@/lib/admin-rbac";
import {
  getFirebaseAdminAuth,
  getFirebaseAdminFirestore,
} from "@/lib/firebase-admin";
import { compareOtpHash } from "@/lib/auth/security-core";
import {
  normalizeEmail,
  normalizeUsername,
  reserveEmailTransaction,
} from "@/lib/auth/username-core";
import { usernameSchema } from "@/features/users/username";
import { auditAdminAction } from "@/lib/admin-audit";
import { getClientIp } from "@/lib/server/request";
import { logActivity } from "@/lib/services/activityLog";
export const runtime = "nodejs";
const schema = z
  .object({
    username: z.string().trim().optional(),
    email: z.string().trim().toLowerCase().max(254).pipe(z.email()).optional(),
    emailCode: z
      .string()
      .regex(/^\d{6}$/)
      .optional(),
  })
  .strict();
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ uid: string }> },
) {
  const auth = await authorizeAdminPermission("users.manage");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { uid } = await context.params;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (
    !parsed.success ||
    (!parsed.data.username && !(parsed.data.email && parsed.data.emailCode))
  )
    return NextResponse.json(
      { error: "Provide a username or a verified email change." },
      { status: 400 },
    );
  const db = getFirebaseAdminFirestore();
  const profileRef = db.collection("users").doc(uid);
  const profileSnapshot = await profileRef.get();
  const before = profileSnapshot.data();
  if (!profileSnapshot.exists || !before)
    return NextResponse.json(
      { error: "Administrator profile not found." },
      { status: 404 },
    );
  const nextEmail = parsed.data.email;
  const previousUsername = String(before.username ?? "");
  const nextUsername = parsed.data.username
    ? normalizeUsername(parsed.data.username)
    : "";
  const usernameChanged = Boolean(
    nextUsername && nextUsername !== normalizeUsername(previousUsername),
  );
  if (usernameChanged) {
    const usernameValidation = usernameSchema.safeParse(nextUsername);
    if (!usernameValidation.success)
      return NextResponse.json(
        {
          ok: false,
          message: "Choose a valid username.",
          errors: {
            username:
              usernameValidation.error.issues[0]?.message ??
              "Choose a valid username.",
          },
        },
        { status: 400 },
      );
  }
  if (nextUsername && nextUsername === normalizeUsername(previousUsername))
    parsed.data.username = previousUsername;
  else if (nextUsername) parsed.data.username = nextUsername;
  if (nextUsername && !usernameChanged && !nextEmail)
    return NextResponse.json({
      updated: true,
      username: previousUsername,
      emailChanged: false,
      sessionsRevoked: false,
    });
  if (nextEmail) {
    const ref = db.collection("emailChangeChallenges").doc(uid);
    const accepted = await db.runTransaction(async (transaction) => {
      const snap = await transaction.get(ref);
      const data = snap.data();
      if (
        !data ||
        data.used ||
        Number(data.expiresAt) <= Date.now() ||
        data.email !== nextEmail
      )
        return false;
      if (
        !compareOtpHash(
          String(data.otpHash),
          `${uid}:${nextEmail}`,
          parsed.data.emailCode ?? "",
        )
      ) {
        transaction.update(ref, {
          attempts: FieldValue.increment(1),
          ...(Number(data.attempts ?? 0) >= 4 ? { used: true } : {}),
        });
        return false;
      }
      transaction.update(ref, {
        used: true,
        verifiedAt: FieldValue.serverTimestamp(),
      });
      return true;
    });
    if (!accepted)
      return NextResponse.json(
        { error: "Email verification code is invalid or expired." },
        { status: 400 },
      );
  }
  try {
    if (usernameChanged) {
      const oldUsername = previousUsername;
      const newRef = db.collection("usernames").doc(nextUsername);
      const oldRef = oldUsername
        ? db.collection("usernames").doc(normalizeUsername(oldUsername))
        : null;
      await db.runTransaction(async (transaction) => {
        const newSnap = await transaction.get(newRef);
        const oldSnap = oldRef ? await transaction.get(oldRef) : null;
        if (newSnap.exists && newSnap.data()?.uid !== uid)
          throw new Error("username-taken");
        if (
          oldSnap?.exists &&
          oldSnap.data()?.uid === uid &&
          normalizeUsername(oldUsername) !== nextUsername
        )
          transaction.delete(oldRef!);
        transaction.set(
          newRef,
          { uid, updatedAt: FieldValue.serverTimestamp() },
          { merge: true },
        );
        transaction.set(
          profileRef,
          {
            username: nextUsername,
            updatedAt: FieldValue.serverTimestamp(),
            updatedBy: auth.admin.uid,
          },
          { merge: true },
        );
      });
    }
    if (nextEmail) {
      const normalizedEmail = normalizeEmail(nextEmail);
      const oldEmail = normalizeEmail(String(before.email ?? ""));
      const emailRef = db.collection("userEmails").doc(normalizedEmail);
      const oldEmailRef = oldEmail
        ? db.collection("userEmails").doc(oldEmail)
        : null;
      await db.runTransaction(async (transaction) => {
        const oldMapping = oldEmailRef
          ? await transaction.get(oldEmailRef)
          : null;
        await reserveEmailTransaction(normalizedEmail, uid, {
          getUid: async () =>
            (await transaction.get(emailRef)).data()?.uid as string | undefined,
          createMapping: () =>
            transaction.create(emailRef, {
              uid,
              createdAt: FieldValue.serverTimestamp(),
            }),
        });
        if (
          oldEmailRef &&
          oldEmail !== normalizedEmail &&
          oldMapping?.data()?.uid === uid
        )
          transaction.delete(oldEmailRef);
        transaction.set(
          profileRef,
          {
            email: normalizedEmail,
            updatedAt: FieldValue.serverTimestamp(),
            updatedBy: auth.admin.uid,
          },
          { merge: true },
        );
      });
      try {
        await getFirebaseAdminAuth().updateUser(uid, {
          email: normalizedEmail,
          emailVerified: true,
        });
      } catch (error) {
        await db
          .runTransaction(async (transaction) => {
            const current = await transaction.get(emailRef);
            if (current.data()?.uid === uid) transaction.delete(emailRef);
            if (oldEmailRef)
              transaction.set(oldEmailRef, { uid }, { merge: true });
            transaction.set(
              profileRef,
              { email: oldEmail, updatedAt: FieldValue.serverTimestamp() },
              { merge: true },
            );
          })
          .catch(() => undefined);
        throw error;
      }
      await getFirebaseAdminAuth().revokeRefreshTokens(uid);
      const sessions = await db
        .collection("adminSessions")
        .where("uid", "==", uid)
        .get();
      for (const doc of sessions.docs)
        await doc.ref.update({
          revokedAt: Date.now(),
          revokedBy: auth.admin.uid,
          revokeReason: "email_changed",
        });
    }
    await auditAdminAction(
      auth.admin,
      usernameChanged ? "user.username_changed" : "user.email_changed",
      uid,
      {
        beforeUsername: String(before.username ?? ""),
        username: parsed.data.username ?? "",
        emailChanged: Boolean(nextEmail),
      },
    );
    await logActivity({
      actor: auth.admin,
      category: "user",
      action: "user.profile_updated",
      targetType: "user",
      targetId: uid,
      summary: "Administrator username or verified email updated",
      request,
      metadata: { ip: getClientIp(request) },
    });
    return NextResponse.json({
      updated: true,
      username: parsed.data.username ?? before.username,
      emailChanged: Boolean(nextEmail),
      sessionsRevoked: Boolean(nextEmail),
    });
  } catch (error) {
    if (error instanceof Error && error.message === "username-taken")
      return NextResponse.json(
        { error: "That username is already in use." },
        { status: 409 },
      );
    if (error instanceof Error && error.message === "email-taken")
      return NextResponse.json(
        { error: "An account already exists for this email address." },
        { status: 409 },
      );
    console.error(
      "Administrator profile update failed.",
      error instanceof Error ? error.name : "unknown",
    );
    return NextResponse.json(
      { error: "Administrator details could not be updated." },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ uid: string }> },
) {
  const authorization = await authorizeSuperadmin();
  if ("status" in authorization)
    return NextResponse.json(
      { error: authorization.error },
      { status: authorization.status },
    );
  const { uid } = await context.params;
  if (uid === authorization.admin.uid)
    return NextResponse.json(
      { error: "You cannot permanently delete your own account." },
      { status: 409 },
    );
  const db = getFirebaseAdminFirestore();
  const auth = getFirebaseAdminAuth();
  try {
    const [user, profileSnapshot] = await Promise.all([
      auth.getUser(uid),
      db.collection("users").doc(uid).get(),
    ]);
    if (!profileSnapshot.exists)
      return NextResponse.json(
        { error: "User profile not found." },
        { status: 404 },
      );
    if (user.customClaims?.superadmin === true)
      return NextResponse.json(
        {
          error:
            "Remove superadmin access before permanently deleting this account.",
        },
        { status: 409 },
      );
    const profile = profileSnapshot.data() ?? {};
    await auditAdminAction(authorization.admin, "user.deleted", uid, {
      email: user.email ?? "",
      username: String(profile.username ?? ""),
      accountType: String(profile.accountType ?? ""),
    });
    await auth.deleteUser(uid);
    const keys = [
      ...(user.email
        ? [{ collection: "userEmails", key: normalizeEmail(user.email) }]
        : []),
      ...(profile.username
        ? [
            {
              collection: "usernames",
              key: normalizeUsername(String(profile.username)),
            },
          ]
        : []),
      ...(profile.employeeId
        ? [
            {
              collection: "employeeIds",
              key: String(profile.employeeId).trim().toLowerCase(),
            },
          ]
        : []),
    ];
    await db.runTransaction(async (transaction) => {
      const profileRef = db.collection("users").doc(uid);
      const mappingRefs = keys.map(({ collection, key }) =>
        db.collection(collection).doc(key),
      );
      const [currentProfile, ...mappings] = await Promise.all([
        transaction.get(profileRef),
        ...mappingRefs.map((ref) => transaction.get(ref)),
      ]);
      if (currentProfile.exists) transaction.delete(profileRef);
      mappings.forEach((mapping, index) => {
        if (mapping.data()?.uid === uid) transaction.delete(mappingRefs[index]);
      });
    });
    const sessions = await db
      .collection("adminSessions")
      .where("uid", "==", uid)
      .get();
    for (let offset = 0; offset < sessions.docs.length; offset += 450) {
      const batch = db.batch();
      sessions.docs
        .slice(offset, offset + 450)
        .forEach((session) => batch.delete(session.ref));
      await batch.commit();
    }
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("User account could not be deleted:", error);
    return NextResponse.json(
      { error: "The account could not be permanently deleted." },
      { status: 500 },
    );
  }
}
