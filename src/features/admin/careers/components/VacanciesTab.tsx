"use client";

import { Select } from "@/components/shared/ui/Select";
import { FieldLabel } from "@/components/shared/form/Field";
import { DatePicker } from "@/components/shared/ui/DatePicker/DatePicker";
import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/shared/ui/DataTable/Table";
import { useEffect, useMemo, useState } from "react";
import type { CareerJob } from "@/features/careers/types";
import { FormField, inputClassName } from "@/components/shared/form/FormField";
import { FormErrorSummary } from "@/components/shared/form/FormErrorSummary";
import { Button } from "@/components/shared/ui/Button";
import { Dialog } from "@/components/shared/ui/Dialog";
import { careerJobSchema } from "@/features/careers/schemas";
import { zodFieldErrors } from "@/lib/validation/api-errors";
import { readValidationFailure } from "@/lib/validation/client-errors";
import {
  linesToList,
  vacancyDefaults,
} from "@/features/admin/careers/services/vacancy-form-data";
import {
  ArrowClockwise,
  Briefcase,
  BuildingOffice,
  DownloadSimple,
  Eye,
  GraduationCap,
  MapPin,
  MagnifyingGlass,
  PencilSimple,
  Plus,
  Trash,
  UsersThree,
  X,
} from "@phosphor-icons/react/dist/ssr";

const input = inputClassName;
const iconButton =
  "inline-flex size-8 items-center justify-center rounded-lg border border-orange-300 bg-white text-orange-700 transition hover:bg-orange-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-600";
const csvCell = (value: unknown) =>
  `"${String(value ?? "").replaceAll('"', '""')}"`;
function dateLabel(value: string) {
  if (!value) return "—";
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.valueOf())
    ? value
    : date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
}

