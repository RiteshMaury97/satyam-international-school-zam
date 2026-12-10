export const PERMISSIONS = {
  workspace: {
    viewOwn: "workspace.view.own",
    viewAll: "workspace.viewAll",
    manageAll: "workspace.manageAll",
  },
  overview: { view: "overview.view" },
  certificatePortal: { view: "certificatePortal.view" },
  submissions: {
    admission: {
      view: "submissions.admission.view",
      manage: "submissions.admission.manage",
      export: "submissions.admission.export",
    },
    enquiries: {
      view: "submissions.enquiries.view",
      manage: "submissions.enquiries.manage",
      export: "submissions.enquiries.export",
    },
    complaints: {
      view: "submissions.complaints.view",
      assign: "submissions.complaints.assign",
      resolve: "submissions.complaints.resolve",
      export: "submissions.complaints.export",
    },
    privacy: {
      view: "submissions.privacy.view",
      resolve: "submissions.privacy.resolve",
      export: "submissions.privacy.export",
    },
  },
  careers: {
    view: "careers.view",
    reportsView: "careers.reports.view",
    applicationsExport: "careers.applications.export",
    manage: "careers.manage",
    applicationsView: "careers.applications.view",
  },
  bookings: {
    view: "bookings.view",
    respond: "bookings.respond",
    respondOwn: "bookings.respond.own",
    assign: "bookings.assign",
    cancel: "bookings.cancel",
    export: "bookings.export",
    manage: "bookings.manage",
  },
  bookingHosts: { view: "bookingHosts.view", manage: "bookingHosts.manage" },
  bookingSettings: {
    view: "bookingSettings.view",
    manage: "bookingSettings.manage",
  },
  cbseNotices: {
    view: "cbseNotices.view",
    create: "cbseNotices.create",
    edit: "cbseNotices.edit",
    delete: "cbseNotices.delete",
    publish: "cbseNotices.publish",
  },
  pages: { view: "pages.view" },
  notices: {
    view: "notices.view",
    create: "notices.create",
    edit: "notices.edit",
    delete: "notices.delete",
    publish: "notices.publish",
  },
  calendar: {
    view: "calendar.view",
    create: "calendar.create",
    edit: "calendar.edit",
    delete: "calendar.delete",
    publish: "calendar.publish",
    manage: "calendar.manage",
  },
  uploads: { view: "uploads.view", manage: "uploads.manage" },
  gallery: {
    view: "gallery.view",
    create: "gallery.create",
    edit: "gallery.edit",
    delete: "gallery.delete",
    publish: "gallery.publish",
    manage: "gallery.manage",
  },
  socialPosts: {
    view: "socialPosts.view",
    create: "socialPosts.create",
    edit: "socialPosts.edit",
    delete: "socialPosts.delete",
    publish: "socialPosts.publish",
  },
  staff: { view: "staff.view", manage: "staff.manage" },
  academics: {
    view: "academics.view",
    manage: "academics.manage",
    teachers: {
      view: "academics.teachers.view",
      create: "academics.teachers.create",
      edit: "academics.teachers.edit",
      delete: "academics.teachers.delete",
      manage: "academics.teachers.manage",
    },
    subjects: {
      view: "academics.subjects.view",
      create: "academics.subjects.create",
      edit: "academics.subjects.edit",
      delete: "academics.subjects.delete",
      manage: "academics.subjects.manage",
    },
    classes: {
      view: "academics.classes.view",
      create: "academics.classes.create",
      edit: "academics.classes.edit",
      delete: "academics.classes.delete",
      manage: "academics.classes.manage",
    },
    timetables: {
      view: "academics.timetables.view",
      create: "academics.timetables.create",
      edit: "academics.timetables.edit",
      delete: "academics.timetables.delete",
      manage: "academics.timetables.manage",
    },
    cbseCurriculum: {
      view: "academics.cbseCurriculum.view",
      create: "academics.cbseCurriculum.create",
      edit: "academics.cbseCurriculum.edit",
      delete: "academics.cbseCurriculum.delete",
      publish: "academics.cbseCurriculum.publish",
      manage: "academics.cbseCurriculum.manage",
    },
    cbseSyllabus: {
      view: "academics.cbseSyllabus.view",
      create: "academics.cbseSyllabus.create",
      edit: "academics.cbseSyllabus.edit",
      delete: "academics.cbseSyllabus.delete",
      publish: "academics.cbseSyllabus.publish",
      manage: "academics.cbseSyllabus.manage",
    },
    modelPapers: {
      view: "academics.modelPapers.view",
      create: "academics.modelPapers.create",
      edit: "academics.modelPapers.edit",
      delete: "academics.modelPapers.delete",
      publish: "academics.modelPapers.publish",
      manage: "academics.modelPapers.manage",
    },
  },
  masterData: {
    view: "masterData.view",
    manage: "masterData.manage",
    roles: { manage: "masterData.roles.manage" },
  },
  users: { view: "users.view", manage: "users.manage" },
  roles: { view: "roles.view", manage: "roles.manage", assign: "roles.assign" },
  notifications: {
    view: "notifications.view",
    manage: "notifications.manage",
    broadcast: "notifications.broadcast",
    settings: "notifications.settings",
  },
  activity: { view: "activity.view", export: "activity.export" },
} as const;

