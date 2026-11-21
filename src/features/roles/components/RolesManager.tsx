"use client";
import { ToastOnMessage } from "@/components/shared/ui/Toast/ToastProvider";

import { Select } from "@/components/shared/ui/Select";
import { Checkbox } from "@/components/shared/ui/Checkbox";
import { FieldLabel } from "@/components/shared/form/Field";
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
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/shared/ui/Button";
import { Dialog } from "@/components/shared/ui/Dialog";
import { SearchInput } from "@/components/shared/form/SearchInput";
import { StatusBadge } from "@/components/shared/ui/StatusBadge";
import { useToast } from "@/components/shared/ui/Toast/ToastProvider";
import { PERMISSION_CATALOG } from "@/lib/permissions";
import {
  roleCreateSchema,
  type ManagedRole,
  type RoleInput,
} from "@/features/roles/schema";

const blank: RoleInput = {
  name: "",
  key: "",
  description: "",
  accountType: "admin",
  isActive: true,
  permissions: [],
  restrictAssignedCreated: false,
};
const systemKeys = new Set([
  "super_admin",
  "admin",
  "principal",
  "admissions_officer",
  "front_office",
  "academic_coordinator",
  "hr_manager",
  "content_editor",
  "teacher",
  "data_privacy_officer",
]);

