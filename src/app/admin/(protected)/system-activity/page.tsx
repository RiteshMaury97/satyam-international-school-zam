import { redirect } from "next/navigation";
import { verifyAdminSession } from "@/lib/admin-auth";
import { getAdminAccess } from "@/lib/admin-rbac";
import { SystemActivity } from "@/components/admin/system-activity";
export default async function SystemActivityPage() {
  const admin = await verifyAdminSession();
  if (!admin) redirect("/admin/session-expired");
  const access = await getAdminAccess(admin);
  if (!access.superadmin) redirect("/admin");
  return <SystemActivity />;
}
