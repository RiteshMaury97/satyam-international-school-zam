export const ADMIN_PERMISSION_CATALOG = [
  {
    id: "overview",
    label: "Overview",
    description: "View dashboard totals and recent activity.",
  },
  {
    id: "submissions",
    label: "Submissions",
    description: "Review enquiries and complaints, and update their status.",
  },
  {
    id: "careers",
    label: "Careers",
    description: "Manage vacancies, applications, interviews, and recruitment records.",
  },
  {
    id: "cbseNotices",
    label: "CBSE notices",
    description: "Manage imported CBSE notices, categories, and publication status.",
  },
  {
    id: "pages",
    label: "Pages",
    description: "Create and edit school website pages.",
  },
  {
    id: "settings",
    label: "Settings",
    description: "Manage school contact and site settings.",
  },
  { id: "news", label: "News", description: "Publish and manage school news." },
  {
    id: "calendar",
    label: "Calendar & notices",
    description:
      "Manage academic calendar events, holidays, and school notices.",
  },
  {
    id: "uploads",
    label: "Uploads",
    description: "Upload school images and media.",
  },
  {
    id: "gallery",
    label: "Gallery",
    description: "Manage gallery albums and photos.",
  },
  {
    id: "staff",
    label: "Staff",
    description: "Manage staff directory entries.",
  },
  {
    id: "academics",
    label: "Academics",
    description: "Manage teachers, subjects, classes and timetables.",
  },
  {
    id: "disclosure",
    label: "Disclosure",
    description: "Manage mandatory public disclosure details.",
  },
] as const;

export type AdminPermission = (typeof ADMIN_PERMISSION_CATALOG)[number]["id"];

export function isAdminPermission(value: unknown): value is AdminPermission {
  return (
    typeof value === "string" &&
    ADMIN_PERMISSION_CATALOG.some((item) => item.id === value)
  );
}

export const ALL_ADMIN_PERMISSIONS: AdminPermission[] =
  ADMIN_PERMISSION_CATALOG.map((item) => item.id);
