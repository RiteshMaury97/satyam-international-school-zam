"use client";
import { useCallback, useEffect, useState } from "react";
import type { CareerApplication } from "@/features/careers/types";
import { ApplicantProfile } from "./ApplicantProfile";
import { SearchInput } from "@/components/shared/form/SearchInput";
import { FilterSelect } from "@/components/shared/form/FilterSelect";
import { FilterBar } from "@/components/shared/form/FilterBar";
import { Pagination } from "@/components/shared/ui/Pagination";
import { EmptyState } from "@/components/shared/ui/EmptyState";
import { Button } from "@/components/shared/ui/Button";

export function ApplicationsTab({ canManage = true }: { canManage?: boolean }) {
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
  const pageCount = Math.max(1, Math.ceil(apps.length / pageSize));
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
      <FilterBar className="flex flex-wrap gap-3 rounded-xl border bg-white p-4">
        <SearchInput className="min-w-64 flex-1" label="Search applications" value={search} onChange={(value) => { setSearch(value); setPage(1); }} placeholder="Search name, ID, phone, email, or position" />
        <FilterSelect className="min-w-44" label="Filter by status" value={status} allLabel="All statuses" options={["submitted", "under_review", "shortlisted", "interview_scheduled", "demo_scheduled", "on_hold", "selected", "rejected"].map((x) => ({ value: x, label: x.replaceAll("_", " ") }))} onChange={(value) => { setStatus(value); setPage(1); }} />
        <Button
          type="button"
          onClick={exportCsv}
        >
          Export CSV
        </Button>
      </FilterBar>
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
            canManage={canManage}
          />
        ))}
        {apps.length === 0 && (
          <EmptyState title="No applications found." />
        )}
      </div>
      <Pagination page={page} pageCount={pageCount} onPageChange={setPage} ariaLabel="Career applications pages" className="justify-end" />
    </section>
  );
}
