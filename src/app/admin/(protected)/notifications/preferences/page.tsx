import { redirect } from "next/navigation";
import { verifyAdminSession } from "@/lib/admin-auth";
import { getAdminAccess } from "@/lib/admin-rbac";
import { NotificationCenter } from "@/components/admin/notifications/notification-center";
export default async function NotificationPreferencesPage() {
  const admin = await verifyAdminSession();
  if (!admin) redirect("/admin/login");
  const access = await getAdminAccess(admin);
  if (!access.superadmin && !access.permissions.includes("notifications.view"))
    redirect("/admin");
  return (
    <main className="mx-auto max-w-4xl space-y-5 p-6">
      <h1 className="text-2xl font-bold">Notification preferences</h1>
      <NotificationCenter mode="preferences" />
    </main>
  );
}
