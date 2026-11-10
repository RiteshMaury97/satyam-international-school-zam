"use client";
import { useCallback, useEffect, useState } from "react";
import type { CareerApplication } from "@/features/careers/types";
import { ApplicantProfile } from "./ApplicantProfile";

export function ApplicationsTab() {
  const [apps, setApps] = useState<CareerApplication[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const load = useCallback(async () => {
    const params = new URLSearchParams({ search, status });
    const response = await fetch(`/api/admin/careers/applications?${params}`);
    const data = (await response.json()) as {
      applications?: CareerApplication[];
      error?: string;
    };
    if (!response.ok) throw new Error(data.error);
    setApps(data.applications ?? []);
  }, [search, status]);
  useEffect(() => {
    void load().catch((e: unknown) =>
      setError(e instanceof Error ? e.message : "Applications unavailable."),
    );
  }, [load]);
  const start = (page - 1) * pageSize;
  const shown = apps.slice(start, start + pageSize);
  function exportCsv() {
    const rows = [
      [
        "Application ID",
        "Name",
        "Position",
        "Department",
        "Phone",
        "Email",
        "Status",
        "Submitted",
      ],
      ...apps.map((app) => {
        const a = app.applicant;
        return [
          app.applicationId,
          a.fullName,
          app.jobTitle,
          app.department,
          a.phone,
          a.email,
          app.status,
          app.submittedAt,
        ];
      }),
    ];
    const csv = rows
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replaceAll('"', '""')}"`)
          .join(","),
      )
      .join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    link.download = "career-applications.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  }
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap gap-3 rounded-xl border bg-white p-4">
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search name, ID, phone, email, or position"
          className="min-w-64 flex-1 rounded-lg border px-3 py-2"
        />
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border px-3 py-2"
        >
          {[
            "all",
            "submitted",
            "under_review",
            "shortlisted",
            "interview_scheduled",
            "demo_scheduled",
            "on_hold",
            "selected",
            "rejected",
          ].map((x) => (
            <option key={x} value={x}>
              {x.replaceAll("_", " ")}
            </option>
          ))}
        </select>
        <button
          onClick={exportCsv}
          className="rounded-lg border px-4 py-2 font-bold"
        >
          Export CSV
        </button>
      </div>
      {error && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">
          {error}
        </p>
      )}
      <p className="text-sm text-slate-500">
        {apps.length} matching applications · page {page}
      </p>
      <div className="space-y-2">
        {shown.map((app) => (
          <ApplicantProfile
            key={app.id}
            application={app}
            onRefresh={() => void load()}
          />
        ))}
        {apps.length === 0 && (
          <p className="rounded-xl border border-dashed p-8 text-center text-slate-500">
            No applications found.
          </p>
        )}
      </div>
      <div className="flex justify-end gap-2">
        <button
          disabled={page <= 1}
          onClick={() => setPage(page - 1)}
          className="rounded-lg border px-3 py-2 disabled:opacity-40"
        >
          Previous
        </button>
        <button
          disabled={start + pageSize >= apps.length}
          onClick={() => setPage(page + 1)}
          className="rounded-lg border px-3 py-2 disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </section>
  );
}
