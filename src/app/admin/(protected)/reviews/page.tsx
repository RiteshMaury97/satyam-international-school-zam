import { redirect } from "next/navigation";
import { AdminReviewModeration } from "@/components/admin/admin-review-moderation";
import { AdminProfileShell } from "@/components/admin/admin-profile-shell";
import { getAdminAccess } from "@/lib/admin-rbac";
import { verifyAdminSession } from "@/lib/admin-auth";

export default async function AdminReviewsPage() {
  const admin = await verifyAdminSession();
  if (!admin) redirect("/admin/session-expired");
  const access = await getAdminAccess(admin);
  if (
    !access.superadmin &&
    !access.permissions.includes("submissions.enquiries.view")
  )
    redirect("/403");
  return (
    <AdminProfileShell
      email={admin.email || "School administrator"}
      role={admin.roleId || "administrator"}
      permissions={access.permissions}
      superadmin={access.superadmin}
    >
      <AdminReviewModeration
        canModerate={
          access.superadmin ||
          access.permissions.includes("submissions.enquiries.manage")
        }
      />
    </AdminProfileShell>
  );
}
