import type { Permission } from "@/lib/permissions";

export type DashboardSectionId =
  | "admissions"
  | "enquiries"
  | "careers"
  | "bookings"
  | "academics"
  | "content"
  | "users"
  | "security"
  | "privacy"
  | "my-workspace"
  | "certificates";

export type AnalyticsSource = {
  collection: string;
  permission: Permission;
  label: string;
};

export type DashboardWidget = {
  id: DashboardSectionId;
  title: string;
  description: string;
  size: "standard" | "wide";
  dataLoader: "firestore-aggregates" | "certificate-portal";
  href: string;
  requiredPermissions: readonly Permission[];
  match: "any" | "all";
  sources: readonly AnalyticsSource[];
  cacheSeconds: number;
};

const WIDGET_DEFINITIONS = [
  {
    id: "admissions",
    title: "Admissions",
    description: "Admission applications and follow-up",
    requiredPermissions: ["submissions.admission.view"],
    match: "any",
    sources: [
      {
        collection: "admissionEnquiries",
        permission: "submissions.admission.view",
        label: "Admissions",
      },
    ],
    cacheSeconds: 90,
  },
  {
    id: "enquiries",
    title: "Enquiries & complaints",
    description: "Enquiry and resolution workload",
    requiredPermissions: [
      "submissions.enquiries.view",
      "submissions.complaints.view",
    ],
    match: "any",
    sources: [
      {
        collection: "generalEnquiries",
        permission: "submissions.enquiries.view",
        label: "Enquiries",
      },
      {
        collection: "parentComplaints",
        permission: "submissions.complaints.view",
        label: "Parent complaints",
      },
      {
        collection: "studentComplaints",
        permission: "submissions.complaints.view",
        label: "Student complaints",
      },
    ],
    cacheSeconds: 90,
  },
  {
    id: "careers",
    title: "Careers",
    description: "Openings and applications",
    requiredPermissions: ["careers.view", "careers.applications.view"],
    match: "any",
    sources: [
      {
        collection: "careerApplications",
        permission: "careers.applications.view",
        label: "Applications",
      },
      {
        collection: "careerJobs",
        permission: "careers.view",
        label: "Openings",
      },
    ],
    cacheSeconds: 120,
  },
  {
    id: "bookings",
    title: "Appointment bookings",
    description: "Requests and upcoming meetings",
    requiredPermissions: ["bookings.view"],
    match: "any",
    sources: [
      {
        collection: "bookings",
        permission: "bookings.view",
        label: "Bookings",
      },
    ],
    cacheSeconds: 60,
  },
  {
    id: "academics",
    title: "Academics",
    description: "Teacher, class, subject and timetable coverage",
    requiredPermissions: [
      "academics.view",
      "staff.view",
      "academics.timetables.view",
    ],
    match: "any",
    sources: [
      { collection: "teachers", permission: "staff.view", label: "Teachers" },
      { collection: "classes", permission: "academics.view", label: "Classes" },
      {
        collection: "subjects",
        permission: "academics.view",
        label: "Subjects",
      },
      {
        collection: "timetables",
        permission: "academics.timetables.view",
        label: "Timetable entries",
      },
    ],
    cacheSeconds: 180,
  },
  {
    id: "content",
    title: "Content",
    description: "Published and draft school content",
    requiredPermissions: [
      "pages.view",
      "notices.view",
      "cbseNotices.view",
      "gallery.view",
      "socialPosts.view",
      "calendar.view",
    ],
    match: "any",
    sources: [
      { collection: "pages", permission: "pages.view", label: "Pages" },
      { collection: "news", permission: "notices.view", label: "Notices" },
      {
        collection: "cbse_notices",
        permission: "cbseNotices.view",
        label: "CBSE notices",
      },
      {
        collection: "galleryPhotos",
        permission: "gallery.view",
        label: "Gallery Photos",
      },
      {
        collection: "galleryAlbums",
        permission: "gallery.view",
        label: "Albums",
      },
      {
        collection: "mediaAssets",
        permission: "uploads.view",
        label: "Video Media",
      },
      {
        collection: "socialPosts",
        permission: "socialPosts.view",
        label: "Social posts",
      },
      {
        collection: "calendarEvents",
        permission: "calendar.view",
        label: "Calendar events",
      },
    ],
    cacheSeconds: 120,
  },
  {
    id: "users",
    title: "Users & access",
    description: "Account status and role coverage",
    requiredPermissions: ["users.view"],
    match: "any",
    sources: [
      { collection: "users", permission: "users.view", label: "User accounts" },
      { collection: "roles", permission: "roles.view", label: "Roles" },
      {
        collection: "activityLogs",
        permission: "activity.view",
        label: "Access activity",
      },
    ],
    cacheSeconds: 90,
  },
  {
    id: "security",
    title: "Security & Activity",
    description: "Sign-in, session and audit signals",
    requiredPermissions: ["activity.view"],
    match: "any",
    sources: [
      {
        collection: "activityLogs",
        permission: "activity.view",
        label: "Activity events",
      },
      {
        collection: "adminAuditLogs",
        permission: "activity.view",
        label: "Audit events",
      },
      {
        collection: "adminSessions",
        permission: "activity.view",
        label: "Admin sessions",
      },
    ],
    cacheSeconds: 60,
  },
  {
    id: "privacy",
    title: "Privacy requests",
    description: "Privacy requests and response deadlines",
    requiredPermissions: ["submissions.privacy.view"],
    match: "any",
    sources: [
      {
        collection: "privacyRequests",
        permission: "submissions.privacy.view",
        label: "Privacy requests",
      },
      {
        collection: "careerApplications",
        permission: "submissions.privacy.view",
        label: "Consent records",
      },
    ],
    cacheSeconds: 90,
  },
  {
    id: "my-workspace",
    title: "My workspace",
    description: "Your teaching schedule and assigned work",
    requiredPermissions: ["workspace.view.own"],
    match: "any",
    sources: [
      {
        collection: "timetables",
        permission: "workspace.view.own",
        label: "My timetable",
      },
      {
        collection: "userNotifications",
        permission: "workspace.view.own",
        label: "Notifications",
      },
      {
        collection: "calendarEvents",
        permission: "workspace.view.own",
        label: "School events",
      },
    ],
    cacheSeconds: 60,
  },
  {
    id: "certificates",
    title: "Certificate portal",
    description: "Read-only certificate portal analytics",
    requiredPermissions: ["certificatePortal.view"],
    match: "any",
    sources: [],
    cacheSeconds: 300,
  },
] as const satisfies readonly Omit<
  DashboardWidget,
  "size" | "dataLoader" | "href"
