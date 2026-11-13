"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { SearchInput } from "@/components/shared/form/SearchInput";
import { FilterBar } from "@/components/shared/form/FilterBar";
import { FilterSelect } from "@/components/shared/form/FilterSelect";
import { DataTable, type DataTableColumn } from "@/components/shared/ui/DataTable/DataTable";
import { Pagination } from "@/components/shared/ui/Pagination";
import { StatusBadge } from "@/components/shared/ui/StatusBadge";

type UserRow = { id: string; uid: string; fullName: string; email: string; phone: string; username: string; accountType: "admin" | "teacher" | "staff"; roleIds: string[]; status: string; lastLoginAt: string; profileMissing?: boolean };
type RoleOption = { id: string; name: string };
const PAGE_SIZE = 10;

export function UsersDirectory() {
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
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const params = new URLSearchParams({ search, role, status, sort, direction, page: String(page), pageSize: String(PAGE_SIZE) });
      const [usersResponse, rolesResponse] = await Promise.all([fetch(`/api/admin/users?${params}`, { cache: "no-store" }), fetch("/api/admin/roles", { cache: "no-store" })]);
      const [usersData, rolesData] = await Promise.all([usersResponse.json() as Promise<{ users?: UserRow[]; total?: number; error?: string }>, rolesResponse.json() as Promise<{ roles?: RoleOption[]; error?: string }>]);
      if (!usersResponse.ok || !rolesResponse.ok) throw new Error(usersData.error ?? rolesData.error ?? "Users could not be loaded.");
      setRows((usersData.users ?? []).map((row) => ({ ...row, id: row.uid }))); setTotal(usersData.total ?? 0); setRoles(rolesData.roles ?? []);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Users could not be loaded."); }
    finally { setLoading(false); }
  }, [search, role, status, sort, direction, page]);
  useEffect(() => { void load(); }, [load]);
  function toggleSort(key: string) { if (sort === key) setDirection((value) => value === "asc" ? "desc" : "asc"); else { setSort(key); setDirection("asc"); } setPage(1); }
  const columns: DataTableColumn<UserRow>[] = [
    { key: "fullName", label: "Name", sortable: true, render: (row) => <span className="font-semibold">{row.fullName || "—"}{row.profileMissing && <span className="ml-2 rounded bg-amber-100 px-2 py-1 text-xs text-amber-900">Profile missing</span>}</span> },
    { key: "email", label: "Email", sortable: true },
    { key: "username", label: "Username", sortable: true },
    { key: "accountType", label: "Account type", sortable: true, render: (row) => <span className="capitalize">{row.accountType}</span> },
    { key: "roleIds", label: "Roles", render: (row) => row.roleIds.map((id) => roles.find((item) => item.id === id)?.name ?? id).join(", ") || "—" },
    { key: "lastLoginAt", label: "Last login", sortable: true, render: (row) => row.lastLoginAt ? new Date(row.lastLoginAt).toLocaleString() : "Never" },
    { key: "status", label: "Status", sortable: true, render: (row) => <StatusBadge tone={row.status === "active" ? "success" : row.status === "profile-missing" ? "warning" : "inactive"}>{row.status}</StatusBadge> },
  ];
  return <section className="space-y-5 rounded-2xl border border-orange-200 bg-white p-5 shadow-sm">
    <header className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-bold text-slate-900">Users</h1><p className="text-sm text-slate-600">Directory of user profiles and linked accounts.</p></div><Link href="/admin/add-user" className="btn btn-primary inline-flex items-center rounded-lg px-4 py-2">Add User</Link></header>
    <FilterBar><SearchInput label="Search users" placeholder="Name, email, phone or username" value={search} onChange={(value) => { setSearch(value); setPage(1); }} /><FilterSelect label="Role" value={role} onChange={(value) => { setRole(value); setPage(1); }} options={roles.map((item) => ({ value: item.id, label: item.name }))} allLabel="All roles" /><FilterSelect label="Status" value={status} onChange={(value) => { setStatus(value); setPage(1); }} options={[{ value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }, { value: "suspended", label: "Suspended" }, { value: "profile-missing", label: "Profile missing" }]} allLabel="All statuses" /></FilterBar>
    {error ? <p role="alert" className="py-10 text-center text-red-700">{error}</p> : <DataTable rows={rows} columns={columns} loading={loading} emptyTitle="No users found" emptyDescription="Try changing your search or filters." sortKey={sort} sortDirection={direction} onSort={toggleSort} />}
    <Pagination page={page} pageCount={Math.max(1, Math.ceil(total / PAGE_SIZE))} onPageChange={setPage} ariaLabel="Users pages" />
    <p className="text-sm text-slate-600">Showing {total ? (page - 1) * PAGE_SIZE + 1 : 0}–{Math.min(page * PAGE_SIZE, total)} of {total} users</p>
  </section>;
}