export function RolesManager({ canManage }: { canManage: boolean }) {
  const { toast } = useToast();
  const [roles, setRoles] = useState<ManagedRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<ManagedRole | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<ManagedRole | null>(null);
  const [draft, setDraft] = useState<RoleInput>(blank);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const load = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/roles?definitions=1", {
        cache: "no-store",
      });
      if (!response.ok) throw new Error("Could not load roles.");
      const data = (await response.json()) as { roles: ManagedRole[] };
      setRoles(data.roles);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not load roles.",
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void load();
  }, []);
  const groups = useMemo(
    () =>
      PERMISSION_CATALOG.reduce<Record<string, typeof PERMISSION_CATALOG>>(
        (all, permission) => {
          const key = permission.module;
          all[key] = [...(all[key] ?? []), permission];
          return all;
        },
        {},
      ),
    [],
  );
  const filtered = roles.filter(
    (role) =>
      (status === "all" || (status === "active") === role.isActive) &&
      `${role.name} ${role.key} ${role.description}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  const pageSize = 10;
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const slug = (name: string) =>
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_|_$/g, "");
  const open = (role?: ManagedRole) => {
    setEditing(role ?? null);
    setDraft(
      role
        ? {
            name: role.name,
            key: role.key,
            description: role.description,
            accountType: role.accountType,
            isActive: role.isActive,
            permissions: role.permissions,
            restrictAssignedCreated: role.restrictAssignedCreated,
          }
        : { ...blank },
    );
    setDialogOpen(true);
    setError("");
  };
  const save = async () => {
    const parsed = roleCreateSchema.safeParse(draft);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the role details.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/admin/roles", {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          editing ? { id: editing.id, ...parsed.data } : parsed.data,
        ),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not save role.");
      toast(editing ? "Role updated." : "Role created.");
      setDialogOpen(false);
      setEditing(null);
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save role.");
    } finally {
      setSaving(false);
    }
  };
  const remove = async () => {
    if (!pendingDelete) return;
    const response = await fetch("/api/admin/roles", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: pendingDelete.id }),
    });
    const data = (await response.json()) as { error?: string };
    if (!response.ok) toast(data.error ?? "Could not delete role.", "error");
    else {
      toast("Role deleted.");
      await load();
    }
    setPendingDelete(null);
  };
  const toggle = async (role: ManagedRole) => {
    const response = await fetch("/api/admin/roles", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: role.id,
        name: role.name,
        key: role.key,
        description: role.description,
        accountType: role.accountType,
        isActive: !role.isActive,
        permissions: role.permissions,
        restrictAssignedCreated: role.restrictAssignedCreated,
      }),
    });
    const data = (await response.json()) as { error?: string };
    if (!response.ok) toast(data.error ?? "Could not update role.", "error");
    else await load();
  };
  return (
    <section className="space-y-5 rounded-2xl border border-orange-200 bg-white p-5 shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Roles</h1>
          <p className="text-sm text-slate-600">
            Create roles and manage access by module.
          </p>
        </div>
        {canManage && <Button onClick={() => open()}>Add Role</Button>}
      </header>
      <div className="flex flex-wrap gap-3">
        <SearchInput
          label="Search roles"
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Search roles..."
        />
        <Select
          aria-label="Filter role status"
          className="rounded-lg border p-2"
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </Select>
      </div>
      {loading ? (
        <p className="py-10 text-center">Loading roles…</p>
      ) : error && !roles.length ? (
        <>
          <ToastOnMessage
            message={error}
            title="Roles unavailable"
            description="We could not load roles. Try refreshing the page."
          />
          <p className="py-10 text-center text-slate-600">
            Roles are temporarily unavailable.
          </p>
        </>
      ) : filtered.length === 0 ? (
        <p className="py-10 text-center text-slate-600">No roles found.</p>
      ) : (
        <div className="overflow-x-auto">
          <Table className="w-full text-left text-sm">
            <TableHeader className="bg-orange-50">
              <TableRow>
                {[
                  "Role",
                  "Account type",
                  "Permissions",
                  "Assigned users",
                  "Status",
                  "Actions",
                ].map((item) => (
                  <TableHead key={item} className="p-3">
                    {item}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered
                .slice((page - 1) * pageSize, page * pageSize)
                .map((role) => (
                  <TableRow key={role.id} className="border-b">
                    <TableCell className="p-3 font-semibold">
                      {role.name}
                      {systemKeys.has(role.key) && (
                        <span className="ml-2 rounded-full bg-orange-100 px-2 py-1 text-xs text-orange-800">
                          System
                        </span>
                      )}
                      <div className="text-xs text-slate-500">{role.key}</div>
                    </TableCell>
                    <TableCell className="p-3 capitalize">
                      {role.accountType}
                    </TableCell>
                    <TableCell className="p-3">
                      {role.permissions.length}
                    </TableCell>
                    <TableCell className="p-3">{role.userCount}</TableCell>
                    <TableCell className="p-3">
                      <StatusBadge tone={role.isActive ? "active" : "inactive"}>
                        {role.isActive ? "Active" : "Inactive"}
                      </StatusBadge>
                    </TableCell>
                    <TableCell className="p-3">
                      <div className="flex gap-2">
                        {canManage && role.key !== "super_admin" && (
                          <>
                            <Button
                              variant="secondary"
                              onClick={() => open(role)}
                            >
                              Edit
                            </Button>
                            <Button
                              variant="secondary"
                              onClick={() => void toggle(role)}
                            >
                              {role.isActive ? "Deactivate" : "Activate"}
                            </Button>
                            {!systemKeys.has(role.key) && (
                              <Button
                                variant="outline"
                                disabled={role.userCount > 0}
                                onClick={() => setPendingDelete(role)}
                              >
                                Delete
                              </Button>
                            )}
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </div>
      )}
      <footer className="flex justify-between text-sm">
        <span>
          Showing {filtered.length ? (page - 1) * pageSize + 1 : 0}–
          {Math.min(page * pageSize, filtered.length)} of {filtered.length}{" "}
          roles
        </span>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </Button>
          <span className="p-2">
            {page} / {pages}
          </span>
          <Button
            variant="secondary"
            disabled={page >= pages}
            onClick={() => setPage(page + 1)}
          >
            Next
          </Button>
        </div>
      </footer>
      <Dialog
        open={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        title="Delete role"
      >
        <div className="space-y-4 p-5">
          <p>Delete {pendingDelete?.name}? This cannot be undone.</p>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setPendingDelete(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              disabled={!pendingDelete || pendingDelete.userCount > 0}
              onClick={() => void remove()}
            >
              Delete Role
            </Button>
          </div>
        </div>
      </Dialog>
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title={editing ? "Edit Role" : "Add Role"}
      >
        <div className="max-h-[75vh] space-y-4 overflow-y-auto p-1">
          <FieldLabel className="block text-sm font-semibold">
            Role name <span className="text-red-600">*</span>
            <input
              className="mt-1 w-full rounded-lg border p-2"
              value={draft.name}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  name: event.target.value,
                  key: editing ? draft.key : slug(event.target.value),
                })
              }
            />
          </FieldLabel>
          <FieldLabel className="block text-sm font-semibold">
            Role key
            <input
              className="mt-1 w-full rounded-lg border p-2"
              value={draft.key}
              readOnly={!!editing}
              onChange={(event) =>
                setDraft({ ...draft, key: event.target.value })
              }
            />
          </FieldLabel>
          <FieldLabel className="block text-sm font-semibold">
            Account type <span className="text-red-600">*</span>
            <Select
              className="mt-1 w-full rounded-lg border p-2"
              value={draft.accountType}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  accountType: event.target.value as RoleInput["accountType"],
                })
              }
            >
              <option value="admin">Admin</option>
              <option value="teacher">Teacher</option>
              <option value="staff">Staff</option>
            </Select>
          </FieldLabel>
          <FieldLabel className="block text-sm font-semibold">
            Description
            <textarea
              className="mt-1 w-full rounded-lg border p-2"
              value={draft.description}
              onChange={(event) =>
                setDraft({ ...draft, description: event.target.value })
              }
            />
          </FieldLabel>
          <FieldLabel className="flex items-center gap-2 text-sm">
            <Checkbox
              checked={draft.isActive}
              onChange={(event) =>
                setDraft({ ...draft, isActive: event.target.checked })
              }
            />{" "}
            Active
          </FieldLabel>
          {draft.key === "super_admin" ? (
            <p className="rounded bg-amber-50 p-3">
              Super Admin permissions are locked.
            </p>
          ) : (
            <div className="space-y-3">
              {Object.entries(groups).map(([module, permissions]) => (
                <fieldset key={module} className="rounded-lg border p-3">
                  <legend className="font-semibold">{module}</legend>
                  <FieldLabel className="mr-3">
                    <Checkbox
                      checked={permissions.every((permission) =>
                        draft.permissions.includes(permission.id),
                      )}
                      onChange={(event) =>
                        setDraft({
                          ...draft,
                          permissions: event.target.checked
                            ? [
                                ...new Set([
                                  ...draft.permissions,
                                  ...permissions.map(
                                    (permission) => permission.id,
                                  ),
                                ]),
                              ]
                            : draft.permissions.filter(
                                (key) =>
                                  !permissions.some(
                                    (permission) => permission.id === key,
                                  ),
                              ),
                        })
                      }
                    />{" "}
                    Select all
                  </FieldLabel>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {permissions.map((permission) => (
                      <FieldLabel key={permission.id} className="text-sm">
                        <Checkbox
                          checked={draft.permissions.includes(permission.id)}
                          onChange={(event) =>
                            setDraft({
                              ...draft,
                              permissions: event.target.checked
                                ? [...draft.permissions, permission.id]
                                : draft.permissions.filter(
                                    (key) => key !== permission.id,
                                  ),
                            })
                          }
                        />{" "}
                        {permission.label}
                      </FieldLabel>
                    ))}
                  </div>
                </fieldset>
              ))}
            </div>
          )}
          <ToastOnMessage message={error} variant="error" />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button disabled={saving || !canManage} onClick={() => void save()}>
              {saving ? "Saving…" : "Save Role"}
            </Button>
          </div>
        </div>
      </Dialog>
    </section>
  );
}
