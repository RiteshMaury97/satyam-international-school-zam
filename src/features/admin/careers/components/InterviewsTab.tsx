"use client";
import {
  RotateCw as ArrowClockwise,
  CalendarCheck2 as CalendarCheck,
  CircleCheck as CheckCircle,
  Download as DownloadSimple,
  Eye,
  Hourglass,
  MapPin,
  Search as MagnifyingGlass,
  Pencil as PencilSimple,
  UsersRound as UsersThree,
  CircleX as XCircle,
} from "lucide-react";
import { ToastOnMessage } from "@/components/shared/ui/Toast/ToastProvider";

import { formatSchoolDateTime } from "@/lib/format/date";

import { Select } from "@/components/shared/ui/Select";
import { FieldLabel } from "@/components/shared/form/Field";
import { SearchInput } from "@/components/shared/form/SearchInput";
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
import { useCallback, useEffect, useMemo, useState } from "react";

type Interview = {
  id: string;
  applicationId: string;
  applicantName: string;
  applicantEmail: string;
  jobTitle: string;
  department: string;
  date: string;
  time: string;
  mode: string;
  venue: string;
  meetingLink: string;
  instructions: string;
  interviewers?: string[];
  feedback?: string;
  result?: string;
  type?: string;
};
const control =
  "min-h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm text-[#10234f] outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100";
const actionButton =
  "inline-flex size-9 items-center justify-center rounded-xl border border-orange-300 bg-white text-orange-700 transition hover:bg-orange-50";
function isPast(item: Interview) {
  return (
    new Date(`${item.date}T${item.time || "23:59"}`).valueOf() < Date.now()
  );
}
function dateTime(item: Interview) {
  const date = new Date(`${item.date}T${item.time || "00:00"}`);
  return Number.isNaN(date.valueOf())
    ? `${item.date} ${item.time}`
    : formatSchoolDateTime(date);
}
function outcome(item: Interview) {
  const result = (item.result || "").toLowerCase();
  if (result.includes("not selected") || result.includes("reject"))
    return "not_selected";
  if (result.includes("select")) return "selected";
  if (isPast(item) || item.feedback || result) return "completed";
  return "scheduled";
}
function statusLabel(status: string) {
  return status === "not_selected"
    ? "Not Selected"
    : status[0].toUpperCase() + status.slice(1);
}
function statusTone(status: string) {
  return status === "completed" || status === "selected"
    ? "bg-emerald-100 text-emerald-800"
    : status === "not_selected"
      ? "bg-red-100 text-red-800"
      : "bg-sky-100 text-sky-800";
}

