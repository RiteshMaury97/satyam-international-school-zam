"use client";

import {
  EmptyState,
  LoadingRows,
  StatusPill,
  SubmissionTable,
  displayContact,
  displayName,
  formatDate,
  type DashboardData,
  type Submission,
} from "./shared";

type CountCard = readonly [string, number];

export function OverviewPanel({
  dashboard,
  loading,
  countCards,
  canViewSubmissions,
  onViewAll,
}: {
  dashboard: DashboardData | null;
  loading: boolean;
  countCards: readonly CountCard[];
  canViewSubmissions: boolean;
  onViewAll: () => void;
}) {
  return (
    <section className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        {loading && !dashboard
          ? [1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-28 animate-pulse rounded-2xl bg-background-tertiary"
              />
            ))
          : countCards.map(([label, count]) => (
              <div
                key={label}
                className="rounded-2xl border border-border bg-white p-6"
              >
                <p className="text-sm text-text-muted">{label}</p>
                <p className="mt-3 text-4xl font-semibold tracking-tight">
                  {count}
                </p>
              </div>
            ))}
      </div>
      {canViewSubmissions && <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">Latest 10 submissions</h2>
          <button
            type="button"
            onClick={onViewAll}
            className="text-sm font-semibold text-brand-deep underline"
          >
            View all submissions
          </button>
        </div>
        {loading && !dashboard ? (
          <LoadingRows />
        ) : dashboard?.latest.length ? (
          <div className="overflow-x-auto rounded-2xl border border-border bg-white">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-background-secondary text-xs uppercase text-text-muted">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Received</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {dashboard.latest.map((row) => (
                  <tr key={`${row.submissionType}-${row.id}`}>
                    <td className="px-4 py-4 font-semibold">
                      {displayName(row)}
                    </td>
                    <td className="px-4 py-4">{displayContact(row)}</td>
                    <td className="px-4 py-4 text-text-muted">
                      {row.submissionType}
                    </td>
                    <td className="px-4 py-4 text-text-muted">
                      {formatDate(row.createdAt)}
                    </td>
                    <td className="px-4 py-4">
                      <StatusPill status={row.status || "new"} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="No submissions yet"
            description="New admission enquiries, general enquiries and complaints will appear here."
          />
        )}
      </div>}
    </section>
  );
}

export function SubmissionsPanel({
  loading,
  submissions,
  search,
  status,
  onSearchChange,
  onStatusChange,
  onSearch,
  onExport,
  onUpdateStatus,
}: {
  loading: boolean;
  submissions: Submission[];
  search: string;
  status: string;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onSearch: () => void;
  onExport: () => void;
  onUpdateStatus: (
    row: Submission,
    status: Submission["status"],
  ) => Promise<void>;
}) {
  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search name, phone, email or message"
          className="min-w-0 flex-1 rounded-xl border border-border bg-white px-4 py-3 text-sm"
        />
        <select
          value={status}
          onChange={(event) => onStatusChange(event.target.value)}
          className="rounded-xl border border-border bg-white px-4 py-3 text-sm"
        >
          <option value="all">All statuses</option>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="closed">Closed</option>
        </select>
        <button type="button" onClick={onSearch} className="btn btn-outline">
          Search
        </button>
        <button
          type="button"
          onClick={onExport}
          disabled={!submissions.length}
          className="btn btn-primary disabled:opacity-70"
        >
          Export CSV
        </button>
      </div>
      {loading ? (
        <LoadingRows />
      ) : (
        <SubmissionTable rows={submissions} onStatusChange={onUpdateStatus} />
      )}
    </section>
  );
}
