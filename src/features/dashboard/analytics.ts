import "server-only";
import { Timestamp, type Query } from "firebase-admin/firestore";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { getAdminAccess } from "@/lib/admin-rbac";
import type { AdminSession } from "@/lib/admin-auth";
import { getAccessScope } from "@/lib/workspace/scope";
import {
  DASHBOARD_WIDGETS,
  ROLE_WIDGET_PRESETS,
  canViewWidget,
  sourceIsPermitted,
  type AnalyticsSource,
  type DashboardSectionId,
  type DashboardWidget,
} from "./registry";
import { resolveDateWindow, type AnalyticsQuery } from "./schemas";
import { ADMISSION_CLASSES } from "@/lib/admission-options";

const CACHE_CAP = 300;
export type SourceStat = {
  label: string;
  collection: string;
  value: number;
  previous: number;
  pending: number;
  approved?: number;
  rejected?: number;
  breakdown?: Array<{ label: string; value: number; id?: string }>;
  previousBreakdown?: Array<{ label: string; value: number }>;
  statuses?: Array<{ label: string; value: number }>;
  underReview?: number;
  selected?: number;
  active?: number;
  teachingPeriods?: number;
  previousTeachingPeriods?: number;
  inactive?: number;
  incidents?: number;
  previousIncidents?: number;
};
export type AnalyticsRow = {
  id: string;
  source: string;
  status: string;
  createdAt: string;
  studentName?: string;
  className?: string;
  applicationType?: string;
  applicationNumber?: string;
  subject?: string;
  submittedBy?: string;
  category?: string;
  jobTitle?: string;
  applicantName?: string;
  employmentType?: string;
  details?: string;
  userName?: string;
  roleName?: string;
  eventAction?: string;
  ipAddress?: string;
  userId?: string;
};
export type ActivityItem = {
  id: string;
  action: string;
  category: string;
  createdAt: string;
};
export type AnalyticsReport = {
  section: DashboardSectionId;
  title: string;
  updatedAt: string;
  start: string;
  end: string;
  stats: SourceStat[];
  rows: AnalyticsRow[];
  activity: ActivityItem[];
  dailyActivity: Array<{ day: string; value: number }>;
  hasMore: boolean;
};
export type OverviewReport = {
  widgets: Array<{
    id: DashboardSectionId;
    title: string;
    href: string;
    value: number;
    previous: number;
    pending: number;
    sourceLabel: string;
  }>;
  attention: Array<{ title: string; count: number; href: string }>;
  activity: ActivityItem[];
  activityByDay: Array<{ day: string; value: number }>;
  quickActions: Array<{ label: string; href: string }>;
  updatedAt: string;
};

type CacheEntry = {
  expiresAt: number;
  value: AnalyticsReport | OverviewReport;
};
type AdminAccess = Awaited<ReturnType<typeof getAdminAccess>>;
const cache = new Map<string, CacheEntry>();
const EXPORT_PERMISSION_BY_COLLECTION: Record<string, string> = {
  pages: "pages.view",
  news: "notices.view",
  cbse_notices: "cbseNotices.view",
  galleryAlbums: "gallery.view",
  galleryPhotos: "gallery.view",
  mediaAssets: "uploads.view",
  socialPosts: "socialPosts.view",
  calendarEvents: "calendar.view",
  admissionEnquiries: "submissions.admission.export",
  generalEnquiries: "submissions.enquiries.export",
  parentComplaints: "submissions.complaints.export",
  studentComplaints: "submissions.complaints.export",
  careerApplications: "careers.applications.export",
  teachers: "academics.manage",
  classes: "academics.manage",
  subjects: "academics.manage",
  timetables: "academics.manage",
  activityLogs: "activity.export",
  adminAuditLogs: "activity.export",
  adminSessions: "activity.export",
  privacyRequests: "submissions.privacy.export",
};

export async function widgetsForActor(
  session: AdminSession,
  knownAccess?: AdminAccess,
): Promise<DashboardWidget[]> {
  const access = knownAccess ?? (await getAdminAccess(session));
  const permissions = access.permissions.filter(
    (permission) => permission !== "activity.view",
  );
  for (const widget of DASHBOARD_WIDGETS) {
    for (const permission of widget.requiredPermissions) {
      if (
        permission !== "activity.view" &&
        access.permissions.some((held) => held === permission)
      )
        permissions.push(permission);
    }
  }
  const securityPermitted =
    access.superadmin ||
    access.permissions.some((permission) => permission === "activity.view");
  const eligible = DASHBOARD_WIDGETS.filter((widget) =>
    widget.id === "security"
      ? securityPermitted
      : canViewWidget(widget, permissions),
  );
  if (access.superadmin) return eligible;
  const db = getFirebaseAdminFirestore();
  const profile = await db.collection("users").doc(session.uid).get();
  const ids: string[] = Array.isArray(profile.data()?.roleIds)
    ? profile
        .data()!
        .roleIds.filter(
          (item: unknown): item is string => typeof item === "string",
        )
    : [];
  if (!ids.length || ids.some((id) => !(id in ROLE_WIDGET_PRESETS)))
    return eligible;
  const preferred = new Set(
    ids.flatMap((id) => [
      ...ROLE_WIDGET_PRESETS[id as keyof typeof ROLE_WIDGET_PRESETS],
    ]),
  );
  return eligible.filter(
    (widget) => preferred.has(widget.id) || widget.id === "certificates",
  );
}

function scopedQuery(
  source: AnalyticsSource,
  query: Query,
  uid: string,
  permissions: readonly string[],
  restrictedClassB: boolean,
): Query {
  const permissionBase = source.permission.split(".").slice(0, -1).join(".");
  const classBCollections = [
    "admissionEnquiries",
    "generalEnquiries",
    "parentComplaints",
    "studentComplaints",
    "privacyRequests",
    "careerApplications",
    "careerInterviews",
    "careerEvaluations",
    "bookings",
  ];
  if (classBCollections.includes(source.collection)) {
    const scope = getAccessScope(
      { uid, permissions, restrictedClassB },
      permissionBase,
      "B",
    );
    return scope === "own" ? query.where("ownerUid", "==", uid) : query;
  }
  const ownOnly =
    permissions.some(
      (permission) =>
        permission === `${permissionBase}.view.own` ||
        permission === `${permissionBase}.edit.own` ||
        permission === `${permissionBase}.delete.own`,
    ) &&
    !permissions.some(
      (permission) =>
        permission === `${permissionBase}.view` ||
        permission === `${permissionBase}.manage` ||
        permission === `${permissionBase}.view.all` ||
        permission === `${permissionBase}.edit.all` ||
        permission === `${permissionBase}.delete.all`,
    );
  return ownOnly ? query.where("ownerUid", "==", uid) : query;
}

async function count(query: Query): Promise<number> {
  const result = await query.count().get();
  return result.data().count;
}

function pendingStatuses(
  widget: DashboardSectionId,
  collection: string,
): string[] {
  if (widget === "content") return ["draft"];
  if (widget === "careers")
    return collection === "careerApplications"
      ? ["submitted", "under_review"]
      : [];
  if (widget === "admissions") return ["new", "contacted"];
  if (widget === "enquiries")
    return collection === "generalEnquiries"
      ? ["new", "contacted"]
      : ["new", "contacted", "escalated", "open"];
  if (widget === "privacy") return [];
  if (widget === "bookings") return ["pending"];
  if (widget === "users" || widget === "academics" || widget === "my-workspace")
    return [];
  return ["new"];
}

const SNAPSHOT_COLLECTIONS = new Set([
  "teachers",
  "classes",
  "subjects",
  "timetables",
  "careerJobs",
  "pages",
  "news",
  "cbse_notices",
  "galleryAlbums",
  "galleryPhotos",
  "mediaAssets",
  "socialPosts",
  "calendarEvents",
]);

function timestampIso(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string") return value;
  if (
    typeof value === "object" &&
    value !== null &&
    "toDate" in value &&
    typeof value.toDate === "function"
  )
    return (value.toDate() as Date).toISOString();
  return "";
}

