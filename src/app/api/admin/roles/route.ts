import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import {
  getFirebaseAdminAuth,
  getFirebaseAdminFirestore,
} from "@/lib/firebase-admin";
import { authorizeSuperadmin, getAdminAccess } from "@/lib/admin-rbac";
import {
  ADMIN_PERMISSION_CATALOG,
  normalizePermissions,
  type AdminPermission,
} from "@/lib/admin-permissions";
import { auditAdminAction } from "@/lib/admin-audit";
import {
  adminRoleIdSchema,
  adminRoleInputSchema,
  adminRoleUpdateSchema,
} from "@/lib/validation/admin";
import { validationErrorResponse } from "@/lib/validation/api-errors";
import { notify } from "@/lib/notifications/service";
import { canGrantGlobalScopePermissions } from "@/lib/permissions";

export const runtime = "nodejs";

async function listAdminUsers() {
  const auth = getFirebaseAdminAuth();
  const db = getFirebaseAdminFirestore();
  const users: Awaited<ReturnType<typeof auth.listUsers>>["users"] = [];
  let pageToken: string | undefined;
  do {
    const page = await auth.listUsers(1000, pageToken);
    users.push(
      ...page.users.filter(
        (user) =>
          user.customClaims?.admin === true ||
          user.customClaims?.superadmin === true,
      ),
    );
    pageToken = page.pageToken;
  } while (pageToken);
  return Promise.all(
    users.map(async (user) => {
      const profile =
        (await db.collection("users").doc(user.uid).get()).data() ?? {};
      const roleIds = Array.isArray(profile.roleIds)
        ? profile.roleIds.filter((id): id is string => typeof id === "string")
        : Array.isArray(user.customClaims?.roleIds)
          ? user.customClaims.roleIds.filter(
              (id): id is string => typeof id === "string",
            )
          : typeof user.customClaims?.roleId === "string"
            ? [user.customClaims.roleId]
            : [];
      const access = await getAdminAccess({
        uid: user.uid,
        email: user.email,
        superadmin: false,
        roleId: null,
      });
      return {
        uid: user.uid,
        username: String(profile.username ?? ""),
        email: user.email ?? "",
        displayName: user.displayName ?? "",
        disabled: user.disabled,
        superadmin: user.customClaims?.superadmin === true,
        roleIds,
        extraPermissions: normalizePermissions(profile.extraPermissions),
        deniedPermissions: normalizePermissions(profile.deniedPermissions),
        isActive: profile.isActive !== false,
        effectivePermissions: access.permissions,
      };
    }),
  );
}

export async function GET() {
  const authorization = await authorizeSuperadmin();
  if ("status" in authorization)
    return NextResponse.json(
      { error: authorization.error },
      { status: authorization.status },
    );
  try {
    const db = getFirebaseAdminFirestore();
    const [currentSnapshot, legacySnapshot, users] = await Promise.all([
      db.collection("roles").orderBy("name").get(),
      db.collection("adminRoles").orderBy("name").get(),
      listAdminUsers(),
    ]);
    const allRoles = [
      ...currentSnapshot.docs,
      ...legacySnapshot.docs.filter(
        (legacy) => !currentSnapshot.docs.some((item) => item.id === legacy.id),
      ),
    ];
    const roles = allRoles.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        key: String(data.key ?? doc.id),
        name: String(data.name ?? ""),
        description: String(data.description ?? ""),
        isSystem: data.isSystem === true,
        restrictAssignedCreated: data.restrictAssignedCreated === true,
        permissions: normalizePermissions(
          data.permissions,
        ) as AdminPermission[],
      };
    });
    return NextResponse.json({
      roles,
      users,
      permissions: ADMIN_PERMISSION_CATALOG,
    });
  } catch (error) {
    console.error("Role management data could not be loaded:", error);
    return NextResponse.json(
      { error: "Role management data could not be loaded." },
      { status: 500 },
    );
  }
}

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
      { error: "Provide valid role data." },
      { status: 400 },
    );
  }
  const parsed = adminRoleInputSchema.safeParse(body);
  if (!parsed.success)
    return validationErrorResponse(
      parsed.error,
      "Role name, description or permissions are invalid.",
      400,
    );
  if (
    !canGrantGlobalScopePermissions(
      authorization.admin.superadmin,
      parsed.data.permissions,
    )
  )
    return NextResponse.json(
      {
        error:
          "Only a super-admin can grant permissions that reveal every user's data.",
      },
      { status: 403 },
    );
  const role = {
    ...parsed.data,
    permissions: [...new Set(parsed.data.permissions)],
    restrictAssignedCreated: parsed.data.restrictAssignedCreated === true,
  };
  if (role.key === "super_admin")
    return NextResponse.json(
      {
        error:
          "The reserved super-admin role is represented by Firebase superadmin claims.",
      },
      { status: 400 },
    );
  try {
    const ref = getFirebaseAdminFirestore().collection("roles").doc(role.key);
    if ((await ref.get()).exists)
      return NextResponse.json(
        { error: "A role with that key already exists." },
        { status: 409 },
      );
    await ref.create({
      ...role,
      isSystem: false,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
      createdBy: authorization.admin.uid,
    });
    await auditAdminAction(authorization.admin, "role.created", ref.id, {
      name: role.name,
    });
    void notify({
      type: "role.changed",
      referenceId: ref.id,
      dedupeKey: `role:created:${ref.id}`,
      actorUid: authorization.admin.uid,
    });
    return NextResponse.json(
      { role: { id: ref.id, ...role, isSystem: false } },
      { status: 201 },
    );
  } catch (error) {
    console.error("Admin role could not be created:", error);
    return NextResponse.json(
      { error: "The role could not be created." },
      { status: 500 },
    );
  }
}

