"use client";
import { ToastOnMessage } from "@/components/shared/ui/Toast/ToastProvider";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Download,
  ExternalLink,
  FileCheck2,
  Award,
  RefreshCw,
  Users,
  Gauge,
} from "lucide-react";
import { Button } from "@/components/shared/ui/Button";
import { ChartCard } from "@/components/shared/ui/ChartCard/ChartCard";
import {
  DataTable,
  type DataTableColumn,
} from "@/components/shared/ui/DataTable/DataTable";
import { EmptyState } from "@/components/shared/ui/EmptyState";
import { Skeleton } from "@/components/shared/ui/Skeleton";
import { StatCard } from "@/components/shared/ui/StatCard/StatCard";
import { VolumeBars } from "@/components/shared/ui/AnalyticsCharts/AnalyticsCharts";
import type { CertificatePortalStats } from "./stats";

type SessionRow = {
  id: string;
  session: string;
  certificates: number;
  downloads: number;
};
type Payload = { stats: CertificatePortalStats; adminUrl: string };

function updatedLabel(fetchedAt: string): string {
  const minutes = Math.max(
    0,
    Math.floor((Date.now() - Date.parse(fetchedAt)) / 60_000),
  );
  return minutes < 1 ? "Updated just now" : `Updated ${minutes} min ago`;
}

