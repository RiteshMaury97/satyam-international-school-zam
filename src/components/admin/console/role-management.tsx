"use client";

import { Button } from "@/components/shared/ui/Button";

import { useCallback, useEffect, useState } from "react";
import {
  ADMIN_PERMISSION_CATALOG,
  type AdminPermission,
} from "@/lib/admin-permissions";
import { api, ApiRequestError } from "./shared";
import { FormField, inputClassName } from "@/components/shared/form/FormField";
import { FormErrorSummary } from "@/components/shared/form/FormErrorSummary";
import { adminRoleAssignmentSchema, adminRoleInputSchema, adminUserCreateSchema } from "@/lib/validation/admin";
import { zodFieldErrors } from "@/lib/validation/api-errors";

type ManagedRole = {
  id: string;
  name: string;
  description: string;
  permissions: AdminPermission[];
};

type ManagedUser = {
  uid: string;
  email: string;
  displayName: string;
  disabled: boolean;
  superadmin: boolean;
  roleId: string | null;
};

type RoleData = { roles: ManagedRole[]; users: ManagedUser[] };

export function RoleManagementPanel() {
  const [roles, setRoles] = useState<ManagedRole[]>([]);
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [permissions, setPermissions] = useState<AdminPermission[]>([]);
  const [uid, setUid] = useState("");
  const [newUserRoleId, setNewUserRoleId] = useState("");
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [createUserRoleId, setCreateUserRoleId] = useState("");
  const [pendingRoles, setPendingRoles] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await api<RoleData>("/api/admin/roles");
      setRoles(result.roles);
      setUsers(result.users);
      setPendingRoles(
        Object.fromEntries(
          result.users.map((user) => [user.uid, user.roleId ?? ""]),
        ),
      );
    } catch (cause) {
      if (cause instanceof ApiRequestError) setFieldErrors(cause.errors);
      setError(
        cause instanceof Error
          ? cause.message
          : "Role data could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function resetRoleForm() {
    setSelectedId("");
    setName("");
    setDescription("");
    setPermissions([]);
    setError("");
    setNotice("");
  }

  const selectedRole = roles.find((role) => role.id === selectedId);

  function editRole(role: ManagedRole) {
    setSelectedId(role.id);
    setName(role.name);
    setDescription(role.description);
    setPermissions(role.permissions);
    setError("");
    setNotice("");
  }

  function togglePermission(permission: AdminPermission) {
    setPermissions((current) =>
      current.includes(permission)
        ? current.filter((item) => item !== permission)
        : [...current, permission],
    );
  }

  async function saveRole(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    const roleData = { name, description, permissions };
    const parsed = adminRoleInputSchema.safeParse(roleData);
    if (!parsed.success) {
      const nextErrors = zodFieldErrors(parsed.error);
      setFieldErrors(nextErrors);
      const first = Object.keys(nextErrors)[0];
      if (first) document.getElementById(first)?.focus();
      setError("Check the highlighted role fields.");
      return;
    }
    setFieldErrors({});
    setSaving(true);
    try {
      await api("/api/admin/roles", {
        method: selectedId ? "PUT" : "POST",
        body: JSON.stringify({
          id: selectedId || undefined,
          ...parsed.data,
        }),
      });
      const message = selectedId ? "Role updated." : "Role created.";
      resetRoleForm();
      await load();
      setNotice(message);
    } catch (cause) {
      if (cause instanceof ApiRequestError) setFieldErrors(cause.errors);
      setError(
        cause instanceof Error ? cause.message : "Role could not be saved.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteRole(role: ManagedRole) {
    if (
      // eslint-disable-next-line no-alert -- confirm before permanently deleting a role.
      !window.confirm(`Delete the “${role.name}” role? This cannot be undone.`)
    )
      return;
    setError("");
    setNotice("");
    try {
      await api(`/api/admin/roles?id=${encodeURIComponent(role.id)}`, {
        method: "DELETE",
      });
      if (selectedId === role.id) resetRoleForm();
      setNotice("Role deleted.");
      await load();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Role could not be deleted.",
      );
    }
  }

  async function assignRole(targetUid: string, roleId: string | null) {
    setError("");
    setNotice("");
    const parsed = adminRoleAssignmentSchema.safeParse({ uid: targetUid, roleId });
    if (!parsed.success) {
      const nextErrors = zodFieldErrors(parsed.error);
      setFieldErrors(nextErrors);
      const first = Object.keys(nextErrors)[0];
      if (first) document.getElementById(first)?.focus();
      setError("Check the highlighted assignment fields.");
      return;
    }
    setFieldErrors({});
    setSaving(true);
    try {
      await api("/api/admin/roles/assign", {
        method: "POST",
        body: JSON.stringify(parsed.data),
      });
      setUid("");
      setNotice(
        "Access updated. New administrators must sign in to start using the portal; role power changes are enforced immediately.",
      );
      await load();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Access could not be updated.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function createAdministrator(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(""); setNotice("");
    const parsed = adminUserCreateSchema.safeParse({ displayName: newUserName, email: newUserEmail, roleId: createUserRoleId });
    if (!parsed.success) {
      const nextErrors = zodFieldErrors(parsed.error);
      setFieldErrors(nextErrors);
      const first = Object.keys(nextErrors)[0];
      if (first) document.getElementById(first)?.focus();
      setError("Check the highlighted administrator fields.");
      return;
    }
    setFieldErrors({}); setSaving(true);
    try {
      await api("/api/admin/users", { method: "POST", body: JSON.stringify(parsed.data) });
      setNewUserName(""); setNewUserEmail(""); setCreateUserRoleId("");
      setNotice("Administrator account created. A password setup invitation was sent by email.");
      await load();
    } catch (cause) { if (cause instanceof ApiRequestError) setFieldErrors(cause.errors); setError(cause instanceof Error ? cause.message : "Administrator account could not be created."); }
    finally { setSaving(false); }
  }

  if (loading && roles.length === 0 && users.length === 0) {
    return (
      <p className="rounded-xl border border-border bg-white p-5 text-sm text-text-muted">
        Loading roles and administrator accounts…
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-orange-200 bg-orange-50 p-4 text-sm leading-6 text-orange-950">
        Superadmins can create roles and assign powers. A role can manage only
        the sections selected below. Superadmin access cannot be granted from
        this screen. Existing administrators without a role keep legacy full
        access until assigned a role.
      </div>
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-status-danger bg-status-danger-bg p-4 text-sm text-status-danger"
        >
          {error}
        </p>
      )}
      {notice && (
        <p
          role="status"
          className="rounded-xl border border-status-success bg-status-success-bg p-4 text-sm text-status-success"
        >
          {notice}
        </p>
      )}

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(340px,.8fr)]">
        <section className="space-y-5 rounded-2xl border border-border bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-text-primary">
                Role powers
              </h2>
              <p className="mt-1 text-sm text-text-muted">
                Select the admin sections this role can use.
              </p>
            </div>
            <Button variant="custom"
              type="button"
              onClick={resetRoleForm}
              className="rounded-lg border border-border px-3 py-2 text-sm font-semibold hover:bg-background-secondary"
            >
              New role
            </Button>
          </div>

          {roles.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {roles.map((role) => (
                <Button variant="custom"
                  key={role.id}
                  type="button"
                  onClick={() => editRole(role)}
                  aria-pressed={selectedId === role.id}
                  className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${selectedId === role.id ? "border-brand-deep bg-brand-deep text-white" : "border-border bg-white text-text-secondary hover:bg-background-secondary"}`}
                >
                  {role.name}
                </Button>
              ))}
            </div>
          )}

          <form noValidate onSubmit={saveRole} className="space-y-4">
            <FormErrorSummary errors={Object.entries(fieldErrors).map(([id, message]) => ({ id, label: id, message }))} />
            <FormField label="Role name" htmlFor="name" required error={fieldErrors.name}><input id="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="For example, Content editor" className={inputClassName} /></FormField>
            <FormField label="Description" htmlFor="description" error={fieldErrors.description}><input id="description" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Describe what this role is responsible for" className={inputClassName} /></FormField>

            <fieldset className="grid gap-3 sm:grid-cols-2">
              <legend className="mb-2 text-sm font-semibold text-text-primary">
                Available powers
              </legend>
              {ADMIN_PERMISSION_CATALOG.map((item) => (
                <label
                  key={item.id}
                  className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-3 hover:bg-background-secondary"
                >
                  <input
                    type="checkbox"
                    checked={permissions.includes(item.id)}
                    onChange={() => togglePermission(item.id)}
                    className="mt-1 size-4 accent-orange-600"
                  />
                  <span>
                    <span className="block text-sm font-semibold text-text-primary">
                      {item.label}
                    </span>
                    <span className="mt-0.5 block text-xs leading-5 text-text-muted">
                      {item.description}
                    </span>
                  </span>
                </label>
              ))}
            </fieldset>

            <div className="flex flex-wrap gap-2">
              <Button variant="custom"
                type="submit"
                disabled={saving}
                className="rounded-lg bg-brand-deep px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
              >
                {saving ? "Saving…" : selectedId ? "Save role" : "Create role"}
              </Button>
              {selectedRole && (
                <Button variant="custom"
                  type="button"
                  disabled={saving}
                  onClick={() => void deleteRole(selectedRole)}
                  className="rounded-lg border border-status-danger px-4 py-2.5 text-sm font-semibold text-status-danger disabled:opacity-60"
                >
                  Delete role
                </Button>
              )}
            </div>
          </form>
        </section>

        <section className="space-y-5 rounded-2xl border border-border bg-white p-5 sm:p-6">
          <div>
            <h2 className="text-xl font-semibold text-text-primary">
              Add an administrator
            </h2>
            <p className="mt-1 text-sm text-text-muted">
              Create an account and email a secure password setup invitation.
            </p>
          </div>

          <form noValidate onSubmit={createAdministrator} className="space-y-3 rounded-xl bg-background-secondary p-4">
            <FormErrorSummary errors={Object.entries(fieldErrors).map(([id, message]) => ({ id, label: id, message }))} />
            <FormField label="Full name" htmlFor="displayName" required error={fieldErrors.displayName}><input id="displayName" value={newUserName} onChange={(event) => setNewUserName(event.target.value)} placeholder="Administrator name" className={inputClassName} /></FormField>
            <FormField label="Email address" htmlFor="email" required error={fieldErrors.email}><input id="email" type="email" value={newUserEmail} onChange={(event) => setNewUserEmail(event.target.value)} placeholder="name@school.in" className={inputClassName} /></FormField>
            <FormField label="Role" htmlFor="createUserRoleId" required error={fieldErrors.roleId}><select id="createUserRoleId" value={createUserRoleId} onChange={(event) => setCreateUserRoleId(event.target.value)} className={inputClassName}><option value="">Choose a role</option>{roles.map((role) => <option key={role.id} value={role.id}>{role.name}</option>)}</select></FormField>
            <Button variant="custom" type="submit" disabled={saving || !roles.length} className="rounded-lg bg-brand-deep px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{saving ? "Creating…" : "Create & send invitation"}</Button>
          </form>

          <div className="border-t border-border pt-5">
            <h3 className="text-base font-semibold text-text-primary">Assign an existing account</h3>
            <p className="mt-1 text-sm text-text-muted">Assign a role to a Firebase user by UID.</p>
          </div>

          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              if (newUserRoleId) void assignRole(uid.trim(), newUserRoleId);
            }}
            className="space-y-3 rounded-xl bg-background-secondary p-4"
          >
            <FormErrorSummary errors={Object.entries(fieldErrors).map(([id, message]) => ({ id, label: id, message }))} />
            <FormField label="Firebase user UID" htmlFor="uid" required error={fieldErrors.uid}>
              <input id="uid" value={uid} onChange={(event) => setUid(event.target.value)} placeholder="Paste the user's UID" className={inputClassName} />
            </FormField>
            <FormField label="Role to assign" htmlFor="newUserRoleId" required error={fieldErrors.roleId}>
              <select id="newUserRoleId" value={newUserRoleId} onChange={(event) => setNewUserRoleId(event.target.value)} className={inputClassName}>
                <option value="">Choose a role</option>
                {roles.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.name}
                  </option>
                ))}
              </select>
            </FormField>
            <Button variant="custom"
              type="submit"
              disabled={saving || !uid.trim() || !newUserRoleId}
              className="rounded-lg bg-brand-deep px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
            >
              Assign role
            </Button>
          </form>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-text-primary">
              Current administrators
            </h3>
            {users.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border p-4 text-sm text-text-muted">
                No administrator accounts found yet.
              </p>
            ) : (
              users.map((user) => (
                <div
                  key={user.uid}
                  className="rounded-xl border border-border p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-text-primary">
                        {user.displayName || user.email || user.uid}
                      </p>
                      <p className="mt-1 break-all text-xs text-text-muted">
                        {user.email || user.uid}
                      </p>
                      {user.disabled && (
                        <p className="mt-1 text-xs font-semibold text-status-danger">
                          Account disabled
                        </p>
                      )}
                    </div>
                    {user.superadmin ? (
                      <span className="rounded-full bg-orange-100 px-2.5 py-1 text-xs font-bold text-orange-800">
                        Superadmin
                      </span>
                    ) : null}
                  </div>
                  {!user.superadmin && (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <select
                        aria-label={`Role for ${user.email || user.uid}`}
                        value={pendingRoles[user.uid] ?? ""}
                        onChange={(event) =>
                          setPendingRoles((current) => ({
                            ...current,
                            [user.uid]: event.target.value,
                          }))
                        }
                        className="min-w-0 flex-1 rounded-lg border border-border bg-white px-3 py-2 text-sm"
                      >
                        <option value="">Legacy full access</option>
                        {roles.map((role) => (
                          <option key={role.id} value={role.id}>
                            {role.name}
                          </option>
                        ))}
                      </select>
                      <Button variant="custom"
                        type="button"
                        disabled={
                          saving ||
                          (pendingRoles[user.uid] ?? "") === (user.roleId ?? "")
                        }
                        onClick={() =>
                          void assignRole(
                            user.uid,
                            pendingRoles[user.uid] || null,
                          )
                        }
                        className="rounded-lg border border-border px-3 py-2 text-xs font-semibold hover:bg-background-secondary disabled:opacity-50"
                      >
                        Save access
                      </Button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
