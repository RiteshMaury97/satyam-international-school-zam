"use client";
import { ToastOnMessage } from "@/components/shared/ui/Toast/ToastProvider";

import { FieldLabel } from "@/components/shared/form/Field";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { SearchInput } from "@/components/shared/form/SearchInput";
import { FilterBar } from "@/components/shared/form/FilterBar";
import { FilterSelect } from "@/components/shared/form/FilterSelect";
import {
  DataTable,
  type DataTableColumn,
} from "@/components/shared/ui/DataTable/DataTable";
import { Pagination } from "@/components/shared/ui/Pagination";
import { StatusBadge } from "@/components/shared/ui/StatusBadge";
import { Dialog } from "@/components/shared/ui/Dialog";
import { Button } from "@/components/shared/ui/Button";
import { formatSchoolDateTime } from "@/lib/format/date";

type UserRow = {
  id: string;
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  username: string;
  accountType: "admin" | "teacher" | "staff";
  roleIds: string[];
  status: string;
  lastLoginAt: string;
  profileMissing?: boolean;
  superadmin?: boolean;
};
type RoleOption = { id: string; name: string };
type TeacherSummary = {
  id: string;
  name: string;
  email: string;
  phone: string;
  designation: string;
};
type PendingConfirmation = {
  title: string;
  description: string;
  requiredInput?: string;
  confirmLabel: string;
  run: () => Promise<void>;
};
const PAGE_SIZE = 10;

