import { redirect } from "next/navigation";
import { AdminProfilePanel } from "@/components/admin/admin-profile-panel";
import { AdminProfileShell } from "@/components/admin/admin-profile-shell";
import { verifyAdminSession } from "@/lib/admin-auth";
import { getAdminAccess } from "@/lib/admin-rbac";

export default async function AdminProfilePage() {
  const admin = await verifyAdminSession();
  if (!admin) redirect("/admin/login");
  const access = await getAdminAccess(admin);
  return (
    <AdminProfileShell
      email={admin.email || "School administrator"}
      role={access.superadmin ? "Super Admin" : "Administrator"}
      permissions={access.permissions}
      superadmin={access.superadmin}
    >
      <AdminProfilePanel />
    </AdminProfileShell>
  );
}
