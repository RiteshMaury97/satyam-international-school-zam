import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminProfileShell } from "@/components/admin/admin-profile-shell";
import { RoleManagementPanel } from "@/components/admin/console/role-management";
import { verifyAdminSession } from "@/lib/admin-auth";
import { getAdminAccess } from "@/lib/admin-rbac";

export default async function AddUserPage() {
  const admin = await verifyAdminSession();
  if (!admin) redirect("/admin/login");
  const access = await getAdminAccess(admin);
  if (!access.superadmin && !access.permissions.includes("users.manage"))
    redirect("/403");
  return (
    <AdminProfileShell
      email={admin.email || "School administrator"}
      role="Super Admin"
      permissions={access.permissions}
      superadmin={access.superadmin}
      activeSection="roles"
    >
      <main className="mx-auto max-w-[1500px] space-y-6">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-0 text-xs font-bold uppercase tracking-[.16em] text-orange-700">
              Access control
            </p>
            <h1 className="mb-0 mt-1 text-3xl font-extrabold text-[#142456]">
              Add user
            </h1>
            <p className="mb-0 mt-2 text-sm text-slate-600">
              Invite a new administrator or assign access to an existing
              Firebase account.
            </p>
          </div>
          <Link
            href="/admin/roles"
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#142456] hover:border-orange-300"
          >
            Manage roles
          </Link>
        </header>
        <RoleManagementPanel mode="users" />
      </main>
    </AdminProfileShell>
  );
}
