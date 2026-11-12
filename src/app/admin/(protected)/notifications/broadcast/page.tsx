import { redirect } from "next/navigation";
import { verifyAdminSession } from "@/lib/admin-auth";
import { getAdminAccess } from "@/lib/admin-rbac";
import { NotificationCenter } from "@/components/admin/notifications/notification-center";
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
    <main className="mx-auto max-w-4xl space-y-5 p-6">
      <h1 className="text-2xl font-bold">Broadcast</h1>
      <NotificationCenter mode="broadcast" />
    </main>
  );
}
