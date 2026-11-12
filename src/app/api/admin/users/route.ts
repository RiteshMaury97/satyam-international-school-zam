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
  const { email, displayName, roleIds } = parsed.data;

  const auth = getFirebaseAdminAuth();
  const db = getFirebaseAdminFirestore();
  const roleSnapshots = await Promise.all(roleIds.map(async (roleId) => {
    const role = await db.collection("roles").doc(roleId).get();
    if (role.exists) return role;
    return db.collection("adminRoles").doc(roleId).get();
  }));
  if (roleSnapshots.some((role) => !role.exists))
    return NextResponse.json(
      { error: "One or more selected roles were not found." },
      { status: 404 },
    );
  const roleNames = roleSnapshots.map((role) => String(role.data()?.name ?? "Administrator"));
  if (roleSnapshots.some((role) => role.id === "super_admin" || role.data()?.key === "super_admin"))
    return NextResponse.json({ error: "The super-admin role cannot be assigned to a new account." }, { status: 403 });
  let uid: string | null = null;
  try {
    const user = await auth.createUser({
      email,
      displayName,
      emailVerified: false,
      disabled: false,
    });
    uid = user.uid;
    await auth.setCustomUserClaims(uid, { admin: true, roleIds, ...(roleIds.length === 1 ? { roleId: roleIds[0] } : {}), permissionVersion: 1 });
    await db.collection("users").doc(uid).set({
      email,
      displayName,
      roleIds,
      extraPermissions: [],
      deniedPermissions: [],
      isActive: true,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
      createdBy: authorization.admin.uid,
    }, { merge: true });
    const siteOrigin = (
      process.env.NEXT_PUBLIC_SITE_URL || "https://sischool.in"
    ).replace(/\/$/, "");
    const resetLink = await auth.generatePasswordResetLink(email, {
      url: `${siteOrigin}/admin/login`,
    });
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
    void notify({ type: "user.access_changed", referenceId: uid, dedupeKey: `user:created:${uid}`, actorUid: authorization.admin.uid });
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
      await db.collection("users").doc(uid).delete().catch(() => undefined);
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
