import { redirect } from "next/navigation";
import { verifyAdminSession } from "@/lib/admin-auth";
import { getAdminAccess } from "@/lib/admin-rbac";
import { NotificationCenter } from "@/components/admin/notifications/notification-center";
export default async function NotificationSettingsPage() {
  const admin = await verifyAdminSession();
  if (!admin) redirect("/admin/login");
  const access = await getAdminAccess(admin);
  if (
    !access.superadmin &&
    !access.permissions.includes("notifications.settings")
  )
    redirect("/admin");
  return (
    <main className="mx-auto max-w-6xl space-y-5 p-6">
      <h1 className="text-2xl font-bold">Notification settings</h1>
      <NotificationCenter mode="settings" />
    </main>
  );
}
