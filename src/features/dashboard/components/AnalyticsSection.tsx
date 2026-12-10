"use client";
import { ToastOnMessage } from "@/components/shared/ui/Toast/ToastProvider";

import { Select } from "@/components/shared/ui/Select";
import { FieldLabel } from "@/components/shared/form/Field";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/shared/ui/DataTable/Table";
import { useCallback, useEffect, useMemo, useState } from "react";
import { formatSchoolDateTime } from "@/lib/format/date";
import Link from "next/link";
import {
  ArrowDownToLine,
  ArrowUpRight,
  CalendarDays,
  ChartColumnIncreasing,
  Check,
  CheckCircle2,
  CircleX,
  Clock3,
  Eye,
  FileText,
  Filter,
  GraduationCap,
  Layers3,
  Pencil,
  RefreshCw,
  Share2,
  UsersRound,
  MessageCircleMore,
  Tags,
  BriefcaseBusiness,
  BookOpen,
  GraduationCap as GraduationCapIcon,
  CalendarClock,
  Image as ImageIcon,
  Video,
  Megaphone,
  X,
  ShieldAlert,
  ShieldCheck,
  Activity,
  History,
  MoreVertical,
  LockKeyhole,
} from "lucide-react";
import { Button } from "@/components/shared/ui/Button";
import {
  DataTable,
  type DataTableColumn,
} from "@/components/shared/ui/DataTable/DataTable";
import { EmptyState } from "@/components/shared/ui/EmptyState";
import { FilterSelect } from "@/components/shared/form/FilterSelect/FilterSelect";
import { DateRangePicker } from "@/components/shared/form/DateRangePicker/DateRangePicker";
import { ChartCard } from "@/components/shared/ui/ChartCard/ChartCard";
import { Pagination } from "@/components/shared/ui/Pagination/Pagination";
import {
  ClassDonut,
  RecordDonut,
  ComparisonBars,
  DailyBars,
  PeriodComparison,
  VolumeBars,
  StatusDonut,
} from "@/components/shared/ui/AnalyticsCharts/AnalyticsCharts";
import { ADMISSION_BOARDS, ADMISSION_CLASSES } from "@/lib/admission-options";
import type { AnalyticsReport, AnalyticsRow } from "../analytics";