type PermissionValue<T> = T extends string
  ? T
  : T extends object
    ? PermissionValue<T[keyof T]>
    : never;
type ScopePermission =
  `${string}.${"view" | "edit" | "delete"}.${"own" | "all"}`;
export type Permission = PermissionValue<typeof PERMISSIONS> | ScopePermission;

export type PermissionDefinition = {
  id: Permission;
  module: string;
  action: string;
  label: string;
  description: string;
};

function permissionIds(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (typeof value !== "object" || value === null) return [];
  return Object.values(value).flatMap(permissionIds);
}

function humanize(value: string): string {
  return value
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[._]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

const legacyPermissionIds = permissionIds(PERMISSIONS);
const scopeModuleBases = [
  ...new Set(
    legacyPermissionIds
      .filter((id) => !id.startsWith("workspace.") && id.split(".").length >= 2)
      .map((id) => id.split(".").slice(0, -1).join(".")),
  ),
];
const scopePermissionIds = scopeModuleBases.flatMap((module) =>
  ["view", "edit", "delete"].flatMap((action) => [
    `${module}.${action}.own`,
    `${module}.${action}.all`,
  ]),
);
export const ALL_PERMISSIONS = [
  ...new Set([...legacyPermissionIds, ...scopePermissionIds]),
] as Permission[];
export const OWN_SCOPE_PERMISSIONS = [
  ...scopePermissionIds.filter((id) => id.endsWith(".own")),
  "workspace.view.own",
] as Permission[];
export const PERMISSION_CATALOG: PermissionDefinition[] = ALL_PERMISSIONS.map(
  (id) => {
    const parts = id.split(".");
    const action = parts.pop() || "view";
    const moduleName = parts.join(".");
    return {
      id,
      module: moduleName,
      action,
      label: `${humanize(moduleName)} · ${humanize(action)}`,
      description: `Allows ${action} access to ${humanize(moduleName)}.`,
    };
  },
);

export const SYSTEM_ROLE_KEYS = [
  "super_admin",
  "admin",
  "principal",
  "admissions_officer",
  "front_office",
  "academic_coordinator",
  "hr_manager",
  "content_editor",
  "teacher",
  "data_privacy_officer",
  "meeting_host",
] as const;
export type SystemRoleKey = (typeof SYSTEM_ROLE_KEYS)[number];

export const SYSTEM_ROLE_DEFAULTS: Record<
  SystemRoleKey,
  { name: string; description: string; permissions: Permission[] }
> = {
  super_admin: {
    name: "Super Admin",
    description: "Full access to all admin modules and permissions.",
    permissions: ALL_PERMISSIONS,
  },
  admin: {
    name: "Admin",
    description:
      "Manage school operations, excluding super-admin role controls.",
    permissions: ALL_PERMISSIONS.filter(
      (permission) =>
        !permission.startsWith("roles.") &&
        !permission.startsWith("notifications.settings") &&
        !permission.startsWith("activity.") &&
        permission !== "workspace.manageAll",
    ).concat([
      "masterData.roles.manage",
      "users.view",
      "users.manage",
      "activity.view",
    ]),
  },
  principal: {
    name: "Principal",
    description: "Review school operations and academic activity.",
    permissions: [
      "overview.view",
      "certificatePortal.view",
      "submissions.admission.view",
      "submissions.complaints.view",
      "submissions.complaints.resolve",
      "careers.view",
      "careers.reports.view",
      "careers.applications.export",
      "cbseNotices.view",
      "notices.view",
      "calendar.view",
      "gallery.view",
      "staff.view",
      "academics.view",
      "academics.timetables.view",
      "academics.cbseCurriculum.view",
      "academics.cbseSyllabus.view",
      "academics.modelPapers.view",
      "notifications.view",
      ...OWN_SCOPE_PERMISSIONS,
    ],
  },
  admissions_officer: {
    name: "Admissions Officer",
    description: "Manage admission applications.",
    permissions: [
      "overview.view",
      "submissions.admission.view",
      "submissions.admission.manage",
      "submissions.admission.export",
      "notifications.view",
      ...OWN_SCOPE_PERMISSIONS,
    ],
  },
  front_office: {
    name: "Front Office",
    description: "Manage enquiries and complaints.",
    permissions: [
      "overview.view",
      "submissions.enquiries.view",
      "submissions.enquiries.manage",
      "submissions.complaints.view",
      "submissions.complaints.resolve",
      "notifications.view",
      ...OWN_SCOPE_PERMISSIONS,
    ],
  },
  academic_coordinator: {
    name: "Academic Coordinator",
    description: "Manage academic records and timetables.",
    permissions: [
      "overview.view",
      "certificatePortal.view",
      "academics.view",
      "academics.manage",
      "masterData.view",
      "masterData.manage",
      "notifications.view",
      ...OWN_SCOPE_PERMISSIONS,
    ],
  },
  hr_manager: {
    name: "HR Manager",
    description: "Manage careers and staff records.",
    permissions: [
      "overview.view",
      "careers.view",
      "careers.manage",
      "careers.applications.view",
      "careers.applications.export",
      "careers.reports.view",
      "staff.view",
      "staff.manage",
      "notifications.view",
      ...OWN_SCOPE_PERMISSIONS,
    ],
  },
  content_editor: {
    name: "Content Editor",
    description:
      "Manage school notices, gallery, social posts, calendar and CBSE notices.",
    permissions: [
      "overview.view",
      "cbseNotices.view",
      "cbseNotices.create",
      "cbseNotices.edit",
      "cbseNotices.publish",
      "notices.view",
      "notices.create",
      "notices.edit",
      "notices.publish",
      "calendar.view",
      "calendar.manage",
      "gallery.view",
      "gallery.manage",
      "socialPosts.view",
      "socialPosts.create",
      "socialPosts.edit",
      "socialPosts.publish",
      "uploads.view",
      "uploads.manage",
      "pages.view",
      "notifications.view",
      ...OWN_SCOPE_PERMISSIONS,
    ],
  },
  teacher: {
    name: "Teacher",
    description: "View teaching schedules and published academic papers.",
    permissions: [
      "academics.view",
      "academics.timetables.view",
      "academics.modelPapers.view",
      "academics.cbseSyllabus.view",
      "notifications.view",
      ...OWN_SCOPE_PERMISSIONS,
    ],
  },
  data_privacy_officer: {
    name: "Data Privacy Officer",
    description: "Review and resolve privacy requests.",
    permissions: [
      "overview.view",
      "submissions.privacy.view",
      "submissions.privacy.resolve",
      "submissions.privacy.export",
      "notifications.view",
      ...OWN_SCOPE_PERMISSIONS,
    ],
  },
  meeting_host: {
    name: "Meeting Host",
    description: "View and respond to appointments assigned to this host.",
    permissions: [
      "bookings.view",
      "bookings.respond",
      ...OWN_SCOPE_PERMISSIONS,
    ],
  },
};

SYSTEM_ROLE_DEFAULTS.admin.permissions = [
  ...new Set([
    ...SYSTEM_ROLE_DEFAULTS.admin.permissions,
    "bookings.view",
    "bookings.respond",
    "bookings.assign",
    "bookings.cancel",
    "bookings.export",
    "bookings.manage",
    "bookingHosts.view",
    "bookingHosts.manage",
    "bookingSettings.view",
    "bookingSettings.manage",
  ]),
] as Permission[];
SYSTEM_ROLE_DEFAULTS.front_office.permissions.push(
  "bookings.view",
  "bookings.respond",
  "bookings.export",
);
SYSTEM_ROLE_DEFAULTS.principal.permissions.push(
  "bookings.view",
  "bookings.respond",
  "bookings.respond.own",
);

export function ownScopePermissionsForRole(
  permissions: readonly Permission[],
): Permission[] {
  const normalized = normalizePermissions(permissions);
  const derived = scopeModuleBases.flatMap((module) =>
    ["view", "edit", "delete"].flatMap((action) =>
      normalized.includes(`${module}.${action}` as Permission) ||
      normalized.includes(`${module}.manage` as Permission)
        ? [`${module}.${action}.own` as Permission]
        : [],
    ),
  );
  return [...new Set([...derived, "workspace.view.own"])] as Permission[];
}

for (const [roleKey, role] of Object.entries(SYSTEM_ROLE_DEFAULTS)) {
  if (roleKey === "super_admin" || roleKey === "admin") continue;
  const legacy = role.permissions.filter(
    (permission) =>
      !permission.endsWith(".own") &&
      !permission.endsWith(".all") &&
      permission !== "workspace.viewAll" &&
      permission !== "workspace.manageAll",
  );
  role.permissions = [
    ...new Set([...legacy, ...ownScopePermissionsForRole(legacy)]),
  ];
}

export const LEGACY_PERMISSION_MAP: Record<string, Permission[]> = {
  overview: ["overview.view"],
  submissions: [
    "submissions.admission.view",
    "submissions.admission.manage",
    "submissions.enquiries.view",
    "submissions.enquiries.manage",
    "submissions.complaints.view",
    "submissions.complaints.resolve",
    "submissions.privacy.view",
    "submissions.privacy.resolve",
  ],
  careers: ["careers.view", "careers.manage", "careers.applications.view"],
  cbseNotices: [
    "cbseNotices.view",
    "cbseNotices.create",
    "cbseNotices.edit",
    "cbseNotices.delete",
    "cbseNotices.publish",
  ],
  pages: ["pages.view"],
  news: [
    "notices.view",
    "notices.create",
    "notices.edit",
    "notices.delete",
    "notices.publish",
  ],
  calendar: [
    "calendar.view",
    "calendar.manage",
    "calendar.create",
    "calendar.edit",
    "calendar.delete",
    "calendar.publish",
  ],
  uploads: ["uploads.view", "uploads.manage"],
  gallery: [
    "gallery.view",
    "gallery.create",
    "gallery.edit",
    "gallery.delete",
    "gallery.publish",
    "gallery.manage",
  ],
  staff: ["staff.view", "staff.manage"],
  academics: [
    ...ALL_PERMISSIONS.filter((permission) =>
      permission.startsWith("academics."),
    ),
    "masterData.view",
    "masterData.manage",
  ],
  "masterData.roles.manage": ["roles.manage"],
};

export function isPermission(value: unknown): value is Permission {
  return (
    typeof value === "string" && ALL_PERMISSIONS.includes(value as Permission)
  );
}

export function normalizePermissions(values: unknown): Permission[] {
  if (!Array.isArray(values)) return [];
  const result = new Set<Permission>();
  for (const value of values) {
    if (isPermission(value)) {
      result.add(value);
      if (value === "masterData.roles.manage") result.add("roles.manage");
      // Before reports had a dedicated key, careers.view opened the reports tab.
      // Preserve that access for roles stored before the new permission shipped.
      if (value === "careers.view") result.add("careers.reports.view");
      if (value.endsWith(".manage")) {
        const prefix = value.slice(0, -"manage".length);
        for (const related of ALL_PERMISSIONS) {
          if (
            related.startsWith(prefix) &&
            !(
              value === "notifications.manage" &&
              related === "notifications.settings"
            )
          )
            result.add(related);
        }
      }
    } else if (typeof value === "string")
      LEGACY_PERMISSION_MAP[value]?.forEach((permission) =>
        result.add(permission),
      );
  }
  return [...result];
}

export function resolveEffectivePermissions(
  rolePermissionSets: readonly unknown[],
  extraPermissions: unknown,
  deniedPermissions: unknown,
): Permission[] {
  const granted = new Set<Permission>();
  for (const rolePermissions of rolePermissionSets) {
    normalizePermissions(rolePermissions).forEach((permission) =>
      granted.add(permission),
    );
  }
  normalizePermissions(extraPermissions).forEach((permission) =>
    granted.add(permission),
  );
  const denied = new Set(normalizePermissions(deniedPermissions));
  return [...granted].filter((permission) => !denied.has(permission));
}

export function can(
  user: { permissions?: readonly string[] } | null | undefined,
  permission: Permission,
): boolean {
  return Boolean(user?.permissions?.includes(permission));
}

export function canAny(
  user: { permissions?: readonly string[] } | null | undefined,
  permissions: readonly Permission[],
): boolean {
  return permissions.some((permission) => can(user, permission));
}

export function canAll(
  user: { permissions?: readonly string[] } | null | undefined,
  permissions: readonly Permission[],
): boolean {
  return permissions.every((permission) => can(user, permission));
}

export function canGrantGlobalScopePermissions(
  isSuperadmin: boolean,
  permissions: readonly string[],
): boolean {
  return (
    isSuperadmin ||
    !permissions.some(
      (permission) =>
        permission.endsWith(".all") ||
        permission === "workspace.viewAll" ||
        permission === "workspace.manageAll",
    )
  );
}
