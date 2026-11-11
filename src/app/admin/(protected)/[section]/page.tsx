import { notFound, redirect } from "next/navigation";
import { AdminConsole } from "@/components/admin/admin-console";
import { getAdminAccess } from "@/lib/admin-rbac";
import { verifyAdminSession } from "@/lib/admin-auth";
import type { AdminPermission } from "@/lib/admin-permissions";
import type { Tab } from "@/components/admin/console/shared";

const sections: Record<
  string,
  { tab: Tab; permission?: AdminPermission; superadmin?: boolean }
> = {
  submissions: { tab: "submissions", permission: "submissions" },
  careers: { tab: "careers", permission: "careers" },
  "cbse-notices": { tab: "cbseNotices", permission: "cbseNotices" },
  settings: { tab: "settings", permission: "settings" },
  news: { tab: "news", permission: "calendar" },
  "calendar-notices": { tab: "calendar", permission: "calendar" },
  "school-calendar": { tab: "calendar", permission: "calendar" },
  uploads: { tab: "uploads", permission: "uploads" },
  gallery: { tab: "gallery", permission: "gallery" },
  staff: { tab: "staff", permission: "staff" },
  academics: { tab: "academics", permission: "academics" },
  "master-data": { tab: "masterData", permission: "academics" },
  roles: { tab: "roles", superadmin: true },
};

export default async function AdminSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  const config = sections[section];
  if (!config) notFound();

  const admin = await verifyAdminSession();
  if (!admin) redirect("/admin/session-expired");
  const access = await getAdminAccess(admin);
  if (config.superadmin && !access.superadmin) redirect("/403");
  if (
    config.permission &&
    !access.superadmin &&
    !access.permissions.includes(config.permission)
  )
    redirect("/403");

  return (
    <AdminConsole
      initialAdminEmail={admin.email || "School administrator"}
      initialPermissions={access.permissions}
      initialSuperadmin={access.superadmin}
      initialTab={config.tab}
      initialAcademicSection={section === "academics" ? "teachers" : undefined}
      initialMasterDataType={section === "master-data" ? "classes" : undefined}
    />
  );
}
