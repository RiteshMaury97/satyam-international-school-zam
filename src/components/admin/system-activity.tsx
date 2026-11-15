"use client";

import { Select } from "@/components/shared/ui/Select";
import { FieldLabel } from "@/components/shared/form/Field";
import { DatePicker } from "@/components/shared/ui/DatePicker/DatePicker";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/shared/ui/DataTable/Table";
import { Fragment, useEffect, useState } from "react";

type Activity = {
  id: string;
  actorUsername?: string;
  actorUid?: string;
  actorRoleIds?: string[];
  category?: string;
  action?: string;
  targetType?: string;
  targetId?: string;
  summary?: string;
  ip?: string;
  status?: string;
  userAgent?: string;
  createdAt?: string;
};

type User = {
  uid: string;
  username: string;
  email: string;
  displayName: string;
  roleIds: string[];
};

type Filters = {
  category: string;
  action: string;
  status: string;
  role: string;
  from: string;
  to: string;
  ip: string;
  q: string;
};

const dateInputValue = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const initialFilters = (): Filters => {
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - 30);
  return {
    category: "",
    action: "",
    status: "",
    role: "",
    from: dateInputValue(start),
    to: dateInputValue(end),
    ip: "",
    q: "",
  };
};

const roleLabel = (value: string) =>
  value
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
const moduleLabel = (row: Activity) =>
  roleLabel(row.targetType || row.category || "System");
const actionLabel = (value?: string) =>
  roleLabel((value || "Activity").split(".").at(-1) || "Activity");
const statusLabel = (value?: string) =>
  value === "success" ? "Success" : roleLabel(value || "Unknown");

