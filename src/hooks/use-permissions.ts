"use client";

import { useCallback, useEffect, useState } from "react";
import type { Permission } from "@/lib/permissions";

type PermissionState = {
  permissions: Permission[];
  loading: boolean;
  can: (permission: Permission) => boolean;
  canAny: (permissions: readonly Permission[]) => boolean;
  canAll: (permissions: readonly Permission[]) => boolean;
};

const EMPTY_PERMISSIONS: Permission[] = [];

export function usePermissions(initialPermissions: Permission[] = EMPTY_PERMISSIONS): PermissionState {
  const [permissions, setPermissions] = useState(initialPermissions);
  const [loading, setLoading] = useState(initialPermissions.length === 0);

  useEffect(() => {
    if (initialPermissions.length) {
      setPermissions(initialPermissions);
      setLoading(false);
      return;
    }
    let active = true;
    void fetch("/api/admin/me", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Permissions could not be loaded.");
        return (await response.json()) as { permissions?: Permission[] };
      })
      .then((data) => {
        if (active) setPermissions(Array.isArray(data.permissions) ? data.permissions : []);
      })
      .catch(() => {
        if (active) setPermissions([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [initialPermissions]);

  const can = useCallback((permission: Permission) => permissions.includes(permission), [permissions]);
  const canAny = useCallback((requested: readonly Permission[]) => requested.some((permission) => permissions.includes(permission)), [permissions]);
  const canAll = useCallback((requested: readonly Permission[]) => requested.every((permission) => permissions.includes(permission)), [permissions]);
  return { permissions, loading, can, canAny, canAll };
}
