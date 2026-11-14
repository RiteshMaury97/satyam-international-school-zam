import { notFound, redirect } from "next/navigation";
import { AdminConsole } from "@/components/admin/admin-console";
import { getAdminAccess } from "@/lib/admin-rbac";
import { verifyAdminSession } from "@/lib/admin-auth";
import { ALL_PERMISSIONS, type Permission } from "@/lib/permissions";
import type { Tab } from "@/components/admin/console/shared";

const sections: Record<
  string,
  { tab: Tab; permissions?: Permission[]; superadmin?: boolean }
> = {
  submissions: {
    tab: "submissions",
    permissions: [
      "submissions.admission.view",
      "submissions.enquiries.view",
      "submissions.complaints.view",
      "submissions.privacy.view",
    ],
  },
  careers: {
    tab: "careers",
    permissions: [
      "careers.view",
      "careers.manage",
      "careers.applications.view",
    ],
  },
  "cbse-notices": {
    tab: "cbseNotices",
    permissions: [
      "cbseNotices.view",
      "cbseNotices.create",
      "cbseNotices.edit",
      "cbseNotices.delete",
      "cbseNotices.publish",
    ],
  },
  pages: {
    tab: "content",
    permissions: [
      "pages.view",
      "pages.create",
      "pages.edit",
      "pages.delete",
      "pages.publish",
    ],
  },
  disclosure: {
    tab: "disclosure",
    permissions: ["disclosure.view", "disclosure.manage"],
  },
  news: { tab: "news", permissions: ["notices.view"] },
  "calendar-notices": {
    tab: "calendar",
    permissions: [
      "calendar.view",
      "calendar.create",
      "calendar.edit",
      "calendar.delete",
      "calendar.publish",
      "calendar.manage",
    ],
  },
  "school-calendar": {
    tab: "calendar",
    permissions: [
      "calendar.view",
      "calendar.create",
      "calendar.edit",
      "calendar.delete",
      "calendar.publish",
      "calendar.manage",
    ],
  },
  academics: {
    tab: "academics",
    permissions: ALL_PERMISSIONS.filter((permission) =>
      permission.startsWith("academics."),
    ),
  },
  "master-data": {
    tab: "masterData",
    permissions: ["masterData.view", "masterData.manage"],
  },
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
    config.permissions &&
    !access.superadmin &&
    !config.permissions.some((permission) =>
      access.permissions.includes(permission),
    )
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
