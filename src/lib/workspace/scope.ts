import type { Query, QueryDocumentSnapshot } from "firebase-admin/firestore";

export type ScopedUser = {
  uid: string;
  permissions?: readonly string[];
  deniedPermissions?: readonly string[];
  restrictedClassB?: boolean;
};

export type AccessScope = "all" | "own" | "none";

function hasPermission(user: ScopedUser, permission: string): boolean {
  return (
    (user.permissions ?? []).includes(permission) &&
    !(user.deniedPermissions ?? []).includes(permission)
  );
}

export function getAccessScope(
  user: ScopedUser,
  permissionBase: string,
  resourceClass?: "A" | "B" | "C" | "D",
): AccessScope {
  if (resourceClass === "B" && user.restrictedClassB) {
    const hasModuleAccess = ["view", "manage", "edit", "delete"].some(
      (action) =>
        hasPermission(user, `${permissionBase}.${action}`) ||
        hasPermission(user, `${permissionBase}.${action}.own`) ||
        hasPermission(user, `${permissionBase}.${action}.all`),
    );
    return hasModuleAccess ? "own" : "none";
  }
  const all = ["view", "edit", "delete"].some((action) =>
    hasPermission(user, `${permissionBase}.${action}.all`),
  );
  if (all) return "all";
  const legacyGranted = ["view", "manage", "edit"].some((action) =>
    hasPermission(user, `${permissionBase}.${action}`),
  );
  if (legacyGranted) {
    if (resourceClass === "A") return "own";
    if (resourceClass === "B") return "all";
    if (resourceClass === "C") return "all";
  }
  const own = ["view", "edit", "delete"].some((action) =>
    hasPermission(user, `${permissionBase}.${action}.own`),
  );
  return own ? "own" : "none";
}

export function applyOwnerScope<T extends Query>(
  query: T,
  scope: AccessScope,
  uid: string,
  scopeField = "ownerUid",
): T {
  if (scope === "own") return query.where(scopeField, "==", uid) as T;
  return query;
}

export function requireScopedAccess(
  user: ScopedUser,
  permissionBase: string,
  record: Record<string, unknown>,
  scopeField = "ownerUid",
  resourceClass?: "A" | "B" | "C" | "D",
): boolean {
  const scope = getAccessScope(user, permissionBase, resourceClass);
  if (scope === "none") return false;
  if (scope === "all") return true;
  const owner = record[scopeField];
  const assigned = record.assignedToUid;
  return (
    owner === user.uid ||
    (Array.isArray(assigned) && assigned.includes(user.uid)) ||
    record.createdBy === user.uid
  );
}

export type ScopedQueryDefinition = {
  class: "A" | "B" | "C" | "D";
  permissionBase: string;
  scopeField: string;
  assignedField: string;
};

export function applyRecordScope<T extends Query>(
  query: T,
  user: ScopedUser,
  definition: ScopedQueryDefinition,
): T[] {
  const scope = getAccessScope(
    user,
    definition.permissionBase,
    definition.class,
  );
  if (scope === "all") return [query];
  if (scope === "none") return [];
  if (definition.class === "A")
    return [query.where(definition.scopeField, "==", user.uid) as T];
  if (definition.class === "B")
    return [
      query.where(definition.scopeField, "==", user.uid) as T,
      query.where("createdBy", "==", user.uid) as T,
      query.where(definition.assignedField, "array-contains", user.uid) as T,
    ];
  return [query];
}

export async function getScopedDocuments<T extends Query>(
  query: T,
  user: ScopedUser,
  definition: ScopedQueryDefinition,
): Promise<QueryDocumentSnapshot[]> {
  const queries = applyRecordScope(query, user, definition);
  const snapshots = await Promise.all(queries.map((item) => item.get()));
  const byId = new Map<string, QueryDocumentSnapshot>();
  for (const snapshot of snapshots)
    for (const doc of snapshot.docs) byId.set(doc.ref.path, doc);
  return [...byId.values()];
}
