"use client";

import {
  Briefcase,
  CalendarCheck2 as CalendarCheck,
  LineChart as ChartLine,
  CircleCheck as CheckCircle,
  Download as DownloadSimple,
  FileText as FilePdf,
  Filter as Funnel,
  Printer,
  UsersRound as UsersThree,
  CircleX as XCircle,
} from "lucide-react";
import { formatSchoolDate } from "@/lib/format/date";
import { ToastOnMessage } from "@/components/shared/ui/Toast/ToastProvider";

import { Select } from "@/components/shared/ui/Select";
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
import { useEffect, useMemo, useState } from "react";

type ApplicationReportRow = {
  id: string;
  applicationId: string;
  applicantName: string;
  jobTitle: string;
  department: string;
  status: string;
  submittedAt: string;
  qualification: string;
  interviewDate: string;
};
type Report = {
  totalApplications: number;
  totalVacancies: number;
  byStatus: Record<string, number>;
  byPosition: Record<string, number>;
  byDepartment: Record<string, number>;
  byMonth: Record<string, number>;
  activeVacancies: number;
  closedVacancies: number;
  applications: ApplicationReportRow[];
};
type Filters = {
  department: string;
  position: string;
  status: string;
  month: string;
};
const initialFilters: Filters = {
  department: "all",
  position: "all",
  status: "all",
  month: "all",
};
const barColors = [
  "bg-orange-500",
  "bg-amber-500",
  "bg-blue-500",
  "bg-emerald-500",
  "bg-violet-500",
  "bg-rose-500",
];
const pretty = (value: string) =>
  value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
const dateLabel = (value: string) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.valueOf()) ? "—" : formatSchoolDate(date);
};
const monthLabel = (value: string) => {
  const date = new Date(`${value}-01T00:00:00`);
  return Number.isNaN(date.valueOf())
    ? value
    : date.toLocaleDateString("en-IN", { month: "short", year: "numeric" });
};
const statusTone = (status: string) =>
  status === "shortlisted" || status === "selected"
    ? "bg-emerald-100 text-emerald-800"
    : status === "interview_scheduled" || status === "demo_scheduled"
      ? "bg-amber-100 text-amber-800"
      : status === "rejected"
        ? "bg-red-100 text-red-800"
        : "bg-blue-100 text-blue-800";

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
        className={`grid size-12 shrink-0 place-items-center rounded-full ${tone}`}
      >
        <Icon size={25} aria-hidden="true" />
      </span>
      <div>
        <p className="m-0 text-xs font-bold text-slate-700">{title}</p>
        <p className="mb-0 mt-1 text-2xl font-black leading-none text-[#10234f]">
          {value}
        </p>
      </div>
    </article>
  );
}

