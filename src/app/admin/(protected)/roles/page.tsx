import { redirect } from "next/navigation";
import { AdminProfileShell } from "@/components/admin/admin-profile-shell";
import { RoleManagementPanel } from "@/components/admin/console/role-management";
import { verifyAdminSession } from "@/lib/admin-auth";
import { getAdminAccess } from "@/lib/admin-rbac";

export default async function AdminRolesPage() {
  const admin = await verifyAdminSession();
  if (!admin) redirect("/admin/session-expired");
  const access = await getAdminAccess(admin);
  if (
    !access.superadmin &&
    !access.permissions.some((permission) =>
      ["roles.view", "roles.manage", "masterData.roles.manage"].includes(
        permission,
      ),
    )
  )
    redirect("/403");
  return (
    <AdminProfileShell
      email={admin.email || "School administrator"}
      role={access.superadmin ? "Super Admin" : "Administrator"}
      permissions={access.permissions}
      superadmin={access.superadmin}
      activeSection="roles"
    >
      <main className="mx-auto max-w-[1500px] p-4 sm:p-6">
        <RoleManagementPanel
          mode="roles"
          canManage={
            access.superadmin ||
            access.permissions.includes("roles.manage") ||
            access.permissions.includes("masterData.roles.manage")
          }
        />
      </main>
    </AdminProfileShell>
  );
}
