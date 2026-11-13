"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ChartBar, DownloadSimple, SpinnerGap } from "@phosphor-icons/react";
import { Button } from "@/components/shared/ui/Button";
import {
  DataTable,
  type DataTableColumn,
} from "@/components/shared/ui/DataTable/DataTable";
import { EmptyState } from "@/components/shared/ui/EmptyState";
import { FilterSelect } from "@/components/shared/form/FilterSelect/FilterSelect";
import { DateRangePicker } from "@/components/shared/form/DateRangePicker/DateRangePicker";
import { ChartCard } from "@/components/shared/ui/ChartCard/ChartCard";
import { SectionNav } from "@/components/shared/ui/SectionNav/SectionNav";
import { Pagination } from "@/components/shared/ui/Pagination/Pagination";
import { StatCard } from "@/components/shared/ui/StatCard/StatCard";
import type { AnalyticsReport, AnalyticsRow } from "../analytics";

export function AnalyticsSection({
  section,
  canExport,
  sections,
}: {
  section: string;
  canExport: boolean;
  sections: readonly { id: string; title: string }[];
}) {
  const [report, setReport] = useState<AnalyticsReport | null>(null);
  const [range, setRange] = useState("30d");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ range, status, page: String(page) });
      if (range === "custom") {
        if (from) params.set("from", from);
        if (to) params.set("to", to);
      }
      const response = await fetch(
        `/api/admin/analytics/${section}?${params}`,
        { cache: "no-store" },
      );
      const result = (await response.json()) as AnalyticsReport & {
        error?: string;
      };
      if (!response.ok)
        throw new Error(result.error ?? "This report could not be loaded.");
      setReport(result);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "This report could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, [from, page, range, section, status, to]);
  useEffect(() => {
    void load();
  }, [load]);
  const columns = useMemo<DataTableColumn<AnalyticsRow>[]>(
    () => [
      { key: "source", label: "Record type", sortable: true },
      { key: "id", label: "Record ID" },
      { key: "status", label: "Status", sortable: true },
      {
        key: "createdAt",
        label: "Created",
        sortable: true,
        render: (row) =>
          row.createdAt ? new Date(row.createdAt).toLocaleDateString() : "—",
      },
    ],
    [],
  );
  const exportCsv = async () => {
    const params = new URLSearchParams({
      range,
      status,
      page: String(page),
      export: "csv",
    });
    if (range === "custom") {
      params.set("from", from);
      params.set("to", to);
    }
    const response = await fetch(`/api/admin/analytics/${section}?${params}`, {
      cache: "no-store",
    });
    if (!response.ok) {
      setError("CSV export could not be prepared.");
      return;
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${section}-analytics.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  };
  const recordCount =
    report?.stats.reduce((sum, stat) => sum + stat.value, 0) ?? 0;
  const maxValue = Math.max(
    1,
    ...(report?.stats.map((stat) => stat.value) ?? []),
  );
  const maxComparison = Math.max(
    1,
    ...(report?.stats.flatMap((stat) => [stat.value, stat.previous]) ?? []),
  );
  const maxDaily = Math.max(
    1,
    ...(report?.dailyActivity.map((item) => item.value) ?? []),
  );
  const rangeValue = {
    range: range as "7d" | "30d" | "90d" | "custom",
    from,
    to,
  };
  return (
    <main className="mx-auto max-w-7xl space-y-5 p-4 sm:p-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-orange-700">Analytics</p>
          <h1 className="mt-1 text-3xl font-extrabold text-[#111b46]">
            {report?.title ?? "Dashboard report"}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Counts, status and record activity for the selected period.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            type="button"
            onClick={() => void load()}
            disabled={loading}
          >
            Refresh
          </Button>
          {canExport && (
            <Button
              variant="outline"
              type="button"
              onClick={() => void exportCsv()}
            >
              <DownloadSimple size={18} /> Export CSV
            </Button>
          )}
        </div>
      </header>
      <SectionNav sections={sections} current={section} />
      <section
        aria-label="Report filters"
        className="flex flex-wrap items-end gap-3 rounded-xl border bg-white p-4"
      >
        <DateRangePicker
          value={rangeValue}
          onChange={(value) => {
            setRange(value.range);
            setFrom(value.from);
            setTo(value.to);
            setPage(1);
          }}
        />
        <FilterSelect
          label="Status"
          value={status}
          options={[
            "new",
            "contacted",
            "shortlisted",
            "admitted",
            "rejected",
            "escalated",
            "resolved",
            "open",
            "draft",
            "published",
            "closed",
            "active",
            "inactive",
            "suspended",
          ]}
          onChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
        />
        {loading && (
          <span className="flex items-center gap-2 pb-2 text-xs text-slate-500">
            <SpinnerGap className="animate-spin" /> Updating
          </span>
        )}
      </section>
      {error && (
        <div
          role="alert"
          className="flex justify-between rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        >
          {error}
          <button
            type="button"
            className="font-bold underline"
            onClick={() => void load()}
          >
            Retry
          </button>
        </div>
      )}
      {report && (
        <>
          <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {report.stats.map((stat) => (
              <div
                key={stat.collection}
                className="space-y-2 rounded-xl border bg-white p-3"
              >
                <StatCard
                  label={stat.label}
                  value={stat.value}
                  trend={stat.value - stat.previous}
                  icon={<ChartBar size={22} />}
                  tone="orange"
                />
                <p className="m-0 text-xs text-slate-500">
                  {stat.pending} needing attention
                </p>
              </div>
            ))}
          </section>
          {report.stats.length > 0 && (
            <div className="grid gap-4 lg:grid-cols-2">
              <ChartCard
                title="Volume by record type"
                period="Selected period"
                hasData
              >
                <div
                  role="img"
                  aria-label="Bar chart showing records by type"
                  className="grid gap-3"
                >
                  {report.stats.map((stat) => (
                    <div
                      key={stat.collection}
                      className="grid grid-cols-[minmax(6rem,10rem)_1fr_3rem] items-center gap-3 text-sm"
                    >
                      <span>{stat.label}</span>
                      <span className="h-3 overflow-hidden rounded-full bg-slate-100">
                        <span
                          className="block h-full rounded-full bg-orange-500"
                          style={{
                            width: `${Math.max(2, (stat.value / maxValue) * 100)}%`,
                          }}
                        />
                      </span>
                      <strong className="text-right">{stat.value}</strong>
                    </div>
                  ))}
                </div>
              </ChartCard>
              <ChartCard
                title="Previous period comparison"
                period="Current vs previous"
              >
                <div
                  role="img"
                  aria-label="Grouped bars comparing current and previous record counts"
                  className="grid gap-3"
                >
                  {report.stats.map((stat) => (
                    <div
                      key={stat.collection}
                      className="grid grid-cols-[minmax(6rem,10rem)_1fr] items-center gap-3 text-sm"
                    >
                      <span>{stat.label}</span>
                      <span className="grid gap-1">
                        <span
                          className="h-2 rounded-full bg-orange-500"
                          style={{
                            width: `${Math.max(2, (stat.value / maxComparison) * 100)}%`,
                          }}
                        />
                        <span
                          className="h-2 rounded-full bg-blue-500"
                          style={{
                            width: `${Math.max(2, (stat.previous / maxComparison) * 100)}%`,
                          }}
                        />
                      </span>
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-xs text-slate-500">
                  Orange: selected period · Blue: previous period
                </p>
              </ChartCard>
              <ChartCard
                title="Daily activity"
                period="Last 7 days"
                hasData={report.dailyActivity.some((item) => item.value > 0)}
              >
                <div
                  role="img"
                  aria-label="Bar chart showing daily activity during the last 7 days"
                  className="flex h-36 items-end justify-between gap-2 border-b border-slate-200"
                >
                  {report.dailyActivity.map((item) => (
                    <div
                      key={item.day}
                      className="flex h-full flex-1 flex-col items-center justify-end gap-1"
                    >
                      <span className="text-[10px] text-slate-500">
                        {item.value}
                      </span>
                      <span
                        className="w-full max-w-9 rounded-t bg-orange-500"
                        style={{
                          height: `${Math.max(4, (item.value / maxDaily) * 75)}%`,
                        }}
                      />
                      <span className="text-[10px] text-slate-500">
                        {item.day}
                      </span>
                    </div>
                  ))}
                </div>
              </ChartCard>
            </div>
          )}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="m-0 text-lg font-bold">
                Recent records{" "}
                <span className="text-sm font-normal text-slate-500">
                  ({recordCount.toLocaleString()} in period)
                </span>
              </h2>
              <span className="text-xs text-slate-500">
                Showing up to 25 per page
              </span>
            </div>
            <DataTable
              rows={report.rows}
              columns={columns}
              loading={loading}
              emptyTitle="No records in this period"
              emptyDescription="Try a wider date range or another status."
            />
            <Pagination
              page={page}
              pageCount={report.hasMore ? Math.min(page + 1, 4) : page}
              onPageChange={setPage}
              ariaLabel="Report pages"
            />
          </section>
          {report.stats.length === 0 && (
            <EmptyState
              title="No analytics for this role"
              description="No records are available for the permissions assigned to your account."
            />
          )}
        </>
      )}
    </main>
  );
}