const statusStyles: Record<string, string> = {
  admitted: "bg-emerald-100 text-emerald-800",
  approved: "bg-emerald-100 text-emerald-800",
  rejected: "bg-rose-100 text-rose-800",
  new: "bg-blue-100 text-blue-800",
  contacted: "bg-amber-100 text-amber-800",
  shortlisted: "bg-violet-100 text-violet-800",
  selected: "bg-emerald-100 text-emerald-800",
  under_review: "bg-amber-100 text-amber-800",
  interview_scheduled: "bg-sky-100 text-sky-800",
  published: "bg-blue-100 text-blue-800",
  closed: "bg-slate-100 text-slate-700",
  draft: "bg-slate-100 text-slate-700",
};
const statusName = (status: string) =>
  status === "admitted"
    ? "Approved"
    : status
        .replaceAll("_", " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());

const analyticsSectionIcons = {
  admissions: GraduationCap,
  enquiries: UsersRound,
  careers: BriefcaseBusiness,
  academics: BookOpen,
  content: FileText,
  users: UsersRound,
  security: ShieldAlert,
  privacy: LockKeyhole,
  "my-workspace": UsersRound,
  certificates: FileText,
  bookings: CalendarClock,
} as const;

function AnalyticsSidebar({
  sections,
  current,
}: {
  sections: readonly { id: string; title: string }[];
  current: string;
}) {
  return (
    <nav
      aria-label="Analytics sections"
      className="h-fit min-w-0 rounded-2xl border border-orange-200 bg-white p-3"
    >
      <ul className="m-0 grid list-none gap-1 p-0">
        {sections.map((item) => {
          const Icon =
            analyticsSectionIcons[
              item.id as keyof typeof analyticsSectionIcons
            ];
          const active = item.id === current;
          return (
            <li key={item.id} className="min-w-0">
              <Link
                href={`/admin/dashboard/${item.id}`}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-11 min-w-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 ${active ? "bg-[#171a3a] text-white" : "text-slate-600 hover:bg-orange-50 hover:text-[#111b46]"}`}
              >
                {Icon && (
                  <Icon className="shrink-0" size={17} aria-hidden="true" />
                )}
                <span className="min-w-0 break-words">{item.title}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function MetricCard({
  title,
  value,
  icon,
  tone,
  note,
  suffix,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  tone: "orange" | "green" | "amber" | "red" | "purple";
  note?: string;
  suffix?: string;
}) {
  const color = {
    orange: "border-orange-200 bg-orange-50/40 text-orange-600",
    green: "border-emerald-200 bg-emerald-50/50 text-emerald-600",
    amber: "border-amber-200 bg-amber-50/60 text-amber-600",
    red: "border-rose-200 bg-rose-50/50 text-rose-600",
    purple: "border-violet-200 bg-violet-50/50 text-violet-600",
  }[tone];
  return (
    <div
      className={`flex min-h-28 min-w-0 items-center gap-4 rounded-2xl border p-4 shadow-sm ${color}`}
    >
      <span className="grid size-14 shrink-0 place-items-center rounded-full bg-white/80">
        {icon}
      </span>
      <div>
        <strong className="block text-3xl font-extrabold leading-none text-[#111b46]">
          {value.toLocaleString()}
          {suffix}
        </strong>
        <span className="mt-1 block text-sm font-bold text-[#111b46]">
          {title}
        </span>
        {note && (
          <span className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
            <ArrowUpRight size={13} />
            {note}
          </span>
        )}
      </div>
    </div>
  );
}

export function AnalyticsSection({
  section,
  canExport,
  sections,
}: {
  section: string;
  canExport: boolean;
  sections: readonly { id: string; title: string }[];
}) {
  const [report, setReport] = useState<AnalyticsReport | null>(null);
  const [range, setRange] = useState("30d");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [status, setStatus] = useState("all");
  const [className, setClassName] = useState("all");
  const [source, setSource] = useState("all");
  const [recordType, setRecordType] = useState("all");
  const [category, setCategory] = useState("all");
  const [jobType, setJobType] = useState("all");
  const [academicType, setAcademicType] = useState("all");
  const [contentType, setContentType] = useState("all");
  const [roleId, setRoleId] = useState("all");
  const [eventType, setEventType] = useState("all");
  const [requestType, setRequestType] = useState("all");
  const [dataSubject, setDataSubject] = useState("");
  const [workspaceType, setWorkspaceType] = useState("all");
  const [pageSize, setPageSize] = useState(
    section === "admissions"
      ? 5
      : section === "enquiries" || section === "careers"
        ? 10
        : 25,
  );
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const isAdmissions = section === "admissions";
  const isEnquiries = section === "enquiries";
  const isCareers = section === "careers";
  const isAcademics = section === "academics";
  const isContent = section === "content";
  const isUsers = section === "users";
  const isSecurity = section === "security";
  const isPrivacy = section === "privacy";
  const isWorkspace = section === "my-workspace";
  useEffect(() => {
    setPageSize(
      isAdmissions
        ? 5
        : isEnquiries ||
            isCareers ||
            isAcademics ||
            isContent ||
            isUsers ||
            isSecurity ||
            isPrivacy ||
            isWorkspace
          ? 10
          : 25,
    );
    setPage(1);
  }, [
    section,
    isAdmissions,
    isEnquiries,
    isCareers,
    isAcademics,
    isContent,
    isUsers,
    isSecurity,
    isPrivacy,
    isWorkspace,
  ]);
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        range,
        status: isContent ? "all" : status,
        page: String(page),
        pageSize: String(pageSize),
      });
      if (isSecurity && eventType !== "all") params.set("eventType", eventType);
      if (isPrivacy && requestType !== "all")
        params.set("requestType", requestType);
      if (isPrivacy && dataSubject.trim())
        params.set("dataSubject", dataSubject.trim());
      if (isWorkspace && workspaceType !== "all")
        params.set("workspaceType", workspaceType);
      if (range === "custom") {
        if (from) params.set("from", from);
        if (to) params.set("to", to);
      }
      if (isAdmissions && className !== "all")
        params.set("className", className);
      if (isAdmissions && source !== "all") params.set("source", source);
      if (isEnquiries && recordType !== "all") params.set("type", recordType);
      if (isEnquiries && category !== "all") params.set("category", category);
      if (isCareers && jobType !== "all") params.set("jobType", jobType);
      if (isAcademics && academicType !== "all")
        params.set("academicType", academicType);
      if (isAcademics && className !== "all")
        params.set("className", className);
      if (isContent && contentType !== "all")
        params.set("contentType", contentType);
      if (isUsers && roleId !== "all") params.set("roleId", roleId);
      const response = await fetch(
        `/api/admin/analytics/${section}?${params}`,
        { cache: "no-store" },
      );
      const result = (await response.json()) as AnalyticsReport & {
        error?: string;
      };
      if (!response.ok)
        throw new Error(result.error ?? "This report could not be loaded.");
      setReport(result);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "This report could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, [
    className,
    from,
    isAdmissions,
    isEnquiries,
    isCareers,
    isAcademics,
    isContent,
    academicType,
    contentType,
    isUsers,
    isSecurity,
    eventType,
    isPrivacy,
    requestType,
    dataSubject,
    isWorkspace,
    workspaceType,
    roleId,
    jobType,
    recordType,
    category,
    page,
    pageSize,
    range,
    section,
    source,
    status,
    to,
  ]);
  useEffect(() => {
    void load();
  }, [load]);

  const columns = useMemo<DataTableColumn<AnalyticsRow>[]>(
    () =>
      isWorkspace
        ? [
            {
              key: "source",
              label: "Activity Type",
              sortable: true,
              render: (row) => (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${row.source === "Notifications" ? "bg-blue-50 text-blue-700" : row.source === "School events" ? "bg-violet-50 text-violet-700" : "bg-orange-50 text-orange-700"}`}
                >
                  {row.source === "Notifications" ? (
                    <MessageCircleMore size={14} />
                  ) : row.source === "School events" ? (
                    <CalendarDays size={14} />
                  ) : (
                    <BookOpen size={14} />
                  )}
                  {row.source === "My timetable"
                    ? "Timetable"
                    : row.source === "School events"
                      ? "Event"
                      : "Notification"}
                </span>
              ),
            },
            {
              key: "subject",
              label: "Title / Details",
              sortable: true,
              render: (row) => (
                <div>
                  <span className="font-semibold text-[#111b46]">
                    {row.subject || "Workspace update"}
                  </span>
                  {row.details && (
                    <span className="block max-w-xl truncate text-xs text-slate-500">
                      {row.details}
                    </span>
                  )}
                </div>
              ),
            },
            {
              key: "status",
              label: "Status",
              sortable: true,
              render: (row) => (
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-bold ${row.status === "read" || row.status === "active" ? "bg-emerald-100 text-emerald-800" : row.status === "unread" ? "bg-blue-100 text-blue-800" : row.status === "upcoming" ? "bg-violet-100 text-violet-800" : "bg-amber-100 text-amber-800"}`}
                >
                  {statusName(row.status)}
                </span>
              ),
            },
            {
              key: "createdAt",
              label: "Date & Time",
              sortable: true,
              render: (row) =>
                row.createdAt ? formatSchoolDateTime(row.createdAt) : "—",
            },
            {
              key: "actions",
              label: "Actions",
              render: (row) => {
                const href =
                  row.source === "Notifications"
                    ? "/admin/notifications"
                    : row.source === "School events"
                      ? "/school-info/academic-calendar"
                      : "/admin/academics/timetables";
                return (
                  <span className="flex gap-1">
                    <Link
                      aria-label={`View ${row.subject || row.id}`}
                      href={href}
                      className="grid size-8 place-items-center rounded-lg border border-slate-200 hover:bg-slate-50"
                    >
                      <Eye size={16} />
                    </Link>
                    <Link
                      aria-label={`Open ${row.source}`}
                      href={href}
                      className="grid size-8 place-items-center rounded-lg border border-slate-200 hover:bg-slate-50"
                    >
                      <ArrowUpRight size={15} />
                    </Link>
                  </span>
                );
              },
            },
          ]
        : isPrivacy
          ? [
              { key: "source", label: "Record Type", sortable: true },
              { key: "id", label: "Record ID" },
              {
                key: "userName",
                label: "Requester / User",
                sortable: true,
                render: (row) => row.userName || "—",
              },
              {
                key: "details",
                label: "Details",
                render: (row) => row.details || row.subject || "—",
              },
              {
                key: "status",
                label: "Status",
                sortable: true,
                render: (row) => (
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-bold ${["completed", "resolved", "closed", "granted"].includes(row.status) ? "bg-emerald-100 text-emerald-800" : row.status === "pending" || row.status === "new" ? "bg-amber-100 text-amber-800" : "bg-rose-100 text-rose-800"}`}
                  >
                    {row.status === "new"
                      ? "Pending"
                      : ["resolved", "closed"].includes(row.status)
                        ? "Completed"
                        : statusName(row.status)}
                  </span>
                ),
              },
              {
                key: "createdAt",
                label: "Created On",
                sortable: true,
                render: (row) =>
                  row.createdAt ? formatSchoolDateTime(row.createdAt) : "—",
              },
              {
                key: "actions",
                label: "Actions",
                render: (row) => {
                  const href =
                    row.source === "Consent records"
                      ? "/admin/careers?tab=applications"
                      : "/admin/submissions/privacy-requests";
                  return (
                    <span className="flex gap-1">
                      <Link
                        aria-label={`View ${row.id}`}
                        href={href}
                        className="grid size-8 place-items-center rounded-lg border border-slate-200 hover:bg-slate-50"
                      >
                        <Eye size={16} />
                      </Link>
                      <Link
                        aria-label={`Edit ${row.id}`}
                        href={`${href}${href.includes("?") ? "&" : "?"}edit=${encodeURIComponent(row.id)}`}
                        className="grid size-8 place-items-center rounded-lg border border-slate-200 hover:bg-slate-50"
                      >
                        <Pencil size={15} />
                      </Link>
                      <Link
                        aria-label={`More actions for ${row.id}`}
                        href={href}
                        className="grid size-8 place-items-center rounded-lg border border-slate-200 hover:bg-slate-50"
                      >
                        <MoreVertical size={16} />
                      </Link>
                    </span>
                  );
                },
              },
            ]
          : isSecurity
            ? [
                { key: "source", label: "Event Type", sortable: true },
                { key: "id", label: "Event ID" },
                {
                  key: "details",
                  label: "Details",
                  render: (row) => row.details || "—",
                },
                {
                  key: "userName",
                  label: "User",
                  sortable: true,
                  render: (row) => row.userName || "Unknown user",
                },
                {
                  key: "status",
                  label: "Status",
                  sortable: true,
                  render: (row) => (
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-bold ${row.status === "success" || row.status === "active" ? "bg-emerald-100 text-emerald-800" : row.status === "failure" ? "bg-rose-100 text-rose-800" : "bg-amber-100 text-amber-800"}`}
                    >
                      {statusName(row.status)}
                    </span>
                  ),
                },
                {
                  key: "createdAt",
                  label: "Date & Time",
                  sortable: true,
                  render: (row) =>
                    row.createdAt ? formatSchoolDateTime(row.createdAt) : "—",
                },
                {
                  key: "ipAddress",
                  label: "IP Address",
                  render: (row) => row.ipAddress || "—",
                },
                {
                  key: "actions",
                  label: "Actions",
                  render: (row) => (
                    <span className="flex gap-1">
                      <Link
                        aria-label={`View ${row.eventAction || "security event"}`}
                        href="/admin/system-activity"
                        className="grid size-8 place-items-center rounded-lg border border-slate-200 hover:bg-slate-50"
                      >
                        <Eye size={16} />
                      </Link>
                      <Link
                        aria-label={`More actions for ${row.id}`}
                        href="/admin/system-activity"
                        className="grid size-8 place-items-center rounded-lg border border-slate-200 hover:bg-slate-50"
                      >
                        <MoreVertical size={16} />
                      </Link>
                    </span>
                  ),
                },
              ]
            : isUsers
              ? [
                  {
                    key: "userName",
                    label: "User",
                    sortable: true,
                    render: (row) => row.userName || "—",
                  },
                  {
                    key: "roleName",
                    label: "Role",
                    render: (row) => row.roleName || "—",
                  },
                  {
                    key: "eventAction",
                    label: "Action",
                    sortable: true,
                    render: (row) => (
                      <span className="rounded-full bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-800">
                        {row.eventAction || "—"}
                      </span>
                    ),
                  },
                  {
                    key: "details",
                    label: "Details",
                    render: (row) => row.details || "—",
                  },
                  {
                    key: "status",
                    label: "Status",
                    sortable: true,
                    render: (row) => (
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-bold ${row.status === "success" ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"}`}
                      >
                        {statusName(row.status)}
                      </span>
                    ),
                  },
                  {
                    key: "createdAt",
                    label: "Date & Time",
                    sortable: true,
                    render: (row) =>
                      row.createdAt ? formatSchoolDateTime(row.createdAt) : "—",
                  },
                  {
                    key: "ipAddress",
                    label: "IP Address",
                    render: (row) => row.ipAddress || "—",
                  },
                  {
                    key: "actions",
                    label: "Actions",
                    render: (row) => (
                      <span className="flex gap-1">
                        <Link
                          aria-label={`View activity for ${row.userName || "user"}`}
                          href="/admin/system-activity"
                          className="grid size-8 place-items-center rounded-lg border border-slate-200 hover:bg-slate-50"
                        >
                          <Eye size={16} />
                        </Link>
                        <Link
                          aria-label={`Manage ${row.userName || "user"}`}
                          href="/admin/users"
                          className="grid size-8 place-items-center rounded-lg border border-slate-200 hover:bg-slate-50"
                        >
                          <Pencil size={15} />
                        </Link>
                      </span>
                    ),
                  },
                ]
              : isContent
                ? [
                    {
                      key: "source",
                      label: "Record Type",
                      sortable: true,
                      render: (row) => row.source.replace("Notices", "Notice"),
                    },
                    { key: "id", label: "Record ID" },
                    {
                      key: "subject",
                      label: "Title / Name",
                      render: (row) => row.subject || "—",
                    },
                    {
                      key: "status",
                      label: "Status",
                      sortable: true,
                      render: (row) => (
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-bold ${row.status === "published" ? "bg-emerald-100 text-emerald-800" : row.status === "draft" ? "bg-amber-100 text-amber-800" : "bg-blue-100 text-blue-800"}`}
                        >
                          {statusName(row.status)}
                        </span>
                      ),
                    },
                    {
                      key: "createdAt",
                      label: "Created On",
                      sortable: true,
                      render: (row) =>
                        row.createdAt
                          ? formatSchoolDateTime(row.createdAt)
                          : "—",
                    },
                    {
                      key: "actions",
                      label: "Actions",
                      render: (row) => {
                        const retiredContent = [
                          "Pages",
                          "Video Media",
                          "Gallery Photos",
                          "Albums",
                        ].includes(row.source);
                        const href =
                          row.source === "Notice" ||
                          row.source === "Notices" ||
                          row.source === "CBSE notices"
                            ? "/admin/news"
                            : row.source === "Social posts"
                              ? "/admin/social-posts"
                              : retiredContent
                                ? ""
                                : "/admin/school-calendar";
                        return href ? (
                          <span className="flex gap-1">
                            <Link
                              aria-label={`View ${row.subject || row.id}`}
                              href={href}
                              className="grid size-8 place-items-center rounded-lg border border-slate-200 hover:bg-slate-50"
                            >
                              <Eye size={16} />
                            </Link>
                            <Link
                              aria-label={`Edit ${row.subject || row.id}`}
                              href={href}
                              className="grid size-8 place-items-center rounded-lg border border-slate-200 hover:bg-slate-50"
                            >
                              <Pencil size={15} />
                            </Link>
                          </span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        );
                      },
                    },
                  ]
                : isAcademics
                  ? [
                      { key: "source", label: "Record Type", sortable: true },
                      { key: "id", label: "Record ID" },
                      {
                        key: "submittedBy",
                        label: "Name / Title",
                        render: (row) => row.submittedBy || "—",
                      },
                      {
                        key: "className",
                        label: "Class",
                        render: (row) => row.className || "—",
                      },
                      {
                        key: "details",
                        label: "Details",
                        render: (row) => row.details || "—",
                      },
                      {
                        key: "status",
                        label: "Status",
                        sortable: true,
                        render: (row) => (
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-bold ${row.status === "active" ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-700"}`}
                          >
                            {statusName(row.status)}
                          </span>
                        ),
                      },
                      {
                        key: "createdAt",
                        label: "Created On",
                        sortable: true,
                        render: (row) =>
                          row.createdAt
                            ? formatSchoolDateTime(row.createdAt)
                            : "—",
                      },
                      {
                        key: "actions",
                        label: "Actions",
                        render: (row) => {
                          const moduleName =
                            row.source === "Teachers" ||
                            row.source === "Subjects"
                              ? "teachers"
                              : row.source === "Classes"
                                ? "classes"
                                : "timetables";
                          const href = `/admin/academics/${moduleName}`;
                          return (
                            <span className="flex gap-1">
                              <Link
                                aria-label={`View ${row.id}`}
                                href={href}
                                className="grid size-8 place-items-center rounded-lg border border-slate-200 hover:bg-slate-50"
                              >
                                <Eye size={16} />
                              </Link>
                              <Link
                                aria-label={`Edit ${row.id}`}
                                href={href}
                                className="grid size-8 place-items-center rounded-lg border border-slate-200 hover:bg-slate-50"
                              >
                                <Pencil size={15} />
                              </Link>
                            </span>
                          );
                        },
                      },
                    ]
                  : isCareers
                    ? [
                        { key: "source", label: "Record Type", sortable: true },
                        {
                          key: "applicationNumber",
                          label: "Record ID",
                          render: (row) => row.applicationNumber || row.id,
                        },
                        {
                          key: "jobTitle",
                          label: "Title / Position",
                          render: (row) => row.jobTitle || "—",
                        },
                        {
                          key: "employmentType",
                          label: "Job Type",
                          render: (row) => row.employmentType || "—",
                        },
                        {
                          key: "status",
                          label: "Status",
                          sortable: true,
                          render: (row) => (
                            <span
                              className={`rounded-full px-2.5 py-1 text-xs font-bold ${statusStyles[row.status.toLowerCase()] ?? "bg-blue-100 text-blue-800"}`}
                            >
                              {statusName(row.status)}
                            </span>
                          ),
                        },
                        {
                          key: "createdAt",
                          label: "Created On",
                          sortable: true,
                          render: (row) =>
                            row.createdAt
                              ? formatSchoolDateTime(row.createdAt)
                              : "—",
                        },
                        {
                          key: "actions",
                          label: "Actions",
                          render: (row) => {
                            const tab =
                              row.source === "Applications"
                                ? "applications"
                                : "vacancies";
                            const param =
                              row.source === "Applications"
                                ? "applicationId"
                                : "jobId";
                            const href = `/admin/careers?tab=${tab}&${param}=${encodeURIComponent(row.id)}`;
                            return (
                              <span className="flex gap-1">
                                <Link
                                  aria-label={`View ${row.jobTitle || row.id}`}
                                  href={href}
                                  className="grid size-8 place-items-center rounded-lg border border-slate-200 hover:bg-slate-50"
                                >
                                  <Eye size={16} />
                                </Link>
                                <Link
                                  aria-label={`Edit ${row.jobTitle || row.id}`}
                                  href={`${href}&edit=1`}
                                  className="grid size-8 place-items-center rounded-lg border border-slate-200 hover:bg-slate-50"
                                >
                                  <Pencil size={15} />
                                </Link>
                              </span>
                            );
                          },
                        },
                      ]
                    : isEnquiries
                      ? [
                          { key: "source", label: "Type", sortable: true },
                          { key: "id", label: "Reference ID" },
                          {
                            key: "subject",
                            label: "Subject / Title",
                            render: (row) => row.subject || "—",
                          },
                          {
                            key: "submittedBy",
                            label: "Submitted By",
                            render: (row) => row.submittedBy || "—",
                          },
                          {
                            key: "status",
                            label: "Status",
                            sortable: true,
                            render: (row) => statusName(row.status),
                          },
                          {
                            key: "createdAt",
                            label: "Created On",
                            sortable: true,
                            render: (row) =>
                              row.createdAt
                                ? formatSchoolDateTime(row.createdAt)
                                : "—",
                          },
                          {
                            key: "actions",
                            label: "Actions",
                            render: (row) => {
                              const href =
                                row.source === "Parent complaints"
                                  ? "/admin/submissions/parent-complaints"
                                  : row.source === "Student complaints"
                                    ? "/admin/submissions/student-complaints"
                                    : "/admin/submissions/contact";
                              return (
                                <span className="flex gap-1">
                                  <Link
                                    aria-label={`View ${row.id}`}
                                    href={href}
                                    className="grid size-8 place-items-center rounded-lg border border-slate-200 hover:bg-slate-50"
                                  >
                                    <Eye size={16} />
                                  </Link>
                                  <Link
                                    aria-label={`Edit ${row.id}`}
                                    href={`${href}?edit=${encodeURIComponent(row.id)}`}
                                    className="grid size-8 place-items-center rounded-lg border border-slate-200 hover:bg-slate-50"
                                  >
                                    <Pencil size={15} />
                                  </Link>
                                </span>
                              );
                            },
                          },
                        ]
                      : [
                          {
                            key: "source",
                            label: "Record type",
                            sortable: true,
                          },
                          { key: "id", label: "Record ID" },
                          {
                            key: "status",
                            label: "Status",
                            sortable: true,
                            render: (row) => statusName(row.status),
                          },
                          {
                            key: "createdAt",
                            label: "Created",
                            sortable: true,
                            render: (row) =>
                              row.createdAt
                                ? formatSchoolDateTime(row.createdAt)
                                : "—",
                          },
                        ],
    [
      isEnquiries,
      isCareers,
      isAcademics,
      isContent,
      isUsers,
      isSecurity,
      isPrivacy,
      isWorkspace,
    ],
  );
  const exportCsv = async () => {
    const params = new URLSearchParams({
      range,
      status: isContent ? "all" : status,
      page: String(page),
      pageSize: String(pageSize),
      export: "csv",
    });
    if (isSecurity && eventType !== "all") params.set("eventType", eventType);
    if (isPrivacy && requestType !== "all")
      params.set("requestType", requestType);
    if (isPrivacy && dataSubject.trim())
      params.set("dataSubject", dataSubject.trim());
    if (isWorkspace && workspaceType !== "all")
      params.set("workspaceType", workspaceType);
    if (range === "custom") {
      params.set("from", from);
      params.set("to", to);
    }
    if (isAdmissions && className !== "all") params.set("className", className);
    if (isAdmissions && source !== "all") params.set("source", source);
    if (isEnquiries && recordType !== "all") params.set("type", recordType);
    if (isEnquiries && category !== "all") params.set("category", category);
    if (isCareers && jobType !== "all") params.set("jobType", jobType);
    if (isAcademics && academicType !== "all")
      params.set("academicType", academicType);
    if (isAcademics && className !== "all") params.set("className", className);
    if (isContent && contentType !== "all")
      params.set("contentType", contentType);
    if (isUsers && roleId !== "all") params.set("roleId", roleId);
    const response = await fetch(`/api/admin/analytics/${section}?${params}`, {
      cache: "no-store",
    });
    if (!response.ok) {
      setError("CSV export could not be prepared.");
      return;
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${section}-analytics.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  };
  const recordCount = isUsers
    ? (report?.stats.find((item) => item.collection === "user-activity-total")
        ?.value ?? 0)
    : (report?.stats.reduce((sum, stat) => sum + stat.value, 0) ?? 0);
  const securityStat = (collection: string) =>
    report?.stats.find((item) => item.collection === collection);
  const usersStat = report?.stats.find((item) => item.collection === "users");
  const privacyStat = (collection: string) =>
    report?.stats.find((item) => item.collection === collection);
  const rolesStat = report?.stats.find((item) => item.collection === "roles");
  const userEventGroups =
    report?.stats.filter(
      (item) =>
        item.collection.startsWith("user-") &&
        item.collection !== "user-activity-total",
    ) ?? [];
  const userVolume = [
    {
      label: "User Accounts",
      value: usersStat?.value ?? 0,
      previous: usersStat?.previous ?? 0,
    },
    ...userEventGroups,
  ];
  const stat =
    report?.stats.find((item) => item.collection === "admissionEnquiries") ??
    report?.stats[0];
  const contentGroups = [
    { label: "Pages", collections: ["pages"] },
    { label: "Notices", collections: ["news", "cbse_notices"] },
    { label: "Gallery Photos", collections: ["galleryPhotos"] },
    { label: "Video Media", collections: ["mediaAssets"] },
    { label: "Downloads", collections: ["downloads"] },
    {
      label: "Other Content",
      collections: ["socialPosts", "calendarEvents", "galleryAlbums"],
    },
  ].map(({ label, collections }) => ({
    label,
    value:
      report?.stats
        .filter((item) => collections.includes(item.collection))
        .reduce((sum, item) => sum + item.value, 0) ?? 0,
    previous:
      report?.stats
        .filter((item) => collections.includes(item.collection))
        .reduce((sum, item) => sum + item.previous, 0) ?? 0,
  }));
  const privacyGroups = [
    {
      label: "Privacy Requests",
      value: privacyStat("privacyRequests")?.value ?? 0,
      previous: privacyStat("privacyRequests")?.previous ?? 0,
    },
    {
      label: "Consent Records",
      value: privacyStat("careerApplications")?.value ?? 0,
      previous: privacyStat("careerApplications")?.previous ?? 0,
    },
    {
      label: "Compliance Incidents",
      value: privacyStat("privacyRequests")?.incidents ?? 0,
      previous: privacyStat("privacyRequests")?.previousIncidents ?? 0,
    },
  ];
  const workspaceStat = (collection: string) =>
    report?.stats.find((item) => item.collection === collection);
  const workspaceGroups = [
    {
      label: "Timetable Entries",
      value: workspaceStat("timetables")?.value ?? 0,
      previous: workspaceStat("timetables")?.previous ?? 0,
    },
    {
      label: "Notifications",
      value: workspaceStat("workspaceNotifications")?.value ?? 0,
      previous: workspaceStat("workspaceNotifications")?.previous ?? 0,
    },
    {
      label: "School Events",
      value: workspaceStat("workspaceEvents")?.value ?? 0,
      previous: workspaceStat("workspaceEvents")?.previous ?? 0,
    },
  ];
  const rangeValue = {
    range: range as "7d" | "30d" | "90d" | "custom",
    from,
    to,
  };
  const trend = stat ? stat.value - stat.previous : 0;
  const percentage = stat?.previous
    ? Math.round((trend / stat.previous) * 100)
    : 0;
  const recordHref = "/admin/submissions/online-admission";

  return (
    <main className="mx-auto w-full max-w-[1500px] min-w-0 overflow-x-clip bg-[#fffdfb] p-4 sm:p-6">
      <div className="grid min-w-0 gap-4 md:grid-cols-[200px_minmax(0,1fr)] lg:grid-cols-[232px_minmax(0,1fr)]">
        <AnalyticsSidebar sections={sections} current={section} />
        <div className="min-w-0 space-y-4">
          <header className="flex min-w-0 flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <span className="grid size-12 place-items-center rounded-full bg-orange-50 text-orange-600">
                {isWorkspace ? (
                  <Layers3 size={30} />
                ) : isPrivacy ? (
                  <ShieldCheck size={30} />
                ) : isSecurity ? (
                  <ShieldAlert size={30} />
                ) : isUsers ? (
                  <UsersRound size={30} />
                ) : isContent ? (
                  <Layers3 size={30} />
                ) : isAcademics ? (
                  <BookOpen size={30} />
                ) : isEnquiries ? (
                  <MessageCircleMore size={30} />
                ) : isCareers ? (
                  <BriefcaseBusiness size={30} />
                ) : (
                  <GraduationCap size={30} />
                )}
              </span>
              <div>
                <p className="m-0 text-sm font-semibold text-orange-700">
                  {isAdmissions ? "Academics" : "Analytics"}
                </p>
                <h1 className="m-0 text-2xl font-extrabold tracking-tight text-[#111b46] sm:text-3xl">
                  {report?.title ?? "Dashboard report"}
                </h1>
                <p className="m-0 text-sm text-slate-600">
                  {isWorkspace
                    ? "Your personalized dashboard for teaching periods, notifications, and upcoming school events."
                    : isPrivacy
                      ? "Track and manage privacy requests, consent records, and data compliance activities (DPDP Act, 2023)."
                      : isSecurity
                        ? "Monitor security, admin sessions and audit activity for the selected period."
                        : isUsers
                          ? "Track user accounts, roles and access activity for the selected period."
                          : isContent
                            ? "Track, create and record activity across school content."
                            : isAcademics
                              ? "Track teachers, classes, subjects and timetable records for the selected period."
                              : isAdmissions
                                ? "Track, manage and analyze admission enquiries and applications for the selected period."
                                : isEnquiries
                                  ? "Track enquiries and complaints, review workload, and monitor response status."
                                  : isCareers
                                    ? "Track career applications and job openings for the selected period."
                                    : "Counts, status and record activity for the selected period."}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => void load()}
                disabled={loading}
              >
                <RefreshCw size={16} />
                Refresh
              </Button>
              {canExport && (
                <Button type="button" onClick={() => void exportCsv()}>
                  <ArrowDownToLine size={17} />
                  Export CSV
                </Button>
              )}
            </div>
          </header>

          <section
            aria-label="Report filters"
            className={`grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 xl:items-end ${isContent ? "xl:grid-cols-[1.2fr_1fr_auto]" : isUsers || isSecurity ? "xl:grid-cols-[1.2fr_1fr_1fr_auto]" : isWorkspace ? "xl:grid-cols-[1.2fr_1fr_1fr_auto]" : isPrivacy ? "xl:grid-cols-[1.1fr_1fr_1fr_1.1fr_auto]" : isAcademics ? "xl:grid-cols-[1.2fr_1fr_1fr_1fr_auto]" : isCareers ? "xl:grid-cols-[1.3fr_1fr_1fr_auto]" : "xl:grid-cols-[1.3fr_1fr_1fr_1fr_auto]"}`}
          >
            <DateRangePicker
              value={rangeValue}
              onChange={(value) => {
                setRange(value.range);
                setFrom(value.from);
                setTo(value.to);
                setPage(1);
              }}
            />
            {isUsers && (
              <FilterSelect
                label="Role"
                value={roleId}
                options={(usersStat?.breakdown ?? []).map((item) => ({
                  value: item.id ?? item.label,
                  label: item.label,
                }))}
                allLabel="All Roles"
                icon={<Layers3 size={16} />}
                onChange={(value) => {
                  setRoleId(value);
                  setPage(1);
                }}
              />
            )}
            {isSecurity && (
              <FilterSelect
                label="Event Type"
                value={eventType}
                options={[
                  { value: "activityLogs", label: "Activity Events" },
                  { value: "adminAuditLogs", label: "Audit Events" },
                  { value: "adminSessions", label: "Admin Sessions" },
                ]}
                allLabel="All Event Types"
                icon={<Activity size={16} />}
                onChange={(value) => {
                  setEventType(value);
                  setPage(1);
                }}
              />
            )}
            {isPrivacy && (
              <FilterSelect
                label="Request Type"
                value={requestType}
                options={[
                  { value: "access", label: "Access" },
                  { value: "correction", label: "Correction" },
                  { value: "deletion", label: "Deletion" },
                  { value: "consent", label: "Consent" },
                ]}
                allLabel="All Types"
                icon={<Layers3 size={16} />}
                onChange={(value) => {
                  setRequestType(value);
                  setPage(1);
                }}
              />
            )}
            {isWorkspace && (
              <FilterSelect
                label="Activity Type"
                value={workspaceType}
                options={[
                  { value: "timetables", label: "Teaching Periods" },
                  { value: "userNotifications", label: "Notifications" },
                  { value: "calendarEvents", label: "School Events" },
                ]}
                allLabel="All Activities"
                icon={<Layers3 size={16} />}
                onChange={(value) => {
                  setWorkspaceType(value);
                  setPage(1);
                }}
              />
            )}
            {isPrivacy && (
              <FieldLabel className="grid gap-1 text-xs font-semibold text-slate-700">
                Data Subject
                <input
                  value={dataSubject}
                  onChange={(event) => {
                    setDataSubject(event.target.value);
                    setPage(1);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") void load();
                  }}
                  placeholder="All users"
                  className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium text-[#111b46] outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                />
              </FieldLabel>
            )}
            {isEnquiries && (
              <FilterSelect
                label="Type"
                value={recordType}
                options={[
                  { value: "generalEnquiries", label: "Enquiries" },
                  { value: "parentComplaints", label: "Parent Complaints" },
                  { value: "studentComplaints", label: "Student Complaints" },
                ]}
                allLabel="All Types"
                icon={<Layers3 size={16} />}
                onChange={(value) => {
                  setRecordType(value);
                  setPage(1);
                }}
              />
            )}
            {isEnquiries && (
              <FilterSelect
                label="Category"
                value={category}
                options={[
                  { value: "Academic concern", label: "Academic concern" },
                  { value: "Communication", label: "Communication" },
                  {
                    value: "Bullying or peer conflict",
                    label: "Bullying or peer conflict",
                  },
                  { value: "Facilities", label: "Facilities" },
                  { value: "Safety concern", label: "Safety concern" },
                  { value: "Student support", label: "Student support" },
                  { value: "Staff concern", label: "Staff concern" },
                  { value: "Suggestion", label: "Suggestion" },
                  { value: "Other", label: "Other" },
                ]}
                allLabel="All Categories"
                icon={<Tags size={16} />}
                onChange={(value) => {
                  setCategory(value);
                  setPage(1);
                }}
              />
            )}
            {isAdmissions && (
              <FilterSelect
                label="Class"
                value={className}
                options={ADMISSION_CLASSES.map((item) => ({
                  value: item,
                  label: item,
                }))}
                allLabel="All Classes"
                icon={<Layers3 size={16} />}
                onChange={(value) => {
                  setClassName(value);
                  setPage(1);
                }}
              />
            )}
            {isAcademics && (
              <FilterSelect
                label="Academic Type"
                value={academicType}
                options={[
                  { value: "teachers", label: "Teachers" },
                  { value: "classes", label: "Classes" },
                  { value: "subjects", label: "Subjects" },
                  { value: "timetables", label: "Timetable Entries" },
                ]}
                allLabel="All Types"
                icon={<Layers3 size={16} />}
                onChange={(value) => {
                  setAcademicType(value);
                  setPage(1);
                }}
              />
            )}
            {isContent && (
              <FilterSelect
                label="Section"
                value={contentType}
                options={[
                  { value: "pages", label: "Pages" },
                  { value: "notices", label: "Notices" },
                  { value: "galleryPhotos", label: "Gallery Photos" },
                  { value: "mediaAssets", label: "Video Media" },
                  { value: "other", label: "Other Content" },
                ]}
                allLabel="All Sections"
                icon={<Layers3 size={16} />}
                onChange={(value) => {
                  setContentType(value);
                  setPage(1);
                }}
              />
            )}
            {isAcademics && (
              <FilterSelect
                label="Class"
                value={className}
                options={ADMISSION_CLASSES.map((item) => ({
                  value: item,
                  label: item,
                }))}
                allLabel="All Classes"
                icon={<GraduationCapIcon size={16} />}
                onChange={(value) => {
                  setClassName(value);
                  setPage(1);
                }}
              />
            )}
            {isCareers && (
              <FilterSelect
                label="Job Type"
                value={jobType}
                options={["Full-time", "Part-time", "Contract"].map((item) => ({
                  value: item,
                  label: item,
                }))}
                allLabel="All Types"
                icon={<BriefcaseBusiness size={16} />}
                onChange={(value) => {
                  setJobType(value);
                  setPage(1);
                }}
              />
            )}
            {!isContent && (
              <FilterSelect
                label="Status"
                value={status}
                options={
                  isUsers
                    ? [
                        { value: "active", label: "Active" },
                        { value: "inactive", label: "Inactive" },
                        { value: "suspended", label: "Suspended" },
                      ]
                    : isContent
                      ? [
                          ...[
                            "draft",
                            "published",
                            "scheduled",
                            "archived",
                          ].map((value) => ({
                            value,
                            label: statusName(value),
                          })),
                        ]
                      : isWorkspace
                        ? [
                            ...[
                              "active",
                              "read",
                              "unread",
                              "upcoming",
                              "past",
                            ].map((value) => ({
                              value,
                              label: statusName(value),
                            })),
                          ]
                        : isPrivacy
                          ? [
                              ...[
                                "pending",
                                "in_progress",
                                "completed",
                                "granted",
                                "revoked",
                              ].map((value) => ({
                                value,
                                label: statusName(value),
                              })),
                            ]
                          : isSecurity
                            ? [
                                ...[
                                  "success",
                                  "failure",
                                  "active",
                                  "expired",
                                  "revoked",
                                ].map((value) => ({
                                  value,
                                  label: statusName(value),
                                })),
                              ]
                            : isAcademics
                              ? [
                                  { value: "active", label: "Active" },
                                  { value: "inactive", label: "Inactive" },
                                ]
                              : isCareers
                                ? [
                                    ...[
                                      "submitted",
                                      "under_review",
                                      "shortlisted",
                                      "interview_scheduled",
                                      "demo_scheduled",
                                      "on_hold",
                                      "selected",
                                      "rejected",
                                      "published",
                                      "draft",
                                      "closed",
                                    ].map((value) => ({
                                      value,
                                      label: statusName(value),
                                    })),
                                  ]
                                : [
                                    ...(isEnquiries
                                      ? [
                                          { value: "new", label: "Open" },
                                          {
                                            value: "contacted",
                                            label: "In Progress",
                                          },
                                          {
                                            value: "resolved",
                                            label: "Resolved",
                                          },
                                          { value: "closed", label: "Closed" },
                                        ]
                                      : [
                                          { value: "new", label: "New" },
                                          {
                                            value: "contacted",
                                            label: "Contacted",
                                          },
                                          {
                                            value: "admitted",
                                            label: "Approved",
                                          },
                                          {
                                            value: "rejected",
                                            label: "Rejected",
                                          },
                                          {
                                            value: "shortlisted",
                                            label: "Shortlisted",
                                          },
                                        ]),
                                  ]
                }
                allLabel={
                  isPrivacy || isSecurity || isWorkspace
                    ? "All Statuses"
                    : "All Status"
                }
                icon={<Filter size={16} />}
                onChange={(value) => {
                  setStatus(value);
                  setPage(1);
                }}
              />
            )}
            {isAdmissions && (
              <FilterSelect
                label="Source"
                value={source}
                options={ADMISSION_BOARDS.map((item) => ({
                  value: item,
                  label: item,
                }))}
                allLabel="All Sources"
                icon={<Share2 size={16} />}
                onChange={(value) => {
                  setSource(value);
                  setPage(1);
                }}
              />
            )}
            <Button
              type="button"
              onClick={() => {
                setPage(1);
                void load();
              }}
            >
              <Filter size={16} />
              Apply Filters
            </Button>
            {loading && (
              <span role="status" className="text-xs text-slate-500">
                Updating…
              </span>
            )}
          </section>
          <ToastOnMessage
            message={error}
            actionLabel="Retry"
            onAction={() => void load()}
          />

          {report && (
            <>
              {isAdmissions ? (
                <section
                  aria-label="Admission metrics"
                  className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[repeat(4,minmax(0,1fr))]"
                >
                  <MetricCard
                    title="Total Applications"
                    value={stat?.value ?? 0}
                    icon={<UsersRound size={25} />}
                    tone="orange"
                    note={`${percentage >= 0 ? "+" : ""}${percentage}% from previous period`}
                  />
                  <MetricCard
                    title="Approved"
                    value={stat?.approved ?? 0}
                    icon={<CheckCircle2 size={25} />}
                    tone="green"
                  />
                  <MetricCard
                    title="Pending Review"
                    value={stat?.pending ?? 0}
                    icon={<Clock3 size={25} />}
                    tone="amber"
                  />
                  <MetricCard
                    title="Rejected"
                    value={stat?.rejected ?? 0}
                    icon={<CircleX size={25} />}
                    tone="red"
                  />
                </section>
              ) : isEnquiries ? (
                <section
                  aria-label="Enquiry and complaint metrics"
                  className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[repeat(4,minmax(0,1fr))]"
                >
                  {[
                    {
                      collection: "generalEnquiries",
                      title: "Enquiries",
                      tone: "orange" as const,
                      icon: <MessageCircleMore size={25} />,
                    },
                    {
                      collection: "parentComplaints",
                      title: "Parent Complaints",
                      tone: "green" as const,
                      icon: <CircleX size={25} />,
                    },
                    {
                      collection: "studentComplaints",
                      title: "Student Complaints",
                      tone: "amber" as const,
                      icon: <UsersRound size={25} />,
                    },
                  ].map((metric) => {
                    const item = report.stats.find(
                      (entry) => entry.collection === metric.collection,
                    );
                    return (
                      <MetricCard
                        key={metric.collection}
                        title={metric.title}
                        value={item?.value ?? 0}
                        tone={metric.tone}
                        icon={metric.icon}
                        note={
                          item
                            ? `${item.value - item.previous >= 0 ? "+" : ""}${item.value - item.previous} vs previous period`
                            : undefined
                        }
                      />
                    );
                  })}
                  <MetricCard
                    title="Total Records"
                    value={recordCount}
                    icon={<CheckCircle2 size={25} />}
                    tone="red"
                    note="All record types"
                  />
                </section>
              ) : isCareers ? (
                <section
                  aria-label="Career metrics"
                  className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[repeat(4,minmax(0,1fr))]"
                >
                  <MetricCard
                    title="Total Applications"
                    value={
                      report.stats.find(
                        (item) => item.collection === "careerApplications",
                      )?.value ?? 0
                    }
                    icon={<UsersRound size={25} />}
                    tone="orange"
                    note="Applications received in period"
                  />
                  <MetricCard
                    title="Job Openings"
                    value={
                      report.stats.find(
                        (item) => item.collection === "careerJobs",
                      )?.value ?? 0
                    }
                    icon={<BriefcaseBusiness size={25} />}
                    tone="green"
                    note="Openings created in period"
                  />
                  <MetricCard
                    title="Under Review"
                    value={
                      report.stats.find(
                        (item) => item.collection === "careerApplications",
                      )?.underReview ?? 0
                    }
                    icon={<Clock3 size={25} />}
                    tone="amber"
                    note="Awaiting recruitment review"
                  />
                  <MetricCard
                    title="Selected / Hired"
                    value={
                      report.stats.find(
                        (item) => item.collection === "careerApplications",
                      )?.selected ?? 0
                    }
                    icon={<CheckCircle2 size={25} />}
                    tone="green"
                    note="Candidates selected"
                  />
                </section>
              ) : isAcademics ? (
                <section
                  aria-label="Academic metrics"
                  className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[repeat(4,minmax(0,1fr))]"
                >
                  {[
                    {
                      collection: "teachers",
                      title: "Teachers",
                      icon: <UsersRound size={25} />,
                      tone: "orange" as const,
                    },
                    {
                      collection: "classes",
                      title: "Classes",
                      icon: <GraduationCapIcon size={25} />,
                      tone: "green" as const,
                    },
                    {
                      collection: "subjects",
                      title: "Subjects",
                      icon: <BookOpen size={25} />,
                      tone: "amber" as const,
                    },
                    {
                      collection: "timetables",
                      title: "Timetable Entries",
                      icon: <CalendarClock size={25} />,
                      tone: "red" as const,
                    },
                  ].map((metric) => {
                    const item = report.stats.find(
                      (entry) => entry.collection === metric.collection,
                    );
                    return (
                      <MetricCard
                        key={metric.collection}
                        title={metric.title}
                        value={item?.value ?? 0}
                        icon={metric.icon}
                        tone={metric.tone}
                        note={
                          item
                            ? `${item.value - item.previous >= 0 ? "+" : ""}${item.value - item.previous} vs previous period`
                            : "No records in this view"
                        }
                      />
                    );
                  })}
                </section>
              ) : isUsers ? (
                <section
                  aria-label="User and access metrics"
                  className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[repeat(4,minmax(0,1fr))]"
                >
                  <MetricCard
                    title="Total Users"
                    value={usersStat?.value ?? 0}
                    icon={<UsersRound size={25} />}
                    tone="orange"
                    note="Across assigned roles"
                  />
                  <MetricCard
                    title="Roles"
                    value={rolesStat?.value ?? 0}
                    icon={<Layers3 size={25} />}
                    tone="green"
                    note="Available access roles"
                  />
                  <MetricCard
                    title="Active Users"
                    value={usersStat?.active ?? 0}
                    icon={<CheckCircle2 size={25} />}
                    tone="amber"
                    note="Currently active"
                  />
                  <MetricCard
                    title="Inactive Users"
                    value={usersStat?.inactive ?? 0}
                    icon={<CircleX size={25} />}
                    tone="red"
                    note="Inactive or suspended"
                  />
                </section>
              ) : isWorkspace ? (
                <section
                  aria-label="My workspace metrics"
                  className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[repeat(4,minmax(0,1fr))]"
                >
                  <MetricCard
                    title="Teaching Periods"
                    value={workspaceStat("timetables")?.teachingPeriods ?? 0}
                    icon={<BookOpen size={25} />}
                    tone="orange"
                    note={`${workspaceStat("timetables")?.previousTeachingPeriods ?? 0} in previous period`}
                  />
                  <MetricCard
                    title="My Classes"
                    value={workspaceStat("timetables")?.active ?? 0}
                    icon={<GraduationCap size={25} />}
                    tone="green"
                    note="Classes with your timetable"
                  />
                  <MetricCard
                    title="Notifications"
                    value={workspaceStat("workspaceNotifications")?.value ?? 0}
                    icon={<MessageCircleMore size={25} />}
                    tone="amber"
                    note={`${workspaceStat("workspaceNotifications")?.pending ?? 0} unread`}
                  />
                  <MetricCard
                    title="Upcoming Events"
                    value={workspaceStat("workspaceEvents")?.value ?? 0}
                    icon={<CalendarDays size={25} />}
                    tone="purple"
                    note="Published school events"
                  />
                </section>
              ) : isSecurity ? (
                <section
                  aria-label="Security metrics"
                  className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[repeat(4,minmax(0,1fr))]"
                >
                  <MetricCard
                    title="Activity Events"
                    value={securityStat("activityLogs")?.value ?? 0}
                    icon={<Activity size={25} />}
                    tone="orange"
                    note={`${securityStat("activityLogs")?.value ?? 0} current period`}
                  />
                  <MetricCard
                    title="Audit Events"
                    value={securityStat("adminAuditLogs")?.value ?? 0}
                    icon={<FileText size={25} />}
                    tone="green"
                    note="Recorded administrator changes"
                  />
                  <MetricCard
                    title="Admin Sessions"
                    value={securityStat("adminSessions")?.value ?? 0}
                    icon={<History size={25} />}
                    tone="amber"
                    note="Sessions created in period"
                  />
                  <MetricCard
                    title="Security Alerts"
                    value={securityStat("activityLogs")?.pending ?? 0}
                    icon={<ShieldAlert size={25} />}
                    tone="red"
                    note="Failed activity events"
                  />
                </section>
              ) : isPrivacy ? (
                <section
                  aria-label="Privacy and compliance metrics"
                  className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[repeat(4,minmax(0,1fr))]"
                >
                  <MetricCard
                    title="Privacy Requests"
                    value={privacyStat("privacyRequests")?.value ?? 0}
                    icon={<FileText size={25} />}
                    tone="orange"
                    note={`${privacyStat("privacyRequests")?.value ?? 0} received in selected period`}
                  />
                  <MetricCard
                    title="Consent Records"
                    value={privacyStat("careerApplications")?.value ?? 0}
                    icon={<ShieldCheck size={25} />}
                    tone="green"
                    note="Recorded recruitment consent"
                  />
                  <MetricCard
                    title="Compliance Incidents"
                    value={privacyStat("privacyRequests")?.incidents ?? 0}
                    icon={<CircleX size={25} />}
                    tone="amber"
                    note="Overdue unresolved requests"
                  />
                  <MetricCard
                    title="Compliance Score"
                    value={Math.max(
                      0,
                      100 -
                        (privacyStat("privacyRequests")?.incidents ?? 0) * 10,
                    )}
                    suffix="%"
                    icon={<ShieldCheck size={25} />}
                    tone="purple"
                    note="DPDP Act, 2023"
                  />
                </section>
              ) : isContent ? (
                <section
                  aria-label="Content metrics"
                  className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[repeat(4,minmax(0,1fr))]"
                >
                  {[
                    {
                      label: "Pages",
                      icon: <FileText size={25} />,
                      tone: "orange" as const,
                    },
                    {
                      label: "Notices",
                      icon: <Megaphone size={25} />,
                      tone: "green" as const,
                    },
                    {
                      label: "Gallery Photos",
                      icon: <ImageIcon size={25} />,
                      tone: "amber" as const,
                    },
                    {
                      label: "Video Media",
                      icon: <Video size={25} />,
                      tone: "red" as const,
                    },
                  ].map((metric) => {
                    const item = contentGroups.find(
                      (entry) => entry.label === metric.label,
                    );
                    const delta = (item?.value ?? 0) - (item?.previous ?? 0);
                    return (
                      <MetricCard
                        key={metric.label}
                        title={metric.label}
                        value={item?.value ?? 0}
                        icon={metric.icon}
                        tone={metric.tone}
                        note={`${delta >= 0 ? "+" : ""}${delta} vs previous period`}
                      />
                    );
                  })}
                </section>
              ) : (
                <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[repeat(4,minmax(0,1fr))]">
                  {report.stats.map((item) => (
                    <MetricCard
                      key={item.collection}
                      title={item.label}
                      value={item.value}
                      icon={<ChartColumnIncreasing size={23} />}
                      tone="orange"
                      note={`${item.value - item.previous >= 0 ? "+" : ""}${item.value - item.previous} vs previous period`}
                    />
                  ))}
                </section>
              )}

              <section className="grid min-w-0 gap-4 xl:grid-cols-[repeat(2,minmax(0,1fr))]">
                <ChartCard
                  icon={<ChartColumnIncreasing size={19} />}
                  title="Volume by Record Type"
                  period={`Selected period: ${range === "30d" ? "Last 30 days" : range}`}
                  hasData={
                    isWorkspace
                      ? workspaceGroups.some((item) => item.value > 0)
                      : isPrivacy
                        ? privacyGroups.some((item) => item.value > 0)
                        : isUsers
                          ? userVolume.some((item) => item.value > 0)
                          : isContent
                            ? contentGroups.some((item) => item.value > 0)
                            : report.stats.some((item) => item.value > 0)
                  }
                >
                  <VolumeBars
                    rows={(isWorkspace
                      ? workspaceGroups
                      : isPrivacy
                        ? privacyGroups
                        : isUsers
                          ? userVolume
                          : isContent
                            ? contentGroups
                            : report.stats
                    ).map((item) => ({
                      label: item.label,
                      value: item.value,
                    }))}
                    maxValue={Math.max(
                      1,
                      ...(isWorkspace
                        ? workspaceGroups
                        : isPrivacy
                          ? privacyGroups
                          : isUsers
                            ? userVolume
                            : isContent
                              ? contentGroups
                              : report.stats
                      ).map((item) => item.value),
                    )}
                  />
                </ChartCard>
                {isWorkspace ? (
                  <ChartCard
                    icon={<Share2 size={19} />}
                    title="Period Comparison"
                    period="Current vs previous period"
                    hasData={workspaceGroups.some(
                      (item) => item.value > 0 || item.previous > 0,
                    )}
                  >
                    <ComparisonBars
                      rows={workspaceGroups.map((item) => ({
                        label: item.label,
                        current: item.value,
                        previous: item.previous,
                      }))}
                    />
                  </ChartCard>
                ) : isPrivacy ? (
                  <ChartCard
                    icon={<Share2 size={19} />}
                    title="Period Comparison"
                    period="Current vs previous period"
                    hasData={privacyGroups.some(
                      (item) => item.value > 0 || item.previous > 0,
                    )}
                  >
                    <PeriodComparison
                      current={privacyGroups.reduce(
                        (sum, item) => sum + item.value,
                        0,
                      )}
                      previous={privacyGroups.reduce(
                        (sum, item) => sum + item.previous,
                        0,
                      )}
                    />
                  </ChartCard>
                ) : isEnquiries ||
                  isCareers ||
                  isAcademics ||
                  isContent ||
                  isUsers ||
                  isSecurity ? (
                  <ChartCard
                    icon={<Share2 size={19} />}
                    title={
                      isCareers ||
                      isAcademics ||
                      isContent ||
                      isUsers ||
                      isSecurity
                        ? "Period Comparison"
                        : "Previous Period Comparison"
                    }
                    period="Current vs previous"
                    hasData={report.stats.length > 0}
                  >
                    <ComparisonBars
                      rows={(isUsers
                        ? userVolume
                        : isContent
                          ? contentGroups
                          : report.stats
                      ).map((item) => ({
                        label: item.label,
                        current: item.value,
                        previous: item.previous,
                      }))}
                    />
                  </ChartCard>
                ) : (
                  <ChartCard
                    icon={<Share2 size={19} />}
                    title="Period Comparison"
                    period="Current vs previous period"
                    hasData={Boolean(stat)}
                  >
                    <PeriodComparison
                      current={stat?.value ?? 0}
                      previous={stat?.previous ?? 0}
                    />
                    <p className="mb-0 mt-3 flex items-center gap-1 text-xs text-slate-500">
                      <ArrowUpRight
                        size={14}
                        className={
                          trend < 0
                            ? "rotate-90 text-red-600"
                            : "text-emerald-600"
                        }
                      />
                      {percentage >= 0 ? "+" : ""}
                      {percentage}% from previous period
                    </p>
                  </ChartCard>
                )}
                <ChartCard
                  icon={<CalendarDays size={19} />}
                  title="Daily Activity"
                  period="Last 7 days"
                  hasData={report.dailyActivity.some((item) => item.value > 0)}
                >
                  <DailyBars rows={report.dailyActivity} />
                </ChartCard>
                {isAdmissions ? (
                  <ChartCard
                    icon={<ChartColumnIncreasing size={19} />}
                    title="Applications by Class"
                    period="Selected period"
                    hasData={Boolean(
                      stat?.breakdown?.some((item) => item.value > 0),
                    )}
                  >
                    <ClassDonut
                      rows={(stat?.breakdown ?? []).filter(
                        (item) => item.value > 0,
                      )}
                    />
                  </ChartCard>
                ) : isEnquiries ? (
                  <ChartCard
                    icon={<ChartColumnIncreasing size={19} />}
                    title="Records by Status"
                    period="Selected period"
                    hasData={report.stats.some((item) =>
                      item.statuses?.some((entry) => entry.value > 0),
                    )}
                  >
                    <StatusDonut
                      rows={["Open", "In Progress", "Resolved", "Closed"].map(
                        (label) => ({
                          label,
                          value: report.stats.reduce(
                            (sum, item) =>
                              sum +
                              (item.statuses?.find(
                                (entry) => entry.label === label,
                              )?.value ?? 0),
                            0,
                          ),
                        }),
                      )}
                    />
                  </ChartCard>
                ) : isWorkspace ? (
                  <ChartCard
                    icon={<Layers3 size={19} />}
                    title="Record Mix"
                    period="Selected period"
                    hasData={workspaceGroups.some((item) => item.value > 0)}
                  >
                    <RecordDonut
                      rows={workspaceGroups
                        .filter((item) => item.value > 0)
                        .map((item) => ({
                          label: item.label,
                          value: item.value,
                        }))}
                    />
                  </ChartCard>
                ) : isPrivacy ? (
                  <ChartCard
                    icon={<ShieldCheck size={19} />}
                    title="Consent Status"
                    period="Selected period"
                    hasData={(
                      privacyStat("careerApplications")?.statuses ?? []
                    ).some((item) => item.value > 0)}
                  >
                    <StatusDonut
                      rows={privacyStat("careerApplications")?.statuses ?? []}
                    />
                  </ChartCard>
                ) : isCareers || isSecurity ? (
                  <ChartCard
                    icon={<ChartColumnIncreasing size={19} />}
                    title="Record Mix"
                    period="Selected period"
                    hasData={report.stats.some((item) => item.value > 0)}
                  >
                    <RecordDonut
                      rows={report.stats
                        .filter((item) => item.value > 0)
                        .map((item) => ({
                          label: item.label,
                          value: item.value,
                        }))}
                    />
                  </ChartCard>
                ) : isAcademics ? (
                  <ChartCard
                    icon={<ChartColumnIncreasing size={19} />}
                    title="Record Mix"
                    period="Selected period"
                    hasData={report.stats.some((item) => item.value > 0)}
                  >
                    <RecordDonut
                      rows={report.stats.map((item) => ({
                        label: item.label,
                        value: item.value,
                      }))}
                    />
                  </ChartCard>
                ) : isUsers ? (
                  <ChartCard
                    icon={<Layers3 size={19} />}
                    title="Users by Role"
                    period="Current user distribution"
                    hasData={(usersStat?.breakdown ?? []).some(
                      (item) => item.value > 0,
                    )}
                  >
                    <RecordDonut
                      rows={(usersStat?.breakdown ?? []).map((item) => ({
                        label: item.label,
                        value: item.value,
                      }))}
                    />
                  </ChartCard>
                ) : isContent ? (
                  <ChartCard
                    icon={<ImageIcon size={19} />}
                    title="Record Mix"
                    period="Selected period"
                    hasData={contentGroups.some((item) => item.value > 0)}
                  >
                    <RecordDonut
                      rows={contentGroups
                        .filter((item) => item.value > 0)
                        .map(({ label, value }) => ({ label, value }))}
                    />
                  </ChartCard>
                ) : (
                  <ChartCard
                    icon={<ChartColumnIncreasing size={19} />}
                    title="Record mix"
                    period="Selected period"
                    hasData={report.stats.length > 0}
                  >
                    <VolumeBars
                      rows={(isContent ? contentGroups : report.stats).map(
                        (item) => ({
                          label: item.label,
                          value: item.value,
                        }),
                      )}
                      maxValue={Math.max(
                        1,
                        ...(isContent ? contentGroups : report.stats).map(
                          (item) => item.value,
                        ),
                      )}
                    />
                  </ChartCard>
                )}
              </section>

              {isAdmissions ? (
                <section className="overflow-hidden rounded-2xl border border-orange-200 bg-white p-4 shadow-sm sm:p-5">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <h2 className="m-0 flex items-center gap-3 text-lg font-extrabold text-[#111b46]">
                      <FileText className="text-orange-600" />
                      Recent Records{" "}
                      <span className="text-sm font-medium text-slate-500">
                        (This Period)
                      </span>
                    </h2>
                    <span className="text-xs text-slate-500">
                      Showing{" "}
                      {report.rows.length ? (page - 1) * pageSize + 1 : 0}–
                      {Math.min(page * pageSize, recordCount)} of {recordCount}{" "}
                      records
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <Table className="w-full min-w-[1000px] border-collapse text-left text-sm">
                      <TableHeader className="bg-orange-50 text-[#111b46]">
                        <TableRow>
                          {[
                            "#",
                            "Application No.",
                            "Student Name",
                            "Class",
                            "Application Type",
                            "Status",
                            "Applied On",
                            "Actions",
                          ].map((label) => (
                            <TableHead
                              key={label}
                              className="px-3 py-2.5 text-xs font-bold"
                            >
                              {label}
                            </TableHead>
                          ))}
                        </TableRow>
                      </TableHeader>
                      <TableBody className="divide-y divide-slate-100">
                        {report.rows.map((row, index) => {
                          const applicationNo = row.applicationNumber || row.id;
                          return (
                            <TableRow
                              key={row.id}
                              className="hover:bg-orange-50/40"
                            >
                              <TableCell className="px-3 py-2.5 font-semibold text-slate-500">
                                {(page - 1) * pageSize + index + 1}.
                              </TableCell>
                              <TableCell className="px-3 py-2.5 font-semibold text-[#111b46]">
                                {applicationNo}
                              </TableCell>
                              <TableCell className="px-3 py-2.5">
                                <span className="flex items-center gap-2">
                                  <span className="grid size-8 place-items-center rounded-full bg-violet-100 text-xs font-bold text-violet-800">
                                    {(row.studentName || "?")
                                      .split(/\s+/)
                                      .map((part) => part[0])
                                      .slice(0, 2)
                                      .join("")
                                      .toUpperCase()}
                                  </span>
                                  {row.studentName || "—"}
                                </span>
                              </TableCell>
                              <TableCell className="px-3 py-2.5">
                                {row.className || "—"}
                              </TableCell>
                              <TableCell className="px-3 py-2.5">
                                <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                                  {row.applicationType || "Admission"}
                                </span>
                              </TableCell>
                              <TableCell className="px-3 py-2.5">
                                <span
                                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${statusStyles[row.status.toLowerCase()] ?? "bg-slate-100 text-slate-700"}`}
                                >
                                  {row.status.toLowerCase() === "admitted" ? (
                                    <Check size={13} />
                                  ) : row.status.toLowerCase() ===
                                    "rejected" ? (
                                    <X size={13} />
                                  ) : (
                                    <Clock3 size={13} />
                                  )}
                                  {statusName(row.status)}
                                </span>
                              </TableCell>
                              <TableCell className="whitespace-nowrap px-3 py-2.5">
                                {row.createdAt ? (
                                  <>
                                    <CalendarDays
                                      size={15}
                                      className="mr-1 inline"
                                    />
                                    {formatSchoolDateTime(row.createdAt)}
                                  </>
                                ) : (
                                  "—"
                                )}
                              </TableCell>
                              <TableCell className="px-3 py-2.5">
                                <div className="flex gap-1">
                                  <Link
                                    aria-label={`View ${applicationNo}`}
                                    href={recordHref}
                                    className="grid size-8 place-items-center rounded-lg border border-slate-200 hover:bg-slate-50"
                                  >
                                    <Eye size={16} />
                                  </Link>
                                  <Link
                                    aria-label={`Edit ${applicationNo}`}
                                    href={recordHref}
                                    className="grid size-8 place-items-center rounded-lg border border-slate-200 hover:bg-slate-50"
                                  >
                                    <Pencil size={15} />
                                  </Link>
                                </div>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                  {!report.rows.length && (
                    <EmptyState
                      title="No admission records"
                      description="Try adjusting the date range or filters."
                    />
                  )}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                    <FieldLabel className="flex items-center gap-2 text-xs font-medium text-slate-600">
                      Rows per page
                      <Select
                        aria-label="Rows per page"
                        value={pageSize}
                        onChange={(event) => {
                          setPageSize(Number(event.target.value));
                          setPage(1);
                        }}
                        className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
                      >
                        <option value={5}>5</option>
                        <option value={10}>10</option>
                        <option value={25}>25</option>
                      </Select>
                    </FieldLabel>
                    <Pagination
                      page={page}
                      pageCount={
                        report.hasMore ? Math.min(page + 1, 100) : page
                      }
                      onPageChange={setPage}
                      ariaLabel="Admission record pages"
                    />
                  </div>
                </section>
              ) : isEnquiries ||
                isCareers ||
                isAcademics ||
                isContent ||
                isUsers ||
                isSecurity ||
                isPrivacy ||
                isWorkspace ? (
                <section className="overflow-hidden rounded-2xl border border-orange-200 bg-white p-4 shadow-sm sm:p-5">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <h2 className="m-0 flex items-center gap-3 text-lg font-extrabold text-[#111b46]">
                      <FileText className="text-orange-600" />
                      Recent Records{" "}
                      <span className="text-sm font-medium text-slate-500">
                        (This Period)
                      </span>
                    </h2>
                    <span className="text-xs text-slate-500">
                      Showing{" "}
                      {report.rows.length ? (page - 1) * pageSize + 1 : 0}–
                      {Math.min(page * pageSize, recordCount)} of {recordCount}{" "}
                      records
                    </span>
                  </div>
                  <DataTable
                    rows={report.rows}
                    columns={columns}
                    loading={loading}
                    emptyTitle={
                      isWorkspace
                        ? "No workspace activity"
                        : isPrivacy
                          ? "No privacy or consent records"
                          : isSecurity
                            ? "No security or activity records"
                            : isUsers
                              ? "No user activity records"
                              : isContent
                                ? "No content records"
                                : isAcademics
                                  ? "No academic records"
                                  : isCareers
                                    ? "No career records"
                                    : "No enquiry or complaint records"
                    }
                    emptyDescription="Try adjusting the date range or filters."
                  />
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                    <FieldLabel className="flex items-center gap-2 text-xs font-medium text-slate-600">
                      Rows per page
                      <Select
                        aria-label="Rows per page"
                        value={pageSize}
                        onChange={(event) => {
                          setPageSize(Number(event.target.value));
                          setPage(1);
                        }}
                        className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
                      >
                        <option value={5}>5</option>
                        <option value={10}>10</option>
                        <option value={25}>25</option>
                      </Select>
                    </FieldLabel>
                    <Pagination
                      page={page}
                      pageCount={
                        report.hasMore ? Math.min(page + 1, 100) : page
                      }
                      onPageChange={setPage}
                      ariaLabel={
                        isWorkspace
                          ? "Workspace activity pages"
                          : isPrivacy
                            ? "Privacy and compliance record pages"
                            : isSecurity
                              ? "Security event pages"
                              : isUsers
                                ? "User activity record pages"
                                : isContent
                                  ? "Content record pages"
                                  : isAcademics
                                    ? "Academic record pages"
                                    : isCareers
                                      ? "Career record pages"
                                      : "Enquiry record pages"
                      }
                    />
                  </div>
                </section>
              ) : (
                <section className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="m-0 text-lg font-bold">
                      Recent records{" "}
                      <span className="text-sm font-normal text-slate-500">
                        ({recordCount.toLocaleString()} in period)
                      </span>
                    </h2>
                    <span className="text-xs text-slate-500">
                      Showing up to 25 per page
                    </span>
                  </div>
                  <DataTable
                    rows={report.rows}
                    columns={columns}
                    loading={loading}
                    emptyTitle="No records in this period"
                    emptyDescription="Try a wider date range or another status."
                  />
                  <Pagination
                    page={page}
                    pageCount={report.hasMore ? Math.min(page + 1, 100) : page}
                    onPageChange={setPage}
                    ariaLabel="Report pages"
                  />
                </section>
              )}
              {!report.stats.length && (
                <EmptyState
                  title="No analytics for this role"
                  description="No records are available for the permissions assigned to your account."
                />
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
}
