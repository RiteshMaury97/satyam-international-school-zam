"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/shared/ui/Button";
import { SearchInput } from "@/components/shared/form/SearchInput";

type UserRow = {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  username: string;
  accountType: "admin" | "teacher" | "staff";
  roleIds: string[];
  status: string;
  createdAt: string;
};
type RoleOption = { id: string; name: string };
export function UsersDirectory() {
  const [rows, setRows] = useState<UserRow[]>([]);
  const [roles, setRoles] = useState<RoleOption[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("all");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        search,
        role,
        status,
        page: String(page),
        pageSize: "10",
      });
      const [usersResponse, rolesResponse] = await Promise.all([
        fetch(`/api/admin/users?${params}`, { cache: "no-store" }),
        fetch("/api/admin/roles", { cache: "no-store" }),
      ]);
      const [usersData, rolesData] = await Promise.all([
        usersResponse.json() as Promise<{
          users?: UserRow[];
          total?: number;
          error?: string;
        }>,
        rolesResponse.json() as Promise<{
          roles?: RoleOption[];
          error?: string;
        }>,
      ]);
      if (!usersResponse.ok || !rolesResponse.ok)
        throw new Error(
          usersData.error ?? rolesData.error ?? "Users could not be loaded.",
        );
      setRows(usersData.users ?? []);
      setTotal(usersData.total ?? 0);
      setRoles(rolesData.roles ?? []);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Users could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, [search, role, status, page]);
  useEffect(() => {
    void load();
  }, [load]);
  const pageCount = Math.max(1, Math.ceil(total / 10));
  return (
    <section className="space-y-5 rounded-2xl border border-orange-200 bg-white p-5 shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Users</h1>
          <p className="text-sm text-slate-600">
            Manage user accounts and their assigned roles.
          </p>
        </div>
        <Link
          href="/admin/add-user"
          className="btn btn-primary inline-flex items-center rounded-lg px-4 py-2"
        >
          Add User
        </Link>
      </header>
      <div className="flex flex-wrap gap-3">
        <SearchInput
          label="Search users"
          placeholder="Name, email, phone or username"
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
        />
        <select
          className="rounded-lg border p-2"
          aria-label="Filter by role"
          value={role}
          onChange={(event) => {
            setRole(event.target.value);
            setPage(1);
          }}
        >
          <option value="all">All roles</option>
          {roles.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
        <select
          className="rounded-lg border p-2"
          aria-label="Filter by status"
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>
      {loading ? (
        <p role="status" className="py-10 text-center">
          Loading users…
        </p>
      ) : error ? (
        <p role="alert" className="py-10 text-center text-red-700">
          {error}
        </p>
      ) : rows.length === 0 ? (
        <p className="py-10 text-center text-slate-600">No users found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-orange-50">
              <tr>
                {[
                  "Name",
                  "Email",
                  "Username",
                  "Account type",
                  "Roles",
                  "Status",
                ].map((label) => (
                  <th key={label} className="p-3">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((item) => (
                <tr key={item.uid} className="border-b">
                  <td className="p-3 font-semibold">{item.fullName || "—"}</td>
                  <td className="p-3">{item.email}</td>
                  <td className="p-3">{item.username || "—"}</td>
                  <td className="p-3 capitalize">{item.accountType}</td>
                  <td className="p-3">
                    {item.roleIds
                      .map(
                        (id) =>
                          roles.find((candidate) => candidate.id === id)
                            ?.name ?? id,
                      )
                      .join(", ")}
                  </td>
                  <td className="p-3">
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-semibold ${item.status === "active" ? "bg-green-100 text-green-800" : "bg-slate-100 text-slate-700"}`}
                    >
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <footer className="flex items-center justify-between text-sm">
        <span>
          Showing {total ? (page - 1) * 10 + 1 : 0}–{Math.min(page * 10, total)}{" "}
          of {total} users
        </span>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </Button>
          <span>
            {page} / {pageCount}
          </span>
          <Button
            variant="secondary"
            disabled={page >= pageCount}
            onClick={() => setPage(page + 1)}
          >
            Next
          </Button>
        </div>
      </footer>
    </section>
  );
}
