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

const CACHE_CAP = 300;
export type SourceStat = {
  label: string;
  collection: string;
  value: number;
  previous: number;
  pending: number;
};
export type AnalyticsRow = {
  id: string;
  source: string;
  status: string;
  createdAt: string;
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
  admissionEnquiries: "submissions.admission.export",
  generalEnquiries: "submissions.enquiries.export",
  parentComplaints: "submissions.complaints.export",
  studentComplaints: "submissions.complaints.export",
  careerApplications: "careers.applications.export",
  teachers: "academics.manage",
  classes: "academics.manage",
  subjects: "academics.manage",
  timetables: "academics.manage",
  users: "users.manage",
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
  return eligible.filter((widget) => preferred.has(widget.id));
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
    return collection === "careerApplications" ? ["new", "submitted"] : [];
  if (widget === "admissions") return ["new", "contacted"];
  if (widget === "enquiries")
    return collection === "generalEnquiries"
      ? ["new", "contacted"]
      : ["new", "contacted", "escalated", "open"];
  if (widget === "privacy") return [];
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
) {
  const db = getFirebaseAdminFirestore();
  const { start, end, previousStart, previousEnd } = resolveDateWindow(query);
  let base = db.collection(source.collection) as Query;
  if (widget.id === "my-workspace") {
    const profile = await db.collection("users").doc(session.uid).get();
    const teacherId = profile.data()?.teacherId;
    if (typeof teacherId !== "string")
      return {
        stat: {
          label: source.label,
          collection: source.collection,
          value: 0,
          previous: 0,
          pending: 0,
        },
        rows: [] as AnalyticsRow[],
      };
    base = base.where("teacherId", "==", teacherId);
  } else {
    base = scopedQuery(
      source,
      base,
      session.uid,
      permissions,
      restrictedClassB,
    );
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
    const rows = snapshot.docs
      .slice(0, exportLimit)
      .map((doc) => ({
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
  if (SNAPSHOT_COLLECTIONS.has(source.collection)) {
    const value = await count(base);
    const pendingList =
      widget.id === "content"
        ? source.collection === "cbse_notices"
          ? await count(base.where("isPublished", "==", false))
          : await count(base.where("status", "==", "draft"))
        : 0;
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
    const rows = snapshot.docs
      .slice(0, exportLimit)
      .map((doc) => ({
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
  const currentQuery = base
    .where("createdAt", ">=", Timestamp.fromDate(start))
    .where("createdAt", "<=", Timestamp.fromDate(end));
  const previousQuery = base
    .where("createdAt", ">=", Timestamp.fromDate(previousStart))
    .where("createdAt", "<=", Timestamp.fromDate(previousEnd));
  const statuses = pendingStatuses(widget.id, source.collection);
  const [value, previous, pending] = await Promise.all([
    count(currentQuery),
    count(previousQuery),
    widget.id === "privacy" && source.collection === "privacyRequests"
      ? privacyRequestsNearDeadline(base)
      : statuses.length
        ? count(base.where("status", "in", statuses))
        : Promise.resolve(0),
  ]);
  if (!includeRows)
    return {
      stat: {
        label: source.label,
        collection: source.collection,
        value,
        previous,
        pending,
      },
      rows: [] as AnalyticsRow[],
      hasMore: false,
    };
  const pageSize = 25;
  const requestedPage = query.page;
  let detailQuery = base.orderBy("createdAt", "desc");
  detailQuery = detailQuery
    .where("createdAt", ">=", Timestamp.fromDate(start))
    .where("createdAt", "<=", Timestamp.fromDate(end));
  if (query.status !== "all")
    detailQuery = detailQuery.where("status", "==", query.status);
  const snapshot =
    exportLimit > 25
      ? await detailQuery.limit(exportLimit + 1).get()
      : await detailQuery
          .limit(pageSize * Math.min(requestedPage, 4) + 1)
          .get();
  const items =
    exportLimit > 25
      ? snapshot.docs
      : snapshot.docs.slice(
          (requestedPage - 1) * pageSize,
          requestedPage * pageSize + 1,
        );
  const rows = items
    .slice(0, exportLimit)
    .map((doc) => ({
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
      previous,
      pending,
    },
    rows,
    hasMore: items.length > exportLimit,
  };
}

const QUICK_ACTIONS = [
  { permission: "users.manage", label: "Add user", href: "/admin/add-user" },
  { permission: "notices.create", label: "Add notice", href: "/admin/news" },
  {
    permission: "gallery.manage",
    label: "Upload gallery",
    href: "/admin/uploads",
  },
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
  const query: AnalyticsQuery = { range: "30d", status: "all", page: 1 };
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
      widget.sources.some((source) => source.collection === item.collection),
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
  const kpis = allKpis.slice(0, 6);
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
    activity = snapshot.docs
      .slice(0, 8)
      .map((doc) => ({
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
        query,
        access.permissions,
        access.restrictedClassB,
        true,
        exportLimit,
      ),
    ),
  );
  const stats = loaded.map((item) => item.stat);
  const rows = loaded
    .flatMap((item) => item.rows)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, exportAll ? 2000 : 25);
  const firstSource = sources[0];
  let dailyActivity: Array<{ day: string; value: number }> = [];
  if (firstSource) {
    let chartQuery = getFirebaseAdminFirestore().collection(
      firstSource.collection,
    ) as Query;
    if (widget.id === "my-workspace") {
      const profile = await getFirebaseAdminFirestore()
        .collection("users")
        .doc(session.uid)
        .get();
      const teacherId = profile.data()?.teacherId;
      chartQuery = chartQuery.where(
        "teacherId",
        "==",
        typeof teacherId === "string" ? teacherId : "__none__",
      );
    } else
      chartQuery = scopedQuery(
        firstSource,
        chartQuery,
        session.uid,
        access.permissions,
        access.restrictedClassB,
      );
    const firstDay = new Date();
    firstDay.setUTCDate(firstDay.getUTCDate() - 6);
    firstDay.setUTCHours(0, 0, 0, 0);
    const values = await Promise.all(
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
    dailyActivity = values.map((value, index) => ({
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
    hasMore: loaded.some((item) => item.hasMore),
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
    const permission = EXPORT_PERMISSION_BY_COLLECTION[source.collection];
    return permission &&
      (access.superadmin ||
        access.permissions.some((held) => held === permission))
      ? source.label
      : null;
  });
  return checks.filter((label): label is string => label !== null);
}
