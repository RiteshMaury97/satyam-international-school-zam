import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import {
  getFirebaseAdminAuth,
  getFirebaseAdminFirestore,
} from "@/lib/firebase-admin";
import {
  authorizeAdminPermission,
  authorizeAnyAdminPermission,
  getAdminAccess,
  hasAdminPermission,
} from "@/lib/admin-rbac";
import {
  PERMISSION_CATALOG,
  normalizePermissions,
  SYSTEM_ROLE_DEFAULTS,
  type Permission,
} from "@/lib/permissions";
import { auditAdminAction } from "@/lib/admin-audit";
import {
  roleCreateSchema,
  roleIdSchema,
  roleUpdateSchema,
} from "@/features/roles/schema";
import { notify } from "@/lib/notifications/service";
import { validationErrorResponse } from "@/lib/validation/api-errors";
import type { AdminSession } from "@/lib/admin-auth";

export const runtime = "nodejs";
type RoleRecord = {
  id: string;
  key: string;
  name: string;
  description: string;
  accountType: "admin" | "teacher" | "staff";
  isActive: boolean;
  isSystem: boolean;
  permissions: Permission[];
  restrictAssignedCreated: boolean;
  userCount: number;
};
type AccountRow = {
  uid: string;
  username: string;
  email: string;
  displayName: string;
  disabled: boolean;
  superadmin: boolean;
  roleIds: string[];
  extraPermissions: Permission[];
  deniedPermissions: Permission[];
  isActive: boolean;
  effectivePermissions: Permission[];
};

function accountType(key: string): RoleRecord["accountType"] {
  if (key === "teacher") return "teacher";
  if (["super_admin", "admin", "principal"].includes(key)) return "admin";
  return "staff";
}

async function ensureSystemRoles() {
  const db = getFirebaseAdminFirestore();
  await Promise.all(
    Object.entries(SYSTEM_ROLE_DEFAULTS).map(async ([key, role]) => {
      const ref = db.collection("roles").doc(key);
      if ((await ref.get()).exists) return;
      await ref
        .create({
          ...role,
          key,
          accountType: accountType(key),
          isActive: true,
          isSystem: true,
          restrictAssignedCreated: false,
          createdAt: FieldValue.serverTimestamp(),
        })
        .catch((error: unknown) => {
          const code =
            typeof error === "object" && error !== null && "code" in error
              ? String(error.code)
              : "";
          if (code !== "6" && code !== "already-exists") throw error;
        });
    }),
  );
}

async function listAccounts(): Promise<AccountRow[]> {
  const auth = getFirebaseAdminAuth();
  const db = getFirebaseAdminFirestore();
  const profileSnapshot = await db.collection("users").limit(2001).get();
  if (profileSnapshot.size > 2000) console.warn("Role assignment user list reached the 2000 profile cap.");
  const profiles = profileSnapshot.docs.slice(0, 2000);
  const authUsers: Awaited<ReturnType<typeof auth.getUsers>>["users"] = [];
  for (let offset = 0; offset < profiles.length; offset += 100) {
    const batch = await auth.getUsers(profiles.slice(offset, offset + 100).map((profile) => ({ uid: profile.id })));
    authUsers.push(...batch.users);
  }
  const authByUid = new Map(authUsers.map((user) => [user.uid, user]));
  return Promise.all(profiles.map(async (profileDoc) => {
      const user = authByUid.get(profileDoc.id);
      const profile = profileDoc.data();
      const roleIds = Array.isArray(profile.roleIds)
        ? profile.roleIds.filter((id): id is string => typeof id === "string")
        : [];
      const access = await getAdminAccess({
        uid: profileDoc.id,
        email: user.email,
        superadmin: false,
        roleId: null,
      });
      return {
        uid: user.uid,
        username: String(profile.username ?? ""),
        email: user?.email ?? String(profile.email ?? ""),
        displayName: user?.displayName ?? String(profile.displayName ?? profile.fullName ?? ""),
        disabled: user?.disabled ?? profile.isActive === false,
        superadmin: user?.customClaims?.superadmin === true,
        roleIds,
        extraPermissions: normalizePermissions(
          profile.extraPermissions,
        ) as Permission[],
        deniedPermissions: normalizePermissions(
          profile.deniedPermissions,
        ) as Permission[],
        isActive: profile.isActive !== false,
        effectivePermissions: access.permissions,
      };
    }));
}

