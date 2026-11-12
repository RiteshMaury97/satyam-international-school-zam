import { redirect } from "next/navigation";
import { verifyAdminSession } from "@/lib/admin-auth";
import { getAdminAccess } from "@/lib/admin-rbac";
import { AdminConsole } from "@/components/admin/admin-console";
export default async function NotificationBroadcastPage() {
  const admin = await verifyAdminSession();
  if (!admin) redirect("/admin/login");
  const access = await getAdminAccess(admin);
  if (
    !access.superadmin &&
    !access.permissions.includes("notifications.broadcast")
  )
    redirect("/admin");
  return (
    <AdminConsole
      initialAdminEmail={admin.email || "School administrator"}
      initialPermissions={access.permissions}
      initialSuperadmin={access.superadmin}
      initialTab="notifications"
      initialNotificationMode="broadcast"
    />
  );
}
