import { redirect } from "next/navigation";
import { verifyAdminSession } from "@/lib/admin-auth";
import { getAdminAccess } from "@/lib/admin-rbac";
import { SecuritySettings } from "@/components/admin/security-settings";
export default async function SecuritySettingsPage() {
  const admin = await verifyAdminSession();
  if (!admin) redirect("/admin/session-expired");
  const access = await getAdminAccess(admin);
  if (!access.superadmin) redirect("/admin");
  return (
    <main className="space-y-4">
      <header>
        <h1 className="text-2xl font-bold">Security settings</h1>
        <p className="text-sm text-slate-600">
          Set administrator session, OTP and activity retention policies.
        </p>
      </header>
      <SecuritySettings />
    </main>
  );
}