export function VacanciesTab() {
  const [jobs, setJobs] = useState<CareerJob[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState<CareerJob | null>(null);
  const [pendingRemoval, setPendingRemoval] = useState<CareerJob | null>(null);
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("all");
  const [employment, setEmployment] = useState("all");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const pageSize = 10;

  async function load() {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/careers/jobs");
      const data = (await response.json()) as {
        jobs?: CareerJob[];
        error?: string;
      };
      if (!response.ok)
        throw new Error(data.error || "Vacancies could not be loaded.");
      setJobs(data.jobs ?? []);
      setError("");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Vacancies unavailable.",
      );
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    void load();
  }, []);
  useEffect(() => {
    const jobId = new URLSearchParams(window.location.search).get("jobId");
    const job = jobs.find((item) => item.id === jobId);
    if (!job) return;
    if (new URLSearchParams(window.location.search).get("edit") === "1") {
      setEditing(job);
      setFieldErrors({});
    } else {
      setQuery(job.title);
      setPage(1);
    }
  }, [jobs]);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setBusy(true);
    setError("");
    const raw = Object.fromEntries(new FormData(formElement));
    const questions = String(raw.questions || "")
      .split("\n")
      .map((line, i) =>
        line.trim()
          ? { id: `question-${i + 1}`, label: line.trim(), required: false }
          : null,
      )
      .filter((item) => item !== null);
    const payload = {
      ...raw,
      openings: Number(raw.openings),
      responsibilities: linesToList(String(raw.responsibilities)),
      skills: linesToList(String(raw.skills)),
      eligibility: linesToList(String(raw.eligibility)),
      requiredDocuments: linesToList(String(raw.requiredDocuments)),
      questions,
    };
    const parsed = careerJobSchema.safeParse(payload);
    if (!parsed.success) {
      const nextErrors = zodFieldErrors(parsed.error);
      setFieldErrors(nextErrors);
      setError("Check the highlighted vacancy fields.");
      const first = Object.keys(nextErrors)[0];
      if (first) document.getElementById(first)?.focus();
      setBusy(false);
      return;
    }
    const url = editing
      ? `/api/admin/careers/jobs/${editing.id}`
      : "/api/admin/careers/jobs";
    try {
      const response = await fetch(url, {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      if (!response.ok) {
        const failure = await readValidationFailure(response);
        setFieldErrors(failure.errors ?? {});
        throw new Error(failure.message || "Vacancy could not be saved.");
      }
      setFieldErrors({});
      setEditing(null);
      formElement.reset();
      await load();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Vacancy could not be saved.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function remove(job: CareerJob) {
    try {
      const response = await fetch(`/api/admin/careers/jobs/${job.id}`, {
        method: "DELETE",
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok)
        throw new Error(result.error || "Vacancy could not be removed.");
      await load();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Vacancy could not be removed.",
      );
    }
  }
  const current = (key: keyof CareerJob, fallback = "") => {
    const value = editing?.[key];
    if (Array.isArray(value)) return value.join("\n");
    return value === undefined ? fallback : String(value);
  };
  const field = (name: string) => fieldErrors[name] || undefined;
  const departments = useMemo(
    () =>
      [...new Set(jobs.map((job) => job.department).filter(Boolean))].sort(),
    [jobs],
  );
  const employmentTypes = useMemo(
    () =>
      [
        ...new Set(jobs.map((job) => job.employmentType).filter(Boolean)),
      ].sort(),
    [jobs],
  );
  const filtered = useMemo(
    () =>
      jobs.filter((job) => {
        const needle = query.trim().toLowerCase();
        return (
          (!needle ||
            `${job.title} ${job.department} ${job.location}`
              .toLowerCase()
              .includes(needle)) &&
          (department === "all" || job.department === department) &&
          (employment === "all" || job.employmentType === employment) &&
          (status === "all" || job.status === status)
        );
      }),
    [jobs, query, department, employment, status],
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize);
  function resetFilters() {
    setQuery("");
    setDepartment("all");
    setEmployment("all");
    setStatus("all");
    setPage(1);
  }
  function exportCsv() {
    const columns = [
      "Job Title",
      "Department",
      "Employment Type",
      "Location",
      "Openings",
      "Applications",
      "Posted On",
      "Closes On",
      "Status",
    ];
    const rows = filtered.map((job) => [
      job.title,
      job.department,
      job.employmentType,
      job.location,
      job.openings,
      "",
      job.startDate,
      job.closingDate,
      job.status,
    ]);
    const csv = [columns, ...rows]
      .map((row) => row.map(csvCell).join(","))
      .join("\r\n");
    const url = URL.createObjectURL(
      new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "career-vacancies.csv";
    link.click();
    URL.revokeObjectURL(url);
  }
  return (
    <div className="space-y-4">
      <form
        noValidate
        key={editing?.id || "new"}
        onSubmit={save}
        className="rounded-2xl border border-orange-200 bg-white p-4 shadow-sm sm:p-5"
      >
        <div className="mb-4 flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-orange-100 text-orange-700">
            <Plus size={23} weight="bold" aria-hidden="true" />
          </span>
          <div>
            <h2 className="m-0 text-lg font-extrabold text-[#10234f]">
              {editing ? "Edit Vacancy" : "Create Vacancy"}
            </h2>
            <p className="mb-0 mt-0.5 text-sm text-slate-600">
              {editing
                ? "Update the job opening details."
                : "Add a new job opening for recruitment."}
            </p>
          </div>
        </div>
        <FormErrorSummary
          errors={Object.entries(fieldErrors).map(([id, message]) => ({
            id,
            label: id,
            message,
          }))}
        />
        <div className="grid gap-x-4 gap-y-3 md:grid-cols-2 xl:grid-cols-4">
          <FormField
            label="Job title"
            htmlFor="title"
            required
            error={field("title")}
          >
            <input
              id="title"
              className={input}
              name="title"
              placeholder="e.g., PGT (Computer Science)"
              defaultValue={current("title")}
            />
          </FormField>
          <FormField
            label="URL slug"
            htmlFor="slug"
            required
            error={field("slug")}
          >
            <input
              id="slug"
              className={input}
              name="slug"
              placeholder="e.g., pgt-computer-science"
              defaultValue={current("slug")}
            />
          </FormField>
          <FormField
            label="Department"
            htmlFor="department"
            required
            error={field("department")}
          >
            <Select
              id="department"
              className={input}
              name="department"
              defaultValue={current("department", vacancyDefaults.department)}
            >
              <option>Teaching Staff</option>
              <option>Administrative Staff</option>
              <option>Support Staff</option>
            </Select>
          </FormField>
          <FormField
            label="Employment type"
            htmlFor="employmentType"
            required
            error={field("employmentType")}
          >
            <Select
              id="employmentType"
              className={input}
              name="employmentType"
              defaultValue={current(
                "employmentType",
                vacancyDefaults.employmentType,
              )}
            >
              <option>Full-time</option>
              <option>Part-time</option>
              <option>Contract</option>
            </Select>
          </FormField>
          <FormField
            label="Location"
            htmlFor="location"
            required
            error={field("location")}
          >
            <input
              id="location"
              className={input}
              name="location"
              placeholder="e.g., Zamania"
              defaultValue={current("location", vacancyDefaults.location)}
            />
          </FormField>
          <FormField
            label="Openings"
            htmlFor="openings"
            required
            error={field("openings")}
          >
            <input
              id="openings"
              className={input}
              name="openings"
              type="number"
              min="1"
              max="500"
              defaultValue={current("openings", "1")}
            />
          </FormField>
          <FormField
            label="Experience"
            htmlFor="experience"
            required
            error={field("experience")}
          >
            <input
              id="experience"
              className={input}
              name="experience"
              placeholder="e.g., 2–5 years"
              defaultValue={current("experience")}
            />
          </FormField>
          <FormField
            label="Minimum qualification"
            htmlFor="qualification"
            required
            error={field("qualification")}
          >
            <input
              id="qualification"
              className={input}
              name="qualification"
              placeholder="e.g., M.Sc. / B.Ed."
              defaultValue={current("qualification")}
            />
          </FormField>
        </div>
        <div className="mt-3 grid gap-3 lg:grid-cols-3">
          <FormField
            label="Job description"
            htmlFor="description"
            required
            error={field("description")}
          >
            <textarea
              id="description"
              className={input}
              name="description"
              rows={2}
              placeholder="Enter job responsibilities..."
              defaultValue={current("description")}
            />
          </FormField>
          <FormField
            label="Responsibilities (one per line)"
            htmlFor="responsibilities"
            error={field("responsibilities")}
          >
            <textarea
              id="responsibilities"
              className={input}
              name="responsibilities"
              rows={2}
              placeholder="Enter key responsibilities..."
              defaultValue={current("responsibilities")}
            />
          </FormField>
          <FormField
            label="Skills (one per line)"
            htmlFor="skills"
            error={field("skills")}
          >
            <textarea
              id="skills"
              className={input}
              name="skills"
              rows={2}
              placeholder="Enter required skills..."
              defaultValue={current("skills")}
            />
          </FormField>
          <FormField
            label="Eligibility (one per line)"
            htmlFor="eligibility"
            error={field("eligibility")}
          >
            <textarea
              id="eligibility"
              className={input}
              name="eligibility"
              rows={2}
              placeholder="Enter eligibility criteria..."
              defaultValue={current("eligibility")}
            />
          </FormField>
          <FormField
            label="Required documents (one per line)"
            htmlFor="requiredDocuments"
            error={field("requiredDocuments")}
          >
            <textarea
              id="requiredDocuments"
              className={input}
              name="requiredDocuments"
              rows={2}
              placeholder="e.g., Resume / CV, Academic Certificates..."
              defaultValue={current(
                "requiredDocuments",
                vacancyDefaults.requiredDocuments,
              )}
            />
          </FormField>
          <FormField
            label="Custom questions (one per line)"
            htmlFor="questions"
            error={field("questions")}
          >
            <textarea
              id="questions"
              className={input}
              name="questions"
              rows={2}
              placeholder="e.g., Why do you want to work with us?"
              defaultValue={
                editing?.questions
                  .map((question) => question.label)
                  .join("\n") || ""
              }
            />
          </FormField>
        </div>
        <div className="mt-3 grid gap-x-4 gap-y-3 sm:grid-cols-2 xl:grid-cols-4">
          <FormField
            label="Published salary range (optional)"
            htmlFor="salaryRange"
            error={field("salaryRange")}
          >
            <input
              id="salaryRange"
              className={input}
              name="salaryRange"
              placeholder="e.g., ₹40,000 – ₹55,000 per month"
              defaultValue={current("salaryRange")}
            />
          </FormField>
          <FormField
            label="Opens"
            htmlFor="startDate"
            required
            error={field("startDate")}
          >
            <DatePicker
              id="startDate"
              className={input}
              name="startDate"
              type="date"
              defaultValue={current("startDate")}
             />
          </FormField>
          <FormField
            label="Closes"
            htmlFor="closingDate"
            required
            error={field("closingDate")}
          >
            <DatePicker
              id="closingDate"
              className={input}
              name="closingDate"
              type="date"
              defaultValue={current("closingDate")}
             />
          </FormField>
          <FormField
            label="Status"
            htmlFor="status"
            required
            error={field("status")}
          >
            <Select
              id="status"
              className={input}
              name="status"
              defaultValue={current("status", "draft")}
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="closed">Closed</option>
            </Select>
          </FormField>
        </div>
        {error && (
          <p
            role="alert"
            className="mb-0 mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-800"
          >
            {error}
          </p>
        )}
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          {editing && (
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setFieldErrors({});
                setError("");
              }}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-300 px-4 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              <X size={17} />
              Cancel edit
            </button>
          )}
          <button
            type="reset"
            onClick={() => {
              setEditing(null);
              setFieldErrors({});
              setError("");
            }}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-orange-300 px-4 text-sm font-bold text-orange-700 hover:bg-orange-50"
          >
            <ArrowClockwise size={17} />
            Reset
          </button>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-orange-600 px-5 text-sm font-bold text-white shadow-sm hover:bg-orange-700 disabled:opacity-60"
          >
            <Plus size={18} weight="bold" />
            {busy ? "Saving…" : editing ? "Save Changes" : "Create Vacancy"}
          </button>
        </div>
      </form>

      <section className="overflow-hidden rounded-2xl border border-[#eadfd8] bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-orange-100 text-orange-700">
              <Briefcase size={23} weight="duotone" />
            </span>
            <div>
              <h2 className="m-0 text-lg font-extrabold text-[#10234f]">
                Vacancies ({jobs.length})
              </h2>
              <p className="mb-0 mt-0.5 text-sm text-slate-600">
                All job openings published by the school.
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-orange-300 px-4 text-sm font-bold text-orange-700 hover:bg-orange-50"
            >
              <DownloadSimple size={18} />
              Export
            </button>
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                document.getElementById("title")?.focus();
              }}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-orange-600 px-4 text-sm font-bold text-white hover:bg-orange-700"
            >
              <Plus size={18} weight="bold" />
              Add Vacancy
            </button>
          </div>
        </div>
        <div className="grid gap-2 px-4 pb-4 sm:grid-cols-2 xl:grid-cols-[minmax(220px,1fr)_repeat(3,minmax(130px,.45fr))_auto] sm:px-5">
          <FieldLabel className="relative block">
            <span className="sr-only">Search vacancies</span>
            <MagnifyingGlass
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              className={`${input} pl-9`}
              placeholder="Search by job title, department or location..."
            />
          </FieldLabel>
          <Select
            aria-label="Filter by department"
            className={input}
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
          <Select
            aria-label="Filter by employment type"
            className={input}
            value={employment}
            onChange={(event) => {
              setEmployment(event.target.value);
              setPage(1);
            }}
          >
            <option value="all">All Types</option>
            {employmentTypes.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </Select>
          <Select
            aria-label="Filter by status"
            className={input}
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
          >
            <option value="all">All Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="closed">Closed</option>
          </Select>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-orange-200 px-3 text-sm font-bold text-orange-700 hover:bg-orange-50"
          >
            <ArrowClockwise size={17} />
            Reset
          </button>
        </div>
        <div className="overflow-x-auto border-t border-[#f0e8e3]">
          <Table className="w-full min-w-[1050px] border-collapse text-left text-xs">
            <TableHeader className="bg-[#fff5ee] text-[#10234f]">
              <TableRow>
                {[
                  "#",
                  "Job Title",
                  "Department",
                  "Type",
                  "Location",
                  "Openings",
                  "Posted On",
                  "Closes On",
                  "Status",
                  "Actions",
                ].map((item) => (
                  <TableHead key={item} className="px-3 py-3 font-extrabold">
                    {item}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-[#f0e8e3]">
              {visible.map((job, index) => (
                <TableRow key={job.id} className="hover:bg-orange-50/40">
                  <TableCell className="px-3 py-3 font-semibold text-slate-500">
                    {(page - 1) * pageSize + index + 1}
                  </TableCell>
                  <TableCell className="px-3 py-3 font-bold text-[#10234f]">
                    {job.title}
                  </TableCell>
                  <TableCell className="px-3 py-3">
                    <span className="inline-flex items-center gap-1.5">
                      <DepartmentIcon department={job.department} />
                      {job.department}
                    </span>
                  </TableCell>
                  <TableCell className="px-3 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 font-bold ${job.employmentType.toLowerCase().includes("part") ? "bg-violet-100 text-violet-800" : "bg-sky-100 text-sky-800"}`}
                    >
                      {job.employmentType}
                    </span>
                  </TableCell>
                  <TableCell className="px-3 py-3">
                    <span className="inline-flex items-center gap-1">
                      <MapPin size={14} className="text-orange-600" />
                      {job.location}
                    </span>
                  </TableCell>
                  <TableCell className="px-3 py-3 text-center font-semibold">
                    {job.openings}
                  </TableCell>
                  <TableCell className="px-3 py-3 whitespace-nowrap">
                    {dateLabel(job.createdAt || job.startDate)}
                  </TableCell>
                  <TableCell className="px-3 py-3 whitespace-nowrap">
                    {dateLabel(job.closingDate)}
                  </TableCell>
                  <TableCell className="px-3 py-3">
                    <StatusPill status={job.status} />
                  </TableCell>
                  <TableCell className="px-3 py-3">
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        title={`View ${job.title}`}
                        aria-label={`View ${job.title}`}
                        onClick={() =>
                          window.open(
                            `/careers/${job.slug}`,
                            "_blank",
                            "noopener,noreferrer",
                          )
                        }
                        className={iconButton}
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        type="button"
                        title={`Edit ${job.title}`}
                        aria-label={`Edit ${job.title}`}
                        onClick={() => {
                          setEditing(job);
                          setFieldErrors({});
                          setError("");
                          document.getElementById("title")?.focus();
                        }}
                        className={iconButton}
                      >
                        <PencilSimple size={16} />
                      </button>
                      <button
                        type="button"
                        title={`Delete ${job.title}`}
                        aria-label={`Delete ${job.title}`}
                        onClick={() => setPendingRemoval(job)}
                        className={`${iconButton} text-red-600 hover:bg-red-50`}
                      >
                        <Trash size={16} />
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        {loading && (
          <p role="status" className="p-5 text-sm text-slate-500">
            Loading vacancies…
          </p>
        )}
        {!loading && filtered.length === 0 && (
          <p className="m-4 rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-600">
            No vacancies match your filters.
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 text-xs text-slate-600 sm:px-5">
          <span>
            Showing {filtered.length ? (page - 1) * pageSize + 1 : 0} to{" "}
            {Math.min(page * pageSize, filtered.length)} of {filtered.length}{" "}
            vacancies
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous page"
              disabled={page <= 1}
              onClick={() => setPage((value) => Math.max(1, value - 1))}
              className="grid size-9 place-items-center rounded-lg border border-slate-200 disabled:opacity-40"
            >
              ‹
            </button>
            <span className="grid size-8 place-items-center rounded-lg bg-orange-600 font-bold text-white">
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
      <Dialog
        open={pendingRemoval !== null}
        onClose={() => setPendingRemoval(null)}
        title="Remove vacancy?"
      >
        <div className="space-y-4 p-5">
          <p className="m-0 text-sm text-slate-700">
            {pendingRemoval
              ? `Remove or archive “${pendingRemoval.title}”? Vacancies with applications will be archived.`
              : ""}
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setPendingRemoval(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              disabled={!pendingRemoval}
              onClick={() => {
                const job = pendingRemoval;
                setPendingRemoval(null);
                if (job) void remove(job);
              }}
            >
              Remove vacancy
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}

function DepartmentIcon({ department }: { department: string }) {
  const Icon = department.toLowerCase().includes("teach")
    ? GraduationCap
    : department.toLowerCase().includes("admin")
      ? BuildingOffice
      : UsersThree;
  return <Icon size={16} className="text-orange-600" aria-hidden="true" />;
}
function StatusPill({ status }: { status: CareerJob["status"] }) {
  const style =
    status === "published"
      ? "bg-emerald-100 text-emerald-800"
      : status === "draft"
        ? "bg-slate-100 text-slate-700"
        : "bg-red-100 text-red-800";
  return (
    <span className={`rounded-full px-2.5 py-1 font-bold capitalize ${style}`}>
      {status}
    </span>
  );
}
