"use client";

import { Button } from "@/components/shared/ui/Button";
import { useEffect, useState } from "react";
import type { CareerJob } from "@/features/careers/types";
import {
  linesToList,
  vacancyDefaults,
} from "@/features/admin/careers/services/vacancy-form-data";

const input = "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm";
export function VacanciesTab() {
  const [jobs, setJobs] = useState<CareerJob[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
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
    setBusy(true);
    setError("");
    const raw = Object.fromEntries(new FormData(event.currentTarget));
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
    const url = editing
      ? `/api/admin/careers/jobs/${editing.id}`
      : "/api/admin/careers/jobs";
    try {
      const response = await fetch(url, {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error);
      setEditing(null);
      (event.currentTarget as HTMLFormElement).reset();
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
        key={editing?.id || "new"}
        onSubmit={save}
        className="space-y-3 rounded-2xl border border-orange-100 bg-white p-5"
      >
        <h2 className="text-xl font-bold">
          {editing ? "Edit vacancy" : "Create vacancy"}
        </h2>
        <input
          className={input}
          name="title"
          placeholder="Job title"
          defaultValue={current("title")}
          required
        />
        <div className="grid grid-cols-2 gap-2">
          <input
            className={input}
            name="slug"
            placeholder="url-slug"
            defaultValue={current("slug")}
            required
          />
          <input
            className={input}
            name="department"
            placeholder="Department"
            defaultValue={current("department", vacancyDefaults.department)}
            required
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <input
            className={input}
            name="employmentType"
            placeholder="Employment type"
            defaultValue={current(
              "employmentType",
              vacancyDefaults.employmentType,
            )}
            required
          />
          <input
            className={input}
            name="location"
            placeholder="Location"
            defaultValue={current("location", vacancyDefaults.location)}
            required
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <input
            className={input}
            name="openings"
            type="number"
            min="1"
            defaultValue={current("openings", "1")}
          />
          <input
            className={input}
            name="experience"
            placeholder="Experience"
            defaultValue={current("experience")}
          />
        </div>
        <input
          className={input}
          name="qualification"
          placeholder="Minimum qualification"
          defaultValue={current("qualification")}
        />
        <input
          className={input}
          name="salaryRange"
          placeholder="Published salary (optional)"
          defaultValue={current("salaryRange")}
        />
        <textarea
          className={input}
          name="description"
          placeholder="Job description"
          rows={3}
          defaultValue={current("description")}
          required
        />
        <textarea
          className={input}
          name="responsibilities"
          placeholder="Responsibilities (one per line)"
          defaultValue={current("responsibilities")}
        />
        <textarea
          className={input}
          name="skills"
          placeholder="Skills (one per line)"
          defaultValue={current("skills")}
        />
        <textarea
          className={input}
          name="eligibility"
          placeholder="Eligibility (one per line)"
          defaultValue={current("eligibility")}
        />
        <textarea
          className={input}
          name="requiredDocuments"
          defaultValue={current(
            "requiredDocuments",
            vacancyDefaults.requiredDocuments,
          )}
          placeholder="Required documents (one per line)"
        />
        <textarea
          className={input}
          name="questions"
          placeholder="Custom questions (one per line)"
          defaultValue={
            editing?.questions.map((question) => question.label).join("\n") ||
            ""
          }
        />
        <div className="grid grid-cols-2 gap-2">
          <label className="text-xs">
            Opens
            <input
              className={input}
              name="startDate"
              type="date"
              defaultValue={current("startDate")}
            />
          </label>
          <label className="text-xs">
            Closes
            <input
              className={input}
              name="closingDate"
              type="date"
              defaultValue={current("closingDate")}
            />
          </label>
        </div>
        <select
          className={input}
          name="status"
          defaultValue={current("status", "draft")}
        >
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="closed">Closed</option>
        </select>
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
