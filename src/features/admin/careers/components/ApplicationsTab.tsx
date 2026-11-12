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
  const [assignment, setAssignment] = useState<"all" | "unassigned" | "assigned">("all");
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const load = useCallback(async () => {
    const params = new URLSearchParams({ search, status, assignment });
    const response = await fetch(`/api/admin/careers/applications?${params}`);
    const data = (await response.json()) as {
      applications?: CareerApplication[];
      error?: string;
    };
    if (!response.ok) throw new Error(data.error);
    setApps(data.applications ?? []);
  }, [search, status, assignment]);
  useEffect(() => {
    void load().catch((e: unknown) =>
      setError(e instanceof Error ? e.message : "Applications unavailable."),
    );
  }, [load]);
  const start = (page - 1) * pageSize;
  const shown = apps.slice(start, start + pageSize);
  const pageCount = Math.max(1, Math.ceil(apps.length / pageSize));
  async function exportCsv() {
    const query = new URLSearchParams({ search, status, assignment });
    const response = await fetch(
      `/api/admin/careers/applications/export?${query}`,
      { cache: "no-store" },
    );
    if (!response.ok) {
      setError("Applications could not be exported.");
      return;
    }
    const link = document.createElement("a");
    link.href = URL.createObjectURL(await response.blob());
    link.download = "career-applications.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  }
  return (
    <section className="space-y-4">
      <FilterBar className="flex flex-wrap gap-3 rounded-xl border bg-white p-4">
        <SearchInput
          className="min-w-64 flex-1"
          label="Search applications"
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Search name, ID, phone, email, or position"
        />
        <FilterSelect
          className="min-w-44"
          label="Filter by status"
          value={status}
          allLabel="All statuses"
          options={[
            "submitted",
            "under_review",
            "shortlisted",
            "interview_scheduled",
            "demo_scheduled",
            "on_hold",
            "selected",
            "rejected",
          ].map((x) => ({ value: x, label: x.replaceAll("_", " ") }))}
          onChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
        />
        <FilterSelect label="Assignment" value={assignment} allLabel="All work" options={[{ value: "unassigned", label: "Unassigned" }, { value: "assigned", label: "Assigned" }]} onChange={(value) => { setAssignment(value as typeof assignment); setPage(1); }} />
        <Button type="button" onClick={exportCsv}>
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
        {apps.length === 0 && <EmptyState title="No applications found." />}
      </div>
      <Pagination
        page={page}
        pageCount={pageCount}
        onPageChange={setPage}
        ariaLabel="Career applications pages"
        className="justify-end"
      />
    </section>
  );
}
