import "server-only";
import {
  getFirebaseAdminAuth,
  getFirebaseAdminFirestore,
} from "@/lib/firebase-admin";
import {
  ALL_ADMIN_PERMISSIONS,
  type AdminPermission,
} from "@/lib/admin-permissions";
import { verifyAdminSession, type AdminSession } from "@/lib/admin-auth";

export type AdminAuthorization =
  | { admin: AdminSession }
  | { status: 401 | 403; error: string };

export async function authorizeAdminPermission(
  permission: AdminPermission,
): Promise<AdminAuthorization> {
  const admin = await verifyAdminSession();
  if (!admin)
    return { status: 401, error: "Your administrator session has expired." };
  if (!(await hasAdminPermission(admin, permission))) {
    return { status: 403, error: "Your role does not allow this action." };
  }
  return { admin };
}

export async function authorizeSuperadmin(): Promise<AdminAuthorization> {
  const admin = await verifyAdminSession();
  if (!admin)
    return { status: 401, error: "Your administrator session has expired." };
  const claims = await getCurrentClaims(admin);
  if (claims?.superadmin !== true) {
    return {
      status: 403,
      error: "Only a superadmin can manage roles and administrators.",
    };
  }
  return { admin };
}

export async function getAdminPermissions(
  session: AdminSession,
): Promise<AdminPermission[]> {
  const access = await getAdminAccess(session);
  return access.permissions;
}

export async function getAdminAccess(session: AdminSession): Promise<{
  superadmin: boolean;
  permissions: AdminPermission[];
}> {
  const claims = await getCurrentClaims(session);
  if (claims?.superadmin === true)
    return { superadmin: true, permissions: ALL_ADMIN_PERMISSIONS };
  if (claims?.admin !== true) return { superadmin: false, permissions: [] };

  // Existing administrators retain access until a superadmin assigns them a role.
  const roleId = typeof claims.roleId === "string" ? claims.roleId : null;
  if (!roleId) return { superadmin: false, permissions: ALL_ADMIN_PERMISSIONS };

  const role = await getFirebaseAdminFirestore()
    .collection("adminRoles")
    .doc(roleId)
    .get();
  const permissions = role.data()?.permissions;
  if (!Array.isArray(permissions))
    return { superadmin: false, permissions: [] };
  return {
    superadmin: false,
    permissions: permissions.filter(
      (permission): permission is AdminPermission =>
        ALL_ADMIN_PERMISSIONS.includes(permission as AdminPermission),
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
  permission: AdminPermission,
): Promise<boolean> {
  const permissions = await getAdminPermissions(session);
  return permissions.includes(permission);
}
