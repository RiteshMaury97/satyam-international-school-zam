"use client";

import { Select } from "@/components/shared/ui/Select";
import { FieldLabel } from "@/components/shared/form/Field";
import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/shared/ui/DataTable/Table";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { CareerApplication, CareerStatus } from "@/features/careers/types";
import { ApplicantProfile } from "./ApplicantProfile";
import {
  ArrowClockwise,
  CalendarCheck,
  CheckCircle,
  DotsThree,
  DownloadSimple,
  Eye,
  FileText,
  Hourglass,
  MagnifyingGlass,
  PencilSimple,
  Plus,
  UsersThree,
  XCircle,
} from "@phosphor-icons/react/dist/ssr";

const statusOptions: CareerStatus[] = [
  "submitted",
  "under_review",
  "shortlisted",
  "interview_scheduled",
  "demo_scheduled",
  "on_hold",
  "selected",
  "rejected",
];
const iconButton =
  "inline-flex size-9 items-center justify-center rounded-xl border border-orange-300 bg-white text-orange-700 transition hover:bg-orange-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-600";
type Applicant = Record<string, unknown>;
function appDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.valueOf())
    ? "—"
    : date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
}
function statusLabel(status: string) {
  return status
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}
function statusTone(status: string) {
  if (status === "shortlisted" || status === "selected")
    return "bg-emerald-100 text-emerald-800";
  if (status === "interview_scheduled" || status === "demo_scheduled")
    return "bg-amber-100 text-amber-800";
  if (status === "rejected") return "bg-red-100 text-red-800";
  if (status === "on_hold") return "bg-slate-100 text-slate-700";
  return "bg-blue-100 text-blue-800";
}
function applicantName(application: CareerApplication) {
  return String(application.applicant.fullName || "Applicant");
}
function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "A"
  );
}
function qualifications(applicant: Applicant) {
  const rows = Array.isArray(applicant.qualifications)
    ? (applicant.qualifications as Applicant[])
    : [];
  return (
    rows
      .map((row) =>
        [row.qualification, row.specialization].filter(Boolean).join(" "),
      )
      .filter(Boolean)
      .join(", ") || "—"
  );
}

function Metric({
  title,
  value,
  icon: Icon,
  tone,
}: {
  title: string;
  value: number;
  icon: typeof UsersThree;
  tone: string;
}) {
  return (
    <article className="flex min-h-[82px] items-center gap-3 rounded-2xl border border-[#eee5df] bg-white p-3 shadow-sm">
      <span
        className={`grid size-12 shrink-0 place-items-center rounded-xl ${tone}`}
      >
        <Icon size={25} weight="duotone" aria-hidden="true" />
      </span>
      <div>
        <p className="m-0 text-xs font-bold text-slate-600">{title}</p>
        <p className="mb-0 mt-1 text-2xl font-black leading-none text-[#10234f]">
          {value}
        </p>
      </div>
    </article>
  );
}