async function readRoles(accounts: AccountRow[]): Promise<RoleRecord[]> {
  await ensureSystemRoles();
  const db = getFirebaseAdminFirestore();
  const [primary, legacy] = await Promise.all([
    db.collection("roles").orderBy("name").get(),
    db.collection("adminRoles").orderBy("name").get(),
  ]);
  const docs = [
    ...primary.docs,
    ...legacy.docs.filter(
      (item) => !primary.docs.some((current) => current.id === item.id),
    ),
  ];
  return docs.map((doc) => {
    const data = doc.data();
    const key = String(data.key ?? doc.id);
    return {
      id: doc.id,
      key,
      name: String(data.name ?? key),
      description: String(data.description ?? ""),
      accountType:
        data.accountType === "teacher" || data.accountType === "staff"
          ? data.accountType
          : accountType(key),
      isActive: data.isActive !== false,
      isSystem: data.isSystem === true || key in SYSTEM_ROLE_DEFAULTS,
      permissions: (key === "admin"
        ? [...new Set([
            ...normalizePermissions(data.permissions),
            ...SYSTEM_ROLE_DEFAULTS.admin.permissions,
          ])]
        : normalizePermissions(data.permissions)) as Permission[],
      restrictAssignedCreated: data.restrictAssignedCreated === true,
      userCount: accounts.filter((user) => user.roleIds.includes(doc.id))
        .length,
    };
  });
}

async function authorize(permission: Permission) {
  const result = await authorizeAdminPermission(permission);
  if ("status" in result)
    return {
      response: NextResponse.json(
        { error: result.error },
        { status: result.status },
      ),
    };
  return { admin: result.admin };
}

async function authorizeAny(permissions: readonly Permission[]) {
  const result = await authorizeAnyAdminPermission(permissions);
  if ("status" in result)
    return { response: NextResponse.json({ error: result.error }, { status: result.status }) };
  return { admin: result.admin };
}

async function allowedToGrant(
  actor: AdminSession,
  permissions: readonly Permission[],
) {
  if (actor.superadmin) return true;
  for (const permission of permissions)
    if (!(await hasAdminPermission(actor, permission))) return false;
  return true;
}

