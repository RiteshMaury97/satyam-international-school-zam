import { redirect } from "next/navigation";
import { verifyAdminSession } from "@/lib/admin-auth";
import { getAdminAccess } from "@/lib/admin-rbac";
import { BookingsConsole } from "@/features/admin/bookings/bookings-console";
import { AdminProfileShell } from "@/components/admin/admin-profile-shell";
import type { Permission } from "@/lib/permissions";

export default async function BookingsPage() {
  const session = await verifyAdminSession();
  if (!session) redirect("/admin/session-expired");
  const access = await getAdminAccess(session);
  if (
    !access.superadmin &&
    !(
      [
        "bookings.view",
        "bookingHosts.view",
        "bookingSettings.view",
      ] as Permission[]
    ).some((permission) => access.permissions.includes(permission))
  )
    redirect("/403");
  return (
    <AdminProfileShell
      email={session.email || "School administrator"}
      role={session.roleId || "administrator"}
      permissions={access.permissions}
      superadmin={access.superadmin}
    >
      <BookingsConsole permissions={access.permissions} />
    </AdminProfileShell>
  );
}
