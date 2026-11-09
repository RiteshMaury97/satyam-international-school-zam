import Link from "next/link";
import { redirect } from "next/navigation";
import { RoleManagementPanel } from "@/components/admin/console/role-management";
import { AdminProfileShell } from "@/components/admin/admin-profile-shell";
import { verifyAdminSession } from "@/lib/admin-auth";
import { getAdminAccess } from "@/lib/admin-rbac";

export default async function AdminUsersPage() {
  const admin = await verifyAdminSession();
  if (!admin) redirect("/admin/login");
  const access = await getAdminAccess(admin);
  if (!access.superadmin) redirect("/403");
  return (
    <AdminProfileShell
      email={admin.email || "School administrator"}
      role="Super Admin"
      permissions={access.permissions}
      superadmin={access.superadmin}
      activeSection="roles"
    >
      <main className="mx-auto max-w-[1500px] space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Link
              href="/admin"
              className="text-sm font-semibold text-slate-600 hover:text-orange-700"
            >
              ← Admin dashboard
            </Link>
            <p className="mb-0 mt-5 text-xs font-bold uppercase tracking-[.16em] text-orange-700">
              Superadmin
            </p>
            <h1 className="mb-0 mt-1 text-3xl font-extrabold text-[#142456]">
              Users, roles &amp; permissions
            </h1>
            <p className="mb-0 mt-2 text-sm text-slate-600">
              Create administrator accounts, invite them by email, and assign
              section permissions.
            </p>
          </div>
          <Link
            href="/admin/profile"
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#142456] hover:border-orange-300"
          >
            My profile
          </Link>
        </div>
        <RoleManagementPanel />
      </main>
    </AdminProfileShell>
  );
}