function Breakdown({
  title,
  items,
  compact = false,
}: {
  title: string;
  items: Record<string, number>;
  compact?: boolean;
}) {
  const rows = Object.entries(items)
    .sort((a, b) => b[1] - a[1])
    .slice(0, compact ? 5 : 8);
  const max = Math.max(1, ...rows.map(([, count]) => count));
  return (
    <section className="rounded-2xl border border-[#eee5df] bg-white p-4 shadow-sm sm:p-5">
      <h3 className="m-0 text-base font-extrabold text-[#10234f]">{title}</h3>
      {rows.length ? (
        <ul className="mb-0 mt-4 space-y-3 p-0">
          {rows.map(([name, count], index) => (
            <li key={name} className="list-none">
              <div className="mb-1 flex items-center justify-between gap-3 text-xs">
                <span className="truncate font-medium text-slate-700">
                  {pretty(name)}
                </span>
                <span className="font-extrabold tabular-nums text-[#10234f]">
                  {count}
                </span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full ${barColors[index % barColors.length]}`}
                  style={{ width: `${Math.max(3, (count / max) * 100)}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mb-0 mt-3 text-sm text-slate-500">
          No data available yet.
        </p>
      )}
    </section>
  );
}

function StatusChart({
  counts,
  total,
}: {
  counts: Record<string, number>;
  total: number;
}) {
  const rows = [
    {
      label: "In Review",
      count:
        (counts.submitted || 0) +
        (counts.under_review || 0) +
        (counts.on_hold || 0),
      color: "#2563eb",
    },
    { label: "Shortlisted", count: counts.shortlisted || 0, color: "#f97316" },
    {
      label: "Interview Scheduled",
      count: (counts.interview_scheduled || 0) + (counts.demo_scheduled || 0),
      color: "#facc15",
    },
    { label: "Selected", count: counts.selected || 0, color: "#16a34a" },
    { label: "Rejected", count: counts.rejected || 0, color: "#ef4444" },
  ];
  let current = 0;
  const gradient = total
    ? rows
        .map((row) => {
          const start = current;
          current += (row.count / total) * 100;
          return `${row.color} ${start}% ${current}%`;
        })
        .join(", ")
    : "#e2e8f0 0% 100%";
  return (
    <section className="rounded-2xl border border-[#eee5df] bg-white p-4 shadow-sm sm:p-5">
      <h3 className="m-0 text-base font-extrabold text-[#10234f]">
        Applications by Status
      </h3>
      <div className="mt-4 flex flex-wrap items-center gap-5">
        <div
          role="img"
          aria-label={`Status breakdown for ${total} applications`}
          className="grid size-36 shrink-0 place-items-center rounded-full"
          style={{ background: `conic-gradient(${gradient})` }}
        >
          <div className="grid size-24 place-items-center rounded-full bg-white text-center">
            <span>
              <strong className="block text-2xl text-[#10234f]">{total}</strong>
              <span className="text-xs text-slate-600">Total</span>
            </span>
          </div>
        </div>
        <ul className="m-0 min-w-[190px] flex-1 space-y-2 p-0">
          {rows.map((row) => (
            <li key={row.label} className="flex items-center gap-2 text-xs">
              <span
                className="size-2.5 rounded-full"
                style={{ backgroundColor: row.color }}
              />
              <span className="min-w-0 flex-1">{row.label}</span>
              <strong className="tabular-nums">{row.count}</strong>
              <span className="w-12 text-right text-slate-500">
                {total ? `${((row.count / total) * 100).toFixed(1)}%` : "0%"}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function TrendChart({ items }: { items: Record<string, number> }) {
  const months = Object.entries(items)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6);
  if (!months.length)
    return (
      <section className="rounded-2xl border border-[#eee5df] bg-white p-5">
        <h3 className="m-0 text-base font-extrabold">Application Trend</h3>
        <p className="mb-0 mt-4 text-sm text-slate-500">
          No trend data available yet.
        </p>
      </section>
    );
  const max = Math.max(1, ...months.map(([, value]) => value));
  const points = months.map(([, value], index) => ({
    x: 34 + index * (252 / Math.max(1, months.length - 1)),
    y: 112 - (value / max) * 88,
    value,
  }));
  const polyline = points.map((point) => `${point.x},${point.y}`).join(" ");
  const area = `34,112 ${polyline} ${points.at(-1)?.x || 286},112`;
  return (
    <section className="rounded-2xl border border-[#eee5df] bg-white p-4 shadow-sm sm:p-5">
      <h3 className="m-0 flex items-center gap-2 text-base font-extrabold text-[#10234f]">
        <ChartLine size={20} className="text-orange-600" />
        Application Trend
      </h3>
      <svg
        viewBox="0 0 300 145"
        className="mt-2 w-full"
        role="img"
        aria-label="Monthly application trend"
      >
        <line x1="34" y1="20" x2="34" y2="112" stroke="#cbd5e1" />
        <line x1="34" y1="112" x2="290" y2="112" stroke="#cbd5e1" />
        {[0, 1, 2, 3].map((step) => {
          const y = 112 - step * (88 / 3);
          return (
            <g key={step}>
              <line x1="34" y1={y} x2="290" y2={y} stroke="#f1f5f9" />
              <text
                x="27"
                y={y + 3}
                textAnchor="end"
                fontSize="9"
                fill="#64748b"
              >
                {Math.round((max / 3) * step)}
              </text>
            </g>
          );
        })}
        <polygon points={area} fill="#fb923c" opacity=".16" />
        <polyline
          points={polyline}
          fill="none"
          stroke="#f97316"
          strokeWidth="2.5"
        />
        {points.map((point, index) => (
          <g key={months[index][0]}>
            <circle cx={point.x} cy={point.y} r="3.5" fill="#f97316" />
            <text
              x={point.x}
              y="131"
              textAnchor="middle"
              fontSize="9"
              fill="#475569"
            >
              {monthLabel(months[index][0]).split(" ")[0]}
            </text>
          </g>
        ))}
      </svg>
    </section>
  );
}

export function ReportsTab({ compact = false }: { compact?: boolean }) {
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState<Filters>(initialFilters);
  const [filters, setFilters] = useState<Filters>(initialFilters);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  useEffect(() => {
    fetch("/api/admin/careers/reports")
      .then(async (response) => {
        const data = (await response.json()) as Report & { error?: string };
        if (!response.ok) throw new Error(data.error || "Report unavailable.");
        setReport(data);
      })
      .catch((cause: unknown) =>
        setError(
          cause instanceof Error ? cause.message : "Report unavailable.",
        ),
      );
  }, []);

  const apps = report?.applications || [];
  const filtered = useMemo(
    () =>
      apps.filter((app) => {
        const month = app.submittedAt ? app.submittedAt.slice(0, 7) : "";
        return (
          (filters.department === "all" ||
            app.department === filters.department) &&
          (filters.position === "all" || app.jobTitle === filters.position) &&
          (filters.status === "all" || app.status === filters.status) &&
          (filters.month === "all" || month === filters.month)
        );
      }),
    [apps, filters],
  );
  const currentCounts = useMemo(
    () =>
      filtered.reduce<Record<string, number>>((counts, app) => {
        counts[app.status] = (counts[app.status] || 0) + 1;
        return counts;
      }, {}),
    [filtered],
  );
  const departments = useMemo(
    () =>
      [...new Set(apps.map((app) => app.department).filter(Boolean))].sort(),
    [apps],
  );
  const positions = useMemo(
    () => [...new Set(apps.map((app) => app.jobTitle).filter(Boolean))].sort(),
    [apps],
  );
  const months = useMemo(
    () =>
      [
        ...new Set(
          apps.map((app) => app.submittedAt.slice(0, 7)).filter(Boolean),
        ),
      ].sort((a, b) => b.localeCompare(a)),
    [apps],
  );
  const positionsCount = useMemo(
    () =>
      filtered.reduce<Record<string, number>>((counts, app) => {
        counts[app.jobTitle] = (counts[app.jobTitle] || 0) + 1;
        return counts;
      }, {}),
    [filtered],
  );
  const monthCount = useMemo(
    () =>
      filtered.reduce<Record<string, number>>((counts, app) => {
        const month = app.submittedAt.slice(0, 7);
        if (month) counts[month] = (counts[month] || 0) + 1;
        return counts;
      }, {}),
    [filtered],
  );
  const maxPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const shown = filtered.slice((page - 1) * pageSize, page * pageSize);
  function applyFilters(event?: React.FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    setFilters({ ...draft });
    setPage(1);
  }
  function resetFilters() {
    setDraft(initialFilters);
    setFilters(initialFilters);
    setPage(1);
  }
  function exportCsv() {
    const columns = [
      "Applicant Name",
      "Application ID",
      "Applied For",
      "Department",
      "Qualification",
      "Applied On",
      "Status",
      "Interview Date",
    ];
    const rows = filtered.map((app) => [
      app.applicantName,
      app.applicationId,
      app.jobTitle,
      app.department,
      app.qualification,
      app.submittedAt,
      pretty(app.status),
      app.interviewDate,
    ]);
    const csv = [columns, ...rows]
      .map((row) =>
        row
          .map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`)
          .join(","),
      )
      .join("\r\n");
    const url = URL.createObjectURL(
      new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "career-report.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  if (error)
    return (
      <>
        <ToastOnMessage
          message={error}
          title="Recruitment report unavailable"
          description="The report could not be loaded. Refresh or try again later."
        />
        <div className="h-24" aria-hidden="true" />
      </>
    );
  if (!report)
    return (
      <p
        role="status"
        className="rounded-xl border border-[#eee5df] bg-white p-4 text-sm text-slate-500"
      >
        Loading recruitment reports…
      </p>
    );
  const interviews =
    (report.byStatus.interview_scheduled || 0) +
    (report.byStatus.demo_scheduled || 0);
  if (compact)
    return (
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Metric
            title="Total Vacancies"
            value={
              report.totalVacancies ??
              report.activeVacancies + report.closedVacancies
            }
            icon={Briefcase}
            tone="bg-orange-100 text-orange-700"
          />
          <Metric
            title="Total Applications"
            value={report.totalApplications}
            icon={UsersThree}
            tone="bg-blue-100 text-blue-700"
          />
          <Metric
            title="Active Vacancies"
            value={report.activeVacancies}
            icon={CalendarCheck}
            tone="bg-emerald-100 text-emerald-700"
          />
          <Metric
            title="Interviews Scheduled"
            value={interviews}
            icon={CheckCircle}
            tone="bg-violet-100 text-violet-700"
          />
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Breakdown
            title="Applications by Position"
            items={report.byPosition}
            compact
          />
          <Breakdown
            title="Applications by Department"
            items={report.byDepartment}
            compact
          />
        </div>
      </div>
    );

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
        <Metric
          title="Total Applications"
          value={report.totalApplications}
          icon={UsersThree}
          tone="bg-blue-100 text-blue-700"
        />
        <Metric
          title="Total Vacancies"
          value={
            report.totalVacancies ??
            report.activeVacancies + report.closedVacancies
          }
          icon={Briefcase}
          tone="bg-emerald-100 text-emerald-700"
        />
        <Metric
          title="Active Vacancies"
          value={report.activeVacancies}
          icon={CalendarCheck}
          tone="bg-violet-100 text-violet-700"
        />
        <Metric
          title="Shortlisted"
          value={report.byStatus.shortlisted || 0}
          icon={CheckCircle}
          tone="bg-amber-100 text-amber-700"
        />
        <Metric
          title="Selected"
          value={report.byStatus.selected || 0}
          icon={CheckCircle}
          tone="bg-emerald-100 text-emerald-700"
        />
        <Metric
          title="Rejected"
          value={report.byStatus.rejected || 0}
          icon={XCircle}
          tone="bg-red-100 text-red-700"
        />
      </div>
      <form
        onSubmit={applyFilters}
        className="grid gap-3 rounded-2xl border border-[#eee5df] bg-white p-4 shadow-sm lg:grid-cols-[auto_repeat(4,minmax(130px,1fr))_auto_auto] lg:items-end"
      >
        <div className="flex items-center gap-2 font-extrabold text-[#10234f]">
          <Funnel size={22} className="text-orange-600" />
          Report Filters
        </div>
        <FieldLabel className="text-xs font-bold text-slate-700">
          Department
          <Select
            className="mt-1 min-h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
            value={draft.department}
            onChange={(event) =>
              setDraft({ ...draft, department: event.target.value })
            }
          >
            <option value="all">All Departments</option>
            {departments.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </Select>
        </FieldLabel>
        <FieldLabel className="text-xs font-bold text-slate-700">
          Position / Vacancy
          <Select
            className="mt-1 min-h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
            value={draft.position}
            onChange={(event) =>
              setDraft({ ...draft, position: event.target.value })
            }
          >
            <option value="all">All Positions</option>
            {positions.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </Select>
        </FieldLabel>
        <FieldLabel className="text-xs font-bold text-slate-700">
          Application Status
          <Select
            className="mt-1 min-h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
            value={draft.status}
            onChange={(event) =>
              setDraft({ ...draft, status: event.target.value })
            }
          >
            <option value="all">All Statuses</option>
            {Object.keys(report.byStatus)
              .sort()
              .map((item) => (
                <option key={item} value={item}>
                  {pretty(item)}
                </option>
              ))}
          </Select>
        </FieldLabel>
        <FieldLabel className="text-xs font-bold text-slate-700">
          Month / Period
          <Select
            className="mt-1 min-h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
            value={draft.month}
            onChange={(event) =>
              setDraft({ ...draft, month: event.target.value })
            }
          >
            <option value="all">All Months</option>
            {months.map((item) => (
              <option key={item} value={item}>
                {monthLabel(item)}
              </option>
            ))}
          </Select>
        </FieldLabel>
        <button className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 text-sm font-bold text-white hover:bg-orange-700">
          <Funnel size={17} />
          Apply Filters
        </button>
        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex min-h-10 items-center justify-center rounded-xl border border-orange-300 px-4 text-sm font-bold text-orange-700 hover:bg-orange-50"
        >
          Reset
        </button>
      </form>
      <div className="grid gap-4 xl:grid-cols-3">
        <StatusChart counts={currentCounts} total={filtered.length} />
        <Breakdown title="Applications by Position" items={positionsCount} />
        <TrendChart items={monthCount} />
      </div>
      <section className="overflow-hidden rounded-2xl border border-[#eee5df] bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-orange-100 text-orange-700">
              <UsersThree size={22} />
            </span>
            <div>
              <h2 className="m-0 text-lg font-extrabold text-[#10234f]">
                Application Report ({filtered.length})
              </h2>
              <p className="mb-0 mt-0.5 text-sm text-slate-600">
                Detailed list of applications with filters applied.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-orange-300 px-3 text-sm font-bold text-orange-700 hover:bg-orange-50"
            >
              <DownloadSimple size={17} />
              Export CSV
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-orange-300 px-3 text-sm font-bold text-orange-700 hover:bg-orange-50"
            >
              <FilePdf size={17} />
              Export PDF
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-orange-300 px-3 text-sm font-bold text-orange-700 hover:bg-orange-50"
            >
              <Printer size={17} />
              Print
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <Table className="w-full min-w-[1160px] border-collapse text-left text-sm">
            <TableHeader className="bg-[#fff5ee] text-[#10234f]">
              <TableRow>
                {[
                  "#",
                  "Applicant Name",
                  "Applied For",
                  "Department",
                  "Qualification",
                  "Applied On",
                  "Status",
                  "Interview Date",
                  "Result",
                  "Remarks",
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
              {shown.map((app, index) => {
                const result =
                  app.status === "selected"
                    ? "Selected"
                    : app.status === "rejected"
                      ? "Rejected"
                      : app.status === "shortlisted" ||
                          app.status.includes("interview") ||
                          app.status.includes("demo")
                        ? "Pending"
                        : "—";
                return (
                  <TableRow key={app.id} className="hover:bg-orange-50/40">
                    <TableCell className="px-3 py-2.5 text-xs text-slate-500">
                      {(page - 1) * pageSize + index + 1}
                    </TableCell>
                    <TableCell className="px-3 py-2.5 font-bold text-[#10234f]">
                      {app.applicantName}
                    </TableCell>
                    <TableCell className="px-3 py-2.5">
                      {app.jobTitle}
                    </TableCell>
                    <TableCell className="px-3 py-2.5">
                      {app.department}
                    </TableCell>
                    <TableCell
                      className="max-w-[180px] truncate px-3 py-2.5"
                      title={app.qualification}
                    >
                      {app.qualification || "—"}
                    </TableCell>
                    <TableCell className="whitespace-nowrap px-3 py-2.5">
                      {dateLabel(app.submittedAt)}
                    </TableCell>
                    <TableCell className="px-3 py-2.5">
                      <span
                        className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${statusTone(app.status)}`}
                      >
                        {pretty(app.status)}
                      </span>
                    </TableCell>
                    <TableCell className="whitespace-nowrap px-3 py-2.5">
                      {dateLabel(app.interviewDate)}
                    </TableCell>
                    <TableCell className="px-3 py-2.5">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-bold ${result === "Pending" ? "bg-amber-100 text-amber-800" : result === "—" ? "text-slate-500" : "bg-emerald-100 text-emerald-800"}`}
                      >
                        {result}
                      </span>
                    </TableCell>
                    <TableCell className="px-3 py-2.5 text-slate-600">
                      —
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
        {filtered.length === 0 && (
          <p className="m-4 rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-600">
            No applications match these report filters.
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm text-slate-600 sm:px-5">
          <span>
            Showing {filtered.length ? (page - 1) * pageSize + 1 : 0} to{" "}
            {Math.min(page * pageSize, filtered.length)} of {filtered.length}{" "}
            applications
          </span>
          <div className="flex items-center gap-2">
            <FieldLabel htmlFor="report-page-size" className="text-xs">
              Rows per page:
            </FieldLabel>
            <Select
              id="report-page-size"
              value={pageSize}
              onChange={(event) => {
                setPageSize(Number(event.target.value));
                setPage(1);
              }}
              className="min-h-9 rounded-lg border border-slate-200 bg-white px-3"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
            </Select>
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
              disabled={page >= maxPages}
              onClick={() => setPage((value) => Math.min(maxPages, value + 1))}
              className="grid size-9 place-items-center rounded-lg border border-slate-200 disabled:opacity-40"
            >
              ›
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