function dateValue(value: unknown): Date | null {
  if (value instanceof Date) return value;
  if (typeof value === "number" && Number.isFinite(value))
    return new Date(value);
  if (typeof value === "string") {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  if (
    typeof value === "object" &&
    value !== null &&
    "toDate" in value &&
    typeof value.toDate === "function"
  )
    return value.toDate() as Date;
  return null;
}

async function privacyRequestsNearDeadline(query: Query): Promise<number> {
  const snapshot = await query.limit(501).get();
  if (snapshot.size > 500)
    console.warn(
      "Dashboard privacy deadline count reached its 500 request cap.",
    );
  const now = Date.now();
  const responseDays = Math.min(
    365,
    Math.max(1, Number(process.env.NOTIFICATION_PRIVACY_RESPONSE_DAYS) || 30),
  );
  const windowHours = Math.min(
    720,
    Math.max(
      1,
      Number(process.env.NOTIFICATION_PRIVACY_DEADLINE_WINDOW_HOURS) || 72,
    ),
  );
  const windowEnd = now + windowHours * 3_600_000;
  return snapshot.docs.filter((doc) => {
    const data = doc.data();
    if (
      data.resolvedAt ||
      ["resolved", "closed"].includes(String(data.status ?? "").toLowerCase())
    )
      return false;
    const createdAt = dateValue(data.createdAt);
    const deadline =
      dateValue(data.deadlineAt ?? data.responseDeadline) ??
      (createdAt
        ? new Date(createdAt.getTime() + responseDays * 86_400_000)
        : null);
    return (
      deadline !== null &&
      deadline.getTime() >= now &&
      deadline.getTime() <= windowEnd
    );
  }).length;
}

function cacheGet<T extends AnalyticsReport | OverviewReport>(
  key: string,
): T | null {
  const entry = cache.get(key);
  if (!entry || entry.expiresAt < Date.now()) {
    cache.delete(key);
    return null;
  }
  return entry.value as T;
}

function cacheSet(
  key: string,
  value: AnalyticsReport | OverviewReport,
  seconds: number,
) {
  if (cache.size >= CACHE_CAP) {
    const now = Date.now();
    for (const [entryKey, entry] of cache)
      if (entry.expiresAt < now) cache.delete(entryKey);
    while (cache.size >= CACHE_CAP)
      cache.delete(cache.keys().next().value as string);
  }
  cache.set(key, { value, expiresAt: Date.now() + seconds * 1000 });
}

function rangeCacheKey(
  session: AdminSession,
  section: string,
  query: AnalyticsQuery | undefined,
  access: Awaited<ReturnType<typeof getAdminAccess>>,
) {
  return [
    session.uid,
    access.restrictedClassB ? "class-b" : "school",
    [...access.permissions].sort().join(","),
    section,
    query?.range ?? "30d",
    query?.from ?? "",
    query?.to ?? "",
    query?.status ?? "all",
    query?.page ?? 1,
    query?.pageSize ?? 25,
    query?.className ?? "all",
    query?.source ?? "all",
    query?.type ?? "all",
    query?.category ?? "all",
    query?.jobType ?? "all",
    query?.academicType ?? "all",
    query?.contentType ?? "all",
    query?.roleId ?? "all",
    query?.eventType ?? "all",
    query?.requestType ?? "all",
    query?.dataSubject ?? "all",
    query?.workspaceType ?? "all",
  ].join(":");
}

async function readSource(
  widget: DashboardWidget,
  source: AnalyticsSource,
  session: AdminSession,
  query: AnalyticsQuery,
  permissions: readonly string[],
  restrictedClassB: boolean,
  includeRows: boolean,
  exportLimit = 25,
  sourcePageSize?: number,
) {
  const db = getFirebaseAdminFirestore();
  const { start, end, previousStart, previousEnd } = resolveDateWindow(query);
  let base = db.collection(source.collection) as Query;
  let workspaceTeacherId: string | null = null;
  if (widget.id === "my-workspace") {
    const profile = await db.collection("users").doc(session.uid).get();
    const teacherId = profile.data()?.teacherId;
    workspaceTeacherId = typeof teacherId === "string" ? teacherId : null;
    if (source.collection === "timetables" && !workspaceTeacherId)
      return {
        stat: {
          label: source.label,
          collection: source.collection,
          value: 0,
          previous: 0,
          pending: 0,
        },
        rows: [] as AnalyticsRow[],
        hasMore: false,
      };
    if (source.collection === "timetables")
      base = base.where("teacherId", "==", teacherId);
    else if (source.collection === "userNotifications")
      base = db
        .collection("userNotifications")
        .doc(session.uid)
        .collection("items") as Query;
  } else {
    base = scopedQuery(
      source,
      base,
      session.uid,
      permissions,
      restrictedClassB,
    );
  }
  if (widget.id === "my-workspace") {
    const snapshot = await base.limit(5001).get();
    const records = snapshot.docs
      .map((doc) => {
        const data = doc.data();
        const dateKey =
          source.collection === "calendarEvents"
            ? "startDate"
            : source.collection === "timetables"
              ? "updatedAt"
              : "createdAt";
        const created = dateValue(data[dateKey] ?? data.createdAt);
        const status =
          source.collection === "userNotifications"
            ? data.readAt
              ? "read"
              : "unread"
            : source.collection === "calendarEvents"
              ? created && created >= new Date()
                ? "upcoming"
                : "past"
              : "active";
        return { doc, data, created, status };
      })
      .filter(
        ({ data }) =>
          source.collection !== "calendarEvents" ||
          (data.isActive !== false && data.isPublished === true),
      );
    const duration = Math.max(86_400_000, end.getTime() - start.getTime() + 1);
    const workspaceStart =
      source.collection === "calendarEvents" ? new Date() : start;
    const workspaceEnd =
      source.collection === "calendarEvents"
        ? new Date(workspaceStart.getTime() + duration)
        : end;
    const current = records.filter(
      ({ created }) =>
        created && created >= workspaceStart && created <= workspaceEnd,
    );
    const previous = records.filter(
      ({ created }) =>
        created && created >= previousStart && created <= previousEnd,
    );
    const selected = current
      .filter(({ status }) => query.status === "all" || status === query.status)
      .sort(
        (a, b) => (b.created?.getTime() ?? 0) - (a.created?.getTime() ?? 0),
      );
    const pageSize = sourcePageSize ?? query.pageSize;
    const offset = sourcePageSize ? 0 : (query.page - 1) * pageSize;
    const pageRows = includeRows
      ? selected.slice(
          offset,
          offset + (exportLimit > 25 ? exportLimit : pageSize),
        )
      : [];
    const assignedPeriods =
      source.collection === "timetables"
        ? current.reduce(
            (sum, { data }) =>
              sum +
              (Array.isArray(data.periods)
                ? data.periods.filter(
                    (period) =>
                      period &&
                      typeof period === "object" &&
                      (period as Record<string, unknown>).teacherId ===
                        workspaceTeacherId,
                  ).length
                : 0),
            0,
          )
        : current.length;
    return {
      stat: {
        label: source.label,
        collection:
          source.collection === "userNotifications"
            ? "workspaceNotifications"
            : source.collection === "calendarEvents"
              ? "workspaceEvents"
              : source.collection,
        value:
          source.collection === "timetables" ? current.length : assignedPeriods,
        previous: previous.length,
        ...(source.collection === "timetables"
          ? { teachingPeriods: assignedPeriods }
          : {}),
        ...(source.collection === "timetables"
          ? {
              previousTeachingPeriods: previous.reduce(
                (sum, { data }) =>
                  sum +
                  (Array.isArray(data.periods)
                    ? data.periods.filter(
                        (period) =>
                          period &&
                          typeof period === "object" &&
                          (period as Record<string, unknown>).teacherId ===
                            workspaceTeacherId,
                      ).length
                    : 0),
                0,
              ),
            }
          : {}),
        pending:
          source.collection === "userNotifications"
            ? current.filter(({ status }) => status === "unread").length
            : 0,
        ...(source.collection === "timetables"
          ? {
              active: new Set(
                current
                  .map(({ data }) => String(data.classId ?? ""))
                  .filter(Boolean),
              ).size,
            }
          : {}),
      },
      rows: pageRows.map(({ doc, data, created, status }) => {
        const periods = Array.isArray(data.periods)
          ? data.periods.filter(
              (period) =>
                period &&
                typeof period === "object" &&
                (period as Record<string, unknown>).teacherId ===
                  workspaceTeacherId,
            )
          : [];
        const title =
          source.collection === "userNotifications"
            ? String(data.title ?? "Notification")
            : source.collection === "calendarEvents"
              ? String(data.title ?? "School event")
              : `${String(data.day ?? "Weekly")} timetable`;
        const details =
          source.collection === "userNotifications"
            ? String(data.body ?? data.message ?? "")
            : source.collection === "calendarEvents"
              ? String(data.description ?? data.type ?? "School calendar event")
              : `${periods.length} teaching period${periods.length === 1 ? "" : "s"}${data.classId ? ` · Class ${String(data.classId)}` : ""}`;
        return {
          id: doc.id,
          source: source.label,
          status,
          createdAt: created?.toISOString() ?? "",
          subject: title,
          details,
          eventAction:
            source.collection === "timetables"
              ? "Timetable"
              : source.collection === "calendarEvents"
                ? "Event"
                : "Notification",
        };
      }),
      hasMore:
        selected.length > offset + pageRows.length || snapshot.size >= 5001,
    };
  }
  if (widget.id === "privacy") {
    const dateField =
      source.collection === "careerApplications" ? "submittedAt" : "createdAt";
    const getRecords = (from: Date, through: Date) =>
      base
        .where(dateField, ">=", Timestamp.fromDate(from))
        .where(dateField, "<=", Timestamp.fromDate(through))
        .orderBy(dateField, "desc")
        .limit(5001)
        .get();
    const [currentSnapshot, previousSnapshot] = await Promise.all([
      getRecords(start, end),
      getRecords(previousStart, previousEnd),
    ]);
    const isConsent = source.collection === "careerApplications";
    const normalize = (doc: FirebaseFirestore.QueryDocumentSnapshot) => {
      const data = doc.data();
      const consent =
        data.privacyConsent && typeof data.privacyConsent === "object"
          ? (data.privacyConsent as Record<string, unknown>)
          : {};
      const accepted = consent.accepted === true;
      const rawStatus = String(data.status ?? "new").toLowerCase();
      const status = isConsent
        ? accepted
          ? "granted"
          : "pending"
        : rawStatus === "new"
          ? "pending"
          : ["resolved", "closed"].includes(rawStatus)
            ? "completed"
            : rawStatus;
      const applicant =
        data.applicant && typeof data.applicant === "object"
          ? (data.applicant as Record<string, unknown>)
          : {};
      const name = isConsent
        ? String(applicant.fullName ?? "")
        : String(data.name ?? "");
      const email = isConsent
        ? String(applicant.email ?? "")
        : String(data.email ?? "");
      const searchableSubject = `${name} ${email}`.toLowerCase();
      const requestType = isConsent
        ? "Consent"
        : String(data.requestType ?? "Privacy request");
      const createdAt = timestampIso(data[dateField]);
      return {
        doc,
        data,
        status,
        name,
        email,
        searchableSubject,
        requestType,
        createdAt,
        accepted,
      };
    };
    const matches = (item: ReturnType<typeof normalize>) =>
      (!query.status ||
        query.status === "all" ||
        item.status === query.status) &&
      (!query.requestType ||
        query.requestType === "all" ||
        item.requestType.toLowerCase() === query.requestType.toLowerCase()) &&
      (!query.dataSubject ||
        item.searchableSubject.includes(query.dataSubject.toLowerCase()));
    const currentAll = currentSnapshot.docs
      .map(normalize)
      .filter((item) => !isConsent || item.accepted);
    const previousAll = previousSnapshot.docs
      .map(normalize)
      .filter((item) => !isConsent || item.accepted);
    const current = currentAll.filter(matches);
    const previous = previousAll.filter(matches);
    const now = Date.now();
    const responseDays = Math.min(
      365,
      Math.max(1, Number(process.env.NOTIFICATION_PRIVACY_RESPONSE_DAYS) || 30),
    );
    const countIncidents = (items: typeof currentAll) =>
      items.filter((item) => {
        if (item.status === "completed") return false;
        const created = dateValue(item.data.createdAt);
        const deadline =
          dateValue(item.data.deadlineAt ?? item.data.responseDeadline) ??
          (created
            ? new Date(created.getTime() + responseDays * 86_400_000)
            : null);
        return Boolean(deadline && deadline.getTime() < now);
      }).length;
    const incidents = isConsent ? 0 : countIncidents(currentAll);
    const previousIncidents = isConsent ? 0 : countIncidents(previousAll);
    const nearDeadline = !isConsent
      ? await privacyRequestsNearDeadline(base)
      : 0;
    const breakdown = isConsent
      ? [
          {
            label: "Granted",
            value: current.filter((item) => item.status === "granted").length,
          },
          {
            label: "Pending",
            value: current.filter((item) => item.status === "pending").length,
          },
          {
            label: "Revoked",
            value: current.filter((item) => item.status === "revoked").length,
          },
        ]
      : undefined;
    const stat: SourceStat = {
      label: source.label,
      collection: source.collection,
      value: current.length,
      previous: previous.length,
      pending: nearDeadline,
      ...(isConsent
        ? { statuses: breakdown }
        : { incidents, previousIncidents }),
    };
    if (!includeRows)
      return { stat, rows: [] as AnalyticsRow[], hasMore: false };
    const pageSize =
      exportLimit > 25 ? exportLimit : (sourcePageSize ?? query.pageSize);
    const selected = current.slice(0, pageSize);
    const rows: AnalyticsRow[] = selected.map((item) => ({
      id: item.doc.id,
      source: source.label,
      status: item.status,
      createdAt: item.createdAt,
      userName: item.name || "—",
      submittedBy: item.name || "—",
      eventAction: item.requestType,
      details: isConsent
        ? `Privacy policy consent ${item.status}${item.data.privacyConsent && typeof item.data.privacyConsent === "object" ? ` · ${String((item.data.privacyConsent as Record<string, unknown>).policyPath ?? "")}` : ""}`
        : String(item.data.details ?? item.requestType),
      subject: item.requestType,
    }));
    return {
      stat,
      rows,
      hasMore: current.length > rows.length || currentSnapshot.size >= 5001,
    };
  }
  if (widget.id === "security") {
    if (source.collection === "adminSessions") {
      const snapshot = await base.limit(5001).get();
      const sessions = snapshot.docs.map((doc) => {
        const data = doc.data();
        return { doc, data, created: dateValue(data.createdAt) };
      });
      const current = sessions.filter(
        ({ created }) => created && created >= start && created <= end,
      );
      const previous = sessions.filter(
        ({ created }) =>
          created && created >= previousStart && created <= previousEnd,
      );
      const stat = {
        label: source.label,
        collection: source.collection,
        value: current.length,
        previous: previous.length,
        pending: 0,
      };
      if (!includeRows)
        return { stat, rows: [] as AnalyticsRow[], hasMore: false };
      const selected = current
        .sort(
          (a, b) => (b.created?.getTime() ?? 0) - (a.created?.getTime() ?? 0),
        )
        .map(({ doc, data, created }) => {
          const expires = dateValue(data.expiresAt);
          const status = data.revokedAt
            ? "revoked"
            : expires && expires < new Date()
              ? "expired"
              : "active";
          return { doc, data, created, status };
        })
        .filter(
          ({ status }) => query.status === "all" || status === query.status,
        );
      const pageLimit =
        exportLimit > 25 ? exportLimit : (sourcePageSize ?? query.pageSize);
      const pageRows = selected.slice(0, pageLimit);
      const ids = [
        ...new Set(
          pageRows.map(({ data }) => String(data.uid ?? "")).filter(Boolean),
        ),
      ];
      const profiles = await Promise.all(
        ids.map((id) => db.collection("users").doc(id).get()),
      );
      const names = new Map(
        ids.map((id, index) => {
          const profile = profiles[index].data() ?? {};
          return [
            id,
            String(
              profile.displayName ??
                profile.fullName ??
                profile.username ??
                "Unknown user",
            ),
          ];
        }),
      );
      const rows: AnalyticsRow[] = pageRows.map(
        ({ doc, data, created, status }) => ({
          id: doc.id,
          source: source.label,
          status,
          createdAt: created?.toISOString() ?? "",
          userId: String(data.uid ?? ""),
          userName: names.get(String(data.uid ?? "")) ?? "Unknown user",
          eventAction: "session.created",
          details: String(data.deviceLabel ?? data.device ?? "Browser session"),
          ipAddress: String(data.ip ?? "—"),
        }),
      );
      return {
        stat,
        rows,
        hasMore: selected.length > rows.length || snapshot.size >= 5001,
      };
    }
    const windowQuery = (from: Date, through: Date) =>
      base
        .where("createdAt", ">=", Timestamp.fromDate(from))
        .where("createdAt", "<=", Timestamp.fromDate(through));
    const [value, previous, failures] = await Promise.all([
      count(windowQuery(start, end)),
      count(windowQuery(previousStart, previousEnd)),
      source.collection === "activityLogs"
        ? base.where("status", "==", "failure").limit(5001).get()
        : Promise.resolve(null),
    ]);
    const pending =
      failures?.docs.filter((doc) => {
        const createdAt = dateValue(doc.get("createdAt"));
        return createdAt !== null && createdAt >= start && createdAt <= end;
      }).length ?? 0;
    const stat = {
      label: source.label,
      collection: source.collection,
      value,
      previous,
      pending,
    };
    if (!includeRows)
      return { stat, rows: [] as AnalyticsRow[], hasMore: false };
    const requested = sourcePageSize
      ? sourcePageSize + 1
      : query.pageSize * Math.min(query.page, 100) + 1;
    const limit = Math.min(
      exportLimit > 25 ? exportLimit + 1 : Math.max(25, requested),
      2001,
    );
    const snapshot = await windowQuery(start, end)
      .orderBy("createdAt", "desc")
      .limit(limit)
      .get();
    const normalized = snapshot.docs
      .map((doc) => {
        const data = doc.data();
        const revokedAt = dateValue(data.revokedAt);
        const expiresAt = dateValue(data.expiresAt);
        const rowStatus =
          source.collection === "adminSessions"
            ? revokedAt
              ? "revoked"
              : expiresAt && expiresAt < new Date()
                ? "expired"
                : "active"
            : source.collection === "activityLogs"
              ? String(data.status ?? "success")
              : "success";
        const details =
          source.collection === "adminSessions"
            ? String(
                data.deviceLabel ?? data.userAgent ?? "Administrator session",
              )
            : source.collection === "adminAuditLogs"
              ? [
                  data.action,
                  data.target,
                  data.details && typeof data.details === "object"
                    ? JSON.stringify(data.details)
                    : data.details,
                ]
                  .filter(Boolean)
                  .map(String)
                  .join(" · ")
              : String(data.summary ?? data.action ?? "Activity event");
        return {
          id: doc.id,
          source: source.label,
          status: rowStatus,
          createdAt: timestampIso(data.createdAt),
          userId: String(data.actorUid ?? data.uid ?? ""),
          userName: String(
            data.actorUsername ?? data.actorEmail ?? data.userName ?? "",
          ),
          eventAction: String(
            data.action ??
              (source.collection === "adminSessions"
                ? "session.created"
                : "audit.event"),
          ),
          details,
          ipAddress: String(data.ip ?? "—"),
        } satisfies AnalyticsRow;
      })
      .filter((row) => query.status === "all" || row.status === query.status);
    const pageLimit =
      exportLimit > 25 ? exportLimit : (sourcePageSize ?? query.pageSize);
    const pageRows = normalized.slice(0, pageLimit);
    const ids = [
      ...new Set(pageRows.map((row) => row.userId ?? "").filter(Boolean)),
    ];
    const profiles = await Promise.all(
      ids.map((id) => db.collection("users").doc(id).get()),
    );
    const names = new Map(
      ids.map((id, index) => {
        const profile = profiles[index].data() ?? {};
        return [
          id,
          String(
            profile.displayName ??
              profile.fullName ??
              profile.username ??
              "Unknown user",
          ),
        ];
      }),
    );
    const rows = pageRows.map((row) => ({
      ...row,
      userName: names.get(row.userId ?? "") || row.userName || "Unknown user",
    }));
    return {
      stat,
      rows,
      hasMore: normalized.length > rows.length || snapshot.size >= limit,
    };
  }
  if (widget.id === "users" && source.collection === "users") {
    const [profiles, primary, legacy] = await Promise.all([
      base.limit(2001).get(),
      db.collection("roles").get(),
      db.collection("adminRoles").get(),
    ]);
    const roleNames = new Map<string, string>();
    [...primary.docs, ...legacy.docs].forEach((doc) =>
      roleNames.set(
        doc.id,
        String(doc.data().name ?? doc.data().key ?? doc.id),
      ),
    );
    const selected = profiles.docs
      .map((doc) => {
        const data = doc.data();
        const roleIds = Array.isArray(data.roleIds)
          ? data.roleIds.filter((id): id is string => typeof id === "string")
          : [];
        const status = String(
          data.status ?? (data.isActive === false ? "inactive" : "active"),
        );
        return { roleIds, status };
      })
      .filter(
        (item) =>
          (!query.roleId || item.roleIds.includes(query.roleId)) &&
          (query.status === "all" ||
            item.status === query.status ||
            (query.status === "inactive" && item.status === "suspended")),
      );
    const distribution = new Map<string, number>();
    selected.forEach(({ roleIds }) =>
      roleIds.forEach((id) =>
        distribution.set(id, (distribution.get(id) ?? 0) + 1),
      ),
    );
    const active = selected.filter((item) => item.status === "active").length;
    return {
      stat: {
        label: source.label,
        collection: source.collection,
        value: selected.length,
        previous: selected.length,
        pending: 0,
        active,
        inactive: selected.length - active,
        breakdown: [...distribution].map(([id, value]) => ({
          id,
          label: roleNames.get(id) ?? id,
          value,
        })),
      },
      rows: [] as AnalyticsRow[],
      hasMore: profiles.size > 2000,
    };
  }
  if (widget.id === "users" && source.collection === "roles") {
    const [primary, legacy] = await Promise.all([
      db.collection("roles").get(),
      db.collection("adminRoles").get(),
    ]);
    const all = [
      ...primary.docs,
      ...legacy.docs.filter(
        (doc) => !primary.docs.some((entry) => entry.id === doc.id),
      ),
    ];
    const selected = all.filter(
      (doc) =>
        (!query.roleId || doc.id === query.roleId) &&
        (query.status === "all" ||
          (doc.data().isActive !== false ? "active" : "inactive") ===
            query.status),
    );
    return {
      stat: {
        label: source.label,
        collection: source.collection,
        value: selected.length,
        previous: selected.length,
        pending: 0,
      },
      rows: [] as AnalyticsRow[],
      hasMore: false,
    };
  }
  if (widget.id === "users" && source.collection === "activityLogs") {
    const [primaryRoles, legacyRoles] = await Promise.all([
      db.collection("roles").get(),
      db.collection("adminRoles").get(),
    ]);
    const roleNames = new Map<string, string>();
    [...primaryRoles.docs, ...legacyRoles.docs].forEach((doc) =>
      roleNames.set(
        doc.id,
        String(doc.data().name ?? doc.data().key ?? doc.id),
      ),
    );
    const getWindow = (from: Date, through: Date) =>
      base
        .where("createdAt", ">=", Timestamp.fromDate(from))
        .where("createdAt", "<=", Timestamp.fromDate(through))
        .orderBy("createdAt", "desc")
        .limit(2001)
        .get();
    const [currentSnapshot, previousSnapshot] = await Promise.all([
      getWindow(start, end),
      getWindow(previousStart, previousEnd),
    ]);
    const classify = (data: FirebaseFirestore.DocumentData) => {
      const action = String(data.action ?? "");
      const meta =
        data.metadata && typeof data.metadata === "object"
          ? (data.metadata as Record<string, unknown>)
          : {};
      if (action === "user.access_changed") {
        if (meta.isActive === false) return "Account Status Changes";
        if (String(meta.beforeRoleIds ?? "") !== String(meta.roleIds ?? ""))
          return "Role Assignments";
        return "Access Changes";
      }
      return action.startsWith("role.") || action.startsWith("user.")
        ? "Access Changes"
        : null;
    };
    const countGroups = (docs: typeof currentSnapshot.docs) => {
      const groups = new Map<string, number>();
      docs.forEach((doc) => {
        const group = classify(doc.data());
        if (group) groups.set(group, (groups.get(group) ?? 0) + 1);
      });
      return groups;
    };
    const matchesRole = (doc: (typeof currentSnapshot.docs)[number]) =>
      !query.roleId ||
      (Array.isArray(doc.data().actorRoleIds) &&
        doc.data().actorRoleIds.includes(query.roleId));
    const relevantCurrent = currentSnapshot.docs.filter((doc) => {
      const action = String(doc.data().action ?? "");
      return (
        action.startsWith("login.") ||
        action.startsWith("user.") ||
        action.startsWith("role.")
      );
    });
    const relevantPrevious = previousSnapshot.docs.filter((doc) => {
      const action = String(doc.data().action ?? "");
      return (
        action.startsWith("login.") ||
        action.startsWith("user.") ||
        action.startsWith("role.")
      );
    });
    const currentGroups = countGroups(relevantCurrent.filter(matchesRole));
    const previousGroups = countGroups(relevantPrevious.filter(matchesRole));
    let selectedRows = relevantCurrent;
    if (query.roleId)
      selectedRows = selectedRows.filter(
        (doc) =>
          Array.isArray(doc.data().actorRoleIds) &&
          doc.data().actorRoleIds.includes(query.roleId),
      );
    if (["success", "failure"].includes(query.status))
      selectedRows = selectedRows.filter(
        (doc) => String(doc.data().status ?? "success") === query.status,
      );
    if (["active", "inactive", "suspended"].includes(query.status)) {
      const actorIdsForFilter = [
        ...new Set(
          selectedRows
            .map((doc) => String(doc.data().actorUid ?? ""))
            .filter(Boolean),
        ),
      ];
      const actorProfilesForFilter = await Promise.all(
        actorIdsForFilter.map((id) => db.collection("users").doc(id).get()),
      );
      const actorStatus = new Map(
        actorIdsForFilter.map((id, index) => [
          id,
          String(
            actorProfilesForFilter[index].data()?.status ??
              (actorProfilesForFilter[index].data()?.isActive === false
                ? "inactive"
                : "active"),
          ),
        ]),
      );
      selectedRows = selectedRows.filter(
        (doc) =>
          actorStatus.get(String(doc.data().actorUid ?? "")) === query.status ||
          (query.status === "inactive" &&
            actorStatus.get(String(doc.data().actorUid ?? "")) === "suspended"),
      );
    }
    const pageRows =
      exportLimit > 25
        ? selectedRows.slice(0, exportLimit)
        : selectedRows.slice(
            (query.page - 1) * query.pageSize,
            query.page * query.pageSize,
          );
    const actorIds = [
      ...new Set(
        pageRows
          .map((doc) => String(doc.data().actorUid ?? ""))
          .filter(Boolean),
      ),
    ];
    const profiles = await Promise.all(
      actorIds.map((id) => db.collection("users").doc(id).get()),
    );
    const actorNames = new Map(
      actorIds.map((id, index) => [
        id,
        String(
          profiles[index].data()?.displayName ??
            profiles[index].data()?.fullName ??
            profiles[index].data()?.username ??
            "Unknown user",
        ),
      ]),
    );
    const rows: AnalyticsRow[] = pageRows.map((doc) => {
      const data = doc.data();
      const roleIds = Array.isArray(data.actorRoleIds)
        ? data.actorRoleIds.filter(
            (id: unknown): id is string => typeof id === "string",
          )
        : [];
      return {
        id: doc.id,
        source: source.label,
        status: String(data.status ?? "success"),
        createdAt: timestampIso(data.createdAt),
        userName:
          actorNames.get(String(data.actorUid ?? "")) ??
          String(data.actorUsername ?? "Unknown user"),
        roleName:
          roleIds.map((id: string) => roleNames.get(id) ?? id).join(", ") ||
          "—",
        eventAction: String(data.action ?? "activity"),
        details: String(data.summary ?? data.action ?? ""),
        ipAddress: String(data.ip ?? "—"),
      };
    });
    const labels = [
      "Role Assignments",
      "Access Changes",
      "Account Status Changes",
    ];
    return {
      stat: {
        label: source.label,
        collection: source.collection,
        value: relevantCurrent.filter(matchesRole).length,
        previous: relevantPrevious.filter(matchesRole).length,
        pending: 0,
        breakdown: labels.map((label) => ({
          label,
          value: currentGroups.get(label) ?? 0,
        })),
        previousBreakdown: labels.map((label) => ({
          label,
          value: previousGroups.get(label) ?? 0,
        })),
      },
      rows,
      hasMore:
        selectedRows.length >
          (exportLimit > 25 ? exportLimit : query.page * query.pageSize) ||
        currentSnapshot.size > 2000,
    };
  }
  if (source.collection === "users") {
    const current = await count(
      base
        .where("createdAt", ">=", Timestamp.fromDate(start))
        .where("createdAt", "<=", Timestamp.fromDate(end)),
    );
    const previous = await count(
      base
        .where("createdAt", ">=", Timestamp.fromDate(previousStart))
        .where("createdAt", "<=", Timestamp.fromDate(previousEnd)),
    );
    const pending = await count(base.where("lockedUntil", ">", Date.now()));
    if (!includeRows)
      return {
        stat: {
          label: source.label,
          collection: source.collection,
          value: current,
          previous,
          pending,
        },
        rows: [] as AnalyticsRow[],
        hasMore: false,
      };
    let detailQuery = base
      .where("createdAt", ">=", Timestamp.fromDate(start))
      .where("createdAt", "<=", Timestamp.fromDate(end))
      .orderBy("createdAt", "desc");
    if (query.status !== "all")
      detailQuery = detailQuery.where("status", "==", query.status);
    const offset = (query.page - 1) * 25;
    const snapshot =
      exportLimit > 25
        ? await detailQuery.limit(exportLimit + 1).get()
        : await detailQuery.offset(offset).limit(26).get();
    const rows = snapshot.docs.slice(0, exportLimit).map((doc) => ({
      id: doc.id,
      source: source.label,
      status: String(doc.get("status") ?? "—"),
      createdAt: timestampIso(doc.get("createdAt")),
    }));
    return {
      stat: {
        label: source.label,
        collection: source.collection,
        value: current,
        previous,
        pending,
      },
      rows,
      hasMore: snapshot.size > exportLimit,
    };
  }
  if (widget.id === "academics") {
    const snapshot = await base.get();
    const classDocs =
      source.collection === "timetables" && query.className
        ? await db
            .collection("classes")
            .where("name", "==", query.className)
            .get()
        : null;
    const classIds = classDocs
      ? new Set(classDocs.docs.map((doc) => doc.id))
      : null;
    const records = snapshot.docs.map((doc) => {
      const data = doc.data();
      const createdAt = dateValue(data.createdAt);
      const active =
        source.collection === "timetables" ? true : data.isActive !== false;
      const status = active ? "active" : "inactive";
      const name = String(data.name ?? data.title ?? "");
      const classMatches =
        !query.className ||
        (source.collection === "classes"
          ? name === query.className
          : source.collection === "timetables"
            ? Boolean(classIds?.has(String(data.classId ?? "")))
            : true);
      const inCurrent = !createdAt || (createdAt >= start && createdAt <= end);
      const inPrevious = Boolean(
        createdAt && createdAt >= previousStart && createdAt <= previousEnd,
      );
      return {
        doc,
        data,
        active,
        status,
        name,
        classMatches,
        inCurrent,
        inPrevious,
        createdAt,
      };
    });
    const matches = records.filter(
      (item) =>
        item.classMatches &&
        (query.status === "all" || item.status === query.status),
    );
    const current = matches.filter((item) => item.inCurrent);
    const previous = matches.filter((item) => item.inPrevious);
    const selected =
      query.status === "all"
        ? records.filter((item) => item.classMatches)
        : records.filter(
            (item) => item.classMatches && item.status === query.status,
          );
    const recent = selected
      .filter(
        (item) =>
          !item.createdAt || (item.createdAt >= start && item.createdAt <= end),
      )
      .sort(
        (a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0),
      );
    const stats = {
      label: source.label,
      collection: source.collection,
      value:
        source.collection === "timetables"
          ? current.length
          : query.className && source.collection !== "classes"
            ? 0
            : current.length,
      previous: previous.length,
      pending: selected.filter((item) => !item.active).length,
    };
    const rows = recent
      .slice(
        0,
        exportLimit > 25 ? exportLimit : (sourcePageSize ?? query.pageSize),
      )
      .map(({ doc, data, status, name, createdAt }) => ({
        id: doc.id,
        source: source.label,
        status,
        createdAt: createdAt?.toISOString() ?? timestampIso(data.updatedAt),
        submittedBy: name || String(data.classId ?? ""),
        className: String(
          data.className ??
            data.class ??
            (source.collection === "classes" ? name : ""),
        ),
        details:
          source.collection === "teachers"
            ? String(data.designation ?? data.subject ?? "")
            : source.collection === "subjects"
              ? String(data.code ?? "")
              : source.collection === "timetables"
                ? `${Array.isArray(data.periods) ? data.periods.length : 0} periods`
                : String(data.section ?? ""),
      }));
    return { stat: stats, rows, hasMore: recent.length > rows.length };
  }
  if (widget.id === "content") {
    const snapshot = await base.get();
    const rowsAll = snapshot.docs
      .map((doc) => {
        const data = doc.data();
        const createdAt = dateValue(
          data.createdAt ?? data.publishedAt ?? data.date,
        );
        const rawStatus = String(
          data.status ??
            (data.isPublished === true || data.published === true
              ? "published"
              : "draft"),
        ).toLowerCase();
        const status = ["published", "scheduled", "archived"].includes(
          rawStatus,
        )
          ? rawStatus
          : "draft";
        const title = String(
          data.title ?? data.name ?? data.label ?? data.caption ?? doc.id,
        );
        const type =
          source.collection === "news" || source.collection === "cbse_notices"
            ? "Notices"
            : source.label;
        return { doc, data, createdAt, status, title, type };
      })
      .filter(
        (item) =>
          source.collection !== "mediaAssets" ||
          item.data.resource_type === "video",
      )
      .filter((item) => query.status === "all" || item.status === query.status)
      .filter(
        () =>
          !query.contentType ||
          query.contentType === "all" ||
          (query.contentType === "notices"
            ? ["news", "cbse_notices"].includes(source.collection)
            : query.contentType === "other"
              ? ["socialPosts", "calendarEvents", "galleryAlbums"].includes(
                  source.collection,
                )
              : source.collection === query.contentType),
      );
    const inWindow = (date: Date | null, from: Date, through: Date) =>
      !date || (date >= from && date <= through);
    const current = rowsAll.filter((item) =>
      inWindow(item.createdAt, start, end),
    );
    const previous = rowsAll.filter(
      (item) =>
        item.createdAt &&
        item.createdAt >= previousStart &&
        item.createdAt <= previousEnd,
    );
    const recent = current.sort(
      (a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0),
    );
    const selectedRows = recent.slice(
      0,
      exportLimit > 25 ? exportLimit : (sourcePageSize ?? query.pageSize),
    );
    const outputRows: AnalyticsRow[] = selectedRows.map(
      ({ doc, data, createdAt, status, title, type }) => ({
        id: doc.id,
        source: type,
        status,
        createdAt: createdAt?.toISOString() ?? timestampIso(data.updatedAt),
        subject: title,
        details: String(data.slug ?? data.category ?? data.format ?? ""),
      }),
    );
    const grouped =
      source.collection === "news" || source.collection === "cbse_notices"
        ? "Notices"
        : source.label;
    const stat = {
      label: grouped,
      collection: source.collection,
      value: current.length,
      previous: previous.length,
      pending: current.filter(
        (item) => item.status === "draft" || item.status === "scheduled",
      ).length,
    };
    return {
      stat,
      rows: outputRows,
      hasMore: recent.length > outputRows.length,
    };
  }
  if (SNAPSHOT_COLLECTIONS.has(source.collection)) {
    const value = await count(base);
    const pendingList = 0;
    if (!includeRows)
      return {
        stat: {
          label: source.label,
          collection: source.collection,
          value,
          previous: value,
          pending: pendingList,
        },
        rows: [] as AnalyticsRow[],
        hasMore: false,
      };
    let detailQuery = base;
    if (query.status !== "all")
      detailQuery = detailQuery.where("status", "==", query.status);
    const offset = (query.page - 1) * 25;
    const snapshot =
      exportLimit > 25
        ? await detailQuery.limit(exportLimit + 1).get()
        : await detailQuery.offset(offset).limit(26).get();
    const rows = snapshot.docs.slice(0, exportLimit).map((doc) => ({
      id: doc.id,
      source: source.label,
      status: String(doc.get("status") ?? "—"),
      createdAt: timestampIso(doc.get("createdAt")),
    }));
    return {
      stat: {
        label: source.label,
        collection: source.collection,
        value,
        previous: value,
        pending: pendingList,
      },
      rows,
      hasMore: snapshot.size > exportLimit,
    };
  }
  const dateField =
    widget.id === "careers" && source.collection === "careerApplications"
      ? "submittedAt"
      : "createdAt";
  const scopedBase = base;
  let currentQuery = base
    .where(dateField, ">=", Timestamp.fromDate(start))
    .where(dateField, "<=", Timestamp.fromDate(end));
  let previousQuery = base
    .where(dateField, ">=", Timestamp.fromDate(previousStart))
    .where(dateField, "<=", Timestamp.fromDate(previousEnd));
  if (
    widget.id === "admissions" &&
    source.collection === "admissionEnquiries"
  ) {
    if (query.className) {
      currentQuery = currentQuery.where(
        "classApplyingFor",
        "==",
        query.className,
      );
      previousQuery = previousQuery.where(
        "classApplyingFor",
        "==",
        query.className,
      );
      base = base.where("classApplyingFor", "==", query.className);
    }
    if (query.source) {
      currentQuery = currentQuery.where("board", "==", query.source);
      previousQuery = previousQuery.where("board", "==", query.source);
      base = base.where("board", "==", query.source);
    }
  }
  if (widget.id === "enquiries" && query.category) {
    currentQuery = currentQuery.where("category", "==", query.category);
    previousQuery = previousQuery.where("category", "==", query.category);
    base = base.where("category", "==", query.category);
  }
  if (widget.id === "careers" && query.jobType) {
    const field =
      source.collection === "careerApplications"
        ? "applicant.employmentType"
        : "employmentType";
    currentQuery = currentQuery.where(field, "==", query.jobType);
    previousQuery = previousQuery.where(field, "==", query.jobType);
    base = base.where(field, "==", query.jobType);
  }
  const usesFilteredWindowCounts =
    widget.id === "admissions" || widget.id === "enquiries";
  const readWindowDocuments = async (from: Date, through: Date) => {
    const snapshot = await scopedBase
      .where(dateField, ">=", Timestamp.fromDate(from))
      .where(dateField, "<=", Timestamp.fromDate(through))
      .orderBy(dateField, "desc")
      .select("classApplyingFor", "board", "category", "status")
      .get();
    return snapshot.docs;
  };
  const [currentWindowDocuments, previousWindowDocuments] =
    usesFilteredWindowCounts
      ? await Promise.all([
          readWindowDocuments(start, end),
          readWindowDocuments(previousStart, previousEnd),
        ])
      : [null, null];
  const matchesReportFilters = (doc: { get(fieldPath: string): unknown }) => {
    if (
      widget.id === "admissions" &&
      query.className &&
      doc.get("classApplyingFor") !== query.className
    )
      return false;
    if (
      widget.id === "admissions" &&
      query.source &&
      doc.get("board") !== query.source
    )
      return false;
    if (
      widget.id === "enquiries" &&
      query.category &&
      doc.get("category") !== query.category
    )
      return false;
    return true;
  };
  const statuses = pendingStatuses(widget.id, source.collection);
  const [value, previous, pending] = await Promise.all([
    currentWindowDocuments
      ? Promise.resolve(
          currentWindowDocuments.filter(matchesReportFilters).length,
        )
      : count(currentQuery),
    previousWindowDocuments
      ? Promise.resolve(
          previousWindowDocuments.filter(matchesReportFilters).length,
        )
      : count(previousQuery),
    statuses.length
      ? count(base.where("status", "in", statuses))
      : Promise.resolve(0),
  ]);
  const admissionBreakdown =
    includeRows &&
    widget.id === "admissions" &&
    source.collection === "admissionEnquiries"
      ? await Promise.all(
          ADMISSION_CLASSES.map(async (className) => ({
            label: className,
            value: currentWindowDocuments
              ? currentWindowDocuments.filter(
                  (doc) =>
                    matchesReportFilters(doc) &&
                    doc.get("classApplyingFor") === className,
                ).length
              : await count(
                  currentQuery.where("classApplyingFor", "==", className),
                ),
          })),
        )
      : undefined;
  const approved =
    includeRows &&
    widget.id === "admissions" &&
    source.collection === "admissionEnquiries"
      ? currentWindowDocuments
        ? currentWindowDocuments.filter(
            (doc) =>
              matchesReportFilters(doc) &&
              ["admitted", "approved"].includes(String(doc.get("status"))),
          ).length
        : await count(
            currentQuery.where("status", "in", ["admitted", "approved"]),
          )
      : undefined;
  const rejected =
    includeRows &&
    widget.id === "admissions" &&
    source.collection === "admissionEnquiries"
      ? currentWindowDocuments
        ? currentWindowDocuments.filter(
            (doc) =>
              matchesReportFilters(doc) && doc.get("status") === "rejected",
          ).length
        : await count(currentQuery.where("status", "==", "rejected"))
      : undefined;
  const statusBreakdown =
    includeRows && widget.id === "enquiries"
      ? await Promise.all(
          [
            { label: "Open", values: ["new", "open"] },
            {
              label: "In Progress",
              values: ["contacted", "escalated", "in_progress"],
            },
            { label: "Resolved", values: ["resolved"] },
            { label: "Closed", values: ["closed"] },
          ].map(async ({ label, values }) => ({
            label,
            value: currentWindowDocuments
              ? currentWindowDocuments.filter(
                  (doc) =>
                    matchesReportFilters(doc) &&
                    values.includes(String(doc.get("status"))),
                ).length
              : await count(currentQuery.where("status", "in", values)),
          })),
        )
      : undefined;
  const underReview =
    includeRows &&
    widget.id === "careers" &&
    source.collection === "careerApplications"
      ? // Aggregation queries otherwise implicitly order the submittedAt range
        // ascending, which needs a separate composite index. Match the existing
        // careers list index so the status cards work with deployed indexes too.
        await count(
          currentQuery
            .where("status", "==", "under_review")
            .orderBy(dateField, "desc"),
        )
      : undefined;
  const selected =
    includeRows &&
    widget.id === "careers" &&
    source.collection === "careerApplications"
      ? await count(
          currentQuery
            .where("status", "==", "selected")
            .orderBy(dateField, "desc"),
        )
      : undefined;
  const stat = {
    label: source.label,
    collection: source.collection,
    value,
    previous,
    pending,
    ...(approved === undefined ? {} : { approved }),
    ...(rejected === undefined ? {} : { rejected }),
    ...(statusBreakdown ? { statuses: statusBreakdown } : {}),
    ...(underReview === undefined ? {} : { underReview }),
    ...(selected === undefined ? {} : { selected }),
    ...(admissionBreakdown ? { breakdown: admissionBreakdown } : {}),
  };
  if (!includeRows)
    return {
      stat,
      rows: [] as AnalyticsRow[],
      hasMore: false,
    };
  const pageSize = sourcePageSize ?? query.pageSize;
  const requestedPage = sourcePageSize ? 1 : query.page;
  let detailQuery = base.orderBy(dateField, "desc");
  detailQuery = detailQuery
    .where(dateField, ">=", Timestamp.fromDate(start))
    .where(dateField, "<=", Timestamp.fromDate(end));
  if (query.status !== "all")
    detailQuery =
      widget.id === "admissions" && query.status === "admitted"
        ? detailQuery.where("status", "in", ["admitted", "approved"])
        : detailQuery.where("status", "==", query.status);
  const snapshot =
    exportLimit > 25
      ? await detailQuery.limit(exportLimit + 1).get()
      : await detailQuery
          .limit(pageSize * Math.min(requestedPage, 100) + 1)
          .get();
  const items =
    exportLimit > 25
      ? snapshot.docs
      : snapshot.docs.slice(
          (requestedPage - 1) * pageSize,
          requestedPage * pageSize + 1,
        );
  const rows = items
    .slice(0, exportLimit > 25 ? exportLimit : pageSize)
    .map((doc) => ({
      id: doc.id,
      source: source.label,
      status: String(doc.get("status") ?? "—"),
      createdAt: timestampIso(doc.get(dateField)),
      ...(widget.id === "admissions"
        ? {
            studentName: String(doc.get("studentName") ?? ""),
            className: String(doc.get("classApplyingFor") ?? ""),
            applicationType: String(
              doc.get("applicationType") ?? "Online Admission",
            ),
            applicationNumber: String(doc.get("applicationNumber") ?? doc.id),
          }
        : {}),
      ...(widget.id === "enquiries"
        ? {
            subject: String(
              doc.get("subject") ??
                doc.get("title") ??
                doc.get("message") ??
                "",
            ),
            submittedBy: String(
              doc.get("name") ??
                doc.get("studentName") ??
                doc.get("email") ??
                "",
            ),
            category: String(
              doc.get("category") ?? doc.get("requestType") ?? "",
            ),
          }
        : {}),
      ...(widget.id === "careers"
        ? (() => {
            const applicant = doc.get("applicant") as
              | Record<string, unknown>
              | undefined;
            return {
              applicationNumber: String(doc.get("applicationId") ?? doc.id),
              jobTitle: String(doc.get("jobTitle") ?? doc.get("title") ?? ""),
              applicantName: String(applicant?.fullName ?? ""),
              employmentType: String(
                applicant?.employmentType ?? doc.get("employmentType") ?? "",
              ),
            };
          })()
        : {}),
    }));
  return {
    stat,
    rows,
    hasMore:
      exportLimit > 25 ? items.length > exportLimit : items.length > pageSize,
  };
}

const QUICK_ACTIONS = [
  { permission: "users.manage", label: "Add user", href: "/admin/add-user" },
  { permission: "notices.create", label: "Add notice", href: "/admin/news" },
  {
    permission: "socialPosts.create",
    label: "Create social post",
    href: "/admin/social-posts",
  },
  {
    permission: "careers.manage",
    label: "Manage careers",
    href: "/admin/careers",
  },
] as const;

export async function loadOverview(
  session: AdminSession,
  knownAccess?: AdminAccess,
): Promise<OverviewReport> {
  const access = knownAccess ?? (await getAdminAccess(session));
  const widgets = await widgetsForActor(session, access);
  const cacheKey = rangeCacheKey(
    session,
    `overview:${widgets.map((item) => item.id).join(",")}`,
    undefined,
    access,
  );
  const cached = cacheGet<OverviewReport>(cacheKey);
  if (cached) return cached;
  const query: AnalyticsQuery = {
    range: "30d",
    status: "all",
    page: 1,
    pageSize: 25,
  };
  const sources = new Map<
    string,
    { widget: DashboardWidget; source: AnalyticsSource }
  >();
  for (const widget of widgets)
    for (const source of widget.sources) {
      if (
        access.superadmin ||
        access.permissions.some(
          (permission) => permission === source.permission,
        )
      )
        sources.set(`${source.collection}:${source.permission}`, {
          widget,
          source,
        });
    }
  const results = await Promise.all(
    [...sources.values()].map(({ widget, source }) =>
      readSource(
        widget,
        source,
        session,
        query,
        access.permissions,
        access.restrictedClassB,
        false,
      ),
    ),
  );
  const stats = results.map((result) => result.stat);
  const allKpis = widgets.flatMap((widget) => {
    const widgetStats = stats.filter((item) =>
      widget.id === "privacy"
        ? item.collection === "privacyRequests"
        : widget.sources.some(
            (source) => source.collection === item.collection,
          ),
    );
    return widgetStats.length
      ? [
          {
            id: widget.id,
            title: widget.title,
            href: widget.href,
            value: widgetStats.reduce((sum, stat) => sum + stat.value, 0),
            previous: widgetStats.reduce((sum, stat) => sum + stat.previous, 0),
            pending: widgetStats.reduce((sum, stat) => sum + stat.pending, 0),
            sourceLabel:
              widget.sources.length === 1 ? widgetStats[0].label : widget.title,
          },
        ]
      : [];
  });
  const privacyKpi = allKpis.find((item) => item.id === "privacy");
  const kpis = privacyKpi
    ? [
        ...allKpis.filter((item) => item.id !== "privacy").slice(0, 5),
        privacyKpi,
      ]
    : allKpis.slice(0, 6);
  const attention = allKpis
    .filter((item) => item.pending > 0)
    .slice(0, 6)
    .map((item) => ({
      title:
        item.id === "privacy"
          ? `${item.pending} privacy requests nearing deadline`
          : `${item.pending} ${item.sourceLabel.toLowerCase()} need attention`,
      count: item.pending,
      href: item.href,
    }));
  const activityPermitted =
    access.superadmin ||
    access.permissions.some((permission) => permission === "activity.view");
  let activity: ActivityItem[] = [];
  let activityByDay: Array<{ day: string; value: number }> = [];
  if (activityPermitted) {
    const snapshot = await getFirebaseAdminFirestore()
      .collection("activityLogs")
      .orderBy("createdAt", "desc")
      .limit(8)
      .get();
    activity = snapshot.docs.slice(0, 8).map((doc) => ({
      id: doc.id,
      action: String(doc.get("action") ?? "Activity"),
      category: String(doc.get("category") ?? "event"),
      createdAt: doc.get("createdAt")?.toDate?.()?.toISOString?.() ?? "",
    }));
  }
  const chartWidget =
    widgets.find((widget) => widget.id === "security") ?? widgets[0];
  const chartSource = chartWidget?.sources.find(
    (source) =>
      access.superadmin ||
      access.permissions.some((permission) => permission === source.permission),
  );
  if (chartWidget && chartSource) {
    const db = getFirebaseAdminFirestore();
    let chartQuery = db.collection(chartSource.collection) as Query;
    if (chartWidget.id === "my-workspace") {
      const profile = await db.collection("users").doc(session.uid).get();
      const teacherId = profile.data()?.teacherId;
      if (typeof teacherId === "string")
        chartQuery = chartQuery.where("teacherId", "==", teacherId);
      else chartQuery = chartQuery.where("teacherId", "==", "__none__");
    } else
      chartQuery = scopedQuery(
        chartSource,
        chartQuery,
        session.uid,
        access.permissions,
        access.restrictedClassB,
      );
    const firstDay = new Date();
    firstDay.setUTCDate(firstDay.getUTCDate() - 6);
    firstDay.setUTCHours(0, 0, 0, 0);
    const dailyCounts = await Promise.all(
      Array.from({ length: 7 }, (_, index) => {
        const dayStart = new Date(firstDay.getTime() + index * 86_400_000);
        const dayEnd = new Date(dayStart.getTime() + 86_400_000);
        return count(
          chartQuery
            .where("createdAt", ">=", Timestamp.fromDate(dayStart))
            .where("createdAt", "<", Timestamp.fromDate(dayEnd)),
        );
      }),
    );
    activityByDay = dailyCounts.map((value, index) => ({
      day: new Date(firstDay.getTime() + index * 86_400_000).toLocaleDateString(
        "en-IN",
        { weekday: "short", timeZone: "UTC" },
      ),
      value,
    }));
  }
  const quickActions = QUICK_ACTIONS.filter(
    (item) => access.superadmin || access.permissions.includes(item.permission),
  ).map(({ label, href }) => ({ label, href }));
  const report = {
    widgets: kpis,
    attention,
    activity,
    activityByDay,
    quickActions,
    updatedAt: new Date().toISOString(),
  };
  cacheSet(
    cacheKey,
    report,
    Math.min(90, ...widgets.map((widget) => widget.cacheSeconds)),
  );
  return report;
}

export async function loadSection(
  session: AdminSession,
  widget: DashboardWidget,
  query: AnalyticsQuery,
  knownAccess?: AdminAccess,
  exportAll = false,
): Promise<AnalyticsReport> {
  const access = knownAccess ?? (await getAdminAccess(session));
  const cacheKey = rangeCacheKey(
    session,
    `${widget.id}${exportAll ? ":export" : ""}`,
    query,
    access,
  );
  const cached = cacheGet<AnalyticsReport>(cacheKey);
  if (cached) return cached;
  const sourceChecks = widget.sources.map((source) => ({
    source,
    allowed: sourceIsPermitted(source, access.permissions) || access.superadmin,
  }));
  const sources = sourceChecks
    .filter((item) => item.allowed)
    .filter(
      (item) =>
        widget.id !== "enquiries" ||
        !query.type ||
        query.type === "all" ||
        item.source.collection === query.type,
    )
    .filter(
      (item) =>
        widget.id !== "security" ||
        !query.eventType ||
        query.eventType === "all" ||
        item.source.collection === query.eventType,
    )
    .filter(
      (item) =>
        widget.id !== "my-workspace" ||
        !query.workspaceType ||
        query.workspaceType === "all" ||
        item.source.collection === query.workspaceType,
    )
    .filter(
      (item) =>
        widget.id !== "security" ||
        query.status === "all" ||
        (["active", "expired", "revoked"].includes(query.status)
          ? item.source.collection === "adminSessions"
          : query.status === "failure"
            ? item.source.collection === "activityLogs"
            : query.status === "success"
              ? item.source.collection !== "adminSessions"
              : true),
    )
    .filter(
      (item) =>
        widget.id !== "academics" ||
        !query.academicType ||
        query.academicType === "all" ||
        item.source.collection === query.academicType,
    )
    .filter(
      (item) =>
        widget.id !== "content" ||
        !query.contentType ||
        query.contentType === "all" ||
        (query.contentType === "notices"
          ? ["news", "cbse_notices"].includes(item.source.collection)
          : query.contentType === "other"
            ? ["socialPosts", "calendarEvents", "galleryAlbums"].includes(
                item.source.collection,
              )
            : item.source.collection === query.contentType),
    )
    .map((item) => item.source);
  const exportLimit = exportAll
    ? Math.max(25, Math.floor(2000 / Math.max(sources.length, 1)))
    : 25;
  const loaded = await Promise.all(
    sources.map((source) =>
      readSource(
        widget,
        source,
        session,
        widget.id === "enquiries" ||
          widget.id === "careers" ||
          widget.id === "academics" ||
          widget.id === "content" ||
          widget.id === "security" ||
          widget.id === "privacy" ||
          widget.id === "my-workspace"
          ? { ...query, pageSize: 25 }
          : query,
        access.permissions,
        access.restrictedClassB,
        true,
        exportLimit,
        (widget.id === "enquiries" ||
          widget.id === "careers" ||
          widget.id === "academics" ||
          widget.id === "content" ||
          widget.id === "security" ||
          widget.id === "privacy" ||
          widget.id === "my-workspace") &&
          !exportAll
          ? query.page * query.pageSize
          : undefined,
      ),
    ),
  );
  const stats =
    widget.id === "users"
      ? loaded.flatMap((item) =>
          item.stat.collection === "activityLogs"
            ? [
                {
                  label: "User Activity",
                  collection: "user-activity-total",
                  value: item.stat.value,
                  previous: item.stat.previous,
                  pending: 0,
                },
                ...(item.stat.breakdown ?? []).map((entry) => ({
                  label: entry.label,
                  collection: `user-${entry.label.toLowerCase().replaceAll(" ", "-")}`,
                  value: entry.value,
                  previous:
                    ("previousBreakdown" in item.stat
                      ? item.stat.previousBreakdown
                      : undefined
                    )?.find((previous) => previous.label === entry.label)
                      ?.value ?? 0,
                  pending: 0,
                })),
              ]
            : [item.stat],
        )
      : loaded.map((item) => item.stat);
  const allRows = loaded
    .flatMap((item) => item.rows)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const rows =
    widget.id === "users" && !exportAll
      ? allRows.slice(0, query.pageSize)
      : (widget.id === "enquiries" ||
            widget.id === "careers" ||
            widget.id === "academics" ||
            widget.id === "content" ||
            widget.id === "security" ||
            widget.id === "privacy" ||
            widget.id === "my-workspace") &&
          !exportAll
        ? allRows.slice(
            (query.page - 1) * query.pageSize,
            query.page * query.pageSize,
          )
        : allRows.slice(0, exportAll ? 2000 : 25);
  let dailyActivity: Array<{ day: string; value: number }> = [];
  const dailySources =
    widget.id === "security" ||
    widget.id === "privacy" ||
    widget.id === "my-workspace"
      ? sources
      : widget.id === "users"
        ? sources
            .filter((source) => source.collection === "activityLogs")
            .slice(0, 1)
        : widget.id === "careers" ||
            widget.id === "academics" ||
            widget.id === "content"
          ? sources
          : sources.slice(0, 1);
  if (dailySources.length) {
    const firstDay = new Date();
    firstDay.setUTCDate(firstDay.getUTCDate() - 6);
    firstDay.setUTCHours(0, 0, 0, 0);
    const dailyTotals = Array.from({ length: 7 }, () => 0);
    await Promise.all(
      dailySources.map(async (source) => {
        if (widget.id === "my-workspace") {
          const db = getFirebaseAdminFirestore();
          let workspaceQuery = db.collection(source.collection) as Query;
          let dateField = "createdAt";
          if (source.collection === "timetables") {
            const profile = await db.collection("users").doc(session.uid).get();
            const teacherId = profile.data()?.teacherId;
            if (typeof teacherId !== "string") return;
            workspaceQuery = workspaceQuery.where("teacherId", "==", teacherId);
            dateField = "updatedAt";
          } else if (source.collection === "userNotifications") {
            workspaceQuery = db
              .collection("userNotifications")
              .doc(session.uid)
              .collection("items") as Query;
          } else {
            dateField = "startDate";
          }
          const snapshot = await workspaceQuery.limit(5001).get();
          snapshot.docs.forEach((doc) => {
            const data = doc.data();
            if (
              source.collection === "calendarEvents" &&
              (data.isActive === false || data.isPublished !== true)
            )
              return;
            const created = dateValue(data[dateField] ?? data.createdAt);
            if (!created || created < firstDay) return;
            const index = Math.floor(
              (created.getTime() - firstDay.getTime()) / 86_400_000,
            );
            if (index >= 0 && index < 7) dailyTotals[index] += 1;
          });
          return;
        }
        let chartQuery = scopedQuery(
          source,
          getFirebaseAdminFirestore().collection(source.collection) as Query,
          session.uid,
          access.permissions,
          access.restrictedClassB,
        );
        const dateField =
          (widget.id === "careers" || widget.id === "privacy") &&
          source.collection === "careerApplications"
            ? "submittedAt"
            : "createdAt";
        if (widget.id === "security" && source.collection === "adminSessions") {
          const sessions = await chartQuery.limit(5001).get();
          sessions.docs.forEach((doc) => {
            const created = dateValue(doc.get("createdAt"));
            if (!created || created < firstDay) return;
            const index = Math.floor(
              (created.getTime() - firstDay.getTime()) / 86_400_000,
            );
            if (index >= 0 && index < 7) dailyTotals[index] += 1;
          });
          return;
        }
        if (widget.id === "careers" && query.jobType) {
          chartQuery = chartQuery.where(
            source.collection === "careerApplications"
              ? "applicant.employmentType"
              : "employmentType",
            "==",
            query.jobType,
          );
        }
        if (widget.id === "careers" && query.status !== "all")
          chartQuery = chartQuery.where("status", "==", query.status);
        if (
          widget.id === "academics" &&
          query.status !== "all" &&
          source.collection !== "timetables"
        )
          chartQuery = chartQuery.where(
            "isActive",
            "==",
            query.status === "active",
          );
        if (widget.id === "content" && source.collection === "mediaAssets") {
          // Keep this query to the actor's existing scope only. Combining
          // resource_type with a createdAt range requires a composite index
          // that may not be deployed in every Firebase project. The content
          // report already reads these assets, so bucket the recent videos
          // in memory rather than making seven index-dependent count queries.
          const assets = await chartQuery
            .select("resource_type", dateField)
            .get();
          const chartEnd = new Date(firstDay.getTime() + 7 * 86_400_000);
          assets.docs.forEach((doc) => {
            if (doc.get("resource_type") !== "video") return;
            const created = dateValue(doc.get(dateField));
            if (!created || created < firstDay || created >= chartEnd) return;
            const index = Math.floor(
              (created.getTime() - firstDay.getTime()) / 86_400_000,
            );
            if (index >= 0 && index < 7) dailyTotals[index] += 1;
          });
          return;
        }
        const values = await Promise.all(
          Array.from({ length: 7 }, (_, index) => {
            const dayStart = new Date(firstDay.getTime() + index * 86_400_000);
            const dayEnd = new Date(dayStart.getTime() + 86_400_000);
            return count(
              chartQuery
                .where(dateField, ">=", Timestamp.fromDate(dayStart))
                .where(dateField, "<", Timestamp.fromDate(dayEnd)),
            );
          }),
        );
        values.forEach((value, index) => {
          dailyTotals[index] += value;
        });
      }),
    );
    dailyActivity = dailyTotals.map((value, index) => ({
      day: new Date(firstDay.getTime() + index * 86_400_000).toLocaleDateString(
        "en-IN",
        { weekday: "short", timeZone: "UTC" },
      ),
      value,
    }));
  }
  const window = resolveDateWindow(query);
  const report: AnalyticsReport = {
    section: widget.id,
    title: widget.title,
    updatedAt: new Date().toISOString(),
    start: window.start.toISOString(),
    end: window.end.toISOString(),
    stats,
    rows,
    activity: [],
    dailyActivity,
    hasMore:
      widget.id === "enquiries" ||
      widget.id === "careers" ||
      widget.id === "academics" ||
      widget.id === "content" ||
      widget.id === "users" ||
      widget.id === "security" ||
      widget.id === "privacy" ||
      widget.id === "my-workspace"
        ? allRows.length > query.page * query.pageSize ||
          loaded.some((item) => item.hasMore)
        : loaded.some((item) => item.hasMore),
  };
  cacheSet(cacheKey, report, widget.cacheSeconds);
  return report;
}

export async function authorizedWidget(
  session: AdminSession,
  section: string,
  knownAccess?: AdminAccess,
): Promise<DashboardWidget | null> {
  const widgets = await widgetsForActor(session, knownAccess);
  return widgets.find((widget) => widget.id === section) ?? null;
}

export async function exportableSourceLabels(
  session: AdminSession,
  widget: DashboardWidget,
  knownAccess?: AdminAccess,
): Promise<string[]> {
  const access = knownAccess ?? (await getAdminAccess(session));
  const checks = widget.sources.map((source) => {
    const permission =
      widget.id === "privacy" && source.collection === "careerApplications"
        ? "submissions.privacy.export"
        : widget.id === "my-workspace"
          ? "workspace.view.own"
          : EXPORT_PERMISSION_BY_COLLECTION[source.collection];
    return permission &&
      (access.superadmin ||
        access.permissions.some((held) => held === permission))
      ? source.label
      : null;
  });
  return checks.filter((label): label is string => label !== null);
}
