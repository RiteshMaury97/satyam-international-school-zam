"use client";

import type { ReactNode } from "react";
import { usePermissions } from "@/hooks/use-permissions";
import type { Permission } from "@/lib/permissions";

export function Can({
  permission,
  anyOf,
  children,
  fallback = null,
}: {
  permission?: Permission;
  anyOf?: readonly Permission[];
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const access = usePermissions();
  const allowed = permission
    ? access.can(permission)
    : (anyOf?.some(access.can) ?? false);
  return allowed ? children : fallback;
}
