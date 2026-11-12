import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import {
  getFirebaseAdminAuth,
  getFirebaseAdminFirestore,
} from "@/lib/firebase-admin";
import { authorizeSuperadmin } from "@/lib/admin-rbac";
import { sendAdminInvitationEmail } from "@/lib/admin-email-notifications";
import { auditAdminAction } from "@/lib/admin-audit";
import { adminUserCreateSchema } from "@/lib/validation/admin";
import { validationErrorResponse } from "@/lib/validation/api-errors";
import { notify } from "@/lib/notifications/service";
import { createPasswordSetupLink } from "@/lib/auth/password-setup";
import { canGrantGlobalScopePermissions } from "@/lib/permissions";
import {
  normalizeEmail,
  reserveEmailTransaction,
  reserveUsernameTransaction,
} from "@/lib/auth/username-core";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const authorization = await authorizeSuperadmin();
  if ("status" in authorization)
    return NextResponse.json(
      { error: authorization.error },
      { status: authorization.status },
    );
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Provide valid administrator details." },
      { status: 400 },
    );
  }
  const parsed = adminUserCreateSchema.safeParse(body);
  if (!parsed.success)
    return validationErrorResponse(
      parsed.error,
      "Check administrator details.",
      400,
    );
  const { username, email, displayName, roleIds } = parsed.data;
  const normalizedEmail = normalizeEmail(email);

  const auth = getFirebaseAdminAuth();
  const db = getFirebaseAdminFirestore();
  const roleSnapshots = await Promise.all(
    roleIds.map(async (roleId) => {
      const role = await db.collection("roles").doc(roleId).get();
      if (role.exists) return role;
      return db.collection("adminRoles").doc(roleId).get();
    }),
  );
  if (roleSnapshots.some((role) => !role.exists))
    return NextResponse.json(
      { error: "One or more selected roles were not found." },
      { status: 404 },
    );
  if (
    !canGrantGlobalScopePermissions(
      authorization.admin.superadmin,
      roleSnapshots.flatMap((role) =>
        Array.isArray(role.data()?.permissions)
          ? (role.data()!.permissions as string[])
          : [],
      ),
    )
  )
    return NextResponse.json(
      {
        error: "Only a super-admin can assign a role with global data access.",
      },
      { status: 403 },
    );
  const roleNames = roleSnapshots.map((role) =>
    String(role.data()?.name ?? "Administrator"),
  );
  if (
    roleSnapshots.some(
      (role) => role.id === "super_admin" || role.data()?.key === "super_admin",
    )
  )
    return NextResponse.json(
      { error: "The super-admin role cannot be assigned to a new account." },
      { status: 403 },
    );
  let uid: string | null = null;
  try {
    const user = await auth.createUser({
      email,
      displayName,
      emailVerified: false,
      disabled: false,
    });
    uid = user.uid;
    await auth.setCustomUserClaims(uid, {
      admin: true,
      roleIds,
      ...(roleIds.length === 1 ? { roleId: roleIds[0] } : {}),
      permissionVersion: 2,
    });
    await db.runTransaction(async (transaction) => {
      const usernameRef = db.collection("usernames").doc(username);
      const emailRef = db.collection("userEmails").doc(normalizedEmail);
      await reserveUsernameTransaction(username, uid!, {
        getUid: async () => {
          const snapshot = await transaction.get(usernameRef);
          return snapshot.data()?.uid as string | undefined;
        },
        createMapping: () =>
          transaction.create(usernameRef, {
            uid,
            createdAt: FieldValue.serverTimestamp(),
          }),
      });
      await reserveEmailTransaction(normalizedEmail, uid!, {
        getUid: async () => {
          const snapshot = await transaction.get(emailRef);
          return snapshot.data()?.uid as string | undefined;
        },
        createMapping: () =>
          transaction.create(emailRef, {
            uid,
            createdAt: FieldValue.serverTimestamp(),
          }),
      });
      transaction.set(
        db.collection("users").doc(uid!),
        {
          username,
          email,
          displayName,
          roleIds,
          extraPermissions: [],
          deniedPermissions: [],
          isActive: true,
          mustChangePassword: true,
          failedLoginCount: 0,
          lockedUntil: 0,
          createdAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp(),
          createdBy: authorization.admin.uid,
        },
        { merge: true },
      );
    });
    const resetLink = await createPasswordSetupLink(email);
    await sendAdminInvitationEmail({
      to: email,
      name: displayName,
      role: roleNames.join(", "),
      resetLink,
    });
    await auditAdminAction(authorization.admin, "user.created", uid, {
      email,
      roleIds: roleIds.join(","),
      roleNames: roleNames.join(","),
    });
    void notify({
      type: "user.access_changed",
      referenceId: uid,
      dedupeKey: `user:created:${uid}`,
      actorUid: authorization.admin.uid,
    });
    return NextResponse.json(
      {
        created: true,
        user: { uid, email, displayName, roleIds, roleNames },
        invitationSent: true,
      },
      { status: 201 },
    );
  } catch (error) {
    if (uid) {
      await db
        .collection("users")
        .doc(uid)
        .delete()
        .catch(() => undefined);
      for (const collection of ["usernames", "userEmails"]) {
        const key = collection === "usernames" ? username : normalizedEmail;
        const mappingRef = db.collection(collection).doc(key);
        await db
          .runTransaction(async (transaction) => {
            const mapping = await transaction.get(mappingRef);
            if (mapping.data()?.uid === uid) transaction.delete(mappingRef);
          })
          .catch(() => undefined);
      }
      await auth
        .deleteUser(uid)
        .catch((cleanupError) =>
          console.error(
            "Failed to remove an administrator account after invitation failure:",
            cleanupError,
          ),
        );
    }
    const code =
      typeof error === "object" && error !== null && "code" in error
        ? String(error.code)
        : "";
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
    if (code === "auth/email-already-exists")
      return NextResponse.json(
        { error: "An account already exists for this email address." },
        { status: 409 },
      );
    if (
      error instanceof Error &&
      error.message.includes("SMTP invitation settings")
    )
      return NextResponse.json(
        {
          error:
            "Administrator invitation email is not configured. The account was not created.",
        },
        { status: 503 },
      );
    console.error("Administrator account could not be created:", error);
    return NextResponse.json(
      { error: "The administrator account could not be created or invited." },
      { status: 500 },
    );
  }
}