export function ApplicationsTab({ canManage = true }: { canManage?: boolean }) {
  const [apps, setApps] = useState<CareerApplication[]>([]);
  const [draftSearch, setDraftSearch] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [position, setPosition] = useState("all");
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        search,
        status: "all",
        assignment: "all",
      });
      const response = await fetch(`/api/admin/careers/applications?${params}`);
      const data = (await response.json()) as {
        applications?: CareerApplication[];
        error?: string;
      };
      if (!response.ok)
        throw new Error(data.error || "Applications could not be loaded.");
      setApps(data.applications ?? []);
      setError("");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Applications unavailable.",
      );
    } finally {
      setLoading(false);
    }
  }, [search]);
  useEffect(() => {
    void load();
  }, [load]);
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get(
      "applicationId",
    );
    if (requested && apps.some((application) => application.id === requested))
      setSelected(requested);
  }, [apps]);

  const positions = useMemo(
    () =>
      [
        ...new Set(
          apps.map((application) => application.jobTitle).filter(Boolean),
        ),
      ].sort(),
    [apps],
  );
  const filtered = useMemo(
    () =>
      apps.filter(
        (application) =>
          (status === "all" || application.status === status) &&
          (position === "all" || application.jobTitle === position),
      ),
    [apps, status, position],
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const shown = filtered.slice((page - 1) * pageSize, page * pageSize);
  const counters = useMemo(
    () => ({
      total: apps.length,
      review: apps.filter(
        (app) =>
          app.status === "submitted" ||
          app.status === "under_review" ||
          app.status === "on_hold",
      ).length,
      shortlisted: apps.filter((app) => app.status === "shortlisted").length,
      interview: apps.filter(
        (app) =>
          app.status === "interview_scheduled" ||
          app.status === "demo_scheduled",
      ).length,
      selected: apps.filter((app) => app.status === "selected").length,
      rejected: apps.filter((app) => app.status === "rejected").length,
    }),
    [apps],
  );

  function searchApplications(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSearch(draftSearch.trim());
  }
  function reset() {
    setDraftSearch("");
    setSearch("");
    setStatus("all");
    setPosition("all");
    setPage(1);
  }
  async function exportCsv() {
    try {
      const query = new URLSearchParams({ search, status, assignment: "all" });
      const response = await fetch(
        `/api/admin/careers/applications/export?${query}`,
        { cache: "no-store" },
      );
      if (!response.ok) throw new Error("Applications could not be exported.");
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = url;
      link.download = "career-applications.csv";
      link.click();
      URL.revokeObjectURL(url);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Applications could not be exported.",
      );
    }
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => void exportCsv()}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-orange-300 bg-white px-4 text-sm font-bold text-orange-700 hover:bg-orange-50"
        >
          <DownloadSimple size={18} />
          Export Applications
        </button>
        <a
          href="/careers"
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-orange-600 px-4 text-sm font-bold text-white hover:bg-orange-700"
        >
          <Plus size={18} weight="bold" />
          Add Application
        </a>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
        <Metric
          title="Total Applications"
          value={counters.total}
          icon={UsersThree}
          tone="bg-blue-100 text-blue-700"
        />
        <Metric
          title="In Review"
          value={counters.review}
          icon={Hourglass}
          tone="bg-amber-100 text-amber-700"
        />
        <Metric
          title="Shortlisted"
          value={counters.shortlisted}
          icon={CheckCircle}
          tone="bg-emerald-100 text-emerald-700"
        />
        <Metric
          title="Interview Scheduled"
          value={counters.interview}
          icon={CalendarCheck}
          tone="bg-violet-100 text-violet-700"
        />
        <Metric
          title="Selected"
          value={counters.selected}
          icon={CheckCircle}
          tone="bg-lime-100 text-lime-700"
        />
        <Metric
          title="Rejected"
          value={counters.rejected}
          icon={XCircle}
          tone="bg-red-100 text-red-700"
        />
      </div>
      <form
        onSubmit={searchApplications}
        className="grid gap-3 rounded-2xl border border-[#eee5df] bg-white p-3 shadow-sm md:grid-cols-[minmax(220px,1fr)_minmax(160px,.5fr)_minmax(150px,.45fr)_auto_auto] md:items-end sm:p-4"
      >
        <FieldLabel className="block">
          <span className="sr-only">Search applications</span>
          <span className="relative block">
            <MagnifyingGlass
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              value={draftSearch}
              onChange={(event) => setDraftSearch(event.target.value)}
              className="min-h-10 w-full rounded-xl border border-slate-300 bg-white pl-10 pr-3 text-sm text-[#10234f] outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              placeholder="Search by applicant name, job title, email or phone..."
            />
          </span>
        </FieldLabel>
        <FieldLabel className="block text-xs font-bold text-slate-700">
          Filter by Position
          <Select
            className="mt-1 min-h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium text-[#10234f]"
            value={position}
            onChange={(event) => {
              setPosition(event.target.value);
              setPage(1);
            }}
          >
            <option value="all">All Vacancies</option>
            {positions.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </Select>
        </FieldLabel>
        <FieldLabel className="block text-xs font-bold text-slate-700">
          Application Status
          <Select
            className="mt-1 min-h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium text-[#10234f]"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
          >
            <option value="all">All Status</option>
            {statusOptions.map((item) => (
              <option key={item} value={item}>
                {statusLabel(item)}
              </option>
            ))}
          </Select>
        </FieldLabel>
        <button
          type="submit"
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 text-sm font-bold text-white hover:bg-orange-700"
        >
          <MagnifyingGlass size={18} />
          Search
        </button>
        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-orange-300 px-4 text-sm font-bold text-orange-700 hover:bg-orange-50"
        >
          <ArrowClockwise size={17} />
          Reset
        </button>
      </form>
      {error && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 p-3 text-sm text-red-800"
        >
          {error}
        </p>
      )}
      <div className="flex items-center gap-3 px-1">
        <FileText size={25} className="text-orange-600" weight="duotone" />
        <div>
          <h2 className="m-0 text-lg font-extrabold text-[#10234f]">
            Applications ({filtered.length})
          </h2>
          <p className="mb-0 mt-0.5 text-sm text-slate-600">
            List of job applications with current status and details.
          </p>
        </div>
      </div>
      <div className="overflow-hidden rounded-2xl border border-[#eee5df] bg-white shadow-sm">
        <div className="overflow-x-auto">
          <Table className="w-full min-w-[1200px] border-collapse text-left text-sm">
            <TableHeader className="bg-[#fff5ee] text-[#10234f]">
              <TableRow>
                {[
                  "#",
                  "Applicant Name",
                  "Applied For",
                  "Department",
                  "Qualification",
                  "Applied On ↓",
                  "Status",
                  "Documents",
                  "Actions",
                ].map((heading) => (
                  <TableHead
                    key={heading}
                    className="px-3 py-3 text-xs font-extrabold"
                  >
                    {heading}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-[#f0e8e3]">
              {shown.map((application, index) => {
                const applicant = application.applicant;
                const name = applicantName(application);
                const email = String(applicant.email || "");
                const docs = application.documents || [];
                return (
                  <TableRow key={application.id} className="hover:bg-orange-50/40">
                    <TableCell className="px-3 py-2.5 text-xs font-bold text-slate-500">
                      {(page - 1) * pageSize + index + 1}
                    </TableCell>
                    <TableCell className="px-3 py-2.5">
                      <div className="flex min-w-[190px] items-center gap-2.5">
                        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-blue-50 text-xs font-extrabold text-blue-700">
                          {initials(name)}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-bold text-[#10234f]">
                            {name}
                          </span>
                          <span className="block max-w-[170px] truncate text-xs text-slate-500">
                            {email}
                          </span>
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="px-3 py-2.5 font-medium">
                      {application.jobTitle}
                    </TableCell>
                    <TableCell className="px-3 py-2.5">
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                        <UsersThree size={16} className="text-orange-600" />
                        {application.department || "—"}
                      </span>
                    </TableCell>
                    <TableCell
                      className="max-w-[190px] truncate px-3 py-2.5"
                      title={qualifications(applicant)}
                    >
                      {qualifications(applicant)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap px-3 py-2.5">
                      {appDate(application.submittedAt)}
                    </TableCell>
                    <TableCell className="px-3 py-2.5">
                      <span
                        className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${statusTone(application.status)}`}
                      >
                        {statusLabel(application.status)}
                      </span>
                    </TableCell>
                    <TableCell className="px-3 py-2.5">
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                        <FileText size={16} className="text-slate-600" />
                        {docs.length} {docs.length === 1 ? "File" : "Files"}
                      </span>
                    </TableCell>
                    <TableCell className="px-3 py-2.5">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          title="View application"
                          aria-label={`View application from ${name}`}
                          onClick={() =>
                            setSelected(
                              selected === application.id
                                ? null
                                : application.id,
                            )
                          }
                          className={iconButton}
                        >
                          <Eye size={17} />
                        </button>
                        <button
                          type="button"
                          title="Edit application"
                          aria-label={`Edit application from ${name}`}
                          onClick={() => setSelected(application.id)}
                          className={iconButton}
                        >
                          <PencilSimple size={17} />
                        </button>
                        <a
                          title="Email applicant"
                          aria-label={`Email ${name}`}
                          href={
                            email
                              ? `mailto:${encodeURIComponent(email)}`
                              : undefined
                          }
                          className={`${iconButton} ${email ? "" : "pointer-events-none opacity-40"}`}
                        >
                          <span className="text-sm font-bold">✉</span>
                        </a>
                        <button
                          type="button"
                          title="More actions"
                          aria-label={`More actions for ${name}`}
                          onClick={() => setSelected(application.id)}
                          className={iconButton}
                        >
                          <DotsThree size={19} weight="bold" />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
        {loading && (
          <p role="status" className="p-5 text-sm text-slate-500">
            Loading applications…
          </p>
        )}
        {!loading && shown.length === 0 && (
          <p className="m-4 rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-600">
            No applications found.
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-sm text-slate-600">
        <span>
          Showing {filtered.length ? (page - 1) * pageSize + 1 : 0} to{" "}
          {Math.min(page * pageSize, filtered.length)} of {filtered.length}{" "}
          applications
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <FieldLabel htmlFor="application-page-size" className="text-xs">
            Rows per page:
          </FieldLabel>
          <Select
            id="application-page-size"
            value={pageSize}
            onChange={(event) => {
              setPageSize(Number(event.target.value));
              setPage(1);
            }}
            className="min-h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
          </Select>
          <div className="ml-2 flex items-center gap-1">
            <button
              type="button"
              aria-label="Previous page"
              disabled={page <= 1}
              onClick={() => setPage((value) => Math.max(1, value - 1))}
              className="grid size-9 place-items-center rounded-lg border border-slate-200 disabled:opacity-40"
            >
              ‹
            </button>
            <span className="grid size-9 place-items-center rounded-lg bg-orange-600 font-bold text-white">
              {page}
            </span>
            <button
              type="button"
              aria-label="Next page"
              disabled={page >= pageCount}
              onClick={() => setPage((value) => Math.min(pageCount, value + 1))}
              className="grid size-9 place-items-center rounded-lg border border-slate-200 disabled:opacity-40"
            >
              ›
            </button>
          </div>
        </div>
      </div>
      {selected && apps.some((application) => application.id === selected) && (
        <div className="rounded-2xl border border-orange-200 bg-white p-3 shadow-sm">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="rounded-lg px-3 py-1 text-sm font-bold text-slate-600 hover:bg-slate-100"
            >
              Close details
            </button>
          </div>
          <ApplicantProfile
            key={selected}
            application={
              apps.find((application) => application.id === selected)!
            }
            onRefresh={() => void load()}
            canManage={canManage}
          />
        </div>
      )}
    </section>
  );
}