export function UsersDirectory({
  canManage,
  isSuperadmin,
}: {
  canManage: boolean;
  isSuperadmin: boolean;
}) {
  const [rows, setRows] = useState<UserRow[]>([]);
  const [roles, setRoles] = useState<RoleOption[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("all");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("fullName");
  const [direction, setDirection] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedUser, setSelectedUser] = useState<UserRow | null>(null);
  const [auditEvents, setAuditEvents] = useState<
    { id: string; action: string; actorEmail: string; createdAt: string }[]
  >([]);
  const [auditError, setAuditError] = useState("");
  const [teacher, setTeacher] = useState<TeacherSummary | null>(null);
  const [usernameDraft, setUsernameDraft] = useState("");
  const [exportError, setExportError] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [pendingConfirmation, setPendingConfirmation] =
    useState<PendingConfirmation | null>(null);
  const [confirmationInput, setConfirmationInput] = useState("");
  function requestConfirmation(action: PendingConfirmation) {
    setConfirmationInput("");
    setPendingConfirmation(action);
  }
  async function confirmAction() {
    if (
      !pendingConfirmation ||
      (pendingConfirmation.requiredInput &&
        confirmationInput !== pendingConfirmation.requiredInput)
    )
      return;
    const action = pendingConfirmation;
    setPendingConfirmation(null);
    await action.run();
  }
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        search,
        role,
        status,
        sort,
        direction,
        page: String(page),
        pageSize: String(PAGE_SIZE),
      });
      const usersResponse = await fetch(`/api/admin/users?${params}`, {
        cache: "no-store",
      });
      const usersData = (await usersResponse.json()) as {
        users?: UserRow[];
        roles?: RoleOption[];
        total?: number;
        error?: string;
      };
      if (!usersResponse.ok)
        throw new Error(usersData.error ?? "Users could not be loaded.");
      setRows((usersData.users ?? []).map((row) => ({ ...row, id: row.uid })));
      setTotal(usersData.total ?? 0);
      setRoles(usersData.roles ?? []);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Users could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, [search, role, status, sort, direction, page]);
  useEffect(() => {
    void load();
  }, [load]);
  function toggleSort(key: string) {
    if (sort === key)
      setDirection((value) => (value === "asc" ? "desc" : "asc"));
    else {
      setSort(key);
      setDirection("asc");
    }
    setPage(1);
  }
  async function showDetails(user: UserRow) {
    setSelectedUser(user);
    setAuditEvents([]);
    setAuditError("");
    setTeacher(null);
    setUsernameDraft(user.username);
    try {
      const response = await fetch(
        `/api/admin/users/${encodeURIComponent(user.uid)}/audit`,
        { cache: "no-store" },
      );
      const result = (await response.json()) as {
        events?: typeof auditEvents;
        teacher?: TeacherSummary | null;
        error?: string;
      };
      if (!response.ok)
        throw new Error(result.error ?? "Audit history could not be loaded.");
      setAuditEvents(result.events ?? []);
      setTeacher(result.teacher ?? null);
    } catch (cause) {
      setAuditError(
        cause instanceof Error
          ? cause.message
          : "Audit history could not be loaded.",
      );
    }
  }
  async function exportUsers() {
    setExportError("");
    try {
      const params = new URLSearchParams({
        search,
        role,
        status,
        sort,
        direction,
        export: "csv",
      });
      const response = await fetch(`/api/admin/users?${params}`, {
        cache: "no-store",
      });
      if (!response.ok) {
        const result = (await response.json()) as { error?: string };
        throw new Error(result.error ?? "CSV export failed.");
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "users.csv";
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (cause) {
      setExportError(
        cause instanceof Error ? cause.message : "CSV export failed.",
      );
    }
  }
  async function repairProfile(user: UserRow) {
    try {
      const response = await fetch(
        `/api/admin/users/${encodeURIComponent(user.uid)}/repair-profile`,
        { method: "POST" },
      );
      const result = (await response.json()) as { error?: string };
      if (!response.ok)
        throw new Error(result.error ?? "Profile repair failed.");
      await load();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Profile repair failed.",
      );
    }
  }
  async function bulkDeactivate() {
    setError("");
    try {
      const response = await fetch("/api/admin/users/bulk-deactivate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uids: selectedIds }),
      });
      const result = (await response.json()) as {
        succeeded?: string[];
        failed?: { uid: string; error: string }[];
        error?: string;
      };
      if (!response.ok && response.status !== 207)
        throw new Error(result.error ?? "Bulk action failed.");
      setSelectedIds([]);
      await load();
      if (result.failed?.length)
        setError(
          `${result.succeeded?.length ?? 0} account(s) updated; ${result.failed.length} failed: ${result.failed.map((item) => `${item.uid}: ${item.error}`).join("; ")}`,
        );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Bulk action failed.");
    }
  }
  async function userAction(uid: string, action: "reset-password" | "unlock") {
    try {
      const response = await fetch(
        `/api/admin/users/${encodeURIComponent(uid)}/${action}`,
        { method: "POST" },
      );
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "The action failed.");
      if (action === "unlock") await load();
      else setError("Password setup/reset email sent.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The action failed.");
    }
  }
  async function saveUsername() {
    if (!selectedUser) return;
    try {
      const response = await fetch(
        `/api/admin/users/${encodeURIComponent(selectedUser.uid)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username: usernameDraft }),
        },
      );
      const result = (await response.json()) as { error?: string };
      if (!response.ok)
        throw new Error(result.error ?? "Username could not be updated.");
      setSelectedUser({ ...selectedUser, username: usernameDraft });
      await load();
    } catch (cause) {
      setAuditError(
        cause instanceof Error
          ? cause.message
          : "Username could not be updated.",
      );
    }
  }
  async function hardDelete(user: UserRow) {
    try {
      const response = await fetch(
        `/api/admin/users/${encodeURIComponent(user.uid)}`,
        { method: "DELETE" },
      );
      const result = (await response.json()) as { error?: string };
      if (!response.ok)
        throw new Error(result.error ?? "The account could not be deleted.");
      setSelectedIds((current) => current.filter((uid) => uid !== user.uid));
      await load();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "The account could not be deleted.",
      );
    }
  }
  const columns: DataTableColumn<UserRow>[] = [
    {
      key: "fullName",
      label: "Name",
      sortable: true,
      render: (row) => (
        <span className="font-semibold">
          {row.fullName || "—"}
          {row.profileMissing && (
            <span className="ml-2 rounded bg-amber-100 px-2 py-1 text-xs text-amber-900">
              Profile missing
            </span>
          )}
        </span>
      ),
    },
    { key: "email", label: "Email", sortable: true },
    { key: "username", label: "Username", sortable: true },
    {
      key: "accountType",
      label: "Account type",
      sortable: true,
      render: (row) => <span className="capitalize">{row.accountType}</span>,
    },
    {
      key: "roleIds",
      label: "Roles",
      render: (row) =>
        row.roleIds
          .map((id) => roles.find((item) => item.id === id)?.name ?? id)
          .join(", ") || "—",
    },
    {
      key: "lastLoginAt",
      label: "Last login",
      sortable: true,
      render: (row) =>
        row.lastLoginAt ? formatSchoolDateTime(row.lastLoginAt) : "Never",
    },
    {
      key: "status",
      label: "Status",
      sortable: true,
      render: (row) => (
        <StatusBadge
          tone={
            row.status === "active"
              ? "success"
              : row.status === "profile-missing"
                ? "warning"
                : "inactive"
          }
        >
          {row.status}
        </StatusBadge>
      ),
    },
  ];
  return (
    <section className="space-y-5 rounded-2xl border border-orange-200 bg-white p-5 shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Users</h1>
          <p className="text-sm text-slate-600">
            Directory of user profiles and linked accounts.
          </p>
        </div>
        <div className="flex gap-2">
          {canManage && (
            <>
              <Button
                variant="outline"
                type="button"
                onClick={() => void exportUsers()}
              >
                Export CSV
              </Button>
              <Link
                href="/admin/add-user"
                className="btn btn-primary inline-flex items-center rounded-lg px-4 py-2"
              >
                Add User
              </Link>
            </>
          )}
        </div>
      </header>
      <FilterBar>
        <SearchInput
          label="Search users"
          placeholder="Name, email, phone or username"
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
        />
        <FilterSelect
          label="Role"
          value={role}
          onChange={(value) => {
            setRole(value);
            setPage(1);
          }}
          options={roles.map((item) => ({ value: item.id, label: item.name }))}
          allLabel="All roles"
        />
        <FilterSelect
          label="Status"
          value={status}
          onChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
          options={[
            { value: "active", label: "Active" },
            { value: "inactive", label: "Inactive" },
            { value: "suspended", label: "Suspended" },
            { value: "profile-missing", label: "Profile missing" },
          ]}
          allLabel="All statuses"
        />
      </FilterBar>
      {canManage && selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm">
          <span>{selectedIds.length} selected</span>
          <Button
            variant="outline"
            type="button"
            onClick={() =>
              requestConfirmation({
                title: "Deactivate selected accounts",
                description: `Deactivate ${selectedIds.length} selected account(s)?`,
                confirmLabel: "Deactivate accounts",
                run: bulkDeactivate,
              })
            }
          >
            Deactivate selected
          </Button>
          <Button
            variant="outline"
            type="button"
            onClick={() => setSelectedIds([])}
          >
            Clear selection
          </Button>
        </div>
      )}
      {error ? (
        <>
          <ToastOnMessage message={error} title="Users unavailable" description="We could not load the user directory. Adjust filters or retry." />
          <div className="py-10 text-center text-slate-600">User records are temporarily unavailable.</div>
        </>
      ) : (
        <DataTable
          rows={rows}
          columns={columns}
          loading={loading}
          emptyTitle="No users found"
          emptyDescription="Try changing your search or filters."
          sortKey={sort}
          sortDirection={direction}
          onSort={toggleSort}
          selectedIds={canManage ? selectedIds : undefined}
          onSelectionChange={canManage ? setSelectedIds : undefined}
          actions={(row) =>
            row.profileMissing ? (
              isSuperadmin ? (
                <Button
                  variant="outline"
                  size="sm"
                  type="button"
                  onClick={() =>
                    requestConfirmation({
                      title: "Repair missing profile",
                      description: `Create a basic profile for ${row.email || row.uid}?`,
                      confirmLabel: "Create profile",
                      run: () => repairProfile(row),
                    })
                  }
                >
                  Fix profile
                </Button>
              ) : null
            ) : (
              <details className="relative">
                <summary className="cursor-pointer list-none rounded-lg border px-3 py-1.5 text-sm font-semibold">
                  Actions
                </summary>
                <div className="absolute right-0 z-20 mt-1 grid min-w-44 gap-1 rounded-xl border bg-white p-2 shadow-lg">
                  <button
                    className="rounded px-3 py-2 text-left text-sm hover:bg-slate-50"
                    type="button"
                    onClick={() => void showDetails(row)}
                  >
                    Details
                  </button>
                  {canManage && (
                    <>
                      <button
                        className="rounded px-3 py-2 text-left text-sm hover:bg-slate-50"
                        type="button"
                        onClick={() =>
                          requestConfirmation({
                            title: "Send password setup email",
                            description: `Send a password setup or reset email to ${row.email || row.uid}?`,
                            confirmLabel: "Send email",
                            run: () => userAction(row.uid, "reset-password"),
                          })
                        }
                      >
                        Reset password
                      </button>
                      <button
                        className="rounded px-3 py-2 text-left text-sm hover:bg-slate-50"
                        type="button"
                        onClick={() =>
                          requestConfirmation({
                            title: "Unlock account",
                            description: `Clear the login lock for ${row.email || row.uid}?`,
                            confirmLabel: "Unlock account",
                            run: () => userAction(row.uid, "unlock"),
                          })
                        }
                      >
                        Unlock
                      </button>
                    </>
                  )}
                  {isSuperadmin && !row.superadmin && (
                    <button
                      className="rounded px-3 py-2 text-left text-sm text-red-700 hover:bg-red-50"
                      type="button"
                      onClick={() =>
                        requestConfirmation({
                          title: "Delete account permanently",
                          description: `This permanently deletes ${row.email || row.uid}. Type DELETE to confirm.`,
                          requiredInput: "DELETE",
                          confirmLabel: "Delete permanently",
                          run: () => hardDelete(row),
                        })
                      }
                    >
                      Delete permanently
                    </button>
                  )}
                </div>
              </details>
            )
          }
        />
      )}
      <ToastOnMessage message={exportError} variant="error" />
      <Pagination
        page={page}
        pageCount={Math.max(1, Math.ceil(total / PAGE_SIZE))}
        onPageChange={setPage}
        ariaLabel="Users pages"
      />
      <p className="text-sm text-slate-600">
        Showing {total ? (page - 1) * PAGE_SIZE + 1 : 0}–
        {Math.min(page * PAGE_SIZE, total)} of {total} users
      </p>
      <Dialog
        open={Boolean(selectedUser)}
        onClose={() => setSelectedUser(null)}
        title="User details"
        size="lg"
      >
        {selectedUser && (
          <div className="space-y-5">
            <dl className="grid gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold text-slate-500">Name</dt>
                <dd>{selectedUser.fullName || "—"}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-slate-500">Email</dt>
                <dd>{selectedUser.email || "—"}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-slate-500">
                  Account type
                </dt>
                <dd className="capitalize">{selectedUser.accountType}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-slate-500">
                  Last login
                </dt>
                <dd>
                  {selectedUser.lastLoginAt
                    ? formatSchoolDateTime(selectedUser.lastLoginAt)
                    : "Never"}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-slate-500">Status</dt>
                <dd>{selectedUser.status}</dd>
              </div>
            </dl>
            {canManage && !selectedUser.profileMissing && (
              <div className="flex flex-wrap items-end gap-2">
                <FieldLabel className="flex-1 text-sm font-semibold">
                  Username
                  <input
                    className="mt-1 w-full rounded-lg border p-2 font-normal"
                    value={usernameDraft}
                    onChange={(event) => setUsernameDraft(event.target.value)}
                  />
                </FieldLabel>
                <Button type="button" onClick={() => void saveUsername()}>
                  Save username
                </Button>
              </div>
            )}
            <ToastOnMessage message={auditError} variant="error" />
            {teacher && (
              <section className="rounded-lg border p-3">
                <h2 className="font-semibold">Linked teacher profile</h2>
                <p className="mb-0 mt-1 text-sm">
                  {teacher.name} · {teacher.designation || "No designation"}
                </p>
                <p className="mb-0 text-xs text-slate-600">
                  {teacher.email} {teacher.phone ? `· ${teacher.phone}` : ""}
                </p>
              </section>
            )}
            <section>
              <h2 className="font-semibold">Recent audit events</h2>
              {auditEvents.length ? (
                <ul className="mt-2 space-y-2">
                  {auditEvents.map((event) => (
                    <li
                      key={event.id}
                      className="rounded-lg border p-3 text-sm"
                    >
                      <strong>{event.action}</strong>
                      <span className="block text-xs text-slate-500">
                        {event.actorEmail} ·{" "}
                        {event.createdAt
                          ? formatSchoolDateTime(event.createdAt)
                          : "Time unavailable"}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-500">
                  {auditError
                    ? "Audit history is unavailable."
                    : "No recent events found."}
                </p>
              )}
            </section>
          </div>
        )}
      </Dialog>
      <Dialog
        open={Boolean(pendingConfirmation)}
        onClose={() => setPendingConfirmation(null)}
        title={pendingConfirmation?.title ?? "Confirm action"}
      >
        {pendingConfirmation && (
          <div className="space-y-4">
            <p className="text-sm text-slate-700">
              {pendingConfirmation.description}
            </p>
            {pendingConfirmation.requiredInput && (
              <FieldLabel className="block text-sm font-semibold">
                Type {pendingConfirmation.requiredInput}
                <input
                  autoComplete="off"
                  className="mt-1 block w-full rounded-lg border p-2 font-normal"
                  value={confirmationInput}
                  onChange={(event) => setConfirmationInput(event.target.value)}
                />
              </FieldLabel>
            )}
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                type="button"
                onClick={() => setPendingConfirmation(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                disabled={Boolean(
                  pendingConfirmation.requiredInput &&
                  confirmationInput !== pendingConfirmation.requiredInput,
                )}
                onClick={() => void confirmAction()}
              >
                {pendingConfirmation.confirmLabel}
              </Button>
            </div>
          </div>
        )}
      </Dialog>
    </section>
  );
}
