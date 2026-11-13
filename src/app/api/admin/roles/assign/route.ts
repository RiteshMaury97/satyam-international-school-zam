import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import {
  getFirebaseAdminAuth,
  getFirebaseAdminFirestore,
} from "@/lib/firebase-admin";
import { authorizeAdminPermission, hasAdminPermission } from "@/lib/admin-rbac";
import { auditAdminAction } from "@/lib/admin-audit";
import { adminRoleAssignmentSchema } from "@/lib/validation/admin";
import { validationErrorResponse } from "@/lib/validation/api-errors";
import { notify } from "@/lib/notifications/service";
import { canGrantGlobalScopePermissions } from "@/lib/permissions";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const authorization = await authorizeAdminPermission("roles.assign");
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
      { error: "Provide a user UID and access settings." },
      { status: 400 },
    );
  }
  const parsed = adminRoleAssignmentSchema.safeParse(body);
  if (!parsed.success)
    return validationErrorResponse(
      parsed.error,
      "Provide valid administrator access settings.",
      400,
    );
  const { uid, roleIds, extraPermissions, deniedPermissions, isActive } =
    parsed.data;
  if (uid === authorization.admin.uid)
    return NextResponse.json(
      { error: "You cannot change your own administrator access." },
      { status: 409 },
    );
  try {
    const auth = getFirebaseAdminAuth();
    const db = getFirebaseAdminFirestore();
    const user = await auth.getUser(uid);
    if (
      user.customClaims?.superadmin === true &&
      !authorization.admin.superadmin
    )
      return NextResponse.json(
        {
          error:
            "Superadmin accounts cannot be changed through role assignment.",
        },
        { status: 409 },
      );
    const roles = await Promise.all(
      roleIds.map(async (id) => {
        const current = await db.collection("roles").doc(id).get();
        if (current.exists) return current;
        return db.collection("adminRoles").doc(id).get();
      }),
    );
    if (roles.some((role) => !role.exists || role.data()?.isActive === false))
      return NextResponse.json(
        { error: "One or more selected roles were not found." },
        { status: 404 },
      );
    const rolePermissions = roles.flatMap((role) =>
      Array.isArray(role.data()?.permissions)
        ? (role.data()!.permissions as string[])
        : [],
    );
    if (!authorization.admin.superadmin) {
      for (const permission of [...rolePermissions, ...extraPermissions]) {
        if (
          !(await hasAdminPermission(authorization.admin, permission as never))
        )
          return NextResponse.json(
            {
              error:
                "You cannot assign permissions that your own role does not include.",
            },
            { status: 403 },
          );
      }
    }
    if (
      !canGrantGlobalScopePermissions(authorization.admin.superadmin, [
        ...rolePermissions,
        ...extraPermissions,
      ])
    )
      return NextResponse.json(
        { error: "Only a super-admin can assign global data access." },
        { status: 403 },
      );
    if (
      roles.some(
        (role) =>
          role.id === "super_admin" || role.data()?.key === "super_admin",
      )
    )
      return NextResponse.json(
        { error: "The super-admin role cannot be assigned." },
        { status: 403 },
      );

    const userRef = db.collection("users").doc(uid);
    const beforeSnapshot = await userRef.get();
    const before = beforeSnapshot.data() ?? {};
    if (!beforeSnapshot.exists)
      return NextResponse.json(
        { error: "User profile not found." },
        { status: 404 },
      );
    const profile = {
      email: user.email ?? "",
      displayName: user.displayName ?? "",
      roleIds,
      extraPermissions,
      deniedPermissions,
      isActive,
      updatedAt: FieldValue.serverTimestamp(),
      updatedBy: authorization.admin.uid,
    };
    const previousClaims = { ...(user.customClaims ?? {}) };
    const previouslyDisabled = user.disabled;
    await userRef.set(profile, { merge: true });
    const claims = { ...(user.customClaims ?? {}) };
    if (roleIds.length) {
      claims.admin = true;
      claims.roleIds = roleIds;
      claims.permissionVersion = 2;
      if (roleIds.length === 1) claims.roleId = roleIds[0];
      else delete claims.roleId;
    } else {
      delete claims.admin;
      delete claims.roleId;
      delete claims.roleIds;
      delete claims.permissionVersion;
    }
    try {
      await auth.setCustomUserClaims(uid, claims);
      await auth.updateUser(uid, { disabled: !isActive });
    } catch (error) {
      await userRef.set(before, { merge: false }).catch(() => undefined);
      await auth
        .setCustomUserClaims(uid, previousClaims)
        .catch(() => undefined);
      await auth
        .updateUser(uid, { disabled: previouslyDisabled })
        .catch(() => undefined);
      throw error;
    }
    if (
      !isActive ||
      JSON.stringify(before.roleIds ?? []) !== JSON.stringify(roleIds)
    ) {
      await auth.revokeRefreshTokens(uid);
      const sessions = await db
        .collection("adminSessions")
        .where("uid", "==", uid)
        .get();
      for (let offset = 0; offset < sessions.docs.length; offset += 450) {
        const batch = db.batch();
        sessions.docs.slice(offset, offset + 450).forEach((doc) =>
          batch.update(doc.ref, {
            revokedAt: Date.now(),
            revokedBy: authorization.admin.uid,
            revokeReason: !isActive ? "account_deactivated" : "role_changed",
          }),
        );
        await batch.commit();
      }
    }
    await auditAdminAction(authorization.admin, "user.access_changed", uid, {
      beforeRoleIds: Array.isArray(before.roleIds)
        ? before.roleIds.join(",")
        : "",
      roleIds: roleIds.join(","),
      isActive,
      extraPermissions: extraPermissions.join(","),
      deniedPermissions: deniedPermissions.join(","),
    });
    void notify({
      type: "user.access_changed",
      referenceId: uid,
      dedupeKey: `user:access:${uid}:${Date.now()}`,
      actorUid: authorization.admin.uid,
    });
    return NextResponse.json({
      assigned: true,
      uid,
      roleIds,
      isActive,
      requiresSignIn: true,
    });
  } catch (error) {
    console.error("Admin access assignment failed:", error);
    const code =
      typeof error === "object" && error !== null && "code" in error
        ? error.code
        : "";
    if (code === "auth/user-not-found")
      return NextResponse.json(
        { error: "No Firebase Authentication user exists with that UID." },
        { status: 404 },
      );
    return NextResponse.json(
      { error: "The access assignment could not be saved." },
      { status: 500 },
    );
  }
}