>[];

export const DASHBOARD_WIDGETS: readonly DashboardWidget[] =
  WIDGET_DEFINITIONS.map((widget) => ({
    ...widget,
    size:
      widget.id === "admissions" || widget.id === "academics"
        ? "wide"
        : "standard",
    dataLoader:
      widget.id === "certificates"
        ? "certificate-portal"
        : "firestore-aggregates",
    href:
      widget.id === "privacy"
        ? "/admin/submissions/privacy-requests"
        : widget.id === "bookings"
          ? "/admin/bookings"
          : `/admin/dashboard/${widget.id}`,
  }));

export const ROLE_WIDGET_PRESETS = {
  super_admin: [
    "admissions",
    "enquiries",
    "careers",
    "bookings",
    "academics",
    "content",
    "users",
    "security",
    "privacy",
  ],
  admin: [
    "admissions",
    "enquiries",
    "careers",
    "bookings",
    "academics",
    "content",
    "users",
    "security",
    "privacy",
    "certificates",
  ],
  principal: [
    "admissions",
    "enquiries",
    "academics",
    "content",
    "certificates",
    "bookings",
  ],
  admissions_officer: ["admissions", "enquiries"],
  front_office: ["enquiries", "admissions", "bookings"],
  academic_coordinator: ["academics", "certificates"],
  hr_manager: ["careers", "academics"],
  content_editor: ["content"],
  data_privacy_officer: ["privacy"],
  teacher: ["my-workspace"],
  meeting_host: ["bookings"],
} as const satisfies Record<string, readonly DashboardSectionId[]>;

export function canViewWidget(
  widget: DashboardWidget,
  permissions: readonly string[],
): boolean {
  return widget.match === "all"
    ? widget.requiredPermissions.every((permission) =>
        permissions.includes(permission),
      )
    : widget.requiredPermissions.some((permission) =>
        permissions.includes(permission),
      );
}

export function permittedWidgets(
  permissions: readonly string[],
): DashboardWidget[] {
  return DASHBOARD_WIDGETS.filter((widget) =>
    canViewWidget(widget, permissions),
  );
}

export function sourceIsPermitted(
  source: AnalyticsSource,
  permissions: readonly string[],
): boolean {
  return permissions.includes(source.permission);
}
