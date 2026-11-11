"use client";
import { useEffect, useState } from "react";
type Report = {
  totalApplications: number;
  byStatus: Record<string, number>;
  byPosition: Record<string, number>;
  byDepartment: Record<string, number>;
  byMonth: Record<string, number>;
  activeVacancies: number;
  closedVacancies: number;
};
function Summary({ title, value }: { title: string; value: number }) {
  return (
    <article className="rounded-xl border bg-white p-4">
      <p className="text-sm text-slate-500">{title}</p>
      <p className="mt-1 text-2xl font-black text-[#142456]">{value}</p>
    </article>
  );
}
export function ReportsTab() {
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    fetch("/api/admin/careers/reports")
      .then(async (r) => {
        const d = (await r.json()) as Report & { error?: string };
        if (!r.ok) throw new Error(d.error);
        setReport(d);
      })
      .catch((e: unknown) =>
        setError(e instanceof Error ? e.message : "Report unavailable."),
      );
  }, []);
  if (error)
    return (
      <p role="alert" className="text-red-700">
        {error}
      </p>
    );
  if (!report) return <p role="status">Loading recruitment reports…</p>;
  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Summary title="Total applications" value={report.totalApplications} />
        <Summary title="Active vacancies" value={report.activeVacancies} />
        <Summary title="Closed vacancies" value={report.closedVacancies} />
        <Summary
          title="Interviews scheduled"
          value={report.byStatus.interview_scheduled || 0}
        />
      </div>
      {(
        [
          ["Applications by position", report.byPosition],
          ["By department", report.byDepartment],
          ["By month", report.byMonth],
          ["By status", report.byStatus],
        ] as [string, Record<string, number>][]
      ).map(([title, items]) => (
        <section key={String(title)} className="rounded-xl border bg-white p-5">
          <h2 className="font-bold">{title}</h2>
          <dl className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {Object.entries(items).map(([name, count]) => (
              <div
                key={name}
                className="flex justify-between rounded-lg bg-slate-50 p-3 text-sm"
              >
                <dt>{name.replaceAll("_", " ")}</dt>
                <dd className="font-bold">{count}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}