export async function GET(request: NextRequest) {
  const definitionsOnly =
    request.nextUrl.searchParams.get("definitions") === "1";
  const auth = definitionsOnly
    ? await authorizeAnyAdminPermission(["roles.view", "roles.manage", "masterData.roles.manage"])
    : await authorizeAdminPermission("users.manage");
  if ("response" in auth) return auth.response;
  try {
    const accounts = await listAccounts();
    const roles = await readRoles(accounts);
    if (definitionsOnly)
      return NextResponse.json(
        { roles, permissions: PERMISSION_CATALOG },
        { headers: { "Cache-Control": "private, no-store" } },
      );
    return NextResponse.json(
      {
        roles: roles.filter((role) => role.isActive),
        users: accounts,
        permissions: PERMISSION_CATALOG,
      },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    console.error("Role management data could not be loaded:", error);
    return NextResponse.json(
      { error: "Role management data could not be loaded." },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = await authorizeAnyAdminPermission(["roles.manage", "masterData.roles.manage"]);
  if ("response" in auth) return auth.response;
  const parsed = roleCreateSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success)
    return validationErrorResponse(
      parsed.error,
      "Check the role details.",
      400,
    );
  const input = {
    ...parsed.data,
    permissions: [...new Set(parsed.data.permissions)],
  };
  if (input.key === "super_admin")
    return NextResponse.json(
      { error: "The superadmin role is reserved." },
      { status: 409 },
    );
  if (!(await allowedToGrant(auth.admin, input.permissions)))
    return NextResponse.json(
      {
        error:
          "You cannot grant permissions that your own role does not include.",
      },
      { status: 403 },
    );
  try {
    const db = getFirebaseAdminFirestore();
    const snapshot = await db.collection("roles").get();
    if (
      snapshot.docs.some(
        (doc) =>
          String(doc.data().name ?? "")
            .trim()
            .toLocaleLowerCase() === input.name.toLocaleLowerCase(),
      ) ||
      snapshot.docs.some((doc) => doc.id === input.key)
    )
      return NextResponse.json(
        { error: "A role with that name or key already exists." },
        { status: 409 },
      );
    const ref = db.collection("roles").doc(input.key);
    await ref.create({
      ...input,
      isSystem: false,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
      createdBy: auth.admin.uid,
    });
    await auditAdminAction(auth.admin, "role.created", ref.id, {
      name: input.name,
      key: input.key,
      accountType: input.accountType,
      permissions: input.permissions.join(","),
      isActive: input.isActive,
    });
    void notify({
      type: "role.changed",
      referenceId: ref.id,
      dedupeKey: `role:created:${ref.id}`,
      actorUid: auth.admin.uid,
    });
    return NextResponse.json(
      { role: { id: ref.id, ...input, isSystem: false, userCount: 0 } },
      { status: 201 },
    );
  } catch (error) {
    console.error("Role could not be created:", error);
    return NextResponse.json(
      { error: "The role could not be created." },
      { status: 500 },
    );
  }
}

export async function PUT(request: NextRequest) {
  const auth = await authorizeAnyAdminPermission(["roles.manage", "masterData.roles.manage"]);
  if ("response" in auth) return auth.response;
  const parsed = roleUpdateSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success)
    return validationErrorResponse(
      parsed.error,
      "Check the role details.",
      400,
    );
  const input = {
    ...parsed.data,
    permissions: [...new Set(parsed.data.permissions)],
  };
  if (!(await allowedToGrant(auth.admin, input.permissions)))
    return NextResponse.json(
      {
        error:
          "You cannot grant permissions that your own role does not include.",
      },
      { status: 403 },
    );
  try {
    const db = getFirebaseAdminFirestore();
    const ref = db.collection("roles").doc(input.id);
    const primary = await ref.get();
    const legacy = primary.exists
      ? null
      : await db.collection("adminRoles").doc(input.id).get();
    const existing = primary.exists ? primary : legacy;
    if (!existing?.exists)
      return NextResponse.json({ error: "Role not found." }, { status: 404 });
    const before = existing.data() ?? {};
    const key = String(before.key ?? existing.id);
    const isSystem = before.isSystem === true || key in SYSTEM_ROLE_DEFAULTS;
    if (
      key === "super_admin" &&
      JSON.stringify(normalizePermissions(before.permissions).sort()) !==
        JSON.stringify(input.permissions.slice().sort())
    )
      return NextResponse.json(
        { error: "Superadmin permissions cannot be edited." },
        { status: 409 },
      );
    const rolesSnapshot = await db.collection("roles").get();
    if (
      rolesSnapshot.docs.some(
        (doc) =>
          doc.id !== input.id &&
          String(doc.data().name ?? "")
            .trim()
            .toLocaleLowerCase() === input.name.toLocaleLowerCase(),
      )
    )
      return NextResponse.json(
        { error: "A role with that name already exists." },
        { status: 409 },
      );
    const accounts = await listAccounts();
    const userCount = accounts.filter((user) =>
      user.roleIds.includes(input.id),
    ).length;
    if (!input.isActive && userCount)
      return NextResponse.json(
        {
          error: `This role is assigned to ${userCount} user${userCount === 1 ? "" : "s"}. Reassign them before deactivating it.`,
        },
        { status: 409 },
      );
    const { id: _id, key: _key, ...fields } = input;
    await ref.set(
      {
        ...before,
        ...fields,
        key,
        isSystem,
        updatedAt: FieldValue.serverTimestamp(),
        updatedBy: auth.admin.uid,
      },
      { merge: true },
    );
    const permissionsChanged =
      JSON.stringify(normalizePermissions(before.permissions).sort()) !==
      JSON.stringify(fields.permissions.slice().sort());
    if (permissionsChanged) {
      const affected = accounts.filter((user) =>
        user.roleIds.includes(input.id),
      );
      await Promise.all(
        affected.map(async (user) => {
          await getFirebaseAdminAuth().revokeRefreshTokens(user.uid);
          const sessions = await db
            .collection("adminSessions")
            .where("uid", "==", user.uid)
            .get();
          await Promise.all(
            sessions.docs.map((session) =>
              session.ref.set(
                {
                  revokedAt: Date.now(),
                  revokedBy: auth.admin.uid,
                  revokeReason: "role_permissions_changed",
                },
                { merge: true },
              ),
            ),
          );
        }),
      );
    }
    const action =
      before.isActive !== false && !input.isActive
        ? "role.deactivated"
        : before.isActive === false && input.isActive
          ? "role.activated"
          : "role.updated";
    await auditAdminAction(auth.admin, action, input.id, {
      beforeName: String(before.name ?? ""),
      beforeDescription: String(before.description ?? ""),
      beforeAccountType: String(before.accountType ?? accountType(key)),
      beforePermissions: normalizePermissions(before.permissions).join(","),
      beforeIsActive: before.isActive !== false,
      name: input.name,
      description: input.description,
      accountType: input.accountType,
      permissions: fields.permissions.join(","),
      isActive: input.isActive,
    });
    void notify({
      type: "role.changed",
      referenceId: input.id,
      dedupeKey: `role:updated:${input.id}:${Date.now()}`,
      actorUid: auth.admin.uid,
    });
    return NextResponse.json({ updated: true });
  } catch (error) {
    console.error("Role could not be updated:", error);
    return NextResponse.json(
      { error: "The role could not be updated." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await authorizeAnyAdminPermission(["roles.manage", "masterData.roles.manage"]);
  if ("response" in auth) return auth.response;
  const parsed = roleIdSchema.safeParse({
    id: request.nextUrl.searchParams.get("id"),
  });
  if (!parsed.success)
    return validationErrorResponse(
      parsed.error,
      "A valid role ID is required.",
      400,
    );
  try {
    const db = getFirebaseAdminFirestore();
    const ref = db.collection("roles").doc(parsed.data.id);
    const snapshot = await ref.get();
    if (!snapshot.exists)
      return NextResponse.json({ error: "Role not found." }, { status: 404 });
    const role = snapshot.data() ?? {};
    if (
      role.isSystem === true ||
      String(role.key ?? snapshot.id) in SYSTEM_ROLE_DEFAULTS
    )
      return NextResponse.json(
        { error: "Built-in roles cannot be deleted." },
        { status: 409 },
      );
    const accounts = await listAccounts();
    const userCount = accounts.filter((user) =>
      user.roleIds.includes(snapshot.id),
    ).length;
    if (userCount)
      return NextResponse.json(
        {
          error: `This role is assigned to ${userCount} user${userCount === 1 ? "" : "s"}. Reassign them before deleting it.`,
        },
        { status: 409 },
      );
    await ref.delete();
    await auditAdminAction(auth.admin, "role.deleted", snapshot.id, {
      beforeName: String(role.name ?? ""),
      beforeKey: String(role.key ?? snapshot.id),
      beforePermissions: normalizePermissions(role.permissions).join(","),
      beforeIsActive: role.isActive !== false,
    });
    void notify({
      type: "role.changed",
      referenceId: snapshot.id,
      dedupeKey: `role:deleted:${snapshot.id}`,
      actorUid: auth.admin.uid,
    });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("Role could not be deleted:", error);
    return NextResponse.json(
      { error: "The role could not be deleted." },
      { status: 500 },
    );
  }
}
