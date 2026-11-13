import { redirect } from "next/navigation";
import { AdminProfileShell } from "@/components/admin/admin-profile-shell";
import { AnalyticsSection } from "@/features/dashboard/components/AnalyticsSection";
import {
  exportableSourceLabels,
  widgetsForActor,
} from "@/features/dashboard/analytics";
import { verifyAdminSession } from "@/lib/admin-auth";
import { getAdminAccess } from "@/lib/admin-rbac";

export default async function AnalyticsSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const admin = await verifyAdminSession();
  if (!admin) redirect("/admin/session-expired");
  const { section } = await params;
  const access = await getAdminAccess(admin);
  const sections = await widgetsForActor(admin, access);
  const widget = sections.find((item) => item.id === section);
  if (!widget) redirect("/403");
  const canExport =
    (await exportableSourceLabels(admin, widget, access)).length > 0;
  return (
    <AdminProfileShell
      email={admin.email || "School administrator"}
      role={access.superadmin ? "Super Admin" : "Administrator"}
      permissions={access.permissions}
      superadmin={access.superadmin}
      activeSection="roles"
    >
      <AnalyticsSection
        section={widget.id}
        canExport={canExport}
        sections={sections.map(({ id, title }) => ({ id, title }))}
      />
    </AdminProfileShell>
  );
}