function Metric({
  title,
  value,
  icon: Icon,
  tone,
}: {
  title: string;
  value: number;
  icon: typeof CalendarCheck;
  tone: string;
}) {
  return (
    <article className="flex min-h-[82px] items-center gap-3 rounded-2xl border border-[#eee5df] bg-white p-3 shadow-sm">
      <span
        className={`grid size-12 shrink-0 place-items-center rounded-xl ${tone}`}
      >
        <Icon size={25} aria-hidden="true" />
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

export function InterviewsTab() {
  const [items, setItems] = useState<Interview[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [draftSearch, setDraftSearch] = useState("");
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("all");
  const [status, setStatus] = useState("all");
  const [range, setRange] = useState("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [selected, setSelected] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/careers/interviews");
      const data = (await response.json()) as {
        interviews?: Interview[];
        error?: string;
      };
      if (!response.ok)
        throw new Error(data.error || "Interviews could not be loaded.");
      setItems(data.interviews ?? []);
      setError("");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Interviews unavailable.",
      );
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  const departments = useMemo(
    () =>
      [...new Set(items.map((item) => item.department).filter(Boolean))].sort(),
    [items],
  );
  const filtered = useMemo(
    () =>
      items.filter((item) => {
        const needle = search.toLowerCase();
        const matchSearch =
          !needle ||
          `${item.applicantName} ${item.applicantEmail} ${item.jobTitle} ${item.applicationId}`
            .toLowerCase()
            .includes(needle);
        const matchDepartment =
          department === "all" || item.department === department;
        const matchStatus = status === "all" || outcome(item) === status;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const interviewDay = new Date(`${item.date}T00:00:00`);
        const diff = Math.floor(
          (interviewDay.valueOf() - today.valueOf()) / 86400000,
        );
        const matchRange =
          range === "all" ||
          (range === "upcoming" && diff >= 0) ||
          (range === "past" && diff < 0) ||
          (range === "30days" && diff >= 0 && diff <= 30);
        return matchSearch && matchDepartment && matchStatus && matchRange;
      }),
    [items, search, department, status, range],
  );
  const scheduledCount = items.filter(
    (item) => outcome(item) === "scheduled",
  ).length;
  const completedCount = items.filter(
    (item) => outcome(item) === "completed",
  ).length;
  const selectedCount = items.filter(
    (item) => outcome(item) === "selected",
  ).length;
  const notSelectedCount = items.filter(
    (item) => outcome(item) === "not_selected",
  ).length;
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const shown = filtered.slice((page - 1) * pageSize, page * pageSize);

  function applySearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSearch(draftSearch.trim());
    setPage(1);
  }
  function resetFilters() {
    setDraftSearch("");
    setSearch("");
    setDepartment("all");
    setStatus("all");
    setRange("all");
    setPage(1);
  }
  async function save(id: string, field: "feedback" | "result", value: string) {
    try {
      const response = await fetch(`/api/admin/careers/interviews/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: value }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok)
        throw new Error(data.error || "Interview could not be updated.");
      await load();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Interview could not be updated.",
      );
    }
  }
  function exportCsv() {
    const cols = [
      "Applicant",
      "Email",
      "Vacancy",
      "Department",
      "Date",
      "Time",
      "Mode",
      "Interviewers",
      "Status",
      "Result",
    ];
    const rows = filtered.map((item) => [
      item.applicantName,
      item.applicantEmail,
      item.jobTitle,
      item.department,
      item.date,
      item.time,
      item.mode,
      item.interviewers?.join("; "),
      statusLabel(outcome(item)),
      item.result,
    ]);
    const csv = [cols, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replaceAll('"', '""')}"`)
          .join(","),
      )
      .join("\r\n");
    const url = URL.createObjectURL(
      new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "career-interviews.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <Metric
          title="Total Interviews"
          value={items.length}
          icon={CalendarCheck}
          tone="bg-sky-100 text-sky-700"
        />
        <Metric
          title="Scheduled"
          value={scheduledCount}
          icon={Hourglass}
          tone="bg-amber-100 text-amber-700"
        />
        <Metric
          title="Completed"
          value={completedCount}
          icon={CheckCircle}
          tone="bg-emerald-100 text-emerald-700"
        />
        <Metric
          title="Selected"
          value={selectedCount}
          icon={UsersThree}
          tone="bg-violet-100 text-violet-700"
        />
        <Metric
          title="Not Selected"
          value={notSelectedCount}
          icon={XCircle}
          tone="bg-red-100 text-red-700"
        />
      </div>
      <form
        onSubmit={applySearch}
        className="grid gap-3 rounded-2xl border border-[#eee5df] bg-white p-3 shadow-sm md:grid-cols-[minmax(220px,1fr)_minmax(150px,.4fr)_minmax(145px,.4fr)_minmax(150px,.45fr)_auto_auto] md:items-end sm:p-4"
      >
        <SearchInput
          label="Search interviews"
          value={draftSearch}
          onChange={setDraftSearch}
          debounceMs={0}
          placeholder="Search by applicant name, job title or interview ID..."
        />
        <FieldLabel className="block text-xs font-bold text-slate-700">
          Department
          <Select
            className={`${control} mt-1 w-full`}
            value={department}
            onChange={(event) => {
              setDepartment(event.target.value);
              setPage(1);
            }}
          >
            <option value="all">All Departments</option>
            {departments.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </Select>
        </FieldLabel>
        <FieldLabel className="block text-xs font-bold text-slate-700">
          Status
          <Select
            className={`${control} mt-1 w-full`}
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
          >
            <option value="all">All Statuses</option>
            {["scheduled", "completed", "selected", "not_selected"].map(
              (item) => (
                <option key={item} value={item}>
                  {statusLabel(item)}
                </option>
              ),
            )}
          </Select>
        </FieldLabel>
        <FieldLabel className="block text-xs font-bold text-slate-700">
          Date Range
          <Select
            className={`${control} mt-1 w-full`}
            value={range}
            onChange={(event) => {
              setRange(event.target.value);
              setPage(1);
            }}
          >
            <option value="all">All dates</option>
            <option value="upcoming">Upcoming</option>
            <option value="30days">Next 30 days</option>
            <option value="past">Past</option>
          </Select>
        </FieldLabel>
        <button
          type="submit"
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 text-sm font-bold text-white hover:bg-orange-700"
        >
          <MagnifyingGlass size={18} />
          Search
        </button>
        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-orange-300 px-4 text-sm font-bold text-orange-700 hover:bg-orange-50"
        >
          <ArrowClockwise size={17} />
          Reset
        </button>
      </form>
      <ToastOnMessage message={error} variant="error" />
      <section className="overflow-hidden rounded-2xl border border-[#eee5df] bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-orange-100 text-orange-700">
              <CalendarCheck size={23} />
            </span>
            <div>
              <h2 className="m-0 text-lg font-extrabold text-[#10234f]">
                Interview Schedule ({filtered.length})
              </h2>
              <p className="mb-0 mt-0.5 text-sm text-slate-600">
                List of all scheduled and completed interviews.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-orange-300 px-4 text-sm font-bold text-orange-700 hover:bg-orange-50"
          >
            <DownloadSimple size={18} />
            Export CSV
          </button>
        </div>
        <div className="overflow-x-auto border-t border-[#f0e8e3]">
          <Table className="w-full min-w-[1150px] border-collapse text-left text-sm">
            <TableHeader className="bg-[#fff5ee] text-[#10234f]">
              <TableRow>
                {[
                  "#",
                  "Applicant Name",
                  "Applied For",
                  "Department",
                  "Interview Date & Time",
                  "Mode",
                  "Panel / Interviewer",
                  "Status",
                  "Actions",
                ].map((label) => (
                  <TableHead
                    key={label}
                    className="px-3 py-3 text-xs font-extrabold"
                  >
                    {label}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-[#f0e8e3]">
              {shown.map((item, index) => {
                const state = outcome(item);
                const expanded = selected === item.id;
                return (
                  <TableRow key={item.id} className="hover:bg-orange-50/40">
                    <TableCell className="px-3 py-2.5 text-xs text-slate-500">
                      {(page - 1) * pageSize + index + 1}
                    </TableCell>
                    <TableCell className="px-3 py-2.5">
                      <span className="block font-bold text-[#10234f]">
                        {item.applicantName || "Applicant"}
                      </span>
                      <span className="block text-xs text-slate-500">
                        {item.applicantEmail || item.applicationId}
                      </span>
                    </TableCell>
                    <TableCell className="px-3 py-2.5">
                      {item.jobTitle || "—"}
                    </TableCell>
                    <TableCell className="px-3 py-2.5">
                      {item.department || "—"}
                    </TableCell>
                    <TableCell className="whitespace-nowrap px-3 py-2.5">
                      <span className="inline-flex items-center gap-2">
                        <CalendarCheck size={16} className="text-slate-700" />
                        {dateTime(item)}
                      </span>
                    </TableCell>
                    <TableCell className="px-3 py-2.5">
                      <span
                        className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${item.mode === "online" ? "bg-sky-100 text-sky-800" : "bg-orange-100 text-orange-800"}`}
                      >
                        {item.mode === "online" ? "Online" : "In-person"}
                      </span>
                    </TableCell>
                    <TableCell className="px-3 py-2.5">
                      {item.interviewers?.join(", ") || "—"}
                    </TableCell>
                    <TableCell className="px-3 py-2.5">
                      <span
                        className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${statusTone(state)}`}
                      >
                        {statusLabel(state)}
                      </span>
                    </TableCell>
                    <TableCell className="px-3 py-2.5">
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          title="View interview"
                          aria-label={`View interview for ${item.applicantName}`}
                          onClick={() => setSelected(expanded ? null : item.id)}
                          className={actionButton}
                        >
                          <Eye size={17} />
                        </button>
                        <button
                          type="button"
                          title="Edit interview notes"
                          aria-label={`Edit interview notes for ${item.applicantName}`}
                          onClick={() => setSelected(item.id)}
                          className={actionButton}
                        >
                          <PencilSimple size={17} />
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
            Loading interviews…
          </p>
        )}
        {!loading && filtered.length === 0 && (
          <p className="m-4 rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-600">
            No interviews match these filters.
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm text-slate-600 sm:px-5">
          <span>
            Showing {filtered.length ? (page - 1) * pageSize + 1 : 0} to{" "}
            {Math.min(page * pageSize, filtered.length)} of {filtered.length}{" "}
            interviews
          </span>
          <div className="flex items-center gap-2">
            <FieldLabel htmlFor="interview-page-size" className="text-xs">
              Rows per page:
            </FieldLabel>
            <Select
              id="interview-page-size"
              className={control}
              value={pageSize}
              onChange={(event) => {
                setPageSize(Number(event.target.value));
                setPage(1);
              }}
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
              disabled={page >= pageCount}
              onClick={() => setPage((value) => Math.min(pageCount, value + 1))}
              className="grid size-9 place-items-center rounded-lg border border-slate-200 disabled:opacity-40"
            >
              ›
            </button>
          </div>
        </div>
      </section>
      {selected && items.some((item) => item.id === selected) && (
        <InterviewDetails
          item={items.find((item) => item.id === selected)!}
          onSave={save}
          onClose={() => setSelected(null)}
        />
      )}
    </section>
  );
}

function InterviewDetails({
  item,
  onSave,
  onClose,
}: {
  item: Interview;
  onSave: (
    id: string,
    field: "feedback" | "result",
    value: string,
  ) => Promise<void>;
  onClose: () => void;
}) {
  return (
    <section className="space-y-4 rounded-2xl border border-orange-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="m-0 text-lg font-extrabold text-[#10234f]">
            {item.type === "demo" ? "Demo Class" : "Interview"} ·{" "}
            {item.applicantName}
          </h3>
          <p className="mb-0 mt-1 text-sm text-slate-600">
            {item.jobTitle} · {dateTime(item)} ·{" "}
            {item.mode === "online" ? "Online" : "In-person"}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border px-3 py-1.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
        >
          Close
        </button>
      </div>
      <div className="grid gap-3 text-sm sm:grid-cols-2">
        <p className="m-0">
          <strong>Venue:</strong> {item.venue || "—"}
        </p>
        <p className="m-0">
          <strong>Panel:</strong> {item.interviewers?.join(", ") || "—"}
        </p>
        {item.meetingLink && (
          <a
            href={item.meetingLink}
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-orange-700 underline"
          >
            Open meeting link
          </a>
        )}
        {item.instructions && (
          <p className="m-0 sm:col-span-2">
            <strong>Instructions:</strong> {item.instructions}
          </p>
        )}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <FeedbackField
          id={`feedback-${item.id}`}
          label="Internal feedback"
          value={item.feedback || ""}
          onSave={(value) => onSave(item.id, "feedback", value)}
        />
        <FeedbackField
          id={`result-${item.id}`}
          label="Interview result"
          value={item.result || ""}
          onSave={(value) => onSave(item.id, "result", value)}
        />
      </div>
    </section>
  );
}
function FeedbackField({
  id,
  label,
  value,
  onSave,
}: {
  id: string;
  label: string;
  value: string;
  onSave: (value: string) => Promise<void>;
}) {
  const [text, setText] = useState(value);
  return (
    <FieldLabel className="block text-xs font-bold text-slate-700">
      {label}
      <textarea
        id={id}
        value={text}
        onChange={(event) => setText(event.target.value)}
        maxLength={5000}
        rows={3}
        className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-sm font-normal"
      />
      <button
        type="button"
        onClick={() => void onSave(text)}
        className="mt-2 rounded-lg border border-orange-300 px-3 py-2 text-xs font-bold text-orange-700 hover:bg-orange-50"
      >
        Save {label.toLowerCase()}
      </button>
    </FieldLabel>
  );
}
