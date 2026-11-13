import { redirect } from "next/navigation";
import { AdminProfileShell } from "@/components/admin/admin-profile-shell";
import { UsersDirectory } from "@/features/users/components/UsersDirectory";
import { verifyAdminSession } from "@/lib/admin-auth";
import { getAdminAccess } from "@/lib/admin-rbac";

export default async function AdminUsersPage() {
  const admin = await verifyAdminSession();
  if (!admin) redirect("/admin/session-expired");
  const access = await getAdminAccess(admin);
  if (
    !access.superadmin &&
    !access.permissions.some(
      (permission) =>
        permission === "users.view" || permission === "users.manage",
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
        <UsersDirectory
          canManage={
            access.superadmin || access.permissions.includes("users.manage")
          }
          isSuperadmin={access.superadmin}
        />
      </main>
    </AdminProfileShell>
  );
}