export function SystemActivity({ canExport = false }: { canExport?: boolean }) {
  const [rows, setRows] = useState<Activity[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [uid, setUid] = useState("");
  const [nextCursor, setNextCursor] = useState("");
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [quickRange, setQuickRange] = useState("30");
  const [filters, setFilters] = useState<Filters>(initialFilters);
  const [summary, setSummary] = useState({
    totalActivities: 0,
    uniqueUsers: 0,
    successfulActions: 0,
    failedBlocked: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedId, setSelectedId] = useState("");

  async function load(
    userId = uid,
    cursor = "",
    activeFilters = filters,
    append = false,
  ) {
    setLoading(true);
    setError("");
    const params = new URLSearchParams();
    if (userId) params.set("uid", userId);
    if (cursor) params.set("cursor", cursor);
    if (quickRange === "all") params.set("all", "1");
    for (const [key, value] of Object.entries(activeFilters))
      if (value) params.set(key, value);
    try {
      const response = await fetch(`/api/admin/activity?${params}`, {
        cache: "no-store",
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Activity could not be loaded.");
      setRows((current) =>
        append ? [...current, ...result.rows] : result.rows,
      );
      setUsers(result.users || []);
      setNextCursor(result.nextCursor || "");
      if (!append) {
        setSummary({
          totalActivities: Number(
            result.summary?.totalActivities ?? result.rows?.length ?? 0,
          ),
          uniqueUsers: Number(result.summary?.uniqueUsers ?? 0),
          successfulActions: Number(result.summary?.successfulActions ?? 0),
          failedBlocked: Number(result.summary?.failedBlocked ?? 0),
        });
      }
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Activity could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // The initial feed uses the initial 30 day range.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function applyFilters(nextFilters = filters, nextUser = uid) {
    setPage(1);
    setRows([]);
    setNextCursor("");
    void load(nextUser, "", nextFilters);
  }

  function resetFilters() {
    const defaults = initialFilters();
    setFilters(defaults);
    setUid("");
    setQuickRange("30");
    applyFilters(defaults, "");
  }

  function changeQuickRange(value: string) {
    setQuickRange(value);
    if (value === "custom") return;
    const next = { ...filters, from: "", to: "" };
    if (value !== "all") {
      const start = new Date();
      start.setDate(start.getDate() - Number(value));
      next.from = dateInputValue(start);
      next.to = dateInputValue(new Date());
    }
    setFilters(next);
    applyFilters(next);
  }

  async function exportCsv() {
    const params = new URLSearchParams({ format: "csv" });
    if (uid) params.set("uid", uid);
    if (quickRange === "all") params.set("all", "1");
    for (const [key, value] of Object.entries(filters))
      if (value) params.set(key, value);
    const response = await fetch(`/api/admin/activity?${params}`, {
      cache: "no-store",
    });
    if (!response.ok) {
      setError("Activity export failed.");
      return;
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "system-activity.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  const roleIds = [...new Set(users.flatMap((user) => user.roleIds || []))];
  const actionOptions = [
    ...new Set(
      rows
        .map((row) => row.action)
        .filter((action): action is string => Boolean(action)),
    ),
  ];
  const totalPages = Math.max(
    1,
    Math.ceil(summary.totalActivities / rowsPerPage),
  );
  const firstIndex = (page - 1) * rowsPerPage;
  const visibleRows = rows.slice(firstIndex, firstIndex + rowsPerPage);
  const goToPage = async (nextPage: number) => {
    if (nextPage < 1 || nextPage > totalPages || nextPage === page) return;
    const requiredRows = nextPage * rowsPerPage;
    if (requiredRows > rows.length && nextCursor)
      await load(uid, nextCursor, filters, true);
    setPage(nextPage);
  };

  const statCards = [
    [
      "Total Activities",
      summary.totalActivities.toLocaleString(),
      "border-orange-200 bg-orange-50/70",
      "text-orange-700",
    ],
    [
      "Unique Users",
      summary.uniqueUsers.toLocaleString(),
      "border-emerald-200 bg-emerald-50/70",
      "text-emerald-700",
    ],
    [
      "Successful Actions",
      summary.successfulActions.toLocaleString(),
      "border-amber-200 bg-amber-50/70",
      "text-amber-700",
    ],
    [
      "Failed / Blocked",
      summary.failedBlocked.toLocaleString(),
      "border-violet-200 bg-violet-50/70",
      "text-violet-700",
    ],
  ];

  return (
    <div className="space-y-4 text-[#111b3b]">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <span className="mt-1 h-12 w-1.5 rounded-full bg-orange-600" />
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              System Activity
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Track and monitor user actions, system events and security
              activities across the platform.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Select
            aria-label="Activity time range"
            value={quickRange}
            onChange={(event) => changeQuickRange(event.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold"
          >
            <option value="7">Last 7 Days</option>
            <option value="30">Last 30 Days</option>
            <option value="90">Last 90 Days</option>
            <option value="all">All Time</option>
            <option value="custom">Custom Range</option>
          </Select>
          {canExport && (
            <button
              type="button"
              onClick={() => void exportCsv()}
              className="rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-orange-700"
            >
              Export CSV
            </button>
          )}
        </div>
      </header>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {statCards.map(([label, value, tone, color]) => (
          <div key={String(label)} className={`rounded-2xl border p-4 ${tone}`}>
            <p className="text-sm font-semibold text-slate-600">{label}</p>
            <p className={`mt-1 text-3xl font-extrabold ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      <section className="rounded-2xl border border-orange-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold">Filter Activity</h2>
            <p className="text-xs text-slate-600">
              Search and filter system activities by user, role, action, module,
              status and date range.
            </p>
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="rounded-xl border border-orange-300 px-3 py-2 text-xs font-bold text-orange-700 hover:bg-orange-50"
          >
            Reset Filters
          </button>
        </div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          <FieldLabel className="text-xs font-bold">
            User
            <Select
              value={uid}
              onChange={(event) => {
                const value = event.target.value;
                setUid(value);
                applyFilters(filters, value);
              }}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal"
            >
              <option value="">All Users</option>
              {users.map((user) => (
                <option key={user.uid} value={user.uid}>
                  {user.displayName || user.username || user.email}
                </option>
              ))}
            </Select>
          </FieldLabel>
          <FieldLabel className="text-xs font-bold">
            Role
            <Select
              value={filters.role}
              onChange={(event) =>
                setFilters({ ...filters, role: event.target.value })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal"
            >
              <option value="">All Roles</option>
              {roleIds.map((role) => (
                <option key={role} value={role}>
                  {roleLabel(role)}
                </option>
              ))}
            </Select>
          </FieldLabel>
          <FieldLabel className="text-xs font-bold">
            Module / Category
            <Select
              value={filters.category}
              onChange={(event) =>
                setFilters({ ...filters, category: event.target.value })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal"
            >
              <option value="">All Modules</option>
              {[
                "auth",
                "session",
                "user",
                "role",
                "content",
                "submission",
                "settings",
                "upload",
                "security",
              ].map((value) => (
                <option key={value} value={value}>
                  {roleLabel(value)}
                </option>
              ))}
            </Select>
          </FieldLabel>
          <FieldLabel className="text-xs font-bold">
            Action
            <Select
              value={filters.action}
              onChange={(event) =>
                setFilters({ ...filters, action: event.target.value })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal"
            >
              <option value="">All Actions</option>
              {actionOptions.map((action) => (
                <option key={action} value={action}>
                  {roleLabel(action)}
                </option>
              ))}
            </Select>
          </FieldLabel>
          <FieldLabel className="text-xs font-bold">
            Status
            <Select
              value={filters.status}
              onChange={(event) =>
                setFilters({ ...filters, status: event.target.value })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal"
            >
              <option value="">All Status</option>
              <option value="success">Success</option>
              <option value="failure">Failed</option>
              <option value="blocked">Blocked</option>
            </Select>
          </FieldLabel>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-[minmax(0,.8fr)_minmax(0,2fr)_auto]">
          <FieldLabel className="text-xs font-bold">
            Date Range
            <div className="mt-1 flex items-center gap-2">
              <DatePicker
                aria-label="From date"
                type="date"
                value={filters.from}
                onChange={(event) => {
                  const next = { ...filters, from: event.target.value };
                  setFilters(next);
                  setQuickRange("custom");
                }}
                className="min-w-0 w-full rounded-lg border border-slate-300 px-2 py-2 text-xs font-normal"
               />
              <span className="text-slate-400">to</span>
              <DatePicker
                aria-label="To date"
                type="date"
                value={filters.to}
                onChange={(event) => {
                  const next = { ...filters, to: event.target.value };
                  setFilters(next);
                  setQuickRange("custom");
                }}
                className="min-w-0 w-full rounded-lg border border-slate-300 px-2 py-2 text-xs font-normal"
               />
            </div>
          </FieldLabel>
          <FieldLabel className="text-xs font-bold">
            Search
            <input
              value={filters.q}
              onChange={(event) =>
                setFilters({ ...filters, q: event.target.value })
              }
              onKeyDown={(event) => {
                if (event.key === "Enter") applyFilters();
              }}
              placeholder="Search by user, action, description or IP address..."
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-normal"
            />
          </FieldLabel>
          <button
            type="button"
            onClick={() => applyFilters()}
            className="self-end rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-700"
          >
            Apply Filters
          </button>
        </div>
        {error && (
          <p
            role="alert"
            className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {error}
          </p>
        )}
      </section>

      <section className="overflow-hidden rounded-2xl border border-orange-200 bg-white shadow-sm">
        <div className="border-b border-orange-100 bg-orange-50/40 px-4 py-3">
          <h2 className="text-lg font-extrabold">Activity Logs</h2>
          <p className="text-xs text-slate-600">
            List of system activities in reverse chronological order.
          </p>
        </div>
        <div className="overflow-x-auto">
          <Table className="w-full min-w-[1180px] text-left text-xs">
            <TableHeader className="bg-orange-50 text-[#111b3b]">
              <TableRow>
                <TableHead className="px-3 py-3">#</TableHead>
                <TableHead className="px-3 py-3">Date &amp; Time</TableHead>
                <TableHead className="px-3 py-3">User</TableHead>
                <TableHead className="px-3 py-3">Role</TableHead>
                <TableHead className="px-3 py-3">Module</TableHead>
                <TableHead className="px-3 py-3">Action</TableHead>
                <TableHead className="px-3 py-3">Description</TableHead>
                <TableHead className="px-3 py-3">Status</TableHead>
                <TableHead className="px-3 py-3">IP Address</TableHead>
                <TableHead className="px-3 py-3">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100">
              {visibleRows.map((row, index) => {
                const roles = row.actorRoleIds?.length
                  ? row.actorRoleIds.map(roleLabel)
                  : ["—"];
                const success = row.status === "success";
                const user = users.find(
                  (candidate) => candidate.uid === row.actorUid,
                );
                return (
                  <Fragment key={row.id}>
                    <TableRow className="hover:bg-orange-50/30">
                      <TableCell className="px-3 py-2.5">
                        {firstIndex + index + 1}.
                      </TableCell>
                      <TableCell className="whitespace-nowrap px-3 py-2.5">
                        {row.createdAt
                          ? new Date(row.createdAt).toLocaleString()
                          : "—"}
                      </TableCell>
                      <TableCell className="px-3 py-2.5">
                        <span className="block max-w-48 truncate font-semibold">
                          {row.actorUsername ||
                            user?.displayName ||
                            user?.username ||
                            user?.email ||
                            row.actorUid ||
                            "Unknown"}
                        </span>
                        <span className="text-[10px] text-slate-500">
                          {user?.email || row.actorUid || ""}
                        </span>
                      </TableCell>
                      <TableCell className="px-3 py-2.5">
                        <div className="flex flex-wrap gap-1">
                          {roles.map((role) => (
                            <span
                              key={role}
                              className="rounded-full bg-violet-100 px-2 py-1 text-[10px] font-bold text-violet-800"
                            >
                              {role}
                            </span>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell className="px-3 py-2.5 font-semibold">
                        {moduleLabel(row)}
                      </TableCell>
                      <TableCell className="px-3 py-2.5">
                        <span
                          className={`rounded-full px-2.5 py-1 font-bold ${success ? "bg-sky-100 text-sky-800" : "bg-red-100 text-red-800"}`}
                        >
                          {actionLabel(row.action)}
                        </span>
                      </TableCell>
                      <TableCell className="max-w-[300px] px-3 py-2.5">
                        {row.summary || row.targetId || "—"}
                      </TableCell>
                      <TableCell className="px-3 py-2.5">
                        <span
                          className={`rounded-full px-2.5 py-1 font-bold ${success ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"}`}
                        >
                          {statusLabel(row.status)}
                        </span>
                      </TableCell>
                      <TableCell className="whitespace-nowrap px-3 py-2.5">
                        {row.ip || "—"}
                      </TableCell>
                      <TableCell className="px-3 py-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedId((current) =>
                              current === row.id ? "" : row.id,
                            )
                          }
                          className="rounded-lg border border-slate-300 px-2.5 py-1.5 font-bold text-slate-700 hover:border-orange-400 hover:text-orange-700"
                        >
                          {selectedId === row.id ? "Hide" : "View"}
                        </button>
                      </TableCell>
                    </TableRow>
                    {selectedId === row.id && (
                      <TableRow
                        key={`${row.id}-detail`}
                        className="bg-orange-50/50"
                      >
                        <TableCell colSpan={10} className="px-5 py-3">
                          <p>
                            <strong>Action:</strong> {row.category}.{row.action}{" "}
                            <span className="mx-2 text-slate-400">|</span>
                            <strong>Target:</strong> {row.targetType || "—"}{" "}
                            {row.targetId || ""}
                          </p>
                          {row.userAgent && (
                            <p className="mt-1 break-all text-slate-600">
                              <strong>Device:</strong> {row.userAgent}
                            </p>
                          )}
                        </TableCell>
                      </TableRow>
                    )}
                  </Fragment>
                );
              })}
              {!visibleRows.length && (
                <TableRow>
                  <TableCell
                    colSpan={10}
                    className="p-12 text-center text-sm text-slate-500"
                  >
                    {loading
                      ? "Loading activity..."
                      : "No activity matches these filters."}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-orange-100 px-4 py-3 text-sm text-slate-600">
          <span>
            Showing {summary.totalActivities ? firstIndex + 1 : 0}–
            {Math.min(firstIndex + visibleRows.length, summary.totalActivities)}{" "}
            of {summary.totalActivities.toLocaleString()} activities
          </span>
          <div className="flex items-center gap-2">
            <FieldLabel className="flex items-center gap-2">
              Rows per page:
              <Select
                value={rowsPerPage}
                onChange={(event) => {
                  setRowsPerPage(Number(event.target.value));
                  setPage(1);
                }}
                className="rounded-lg border border-slate-300 bg-white px-2 py-2"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </Select>
            </FieldLabel>
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => void goToPage(page - 1)}
              className="rounded-lg border px-3 py-2 disabled:opacity-40"
            >
              Previous
            </button>
            <span className="rounded-lg bg-orange-600 px-3 py-2 font-bold text-white">
              {page}
            </span>
            <span>of {totalPages}</span>
            <button
              type="button"
              disabled={
                page >= totalPages ||
                loading ||
                (!nextCursor && page * rowsPerPage >= rows.length)
              }
              onClick={() => void goToPage(page + 1)}
              className="rounded-lg border px-3 py-2 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </footer>
      </section>
    </div>
  );
}