export async function PUT(request: NextRequest) {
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
      { error: "Provide valid role data." },
      { status: 400 },
    );
  }
  const parsed = adminRoleUpdateSchema.safeParse(body);
  if (!parsed.success)
    return validationErrorResponse(
      parsed.error,
      "Role name, description or permissions are invalid.",
      400,
    );
  if (
    !canGrantGlobalScopePermissions(
      authorization.admin.superadmin,
      parsed.data.permissions,
    )
  )
    return NextResponse.json(
      {
        error:
          "Only a super-admin can grant permissions that reveal every user's data.",
      },
      { status: 403 },
    );
  const { id, ...role } = parsed.data;
  const { restrictAssignedCreated, ...roleFields } = role;
  try {
    const db = getFirebaseAdminFirestore();
    const ref = db.collection("roles").doc(id);
    const snapshot = await ref.get();
    const legacy = snapshot.exists
      ? null
      : await db.collection("adminRoles").doc(id).get();
    const existing = snapshot.exists ? snapshot : legacy;
    if (!existing?.exists)
      return NextResponse.json(
        { error: "That role was not found." },
        { status: 404 },
      );
    if (existing.data()?.isSystem === true)
      return NextResponse.json(
        { error: "Built-in roles cannot be edited." },
        { status: 409 },
      );
    const destination = snapshot.exists ? ref : db.collection("roles").doc(id);
    const before = existing.data() ?? {};
    await destination.set({
      ...before,
      ...roleFields,
      restrictAssignedCreated:
        restrictAssignedCreated ?? before.restrictAssignedCreated === true,
      key: before.key ?? id,
      isSystem: false,
      updatedAt: FieldValue.serverTimestamp(),
      updatedBy: authorization.admin.uid,
    });
    await auditAdminAction(authorization.admin, "role.updated", id, {
      beforeName: String(before.name ?? ""),
      beforePermissions: normalizePermissions(before.permissions).join(","),
      name: role.name,
      permissions: role.permissions.join(","),
    });
    void notify({
      type: "role.changed",
      referenceId: id,
      dedupeKey: `role:updated:${id}:${Date.now()}`,
      actorUid: authorization.admin.uid,
    });
    return NextResponse.json({
      role: { id, ...role, key: String(before.key ?? id), isSystem: false },
    });
  } catch (error) {
    console.error("Admin role could not be updated:", error);
    return NextResponse.json(
      { error: "The role could not be updated." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: NextRequest) {
  const authorization = await authorizeSuperadmin();
  if ("status" in authorization)
    return NextResponse.json(
      { error: authorization.error },
      { status: authorization.status },
    );
  const parsed = adminRoleIdSchema.safeParse({
    id: request.nextUrl.searchParams.get("id"),
  });
  if (!parsed.success)
    return validationErrorResponse(
      parsed.error,
      "A valid role ID is required.",
      400,
    );
  const roleId = parsed.data.id;
  try {
    const db = getFirebaseAdminFirestore();
    const ref = db.collection("roles").doc(roleId);
    const snapshot = await ref.get();
    const legacy = snapshot.exists
      ? null
      : await db.collection("adminRoles").doc(roleId).get();
    const existing = snapshot.exists ? snapshot : legacy;
    if (!existing?.exists)
      return NextResponse.json(
        { error: "That role was not found." },
        { status: 404 },
      );
    if (existing.data()?.isSystem === true)
      return NextResponse.json(
        { error: "Built-in roles cannot be deleted." },
        { status: 409 },
      );
    const users = await listAdminUsers();
    if (users.some((user) => user.roleIds.includes(roleId)))
      return NextResponse.json(
        { error: "Reassign every user from this role before deleting it." },
        { status: 409 },
      );
    await (
      snapshot.exists ? ref : db.collection("adminRoles").doc(roleId)
    ).delete();
    await auditAdminAction(authorization.admin, "role.deleted", roleId, {
      beforeName: String(existing.data()?.name ?? ""),
    });
    void notify({
      type: "role.changed",
      referenceId: roleId,
      dedupeKey: `role:deleted:${roleId}`,
      actorUid: authorization.admin.uid,
    });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("Admin role could not be deleted:", error);
    return NextResponse.json(
      { error: "The role could not be deleted." },
      { status: 500 },
    );
  }
}
