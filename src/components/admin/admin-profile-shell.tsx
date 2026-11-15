import type { ComponentProps } from "react";
import { visibleAdminNavigation } from "@/config/admin-navigation";
import { AdminProfileShell as AdminProfileShellClient } from "./admin-profile-shell-client";

type AdminProfileShellProps = ComponentProps<typeof AdminProfileShellClient>;

export function AdminProfileShell(props: AdminProfileShellProps) {
  const visibleTabs = visibleAdminNavigation(props.permissions, props.superadmin);

  return <AdminProfileShellClient {...props} visibleTabs={visibleTabs} />;
}
