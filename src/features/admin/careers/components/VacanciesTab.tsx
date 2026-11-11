"use client";

import { Button } from "@/components/shared/ui/Button";
import { useEffect, useState } from "react";
import type { CareerJob } from "@/features/careers/types";
import { FormField, inputClassName } from "@/components/shared/form/FormField";
import { FormErrorSummary } from "@/components/shared/form/FormErrorSummary";
import { careerJobSchema } from "@/features/careers/schemas";
import { zodFieldErrors } from "@/lib/validation/api-errors";
import { readValidationFailure } from "@/lib/validation/client-errors";
import {
  linesToList,
  vacancyDefaults,
} from "@/features/admin/careers/services/vacancy-form-data";

const input = inputClassName;
export function VacanciesTab() {
  const [jobs, setJobs] = useState<CareerJob[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState<CareerJob | null>(null);
  async function load() {
    const r = await fetch("/api/admin/careers/jobs");
    const data = (await r.json()) as { jobs?: CareerJob[]; error?: string };
    if (!r.ok) throw new Error(data.error);
    setJobs(data.jobs ?? []);
  }
  useEffect(() => {
    void load().catch((e: unknown) =>
      setError(e instanceof Error ? e.message : "Vacancies unavailable."),
    );
  }, []);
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
      .filter((x) => x !== null);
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
        throw new Error(failure.message);
      }
      setFieldErrors({});
      formElement.reset();
      setEditing(null);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Vacancy could not be saved.");
    } finally {
      setBusy(false);
    }
  }
  async function remove(job: CareerJob) {
    const r = await fetch(`/api/admin/careers/jobs/${job.id}`, {
      method: "DELETE",
    });
    const result = (await r.json()) as { error?: string };
    if (!r.ok) setError(result.error || "Vacancy could not be removed.");
    else await load();
  }
  const current = (key: keyof CareerJob, fallback = "") => {
    const value = editing?.[key];
    if (Array.isArray(value)) return value.join("\n");
    return value === undefined ? fallback : String(value);
  };
  const field = (name: string) => fieldErrors[name] || undefined;
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(320px,.8fr)]">
      <section className="space-y-3">
        <h2 className="text-xl font-bold">Vacancies ({jobs.length})</h2>
        {jobs.map((job) => (
          <article
            key={job.id}
            className="rounded-xl border border-slate-200 bg-white p-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-bold">{job.title}</h3>
                <p className="text-sm text-slate-500">
                  {job.department} · {job.status} · closes{" "}
                  {job.closingDate || "not set"}
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="custom"
                  onClick={() => setEditing(job)}
                  className="rounded border px-3 py-1 text-sm"
                >
                  Edit
                </Button>
                <Button variant="custom"
                  onClick={() => void remove(job)}
                  className="rounded border px-3 py-1 text-sm text-red-700"
                >
                  Delete / archive
                </Button>
              </div>
            </div>
          </article>
        ))}
      </section>
      <form
        noValidate
        key={editing?.id || "new"}
        onSubmit={save}
        className="space-y-3 rounded-2xl border border-orange-100 bg-white p-5"
      >
        <h2 className="text-xl font-bold">
          {editing ? "Edit vacancy" : "Create vacancy"}
        </h2>
        <FormErrorSummary errors={Object.entries(fieldErrors).map(([id, message]) => ({ id, label: id, message }))} />
        <FormField label="Job title" htmlFor="title" required error={field("title")}><input id="title" className={input} name="title" placeholder="Job title" defaultValue={current("title")} /></FormField>
        <div className="grid grid-cols-2 gap-2">
          <FormField label="URL slug" htmlFor="slug" required error={field("slug")}><input id="slug" className={input} name="slug" placeholder="url-slug" defaultValue={current("slug")} /></FormField>
          <FormField label="Department" htmlFor="department" required error={field("department")}><input id="department" className={input} name="department" placeholder="Department" defaultValue={current("department", vacancyDefaults.department)} /></FormField>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <FormField label="Employment type" htmlFor="employmentType" required error={field("employmentType")}><input id="employmentType" className={input} name="employmentType" defaultValue={current("employmentType", vacancyDefaults.employmentType)} /></FormField>
          <FormField label="Location" htmlFor="location" required error={field("location")}><input id="location" className={input} name="location" defaultValue={current("location", vacancyDefaults.location)} /></FormField>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <FormField label="Openings" htmlFor="openings" required error={field("openings")}><input id="openings" className={input} name="openings" type="number" defaultValue={current("openings", "1")} /></FormField>
          <FormField label="Experience" htmlFor="experience" required error={field("experience")}><input id="experience" className={input} name="experience" defaultValue={current("experience")} /></FormField>
        </div>
        <FormField label="Minimum qualification" htmlFor="qualification" required error={field("qualification")}><input id="qualification" className={input} name="qualification" defaultValue={current("qualification")} /></FormField>
        <FormField label="Published salary range (optional)" htmlFor="salaryRange" error={field("salaryRange")}><input id="salaryRange" className={input} name="salaryRange" defaultValue={current("salaryRange")} /></FormField>
        <FormField label="Job description" htmlFor="description" required error={field("description")}><textarea id="description" className={input} name="description" rows={3} defaultValue={current("description")} /></FormField>
        <FormField label="Responsibilities (one per line)" htmlFor="responsibilities" error={field("responsibilities")}><textarea id="responsibilities" className={input} name="responsibilities" defaultValue={current("responsibilities")} /></FormField>
        <FormField label="Skills (one per line)" htmlFor="skills" error={field("skills")}><textarea id="skills" className={input} name="skills" defaultValue={current("skills")} /></FormField>
        <FormField label="Eligibility (one per line)" htmlFor="eligibility" error={field("eligibility")}><textarea id="eligibility" className={input} name="eligibility" defaultValue={current("eligibility")} /></FormField>
        <FormField label="Required documents (one per line)" htmlFor="requiredDocuments" error={field("requiredDocuments")}><textarea id="requiredDocuments" className={input} name="requiredDocuments" defaultValue={current("requiredDocuments", vacancyDefaults.requiredDocuments)} /></FormField>
        <FormField label="Custom questions (one per line)" htmlFor="questions" error={field("questions")}><textarea id="questions" className={input} name="questions" defaultValue={editing?.questions.map((question) => question.label).join("\n") || ""} /></FormField>
        <div className="grid grid-cols-2 gap-2">
          <FormField label="Opens" htmlFor="startDate" error={field("startDate")}><input id="startDate" className={input} name="startDate" type="date" defaultValue={current("startDate")} /></FormField>
          <FormField label="Closes" htmlFor="closingDate" error={field("closingDate")}><input id="closingDate" className={input} name="closingDate" type="date" defaultValue={current("closingDate")} /></FormField>
        </div>
        <FormField label="Status" htmlFor="status" required error={field("status")}><select id="status" className={input} name="status" defaultValue={current("status", "draft")}><option value="draft">Draft</option><option value="published">Published</option><option value="closed">Closed</option></select></FormField>
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        <Button variant="custom"
          disabled={busy}
          className="rounded-lg bg-orange-600 px-4 py-2 font-bold text-white"
        >
          {busy ? "Saving…" : editing ? "Save changes" : "Create vacancy"}
        </Button>
        {editing && (
          <Button variant="custom"
            type="button"
            onClick={() => setEditing(null)}
            className="ml-2 rounded-lg border px-4 py-2"
          >
            Cancel
          </Button>
        )}
      </form>
    </div>
  );
}
