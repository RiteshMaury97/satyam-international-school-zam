import type { Permission } from "@/lib/permissions";

/** Shared route and access metadata for the admin console's primary sections. */
export const ADMIN_NAVIGATION = [
  {
    id: "overview",
    group: "Dashboard",
    label: "Dashboard",
    href: "/admin",
    permissions: ["overview.view"],
  },
  {
    id: "submissions",
    group: "Inbox",
    label: "Submissions",
    href: "/admin/submissions",
    permissions: [
      "submissions.admission.view",
      "submissions.enquiries.view",
      "submissions.complaints.view",
      "submissions.privacy.view",
    ],
  },
  {
    id: "careers",
    group: "Inbox",
    label: "Careers",
    href: "/admin/careers",
    permissions: [
      "careers.view",
      "careers.manage",
      "careers.applications.view",
    ],
  },
  {
    id: "cbseNotices",
    group: "Website Content",
    label: "CBSE Notices",
    href: "/admin/cbse-notices",
    permissions: [
      "cbseNotices.view",
      "cbseNotices.create",
      "cbseNotices.edit",
      "cbseNotices.delete",
      "cbseNotices.publish",
    ],
  },
  {
    id: "content",
    group: "Website Content",
    label: "School Pages",
    href: "/admin/pages",
    permissions: [
      "pages.view",
      "pages.create",
      "pages.edit",
      "pages.delete",
      "pages.publish",
    ],
  },
  {
    id: "news",
    group: "Website Content",
    label: "School Notices",
    href: "/admin/news",
    permissions: ["notices.view"],
  },
  {
    id: "calendar",
    group: "Website Content",
    label: "School Calendar",
    href: "/admin/school-calendar",
    permissions: [
      "calendar.view",
      "calendar.create",
      "calendar.edit",
      "calendar.delete",
      "calendar.publish",
      "calendar.manage",
    ],
  },
  {
    id: "socialPosts",
    group: "Website Content",
    label: "Social Posts",
    href: "/admin/social-posts",
    permissions: [
      "socialPosts.view",
      "socialPosts.create",
      "socialPosts.edit",
      "socialPosts.delete",
      "socialPosts.publish",
    ],
  },
  {
    id: "academics",
    group: "Academics",
    label: "Academics",
    href: "/admin/academics/teachers",
    permissions: [
      "academics.view",
      "academics.manage",
      "academics.teachers.view",
      "academics.classes.view",
      "academics.timetables.view",
      "academics.cbseCurriculum.view",
      "academics.cbseSyllabus.view",
      "academics.modelPapers.view",
      "staff.view",
    ],
  },
  {
    id: "masterData",
    group: "Master Data",
    label: "Master Data",
    href: "/admin/master-data/classes",
    permissions: ["masterData.view", "masterData.manage"],
  },
  {
    id: "disclosure",
    group: "Website Content",
    label: "Mandatory Disclosure",
    href: "/admin/disclosure",
    permissions: ["disclosure.view", "disclosure.manage"],
  },
  {
    id: "roles",
    group: "Access Control",
    label: "Users & Roles",
    href: "/admin/users",
    permissions: [
      "users.view",
      "users.manage",
      "roles.view",
      "roles.manage",
      "masterData.roles.manage",
    ],
  },
  {
    id: "notifications",
    group: "Communication",
    label: "Notifications",
    href: "/admin/notifications",
    permissions: [
      "notifications.view",
      "notifications.settings",
      "notifications.broadcast",
    ],
  },
  {
    id: "activity",
    group: "System",
    label: "System Activity",
    href: "/admin/system-activity",
    permissions: ["activity.view"],
  },
  {
    id: "securitySettings",
    group: "System",
    label: "Security Settings",
    href: "/admin/security-settings",
    permissions: [],
    superadminOnly: true,
  },
] as const satisfies readonly {
  id: string;
  group: string;
  label: string;
  href: string;
  permissions: readonly Permission[];
  superadminOnly?: boolean;
}[];

export type AdminNavigationId = (typeof ADMIN_NAVIGATION)[number]["id"];
export type AdminNavigationItem = (typeof ADMIN_NAVIGATION)[number];
const ADMIN_NAVIGATION_GROUP_ORDER = [
  "Dashboard",
  "Inbox",
  "Academics",
  "Website Content",
  "Master Data",
  "Access Control",
  "Communication",
  "System",
] as const;

export function canSeeAdminNavigationItem(
  item: AdminNavigationItem,
  permissions: readonly string[],
  superadmin: boolean,
): boolean {
  if (item.id === "overview" || superadmin) return true;
  if ("superadminOnly" in item && item.superadminOnly) return false;
  if (
    item.id === "academics" &&
    permissions.some(
      (permission) =>
        permission.startsWith("academics.") && permission.split(".").length > 2,
    )
  )
    return true;
  return item.permissions.some((permission) =>
    permissions.includes(permission),
  );
}

export function visibleAdminNavigation(
  permissions: readonly string[],
  superadmin: boolean,
) {
  return ADMIN_NAVIGATION.filter((item) =>
    canSeeAdminNavigationItem(item, permissions, superadmin),
  ).sort(
    (left, right) =>
      ADMIN_NAVIGATION_GROUP_ORDER.indexOf(left.group as (typeof ADMIN_NAVIGATION_GROUP_ORDER)[number]) -
      ADMIN_NAVIGATION_GROUP_ORDER.indexOf(right.group as (typeof ADMIN_NAVIGATION_GROUP_ORDER)[number]),
  );
}
