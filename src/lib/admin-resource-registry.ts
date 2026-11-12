export type AdminResourceClass = "A" | "B" | "C" | "D";
export type AdminResourceDefinition = {
  collection: string | readonly string[];
  class: AdminResourceClass;
  permissionBase: string;
  scopeField: string;
  assignedField: string;
};

export const SUBMISSION_COLLECTIONS = [
  "admissionEnquiries",
  "generalEnquiries",
  "parentComplaints",
  "studentComplaints",
  "privacyRequests",
] as const;

// This registry is the allowlist for the legacy resource endpoint. Sensitive
// and special-case actions must use their dedicated routes instead.
export const ADMIN_RESOURCE_REGISTRY = {
  dashboard: {
    collection: SUBMISSION_COLLECTIONS,
    class: "B",
    permissionBase: "overview",
    scopeField: "ownerUid",
    assignedField: "assignedToUid",
  },
  submissions: {
    collection: SUBMISSION_COLLECTIONS,
    class: "B",
    permissionBase: "submissions",
    scopeField: "ownerUid",
    assignedField: "assignedToUid",
  },
  "submission-status": {
    collection: SUBMISSION_COLLECTIONS,
    class: "B",
    permissionBase: "submissions",
    scopeField: "ownerUid",
    assignedField: "assignedToUid",
  },
  settings: {
    collection: "settings",
    class: "C",
    permissionBase: "settings",
    scopeField: "ownerUid",
    assignedField: "assignedToUid",
  },
  pages: {
    collection: "pages",
    class: "C",
    permissionBase: "pages",
    scopeField: "ownerUid",
    assignedField: "assignedToUid",
  },
  news: {
    collection: "news",
    class: "C",
    permissionBase: "notices",
    scopeField: "ownerUid",
    assignedField: "assignedToUid",
  },
  calendarEvents: {
    collection: "calendarEvents",
    class: "C",
    permissionBase: "calendar",
    scopeField: "ownerUid",
    assignedField: "assignedToUid",
  },
  notices: {
    collection: "notices",
    class: "C",
    permissionBase: "notices",
    scopeField: "ownerUid",
    assignedField: "assignedToUid",
  },
  gallery: {
    collection: "gallery",
    class: "C",
    permissionBase: "gallery",
    scopeField: "ownerUid",
    assignedField: "assignedToUid",
  },
  galleryAlbums: {
    collection: "galleryAlbums",
    class: "C",
    permissionBase: "gallery",
    scopeField: "ownerUid",
    assignedField: "assignedToUid",
  },
  galleryPhotos: {
    collection: "galleryPhotos",
    class: "C",
    permissionBase: "gallery",
    scopeField: "ownerUid",
    assignedField: "assignedToUid",
  },
  staff: {
    collection: "staff",
    class: "D",
    permissionBase: "staff",
    scopeField: "ownerUid",
    assignedField: "assignedToUid",
  },
  teachers: {
    collection: "teachers",
    class: "D",
    permissionBase: "staff",
    scopeField: "ownerUid",
    assignedField: "assignedToUid",
  },
  disclosure: {
    collection: "disclosure",
    class: "C",
    permissionBase: "disclosure",
    scopeField: "ownerUid",
    assignedField: "assignedToUid",
  },
  mediaAssets: {
    collection: "mediaAssets",
    class: "C",
    permissionBase: "uploads",
    scopeField: "ownerUid",
    assignedField: "assignedToUid",
  },
  admissionEnquiries: {
    collection: "admissionEnquiries",
    class: "B",
    permissionBase: "submissions.admission",
    scopeField: "ownerUid",
    assignedField: "assignedToUid",
  },
  generalEnquiries: {
    collection: "generalEnquiries",
    class: "B",
    permissionBase: "submissions.enquiries",
    scopeField: "ownerUid",
    assignedField: "assignedToUid",
  },
  parentComplaints: {
    collection: "parentComplaints",
    class: "B",
    permissionBase: "submissions.complaints",
    scopeField: "ownerUid",
    assignedField: "assignedToUid",
  },
  studentComplaints: {
    collection: "studentComplaints",
    class: "B",
    permissionBase: "submissions.complaints",
    scopeField: "ownerUid",
    assignedField: "assignedToUid",
  },
  privacyRequests: {
    collection: "privacyRequests",
    class: "B",
    permissionBase: "submissions.privacy",
    scopeField: "ownerUid",
    assignedField: "assignedToUid",
  },
  careerApplications: {
    collection: "careerApplications",
    class: "B",
    permissionBase: "careers.applications",
    scopeField: "ownerUid",
    assignedField: "assignedToUid",
  },
  careerJobs: {
    collection: "careerJobs",
    class: "C",
    permissionBase: "careers",
    scopeField: "ownerUid",
    assignedField: "assignedToUid",
  },
  careerInterviews: {
    collection: "careerInterviews",
    class: "B",
    permissionBase: "careers",
    scopeField: "ownerUid",
    assignedField: "assignedToUid",
  },
  careerEvaluations: {
    collection: "careerEvaluations",
    class: "B",
    permissionBase: "careers",
    scopeField: "ownerUid",
    assignedField: "assignedToUid",
  },
  userNotifications: {
    collection: "userNotifications",
    class: "A",
    permissionBase: "notifications",
    scopeField: "ownerUid",
    assignedField: "assignedToUid",
  },
  adminSessions: {
    collection: "adminSessions",
    class: "A",
    permissionBase: "sessions",
    scopeField: "uid",
    assignedField: "assignedToUid",
  },
  activityLogs: {
    collection: "activityLogs",
    class: "D",
    permissionBase: "activity",
    scopeField: "actorUid",
    assignedField: "assignedToUid",
  },
  cbse_notice_favorites: {
    collection: "cbse_notice_favorites",
    class: "A",
    permissionBase: "cbseNotices",
    scopeField: "ownerUid",
    assignedField: "assignedToUid",
  },
  savedPapers: {
    collection: "savedPapers",
    class: "A",
    permissionBase: "academics.modelPapers",
    scopeField: "ownerUid",
    assignedField: "assignedToUid",
  },
} as const satisfies Record<string, AdminResourceDefinition>;

export type AdminResourceName = keyof typeof ADMIN_RESOURCE_REGISTRY;
export function getAdminResource(name: string): AdminResourceDefinition | null {
  return Object.hasOwn(ADMIN_RESOURCE_REGISTRY, name)
    ? ADMIN_RESOURCE_REGISTRY[name as AdminResourceName]
    : null;
}

export function getAdminCollectionName(name: string): string | null {
  const collection = getAdminResource(name)?.collection;
  return typeof collection === "string" ? collection : null;
}