export function CertificatePortalAnalytics({
  variant = "overview",
}: {
  variant?: "overview" | "full";
}) {
  const [payload, setPayload] = useState<Payload | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [error, setError] = useState(false);

  const load = useCallback(async (refresh = false) => {
    setError(false);
    if (refresh) setRefreshing(true);
    else setLoading(true);
    try {
      const response = await fetch("/api/admin/certificate-portal", {
        method: refresh ? "POST" : "GET",
        cache: "no-store",
      });
      if (response.status === 404) {
        setHidden(true);
        setPayload(null);
        return;
      }
      if (!response.ok) throw new Error("unavailable");
      const result = (await response.json()) as Payload;
      setPayload(result);
      setHidden(false);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const columns = useMemo<DataTableColumn<SessionRow>[]>(
    () => [
      { key: "session", label: "Academic session", sortable: true },
      { key: "certificates", label: "Certificates", sortable: true },
      { key: "downloads", label: "Downloads", sortable: true },
    ],
    [],
  );

  const exportCsv = async () => {
    try {
      const response = await fetch("/api/admin/certificate-portal?format=csv", {
        cache: "no-store",
      });
      if (!response.ok) throw new Error("export-failed");
      const url = URL.createObjectURL(await response.blob());
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "certificate-portal-analytics.csv";
      anchor.click();
      URL.revokeObjectURL(url);
    } catch {
      setError(true);
    }
  };

  if (hidden) return null;
  const full = variant === "full";
  if (loading && !payload)
    return (
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <Skeleton key={item} className="h-28 rounded-2xl" />
        ))}
      </div>
    );
  if (error && !payload)
    return (
      <section className="min-h-40 rounded-2xl border border-slate-200 bg-white p-5">
        <ToastOnMessage
          message="Certificate portal analytics are unavailable."
          title="Certificate analytics unavailable"
          description="The portal data could not be loaded. Retry to try again."
        />
        <Button className="mt-3" variant="outline" onClick={() => void load()}>
          Try again
        </Button>
      </section>
    );
  if (!payload) return null;

  const stats = payload.stats;
  const available = stats.status === "available" ? stats : null;
  const notConnected = stats.status === "not_connected";
  const rows: SessionRow[] = (available?.certificatesBySession ?? []).map(
    (item) => ({ id: item.session, ...item }),
  );
  const downloadsPerCertificate =
    available && available.publishedCertificates > 0
      ? available.totalDownloads / available.publishedCertificates
      : 0;
  const noData =
    available &&
    available.totalStudents === 0 &&
    available.totalCertificates === 0 &&
    available.totalDownloads === 0;

  return (
    <section
      className={`space-y-5 bg-white ${full ? "rounded-3xl p-4 sm:p-6" : "rounded-2xl border border-orange-200 p-4 shadow-sm sm:p-5"}`}
      aria-labelledby="certificate-portal-heading"
    >
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {full && (
            <span className="flex size-16 shrink-0 items-center justify-center rounded-3xl bg-orange-100 text-orange-600">
              <Award size={32} />
            </span>
          )}
          <div>
            <p className="m-0 text-sm font-semibold text-orange-700">
              Analytics
            </p>
            <h2
              id="certificate-portal-heading"
              className="m-0 text-2xl font-extrabold text-[#111b46] sm:text-3xl"
            >
              Certificate Portal
            </h2>
            {available && (
              <p className="m-0 mt-1 text-sm text-slate-500">
                {updatedLabel(available.fetchedAt)}
              </p>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            loading={refreshing}
            onClick={() => void load(true)}
          >
            <RefreshCw size={16} /> Refresh
          </Button>
          {!full && (
            <Link
              href="/admin/dashboard/certificates"
              className="inline-flex min-h-10 items-center rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-[#111b46] hover:bg-slate-50"
            >
              View details
            </Link>
          )}
          {available && (
            <Button variant="outline" onClick={() => void exportCsv()}>
              <Download size={16} /> Export CSV
            </Button>
          )}
          <a
            href={payload.adminUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-orange-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700"
          >
            Open certificate portal admin{" "}
            <ExternalLink size={15} aria-hidden="true" />
          </a>
        </div>
      </header>

      {available ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-orange-200 bg-orange-50/50 p-1">
              <StatCard
                label="Total students"
                value={available.totalStudents}
                icon={<Users size={22} />}
                tone="orange"
              />
            </div>
            <div className="rounded-2xl border border-blue-200 bg-blue-50/50 p-1">
              <StatCard
                label="Total certificates"
                value={available.totalCertificates}
                icon={<FileCheck2 size={22} />}
                tone="blue"
              />
              <p className="m-0 flex flex-wrap gap-2 px-4 pb-2 text-xs font-medium text-slate-600">
                {available.publishedCertificates.toLocaleString()} published ·{" "}
                {available.pendingApprovals.toLocaleString()} pending
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-1">
              <StatCard
                label="Total downloads"
                value={available.totalDownloads}
                icon={<Download size={22} />}
                tone="green"
              />
            </div>
            <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-1">
              <StatCard
                label="Downloads per published certificate"
                value={
                  available.publishedCertificates > 0
                    ? Math.round(downloadsPerCertificate * 100) / 100
                    : "—"
                }
                icon={<Gauge size={22} />}
                tone="amber"
              />
            </div>
          </div>

          {noData ? (
            <EmptyState
              title="No data yet"
              description="The certificate portal is connected, but it has no student, certificate, or download totals yet."
            />
          ) : (
            <div
              className={
                full ? "grid gap-4" : "grid gap-4 xl:grid-cols-[1fr_auto]"
              }
            >
              <ChartCard
                title="Downloads by academic session"
                period="All sessions"
                hasData={available.downloadsBySession.length > 0}
                className="border-orange-200 bg-white"
              >
                <VolumeBars
                  rows={available.downloadsBySession.map((item) => ({
                    label: item.session,
                    value: item.downloads,
                  }))}
                  maxValue={Math.max(
                    1,
                    ...available.downloadsBySession.map(
                      (item) => item.downloads,
                    ),
                  )}
                />
              </ChartCard>
              {full ? (
                <section className="rounded-2xl border border-orange-200 bg-white p-4">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                    <h3 className="m-0 text-lg font-extrabold text-[#111b46]">
                      Certificates and downloads by session
                    </h3>
                    <Button variant="outline" onClick={() => void exportCsv()}>
                      <Download size={16} /> Export CSV
                    </Button>
                  </div>
                  <DataTable
                    rows={rows}
                    columns={columns}
                    emptyTitle="No session data yet"
                    emptyDescription="Session totals will appear after portal activity is recorded."
                  />
                </section>
              ) : (
                <div className="flex flex-wrap items-center gap-3 xl:flex-col xl:items-stretch xl:justify-center">
                  <span className="text-center text-xs text-slate-500">
                    {available.fetchedAt
                      ? updatedLabel(available.fetchedAt)
                      : ""}
                  </span>
                </div>
              )}
            </div>
          )}
        </>
      ) : notConnected ? (
        <EmptyState
          title="Certificate portal not connected"
          description="Add the certificate portal service account to the server environment to enable this dashboard."
        />
      ) : (
        <div className="min-h-24 rounded-xl border border-slate-200 bg-white p-4">
          <ToastOnMessage
            message="Certificate statistics could not be loaded."
            title="Certificate analytics unavailable"
            description="Retry to load the latest portal data."
          />
          <Button
            className="mt-3"
            variant="outline"
            onClick={() => void load()}
          >
            Try again
          </Button>
        </div>
      )}
      {error && payload && (
        <ToastOnMessage
          message="Certificate statistics could not be loaded."
          title="Statistics unavailable"
          description="Refresh the page and try again."
          variant="error"
        />
      )}
      {full && (
        <p className="m-0 text-xs text-slate-500">
          Portal statistics are read-only aggregates; no student or certificate
          documents are loaded.
        </p>
      )}
    </section>
  );
}
