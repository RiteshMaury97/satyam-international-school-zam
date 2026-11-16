import { redirect } from "next/navigation";
import { verifyAdminSession } from "@/lib/admin-auth";
import { getAdminAccess } from "@/lib/admin-rbac";
import { AdminConsole } from "@/components/admin/admin-console";
import { widgetsForActor } from "@/features/dashboard/analytics";

export default async function AdminHomePage() {
  const admin = await verifyAdminSession();
  if (!admin) redirect("/admin/login");
  const access = await getAdminAccess(admin);
  const dashboardSections = await widgetsForActor(admin);
  return (
    <AdminConsole
      initialAdminEmail={admin.email || "School administrator"}
      initialDisplayName={admin.displayName}
      initialPermissions={access.permissions}
      initialSuperadmin={access.superadmin}
      initialDashboardSections={dashboardSections.map((widget) => widget.id)}
      initialRoleLabel={
        access.superadmin
          ? "Super Admin"
          : (admin.roleId || "Administrator")
              .replace(/[_-]+/g, " ")
              .replace(/\b\w/g, (letter) => letter.toUpperCase())
      }
    />
  );
}
