"use client";

import { useEffect, useState } from "react";
type Activity = {
  id: string;
  actorUsername?: string;
  actorUid?: string;
  category?: string;
  action?: string;
  summary?: string;
  ip?: string;
  status?: string;
  createdAt?: string;
};
type User = {
  uid: string;
  username: string;
  email: string;
  displayName: string;
};
type UserSummary = {
  lastLoginAt: string;
  failedLoginCount: number;
  lockedUntil: number;
  sessions: Array<{
    id: string;
    device: string;
    ip: string;
    lastActiveAt: number;
    revoked: boolean;
  }>;
};
export function SystemActivity() {
  const [rows, setRows] = useState<Activity[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [uid, setUid] = useState("");
  const [next, setNext] = useState("");
  const [summary, setSummary] = useState({
    loginsToday: 0,
    failedLoginsToday: 0,
    activeSessions: 0,
    lockedAccounts: 0,
  });
  const [error, setError] = useState("");
  const [userSummary, setUserSummary] = useState<UserSummary | null>(null);
  const [filters, setFilters] = useState({
    category: "",
    action: "",
    status: "",
    from: "",
    to: "",
    ip: "",
    q: "",
  });
  async function load(userId = uid, page = "", activeFilters = filters) {
    const params = new URLSearchParams();
    if (userId) params.set("uid", userId);
    if (page) params.set("cursor", page);
    for (const [key, value] of Object.entries(activeFilters))
      if (value) params.set(key, value);
    const response = await fetch(`/api/admin/activity?${params}`, {
      cache: "no-store",
    });
    const result = await response.json();
    if (!response.ok)
      throw new Error(result.error || "Activity could not be loaded.");
    setRows((current) => (page ? [...current, ...result.rows] : result.rows));
    setUsers(result.users);
    setNext(result.nextCursor ?? "");
    setSummary(result.summary);
    setUserSummary(result.selectedUser ?? null);
  }
  useEffect(() => {
    void load().catch((cause: unknown) =>
      setError(
        cause instanceof Error
          ? cause.message
          : "Activity could not be loaded.",
      ),
    );
    // Initial feed is loaded once; later requests are driven by filters and pagination controls.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  async function exportCsv() {
    const params = new URLSearchParams({ format: "csv" });
    if (uid) params.set("uid", uid);
    for (const [key, value] of Object.entries(filters))
      if (value) params.set(key, value);
    const response = await fetch(`/api/admin/activity?${params}`);
    if (!response.ok) {
      setError("Activity export failed.");
      return;
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "system-activity.csv";
    link.click();
    URL.revokeObjectURL(url);
  }
  async function revokeSession(sessionId: string) {
    if (!uid) return;
    try {
      const response = await fetch(
        `/api/admin/users/${encodeURIComponent(uid)}/sessions`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId }),
        },
      );
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Session could not be revoked.");
      await load(uid);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Session could not be revoked.",
      );
    }
  }
  return (
    <main className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">System activity</h1>
          <p className="text-sm text-slate-600">
            Review administrator security and account events.
          </p>
        </div>
        <button
          className="rounded-lg bg-orange-600 px-4 py-2 text-white"
          onClick={() => void exportCsv()}
        >
          Export CSV
        </button>
      </header>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Logins today", summary.loginsToday],
          ["Failed logins", summary.failedLoginsToday],
          ["Active sessions", summary.activeSessions],
          ["Locked accounts", summary.lockedAccounts],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border bg-white p-4">
            <p className="m-0 text-sm text-slate-500">{label}</p>
            <strong className="text-2xl">{value}</strong>
          </div>
        ))}
      </div>
      <section className="rounded-xl border bg-white p-4">
        <label className="text-sm font-semibold">
          User timeline{" "}
          <select
            className="ml-3 rounded-lg border p-2"
            value={uid}
            onChange={(event) => {
              const value = event.target.value;
              setUid(value);
              setRows([]);
              void load(value).catch((cause: unknown) =>
                setError(
                  cause instanceof Error
                    ? cause.message
                    : "Activity could not be loaded.",
                ),
              );
            }}
          >
            <option value="">All users</option>
            {users.map((user) => (
              <option key={user.uid} value={user.uid}>
                {user.displayName || user.email}
              </option>
            ))}
          </select>
        </label>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="text-xs font-semibold">
            Category
            <select
              className="mt-1 w-full rounded-lg border p-2"
              value={filters.category}
              onChange={(event) =>
                setFilters({ ...filters, category: event.target.value })
              }
            >
              <option value="">All categories</option>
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
                <option key={value}>{value}</option>
              ))}
            </select>
          </label>
          <label className="text-xs font-semibold">
            Action
            <input
              className="mt-1 w-full rounded-lg border p-2"
              value={filters.action}
              onChange={(event) =>
                setFilters({ ...filters, action: event.target.value })
              }
              placeholder="e.g. login.success"
            />
          </label>
          <label className="text-xs font-semibold">
            Status
            <select
              className="mt-1 w-full rounded-lg border p-2"
              value={filters.status}
              onChange={(event) =>
                setFilters({ ...filters, status: event.target.value })
              }
            >
              <option value="">All statuses</option>
              <option value="success">Success</option>
              <option value="failure">Failure</option>
            </select>
          </label>
          <label className="text-xs font-semibold">
            IP
            <input
              className="mt-1 w-full rounded-lg border p-2"
              value={filters.ip}
              onChange={(event) =>
                setFilters({ ...filters, ip: event.target.value })
              }
            />
          </label>
          <label className="text-xs font-semibold">
            From
            <input
              type="date"
              className="mt-1 w-full rounded-lg border p-2"
              value={filters.from}
              onChange={(event) =>
                setFilters({ ...filters, from: event.target.value })
              }
            />
          </label>
          <label className="text-xs font-semibold">
            To
            <input
              type="date"
              className="mt-1 w-full rounded-lg border p-2"
              value={filters.to}
              onChange={(event) =>
                setFilters({ ...filters, to: event.target.value })
              }
            />
          </label>
          <label className="text-xs font-semibold">
            Search
            <input
              className="mt-1 w-full rounded-lg border p-2"
              value={filters.q}
              onChange={(event) =>
                setFilters({ ...filters, q: event.target.value })
              }
              placeholder="User, action, summary, target"
            />
          </label>
          <button
            className="self-end rounded-lg border px-4 py-2 text-sm font-semibold"
            onClick={() => {
              setRows([]);
              void load(uid, "", filters).catch((cause: unknown) =>
                setError(
                  cause instanceof Error
                    ? cause.message
                    : "Activity could not be loaded.",
                ),
              );
            }}
          >
            Apply filters
          </button>
        </div>
        {userSummary && (
          <div className="mt-4 rounded-lg bg-slate-50 p-4 text-sm">
            <p>
              <strong>Last login:</strong>{" "}
              {userSummary.lastLoginAt
                ? new Date(userSummary.lastLoginAt).toLocaleString()
                : "No recorded login"}{" "}
              · <strong>Failed attempts:</strong> {userSummary.failedLoginCount}{" "}
              · <strong>Lock status:</strong>{" "}
              {userSummary.lockedUntil > Date.now()
                ? `Locked until ${new Date(userSummary.lockedUntil).toLocaleString()}`
                : "Not locked"}
            </p>
            <strong>Sessions</strong>
            <ul>
              {userSummary.sessions.map((session) => (
                <li
                  key={session.id}
                  className="flex flex-wrap items-center gap-2"
                >
                  {session.device} · {session.ip} ·{" "}
                  {session.revoked
                    ? "Revoked"
                    : `Active; last used ${new Date(session.lastActiveAt).toLocaleString()}`}{" "}
                  {!session.revoked && (
                    <button
                      onClick={() => void revokeSession(session.id)}
                      className="rounded border px-2 py-1 text-xs text-red-700"
                    >
                      Revoke
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
        {error && (
          <p role="alert" className="text-red-700">
            {error}
          </p>
        )}
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr>
                <th className="p-2">Time</th>
                <th className="p-2">User</th>
                <th className="p-2">Action</th>
                <th className="p-2">Summary</th>
                <th className="p-2">IP</th>
                <th className="p-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-t">
                  <td className="p-2">
                    {row.createdAt
                      ? new Date(row.createdAt).toLocaleString()
                      : "—"}
                  </td>
                  <td className="p-2">
                    {row.actorUsername || row.actorUid || "Unknown"}
                  </td>
                  <td className="p-2">
                    {row.category}.{row.action}
                  </td>
                  <td className="p-2">{row.summary}</td>
                  <td className="p-2">{row.ip}</td>
                  <td className="p-2">{row.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {next && (
          <button
            className="mt-4 rounded-lg border px-4 py-2"
            onClick={() => {
              void load(uid, next).catch((cause: unknown) =>
                setError(
                  cause instanceof Error
                    ? cause.message
                    : "Activity could not be loaded.",
                ),
              );
            }}
          >
            Load more
          </button>
        )}
      </section>
    </main>
  );
}
