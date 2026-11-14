import "server-only";
import {
  getFirebaseAdminAuth,
  getFirebaseAdminFirestore,
} from "@/lib/firebase-admin";
import {
  ALL_ADMIN_PERMISSIONS,
  LEGACY_PERMISSION_MAP,
  isPermission,
  normalizePermissions,
  resolveEffectivePermissions,
  type AdminPermission,
  type LegacyAdminPermission,
  type Permission,
} from "@/lib/admin-permissions";
import { SYSTEM_ROLE_DEFAULTS } from "@/lib/permissions";
import { verifyAdminSession, type AdminSession } from "@/lib/admin-auth";

export type AdminAuthorization =
  | { admin: AdminSession }
  | { status: 401 | 403; error: string };

function addWorkspaceOwnPermission(
  permissions: Permission[],
  denied: unknown,
): Permission[] {
  const denials = normalizePermissions(denied);
  return denials.includes("workspace.view.own")
    ? permissions
    : ([...new Set([...permissions, "workspace.view.own"])] as Permission[]);
}

export async function authorizeAdminPermission(
  permission: AdminPermission | LegacyAdminPermission,
): Promise<AdminAuthorization> {
  const admin = await verifyAdminSession();
  if (!admin)
    return { status: 401, error: "Your administrator session has expired." };
  if (!(await hasAdminPermission(admin, permission))) {
    return { status: 403, error: "Your role does not allow this action." };
  }
  return { admin };
}

export async function authorizeAnyAdminPermission(
  permissions: readonly (AdminPermission | LegacyAdminPermission)[],
): Promise<AdminAuthorization> {
  const admin = await verifyAdminSession();
  if (!admin)
    return { status: 401, error: "Your administrator session has expired." };
  for (const permission of permissions) {
    if (await hasAdminPermission(admin, permission)) return { admin };
  }
  return { status: 403, error: "Your role does not allow this action." };
}

export async function authorizeAllAdminPermissions(
  permissions: readonly (AdminPermission | LegacyAdminPermission)[],
): Promise<AdminAuthorization> {
  const admin = await verifyAdminSession();
  if (!admin)
    return { status: 401, error: "Your administrator session has expired." };
  for (const permission of permissions) {
    if (!(await hasAdminPermission(admin, permission)))
      return { status: 403, error: "Your role does not allow this action." };
  }
  return { admin };
}

export async function authorizeSuperadmin(): Promise<AdminAuthorization> {
  const admin = await verifyAdminSession();
  if (!admin)
    return { status: 401, error: "Your administrator session has expired." };
  const access = await getAdminAccess(admin);
  if (!access.superadmin) {
    return {
      status: 403,
      error: "Only a superadmin can manage roles and administrators.",
    };
  }
  return { admin };
}

export async function getAdminPermissions(
  session: AdminSession,
): Promise<Permission[]> {
  return (await getAdminAccess(session)).permissions;
}

export async function getAdminScopeContext(session: AdminSession) {
  const access = await getAdminAccess(session);
  return {
    uid: session.uid,
    permissions: access.permissions,
    restrictedClassB: access.restrictedClassB,
  };
}

export async function getAdminAccess(session: AdminSession): Promise<{
  superadmin: boolean;
  permissions: Permission[];
  restrictedClassB: boolean;
}> {
  const claims = await getCurrentClaims(session);
  if (claims?.superadmin === true) {
    const authUser = await getFirebaseAdminAuth()
      .getUser(session.uid)
      .catch(() => null);
    const profile = await getFirebaseAdminFirestore()
      .collection("users")
      .doc(session.uid)
      .get();
    if (
      !authUser ||
      authUser.disabled ||
      !profile.exists ||
      profile.data()?.isActive !== true
    )
      return { superadmin: false, permissions: [], restrictedClassB: false };
    return {
      superadmin: true,
      permissions: ALL_ADMIN_PERMISSIONS as Permission[],
      restrictedClassB: false,
    };
  }
  if (claims?.admin !== true)
    return { superadmin: false, permissions: [], restrictedClassB: false };

  const authUser = await getFirebaseAdminAuth()
    .getUser(session.uid)
    .catch(() => null);
  if (!authUser || authUser.disabled)
    return { superadmin: false, permissions: [], restrictedClassB: false };
  const db = getFirebaseAdminFirestore();
  const userSnapshot = await db.collection("users").doc(session.uid).get();
  const userData = userSnapshot.data() ?? {};
  if (!userSnapshot.exists || userData.isActive !== true)
    return { superadmin: false, permissions: [], restrictedClassB: false };

  const claimRoleIds = Array.isArray(claims.roleIds)
    ? claims.roleIds.filter((id): id is string => typeof id === "string")
    : typeof claims.roleId === "string"
      ? [claims.roleId]
      : [];
  const profileRoleIds = Array.isArray(userData.roleIds)
    ? userData.roleIds.filter((id): id is string => typeof id === "string")
    : [];
  const roleIds = profileRoleIds.length ? profileRoleIds : claimRoleIds;
  // Admin claims establish account eligibility, not application permissions.
  // Every non-superadmin must have an explicitly assigned role or grant.
  if (!roleIds.length) {
    return {
      superadmin: false,
      restrictedClassB: false,
      permissions: addWorkspaceOwnPermission(
        resolveEffectivePermissions(
          [],
          userData.extraPermissions,
          userData.deniedPermissions,
        ),
        userData.deniedPermissions,
      ),
    };
  }

  const roles = await Promise.all(
    roleIds.map(async (id) => {
      const current = await db.collection("roles").doc(id).get();
      if (current.exists) return current.data();
      const legacy = await db.collection("adminRoles").doc(id).get();
      return legacy.exists ? legacy.data() : undefined;
    }),
  );
  const restrictedClassB =
    roles.length > 0 &&
    roles.every((role) => role?.restrictAssignedCreated === true);
  return {
    superadmin: false,
    restrictedClassB,
    permissions: addWorkspaceOwnPermission(
      resolveEffectivePermissions(
        roles.map((role, index) => {
          if (
            roleIds[index] === "principal" ||
            roleIds[index] === "academic_coordinator"
          ) {
            return [
              ...new Set([
                ...normalizePermissions(role?.permissions),
                "certificatePortal.view" as Permission,
              ]),
            ];
          }
          if (roleIds[index] !== "admin" || !role) return role?.permissions;
          return [
            ...new Set([
              ...normalizePermissions(role.permissions),
              ...SYSTEM_ROLE_DEFAULTS.admin.permissions,
            ]),
          ];
        }),
        userData.extraPermissions,
        userData.deniedPermissions,
      ),
      userData.deniedPermissions,
    ),
  };
}

async function getCurrentClaims(
  session: AdminSession,
): Promise<Record<string, unknown> | null> {
  try {
    const user = await getFirebaseAdminAuth().getUser(session.uid);
    return user.customClaims ?? {};
  } catch {
    return null;
  }
}

export async function hasAdminPermission(
  session: AdminSession,
  permission: AdminPermission | LegacyAdminPermission,
): Promise<boolean> {
  const permissions = await getAdminPermissions(session);
  if (isPermission(permission)) return permissions.includes(permission);
  const required = LEGACY_PERMISSION_MAP[permission];
  return Boolean(required?.every((item) => permissions.includes(item)));
}

export async function requirePermission(
  permission: Permission,
): Promise<AdminAuthorization> {
  return authorizeAdminPermission(permission);
}
