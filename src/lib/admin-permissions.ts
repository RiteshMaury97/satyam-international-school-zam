import {
  ALL_PERMISSIONS,
  LEGACY_PERMISSION_MAP,
  PERMISSION_CATALOG,
  isPermission,
  normalizePermissions,
  resolveEffectivePermissions,
  type Permission,
} from "@/lib/permissions";

export { ALL_PERMISSIONS, LEGACY_PERMISSION_MAP, PERMISSION_CATALOG, isPermission, normalizePermissions, resolveEffectivePermissions };
export type { Permission };

export type LegacyAdminPermission = keyof typeof LEGACY_PERMISSION_MAP;
export type AdminPermission = Permission;

export const ADMIN_PERMISSION_CATALOG = PERMISSION_CATALOG;
export const ALL_ADMIN_PERMISSIONS: AdminPermission[] = [...ALL_PERMISSIONS];

export function isAdminPermission(value: unknown): value is AdminPermission {
  return isPermission(value);
}
