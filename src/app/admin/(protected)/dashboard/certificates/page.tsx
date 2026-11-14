import { redirect } from "next/navigation";
import { AdminProfileShell } from "@/components/admin/admin-profile-shell";
import { CertificatePortalAnalytics } from "@/features/certificate-portal/CertificatePortalAnalytics";
import { hasCertificatePortalCredentials } from "@/lib/certificate-portal/firebase";
import { verifyAdminSession } from "@/lib/admin-auth";
import { getAdminAccess } from "@/lib/admin-rbac";

export default async function CertificatePortalDashboardPage() {
  const admin = await verifyAdminSession();
  if (!admin) redirect("/admin/session-expired");
  const access = await getAdminAccess(admin);
  if (!access.permissions.includes("certificatePortal.view")) redirect("/403");
  if (!hasCertificatePortalCredentials() && !access.superadmin)
    redirect("/403");

  return (
    <AdminProfileShell
      email={admin.email || "School administrator"}
      role={access.superadmin ? "Super Admin" : "Administrator"}
      permissions={access.permissions}
      superadmin={access.superadmin}
      activeSection="roles"
    >
      <main className="mx-auto max-w-[1500px] p-4 sm:p-6">
        <CertificatePortalAnalytics variant="full" />
      </main>
    </AdminProfileShell>
  );
}
