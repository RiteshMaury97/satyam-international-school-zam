"use client";
import { ToastOnMessage } from "@/components/shared/ui/Toast/ToastProvider";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/shared/ui/Select";
import { Checkbox } from "@/components/shared/ui/Checkbox";
import { FieldLabel } from "@/components/shared/form/Field";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/shared/ui/DataTable/Table";
import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import {
  ArrowLeft,
  CalendarBlank,
  CheckCircle,
  DownloadSimple,
  Clock,
  Envelope,
  Eye,
  MagnifyingGlass,
  NotePencil,
  Phone,
  Plus,
  Tag,
} from "@phosphor-icons/react";

import {
  EmptyState,
  LoadingRows,
  SubmissionStatusBadge,
  SubmissionTable,
  displayContact,
  displayName,
  formatDate,
  type DashboardData,
  type Submission,
  type RecordData,
} from "./shared";
import { Button } from "@/components/shared/ui/Button";
import { Dialog } from "@/components/shared/ui/Dialog";
import { Pagination } from "@/components/shared/ui/Pagination";
import { Skeleton } from "@/components/shared/ui/Skeleton";
import { FieldError } from "@/components/shared/form/FieldError";

type CountCard = readonly [string, number, number, number, number];

export function OverviewPanel({
  dashboard,
  loading,
  countCards,
  canViewSubmissions,
  onViewAll,
}: {
  dashboard: DashboardData | null;
  loading: boolean;
  countCards: readonly CountCard[];
  canViewSubmissions: boolean;
  onViewAll: () => void;
}) {
  return (
    <section className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        {loading && !dashboard ? (
          <div
            role="status"
            aria-label="Loading dashboard metrics"
            className="contents"
          >
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <Skeleton key={item} className="h-28 rounded-2xl" />
            ))}
          </div>
        ) : (
          countCards.map(
            ([label, count, newCount, contactedCount, closedCount]) => (
              <div
                key={label}
                className="rounded-2xl border border-border bg-white p-6"
              >
                <p className="text-sm text-text-muted">{label}</p>
                <p className="mt-3 text-4xl font-semibold tracking-tight">
                  {count}
                </p>
                <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-semibold">
                  <span className="text-orange-700">{newCount} new</span>
                  <span className="text-blue-700">
                    {contactedCount} contacted
                  </span>
                  <span className="text-green-700">{closedCount} closed</span>
                </div>
              </div>
            ),
          )
        )}
      </div>
      {dashboard && (
        <section className="rounded-2xl border border-border bg-white p-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="m-0 text-lg font-semibold text-text-primary">
                Submission status analytics
              </h2>
              <p className="mb-0 mt-1 text-sm text-text-muted">
                Current status across admission forms, contact enquiries,
                complaints, and privacy requests.
              </p>
            </div>
            <p className="m-0 text-sm text-text-muted">
              {dashboard.counts.total} total submissions
            </p>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {(
              [
                ["New", dashboard.counts.new, "text-orange-700 bg-orange-50"],
                [
                  "Contacted",
                  dashboard.counts.contacted,
                  "text-blue-700 bg-blue-50",
                ],
                [
                  "Closed",
                  dashboard.counts.closed,
                  "text-green-700 bg-green-50",
                ],
              ] as const
            ).map(([label, count, color]) => (
              <div key={label} className={`rounded-xl px-4 py-3 ${color}`}>
                <p className="m-0 text-xs font-semibold uppercase tracking-wide">
                  {label}
                </p>
                <p className="mb-0 mt-1 text-2xl font-bold">{count}</p>
              </div>
            ))}
          </div>
        </section>
      )}
      {canViewSubmissions && (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Latest 10 submissions</h2>
            <button
              type="button"
              onClick={onViewAll}
              className="text-sm font-semibold text-brand-deep underline"
            >
              View all submissions
            </button>
          </div>
          {loading && !dashboard ? (
            <LoadingRows />
          ) : dashboard?.latest.length ? (
            <div className="overflow-x-auto rounded-2xl border border-border bg-white">
              <Table className="w-full min-w-[650px] text-left text-sm">
                <TableHeader className="bg-background-secondary text-xs uppercase text-text-muted">
                  <TableRow>
                    <TableHead className="px-4 py-3">Name</TableHead>
                    <TableHead className="px-4 py-3">Contact</TableHead>
                    <TableHead className="px-4 py-3">Type</TableHead>
                    <TableHead className="px-4 py-3">Received</TableHead>
                    <TableHead className="px-4 py-3">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-slate-100">
                  {dashboard.latest.map((row) => (
                    <TableRow key={`${row.submissionType}-${row.id}`}>
                      <TableCell className="px-4 py-4 font-semibold">
                        {displayName(row)}
                      </TableCell>
                      <TableCell className="px-4 py-4">
                        {displayContact(row)}
                      </TableCell>
                      <TableCell className="px-4 py-4 text-text-muted">
                        {row.submissionType}
                      </TableCell>
                      <TableCell className="px-4 py-4 text-text-muted">
                        {formatDate(row.createdAt)}
                      </TableCell>
                      <TableCell className="px-4 py-4">
                        <SubmissionStatusBadge status={row.status || "new"} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <EmptyState
              title="No submissions yet"
              description="New admission enquiries, general enquiries and complaints will appear here."
            />
          )}
        </div>
      )}
    </section>
  );
}

export function SubmissionsPanel({
  privacyMode = false,
  loading,
  submissions,
  search,
  status,
  onSearchChange,
  onStatusChange,
  onSearch,
  onExport,
  onUpdateStatus,
  canExport = true,
  canUpdateStatus = () => true,
}: {
  privacyMode?: boolean;
  loading: boolean;
  submissions: Submission[];
  search: string;
  status: string;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onSearch: () => void;
  onExport: (filters?: {
    status?: string;
    search?: string;
    assignment?: string;
  }) => void;
  onUpdateStatus: (
    row: Submission,
    status: Submission["status"],
  ) => Promise<void>;
  canExport?: boolean;
  canUpdateStatus?: (row: Submission) => boolean;
}) {
  const [assignment, setAssignment] = useState("all");
  const filteredSubmissions = submissions.filter((row) => {
    const assigned =
      Array.isArray(row.assignedToUid) && row.assignedToUid.length > 0;
    return (
      assignment === "all" || (assignment === "assigned" ? assigned : !assigned)
    );
  });
  return (
    <section className="space-y-4">
      {privacyMode && (
        <div className="rounded-2xl border border-violet-100 bg-gradient-to-r from-violet-50 via-white to-orange-50/60 p-5">
          <p className="m-0 text-xs font-bold uppercase tracking-[.16em] text-violet-700">
            Privacy & data rights
          </p>
          <h2 className="mb-0 mt-1 text-xl font-bold text-[#142456]">
            Review privacy requests
          </h2>
          <p className="mb-0 mt-1 text-sm text-slate-600">
            Review access, correction, deletion and other requests, then update
            the handling status.
          </p>
        </div>
      )}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:flex-row">
        <Input
          aria-label={
            privacyMode ? "Search privacy requests" : "Search submissions"
          }
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={
            privacyMode
              ? "Search name, email, request type or details…"
              : "Search name, phone, email or message"
          }
          className="min-w-0 flex-1 rounded-xl border border-border bg-white px-4 py-3 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
        />
        <Select
          aria-label="Filter by status"
          value={status}
          onChange={(event) => onStatusChange(event.target.value)}
          className="rounded-xl border border-border bg-white px-4 py-3 text-sm font-semibold"
        >
          <option value="all">All statuses</option>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="closed">Closed</option>
        </Select>
        <Select
          aria-label="Filter by assignment"
          value={assignment}
          onChange={(event) => setAssignment(event.target.value)}
          className="rounded-xl border border-border bg-white px-4 py-3 text-sm font-semibold"
        >
          <option value="all">All assignment states</option>
          <option value="unassigned">Unassigned</option>
          <option value="assigned">Assigned</option>
        </Select>
        <Button type="button" onClick={onSearch} variant="outline">
          Search
        </Button>
        {canExport && (
          <Button
            type="button"
            onClick={() => onExport({ status, search, assignment })}
            disabled={!filteredSubmissions.length}
            className="disabled:opacity-70"
          >
            Export CSV
          </Button>
        )}
      </div>
      {loading ? (
        <LoadingRows />
      ) : (
        <SubmissionTable
          rows={filteredSubmissions}
          onStatusChange={onUpdateStatus}
          canUpdateStatus={canUpdateStatus}
        />
      )}
    </section>
  );
}

export function ContactEnquiriesPanel({
  complaintMode = false,
  studentComplaintMode = false,
  privacyMode = false,
  allSubmissionsMode = false,
  loading,
  submissions,
  onUpdateStatus,
  onExport,
  onAddEnquiry,
  onAddNote,
  canExport = true,
  canAddEnquiry = true,
  canUpdateStatus = () => true,
}: {
  complaintMode?: boolean;
  studentComplaintMode?: boolean;
  privacyMode?: boolean;
  allSubmissionsMode?: boolean;
  loading: boolean;
  submissions: Submission[];
  onUpdateStatus: (
    row: Submission,
    status: Submission["status"],
  ) => Promise<void>;
  onExport: (filters?: {
    type?: string;
    status?: string;
    search?: string;
    assignment?: string;
    category?: string;
    period?: string;
  }) => void;
  onAddEnquiry: (data: RecordData) => Promise<void>;
  onAddNote: (row: Submission, note: string) => Promise<void>;
  canExport?: boolean;
  canAddEnquiry?: boolean;
  canUpdateStatus?: (row: Submission) => boolean;
}) {
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [status, setStatus] = useState("all");
  const [assignment, setAssignment] = useState("all");
  const [period, setPeriod] = useState("all");
  const [page, setPage] = useState(1);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [noteRow, setNoteRow] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [addSaving, setAddSaving] = useState(false);
  const [addError, setAddError] = useState("");
  const pageSize = 4;

  const counts = useMemo(
    () => ({
      total: submissions.length,
      fresh: submissions.filter((row) => row.status === "new").length,
      progress: submissions.filter((row) => row.status === "contacted").length,
      resolved: submissions.filter((row) => row.status === "closed").length,
    }),
    [submissions],
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const cutoff =
      period === "7d"
        ? Date.now() - 7 * 86400000
        : period === "30d"
          ? Date.now() - 30 * 86400000
          : period === "year"
            ? Date.now() - 365 * 86400000
            : 0;
    return submissions.filter((row) => {
      const isAdmission = row.submissionType === "admissionEnquiries";
      const categoryValue = String(
        row.requestType ?? row.category ?? row.subject ?? "",
      ).toLowerCase();
      const isFeedback = String(row.subject ?? row.category ?? "")
        .toLowerCase()
        .includes("feedback");
      const received = Date.parse(row.createdAt);
      const matchesType = allSubmissionsMode
        ? type === "all" || row.submissionType === type
        : privacyMode || complaintMode
          ? type === "all" || categoryValue.includes(type)
          : type === "all" ||
            (type === "admission" && isAdmission) ||
            (type === "feedback" && isFeedback) ||
            (type === "general" && !isAdmission && !isFeedback);
      const matchesQuery =
        !query ||
        Object.entries(row)
          .filter(
            ([key]) => !["hashedIp", "attachments", "attachment"].includes(key),
          )
          .some(([, value]) =>
            String(value ?? "")
              .toLowerCase()
              .includes(query),
          );
      return (
        matchesType &&
        matchesQuery &&
        (status === "all" || row.status === status) &&
        (assignment === "all" ||
          (assignment === "assigned"
            ? Array.isArray(row.assignedToUid) && row.assignedToUid.length > 0
            : !Array.isArray(row.assignedToUid) ||
              row.assignedToUid.length === 0)) &&
        (!cutoff || (Number.isFinite(received) && received >= cutoff))
      );
    });
  }, [
    allSubmissionsMode,
    assignment,
    complaintMode,
    privacyMode,
    period,
    search,
    status,
    submissions,
    type,
  ]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visibleRows = filtered.slice((page - 1) * pageSize, page * pageSize);
  const statCards = [
    {
      label: allSubmissionsMode
        ? "Total Submissions"
        : privacyMode
          ? "Total Requests"
          : complaintMode
            ? "Total Complaints"
            : "Total Enquiries",
      count: counts.total,
      icon: <Envelope size={28} weight="bold" />,
      color: "orange",
    },
    {
      label: allSubmissionsMode
        ? "New Submissions"
        : privacyMode
          ? "New Requests"
          : complaintMode
            ? "New Complaints"
            : "New Enquiries",
      count: counts.fresh,
      icon: <Clock size={28} weight="bold" />,
      color: "blue",
    },
    {
      label: "In Progress",
      count: counts.progress,
      icon: <CheckCircle size={28} weight="bold" />,
      color: "amber",
    },
    {
      label: privacyMode || allSubmissionsMode ? "Completed" : "Resolved",
      count: counts.resolved,
      icon: <CheckCircle size={28} weight="bold" />,
      color: "green",
    },
  ];

  async function saveNewEnquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setAddSaving(true);
    setAddError("");
    const form = new FormData(formElement);
    try {
      await onAddEnquiry(Object.fromEntries(form.entries()));
      formElement.reset();
      setShowAdd(false);
    } catch (error) {
      setAddError(
        error instanceof Error
          ? error.message
          : "The enquiry could not be saved.",
      );
    } finally {
      setAddSaving(false);
    }
  }

  return (
    <section className="space-y-5">
      {privacyMode && (
        <div className="rounded-2xl border border-orange-100 bg-gradient-to-r from-orange-50 via-white to-blue-50 p-5 sm:p-6">
          <div className="flex items-start gap-4">
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-orange-100 text-orange-700">
              <CheckCircle size={30} weight="bold" />
            </span>
            <div>
              <p className="m-0 text-xs font-bold uppercase tracking-[.14em] text-orange-700">
                Data privacy &amp; rights
              </p>
              <h2 className="mb-0 mt-1 text-2xl font-bold tracking-tight text-[#142456]">
                Privacy Requests
              </h2>
              <p className="mb-0 mt-1 max-w-3xl text-sm text-slate-600">
                Manage data access, correction, deletion and other privacy
                related requests under the DPDP Act, 2023.
              </p>
            </div>
          </div>
        </div>
      )}
      {allSubmissionsMode && (
        <div className="rounded-2xl border border-orange-100 bg-gradient-to-r from-orange-50 via-white to-blue-50 p-5 sm:p-6">
          <div className="flex items-start gap-4">
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-orange-100 text-orange-700">
              <NotePencil size={30} weight="bold" />
            </span>
            <div>
              <p className="m-0 text-xs font-bold uppercase tracking-[.14em] text-orange-700">
                Form submissions
              </p>
              <h2 className="mb-0 mt-1 text-2xl font-bold tracking-tight text-[#142456]">
                Submissions
              </h2>
              <p className="mb-0 mt-1 max-w-3xl text-sm text-slate-600">
                Manage all form submissions, enquiries and collected information
                in one place.
              </p>
            </div>
          </div>
        </div>
      )}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map(({ label, count, icon, color }) => (
          <div
            key={label}
            className={`flex items-center gap-4 rounded-2xl border p-4 ${color === "blue" ? "border-blue-100 bg-blue-50/70" : color === "amber" ? "border-amber-100 bg-amber-50/70" : color === "green" ? "border-green-100 bg-green-50/70" : "border-orange-100 bg-orange-50/60"}`}
          >
            <span
              className={`grid size-14 shrink-0 place-items-center rounded-full ${color === "blue" ? "bg-blue-100 text-blue-700" : color === "amber" ? "bg-amber-100 text-amber-700" : color === "green" ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700"}`}
            >
              {icon}
            </span>
            <span>
              <strong className="block text-2xl leading-7 text-[#142456]">
                {loading ? "—" : count}
              </strong>
              <span className="text-sm text-slate-600">{label}</span>
            </span>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-2 xl:flex-row">
        <FieldLabel className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-100">
          <MagnifyingGlass className="shrink-0 text-slate-500" size={19} />
          <Input
            aria-label={
              privacyMode
                ? "Search privacy requests"
                : allSubmissionsMode
                  ? "Search all submissions"
                  : complaintMode
                    ? studentComplaintMode
                      ? "Search student complaints"
                      : "Search parent complaints"
                    : "Search contact enquiries"
            }
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder={
              privacyMode
                ? "Search by name, email, request ID or subject..."
                : allSubmissionsMode
                  ? "Search by name, phone, email, form type or message..."
                  : complaintMode
                    ? studentComplaintMode
                      ? "Search by student name, class, roll number, subject or message…"
                      : "Search by parent name, phone, student, class or message…"
                    : "Search by name, phone, email, subject or message…"
            }
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400"
          />
        </FieldLabel>
        <FieldLabel className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-700 shadow-sm">
          <CalendarBlank className="text-orange-600" size={18} />
          <Select
            aria-label="Filter by date"
            value={period}
            onChange={(event) => {
              setPeriod(event.target.value);
              setPage(1);
            }}
            className="min-w-[95px] bg-transparent outline-none"
          >
            <option value="all">All Time</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="year">Last 12 months</option>
          </Select>
        </FieldLabel>
        <FieldLabel className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-700 shadow-sm">
          <Tag className="text-orange-600" size={18} />
          <Select
            aria-label={
              allSubmissionsMode
                ? "Filter by form type"
                : complaintMode
                  ? "Filter by complaint category"
                  : "Filter by enquiry type"
            }
            value={type}
            onChange={(event) => {
              setType(event.target.value);
              setPage(1);
            }}
            className="min-w-[100px] bg-transparent outline-none"
          >
            {allSubmissionsMode ? (
              <>
                <option value="all">All Form Types</option>
                <option value="admissionEnquiries">Admission Forms</option>
                <option value="contactEnquiries">Contact Enquiries</option>
                <option value="generalEnquiries">General Enquiries</option>
                <option value="parentComplaints">Parent Complaints</option>
                <option value="studentComplaints">Student Complaints</option>
                <option value="privacyRequests">Privacy Requests</option>
              </>
            ) : privacyMode ? (
              <>
                <option value="all">All Request Types</option>
                <option value="access">Access My Data</option>
                <option value="correction">Correct My Data</option>
                <option value="deletion">Delete My Data</option>
              </>
            ) : complaintMode ? (
              <>
                <option value="all">All Categories</option>
                {(studentComplaintMode
                  ? [
                      "Academic concern",
                      "Bullying or peer conflict",
                      "Facilities",
                      "Safety concern",
                      "Student support",
                      "Staff concern",
                      "Suggestion",
                      "Other",
                    ]
                  : [
                      "Academic concern",
                      "Communication",
                      "Facilities",
                      "Student support",
                      "Safety concern",
                      "Staff concern",
                      "Other",
                    ]
                ).map((category) => (
                  <option key={category} value={category.toLowerCase()}>
                    {category}
                  </option>
                ))}
              </>
            ) : (
              <>
                <option value="all">All Types</option>
                <option value="admission">Admission</option>
                <option value="general">General</option>
                <option value="feedback">Feedback</option>
              </>
            )}
          </Select>
        </FieldLabel>
        <FieldLabel className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-700 shadow-sm">
          <Clock className="text-orange-600" size={18} />
          <Select
            aria-label="Filter by status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            className="min-w-[100px] bg-transparent outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="new">New</option>
            <option value="contacted">In Progress</option>
            <option value="closed">
              {privacyMode || allSubmissionsMode ? "Completed" : "Resolved"}
            </option>
          </Select>
        </FieldLabel>
        <FieldLabel className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-700 shadow-sm">
          <Select
            aria-label="Filter by assignment"
            value={assignment}
            onChange={(event) => {
              setAssignment(event.target.value);
              setPage(1);
            }}
            className="bg-transparent outline-none"
          >
            <option value="all">All assignment states</option>
            <option value="unassigned">Unassigned</option>
            <option value="assigned">Assigned</option>
          </Select>
        </FieldLabel>
        {canExport && (
          <button
            type="button"
            onClick={() =>
              onExport({
                type: allSubmissionsMode
                  ? type === "admission"
                    ? "admissionEnquiries"
                    : type === "general"
                      ? "generalEnquiries"
                      : "contactEnquiries"
                  : undefined,
                status,
                search,
                assignment,
                category:
                  (!allSubmissionsMode && type !== "all") || type === "feedback"
                    ? type
                    : undefined,
                period,
              })
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-orange-500 bg-white px-4 py-2.5 text-sm font-bold text-orange-700 hover:bg-orange-50"
          >
            <DownloadSimple size={18} /> Export CSV
          </button>
        )}
        {!complaintMode && !privacyMode && canAddEnquiry && (
          <button
            type="button"
            onClick={() => {
              setAddError("");
              setShowAdd(true);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-orange-700"
          >
            <Plus size={19} />{" "}
            {allSubmissionsMode ? "Add Submission" : "Add Enquiry"}
          </button>
        )}
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <Table className="w-full min-w-[990px] border-collapse text-left text-sm">
            <TableHeader className="bg-orange-50/70 text-[#142456]">
              <TableRow>
                {[
                  "",
                  allSubmissionsMode
                    ? "Submission Details"
                    : privacyMode
                      ? "Requester"
                      : complaintMode
                        ? studentComplaintMode
                          ? "Student Details"
                          : "Parent / Student"
                        : "Enquiry Details",
                  "Contact",
                  ...(allSubmissionsMode
                    ? ["Form Type"]
                    : privacyMode
                      ? ["Request Type"]
                      : studentComplaintMode
                        ? ["Class / Section", "Category"]
                        : [complaintMode ? "Category" : "Type"]),
                  "Received",
                  "Status",
                  "Actions",
                ].map((heading, index) => (
                  <TableHead
                    key={heading || index}
                    className="px-4 py-3 font-bold"
                  >
                    {heading || (
                      <Checkbox
                        aria-label={
                          privacyMode
                            ? "Select all privacy requests"
                            : "Select all complaints"
                        }
                        onChange={(event) => {
                          const boxes =
                            document.querySelectorAll<HTMLInputElement>(
                              "[data-enquiry-row]",
                            );
                          boxes.forEach((box) => {
                            box.checked = event.target.checked;
                          });
                        }}
                      />
                    )}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100">
              {visibleRows.map((row) => {
                const isOpen = expanded === row.id;
                const admission = row.submissionType === "admissionEnquiries";
                const email = String(row.email ?? "");
                const phone = String(row.phone ?? "");
                const category = String(
                  row.requestType ??
                    row.type ??
                    row.subject ??
                    row.category ??
                    (admission ? "Admissions" : "General Enquiry"),
                );
                const kind = admission
                  ? "Admission"
                  : category.toLowerCase().includes("feedback")
                    ? "Feedback"
                    : "General";
                const contactName = displayName(row);
                return (
                  <FragmentRow key={`${row.submissionType}-${row.id}`}>
                    <TableRow className="hover:bg-orange-50/25">
                      <TableCell className="w-10 px-4 py-3">
                        <Checkbox
                          data-enquiry-row
                          aria-label={`Select ${contactName}`}
                          className="accent-orange-600"
                        />
                      </TableCell>
                      <TableCell className="px-3 py-3">
                        <button
                          type="button"
                          onClick={() => setExpanded(isOpen ? null : row.id)}
                          className="flex items-center gap-3 text-left"
                        >
                          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-orange-100 text-lg font-bold text-orange-700">
                            {contactName.slice(0, 1).toUpperCase()}
                          </span>
                          <span>
                            <strong className="block text-base text-[#142456]">
                              {contactName}
                            </strong>
                            <span className="text-xs text-slate-500">
                              {allSubmissionsMode
                                ? `Submission ID: SUB-${row.id.slice(-8).toUpperCase()}`
                                : privacyMode
                                  ? String(
                                      row.role ??
                                        row.relationship ??
                                        "Privacy request",
                                    )
                                  : studentComplaintMode && row.rollNumber
                                    ? `Roll No. ${String(row.rollNumber)}`
                                    : complaintMode
                                      ? String(row.studentName ?? category)
                                      : category}
                            </span>
                          </span>
                        </button>
                      </TableCell>
                      <TableCell className="px-4 py-3 text-slate-700">
                        <span className="flex items-center gap-2">
                          <Phone className="text-orange-600" size={16} />
                          {phone || "—"}
                        </span>
                        <span className="mt-1 flex items-center gap-2">
                          <Envelope className="text-orange-600" size={16} />
                          {email || "—"}
                        </span>
                      </TableCell>
                      {studentComplaintMode && !privacyMode && (
                        <TableCell className="px-4 py-3 whitespace-nowrap text-slate-700">
                          {String(row.classSection ?? row.class ?? "—")}
                        </TableCell>
                      )}
                      <TableCell className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${privacyMode ? "bg-blue-50 text-blue-800" : admission ? "bg-orange-50 text-orange-800" : kind === "Feedback" ? "bg-slate-100 text-slate-700" : "bg-blue-50 text-blue-800"}`}
                        >
                          {allSubmissionsMode
                            ? ((
                                {
                                  admissionEnquiries: "Admission Form",
                                  contactEnquiries: "Contact Enquiry",
                                  generalEnquiries: "General Enquiry",
                                  parentComplaints: "Parent Complaint",
                                  studentComplaints: "Student Complaint",
                                  privacyRequests: "Privacy Request",
                                } as Record<string, string>
                              )[row.submissionType] ?? category)
                            : privacyMode
                              ? ((
                                  {
                                    access: "Access My Data",
                                    correction: "Correct My Data",
                                    deletion: "Delete My Data",
                                  } as Record<string, string>
                                )[category.toLowerCase()] ?? category)
                              : category}
                        </span>
                      </TableCell>
                      <TableCell className="whitespace-nowrap px-4 py-3 text-slate-700">
                        <span className="flex items-center gap-2">
                          <CalendarBlank
                            className="text-orange-600"
                            size={17}
                          />
                          {formatDate(row.createdAt)}
                        </span>
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        <SubmissionStatusBadge status={row.status || "new"} />
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            title="View details"
                            aria-label={`View ${contactName}`}
                            onClick={() => setExpanded(isOpen ? null : row.id)}
                            className="rounded-md p-1.5 text-slate-700 hover:bg-orange-100 hover:text-orange-700"
                          >
                            <Eye size={19} />
                          </button>
                          {email && (
                            <a
                              title="Reply by email"
                              aria-label={`Reply to ${contactName}`}
                              href={`mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(`Re: ${category}`)}`}
                              className="rounded-md p-1.5 text-slate-700 hover:bg-orange-100 hover:text-orange-700"
                            >
                              <ArrowLeft size={19} />
                            </a>
                          )}
                          <button
                            type="button"
                            title={isOpen ? "Hide details" : "Show actions"}
                            onClick={() => setExpanded(isOpen ? null : row.id)}
                            className="rounded-md px-2 py-1 text-lg text-slate-700 hover:bg-orange-100"
                          >
                            ⋮
                          </button>
                        </div>
                      </TableCell>
                    </TableRow>
                    {isOpen && (
                      <TableRow>
                        <TableCell
                          colSpan={studentComplaintMode ? 8 : 7}
                          className="px-4 pb-4"
                        >
                          <div className="grid gap-4 rounded-xl border border-orange-200 bg-gradient-to-br from-orange-50/70 to-white p-4 lg:grid-cols-[minmax(0,1fr)_minmax(240px,.42fr)]">
                            <div>
                              <h3 className="mb-3 font-bold text-orange-800">
                                {complaintMode
                                  ? "Complaint Details"
                                  : allSubmissionsMode
                                    ? "Submission Details"
                                    : privacyMode
                                      ? "Request Details"
                                      : "Enquiry Details"}
                              </h3>
                              <dl className="grid gap-x-5 gap-y-2 text-sm sm:grid-cols-2">
                                {privacyMode && (
                                  <div>
                                    <dt className="font-semibold text-[#142456]">
                                      Request ID
                                    </dt>
                                    <dd className="mt-0.5 text-slate-700">
                                      PR-{row.id}
                                    </dd>
                                  </div>
                                )}
                                {Object.entries(row)
                                  .filter(
                                    ([key, value]) =>
                                      ![
                                        "id",
                                        "submissionType",
                                        "createdAt",
                                        "updatedAt",
                                        "hashedIp",
                                        "website",
                                        "attachment",
                                        "attachments",
                                        "status",
                                        "adminNotes",
                                        "createdBy",
                                      ].includes(key) &&
                                      value !== "" &&
                                      value !== undefined,
                                  )
                                  .map(([key, value]) => (
                                    <div
                                      key={key}
                                      className={
                                        key === "message" || key === "request"
                                          ? "sm:col-span-2"
                                          : ""
                                      }
                                    >
                                      <dt className="font-semibold text-[#142456]">
                                        {key
                                          .replace(/([A-Z])/g, " $1")
                                          .replace(/^./, (letter) =>
                                            letter.toUpperCase(),
                                          )}
                                      </dt>
                                      <dd className="mt-0.5 whitespace-pre-wrap break-words text-slate-700">
                                        {String(value)}
                                      </dd>
                                    </div>
                                  ))}
                                <div>
                                  <dt className="font-semibold text-[#142456]">
                                    Received On
                                  </dt>
                                  <dd className="text-slate-700">
                                    {formatDate(row.createdAt)}
                                  </dd>
                                </div>
                              </dl>
                              {Array.isArray(row.adminNotes) &&
                                row.adminNotes.length > 0 && (
                                  <div className="mt-3 rounded-lg bg-white p-3">
                                    <strong className="text-sm text-[#142456]">
                                      Internal notes
                                    </strong>
                                    {row.adminNotes.map((item, index) => (
                                      <p
                                        key={index}
                                        className="mt-1 text-sm text-slate-600"
                                      >
                                        {typeof item === "object" &&
                                        item !== null &&
                                        "note" in item
                                          ? String(item.note)
                                          : String(item)}
                                      </p>
                                    ))}
                                  </div>
                                )}
                            </div>
                            <div className="border-t border-orange-200 pt-3 lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0">
                              <h3 className="mb-3 font-bold text-orange-800">
                                Quick Actions
                              </h3>
                              <div className="grid gap-2">
                                <a
                                  href={
                                    email
                                      ? `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(`Re: ${category}`)}`
                                      : undefined
                                  }
                                  className={`rounded-lg bg-orange-600 px-3 py-2 text-center text-sm font-bold text-white hover:bg-orange-700 ${!email ? "pointer-events-none opacity-50" : ""}`}
                                >
                                  <ArrowLeft
                                    className="mr-1 inline"
                                    size={16}
                                  />{" "}
                                  {privacyMode ? "Respond to Request" : "Reply"}
                                  {studentComplaintMode
                                    ? " to Student"
                                    : complaintMode
                                      ? " to Parent"
                                      : ""}
                                </a>
                                {canUpdateStatus(row) && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void onUpdateStatus(row, "contacted")
                                    }
                                    className="rounded-lg border border-orange-500 px-3 py-2 text-sm font-bold text-orange-800 hover:bg-orange-50"
                                  >
                                    <Clock className="mr-1 inline" size={16} />{" "}
                                    Mark In Progress
                                  </button>
                                )}
                                {(complaintMode || studentComplaintMode) &&
                                  canUpdateStatus(row) && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        void onUpdateStatus(row, "escalated")
                                      }
                                      className="rounded-lg border border-red-400 px-3 py-2 text-sm font-bold text-red-700 hover:bg-red-50"
                                    >
                                      Escalate complaint
                                    </button>
                                  )}
                                {canUpdateStatus(row) && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void onUpdateStatus(row, "closed")
                                    }
                                    className="rounded-lg border border-orange-500 px-3 py-2 text-sm font-bold text-orange-800 hover:bg-orange-50"
                                  >
                                    <CheckCircle
                                      className="mr-1 inline"
                                      size={16}
                                    />{" "}
                                    {privacyMode || allSubmissionsMode
                                      ? "Mark as Completed"
                                      : "Mark as Resolved"}
                                  </button>
                                )}
                                {canUpdateStatus(row) && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setNoteRow(
                                        noteRow === row.id ? null : row.id,
                                      );
                                      setNote("");
                                    }}
                                    className="rounded-lg border border-orange-500 px-3 py-2 text-sm font-bold text-orange-800 hover:bg-orange-50"
                                  >
                                    <NotePencil
                                      className="mr-1 inline"
                                      size={16}
                                    />{" "}
                                    Add Note
                                  </button>
                                )}
                              </div>
                              {noteRow === row.id && (
                                <form
                                  noValidate
                                  onSubmit={async (event) => {
                                    event.preventDefault();
                                    if (!note.trim()) {
                                      setNoteError("Enter a note.");
                                      return;
                                    }
                                    setNoteError("");
                                    try {
                                      await onAddNote(row, note);
                                      setNote("");
                                      setNoteRow(null);
                                    } catch (cause) {
                                      setNoteError(
                                        cause instanceof Error
                                          ? cause.message
                                          : "The note could not be saved.",
                                      );
                                    }
                                  }}
                                  className="mt-3 space-y-2"
                                >
                                  <FieldLabel
                                    htmlFor="internal-note"
                                    className="block text-xs font-semibold text-slate-700"
                                  >
                                    Internal note{" "}
                                    <span
                                      aria-hidden="true"
                                      className="text-red-600"
                                    >
                                      *
                                    </span>
                                  </FieldLabel>
                                  <Textarea
                                    id="internal-note"
                                    required
                                    maxLength={1000}
                                    aria-label="Internal note"
                                    aria-required="true"
                                    aria-invalid={
                                      noteError ? "true" : undefined
                                    }
                                    aria-describedby={
                                      noteError
                                        ? "internal-note-error"
                                        : undefined
                                    }
                                    value={note}
                                    onChange={(event) =>
                                      setNote(event.target.value)
                                    }
                                    placeholder="Add an internal note…"
                                    className="w-full rounded-lg border border-slate-300 bg-white p-2 text-sm outline-none focus:border-orange-500"
                                    rows={3}
                                  />
                                  <FieldError
                                    id="internal-note-error"
                                    message={noteError}
                                  />
                                  <button
                                    type="submit"
                                    className="w-full rounded-lg bg-[#142456] px-3 py-2 text-sm font-bold text-white hover:bg-slate-800"
                                  >
                                    Save Note
                                  </button>
                                </form>
                              )}
                            </div>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </FragmentRow>
                );
              })}
              {!loading && visibleRows.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="p-10 text-center text-sm text-slate-500"
                  >
                    No enquiries match these filters.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          {loading && (
            <div className="p-4">
              <LoadingRows />
            </div>
          )}
        </div>
        <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-4 py-3 text-sm text-slate-600 sm:flex-row">
          <span>
            Showing {filtered.length ? (page - 1) * pageSize + 1 : 0}–
            {Math.min(page * pageSize, filtered.length)} of {filtered.length}{" "}
            {privacyMode
              ? "requests"
              : allSubmissionsMode
                ? "submissions"
                : "enquiries"}
          </span>
          <Pagination
            page={page}
            pageCount={pageCount}
            onPageChange={setPage}
            ariaLabel="Submission pages"
          />
        </div>
      </div>

      <Dialog
        open={showAdd}
        onClose={() => setShowAdd(false)}
        title={allSubmissionsMode ? "Add Submission" : "Add Enquiry"}
        size="md"
      >
        <form
          noValidate
          onSubmit={(event) => void saveNewEnquiry(event)}
          className="max-h-[calc(94vh-5rem)] space-y-4 overflow-y-auto p-5"
        >
          <p className="text-xs font-bold uppercase tracking-wider text-orange-700">
            {allSubmissionsMode ? "Form submissions" : "Communications"}
          </p>
          <ToastOnMessage message={addError} variant="error" />
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              ["name", "Full name", "text"],
              ["phone", "Phone", "tel"],
              ["email", "Email", "email"],
            ].map(([name, label, inputType]) => (
              <FieldLabel
                key={name}
                className="text-sm font-semibold text-slate-700"
              >
                {label}{" "}
                <span aria-hidden="true" className="text-red-600">
                  *
                </span>
                <Input
                  name={name}
                  type={inputType}
                  required
                  aria-required="true"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-orange-500"
                />
              </FieldLabel>
            ))}
            <FieldLabel className="text-sm font-semibold text-slate-700">
              Subject{" "}
              <span aria-hidden="true" className="text-red-600">
                *
              </span>
              <Select
                name="subject"
                required
                aria-required="true"
                defaultValue=""
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 font-normal"
              >
                <option value="" disabled>
                  Select subject
                </option>
                {[
                  "Admissions",
                  "Academics",
                  "Facilities",
                  "General Enquiry",
                ].map((subject) => (
                  <option key={subject}>{subject}</option>
                ))}
              </Select>
            </FieldLabel>
            <FieldLabel className="text-sm font-semibold text-slate-700 sm:col-span-2">
              Message{" "}
              <span aria-hidden="true" className="text-red-600">
                *
              </span>
              <Textarea
                name="message"
                required
                aria-required="true"
                minLength={10}
                maxLength={500}
                rows={4}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-orange-500"
              />
            </FieldLabel>
          </div>
          <div className="flex justify-end gap-2 border-t pt-4">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-bold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={addSaving}
              className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
            >
              {addSaving ? "Saving…" : "Save Enquiry"}
            </button>
          </div>
        </form>
      </Dialog>
    </section>
  );
}

function FragmentRow({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
