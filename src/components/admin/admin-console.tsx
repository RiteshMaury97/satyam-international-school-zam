import type { ComponentProps } from "react";
import { visibleAdminNavigation } from "@/config/admin-navigation";
import { AdminConsole as AdminConsoleClient } from "./console/dashboard-client";

type AdminConsoleProps = ComponentProps<typeof AdminConsoleClient>;

export function AdminConsole(props: AdminConsoleProps) {
  const initialVisibleTabs = visibleAdminNavigation(
    props.initialPermissions,
    props.initialSuperadmin,
  );

  return <AdminConsoleClient {...props} initialVisibleTabs={initialVisibleTabs} />;
}
