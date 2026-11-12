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
import {
  adminRoleAssignmentSchema,
  adminRoleInputSchema,
  adminRoleUpdateSchema,
  adminUserCreateSchema,
} from "@/lib/validation/admin";
import { zodFieldErrors } from "@/lib/validation/api-errors";

type ManagedRole = {
  id: string;
  key: string;
  isSystem?: boolean;
  name: string;
  description: string;
  permissions: AdminPermission[];
  restrictAssignedCreated: boolean;
};

type ManagedUser = {
  uid: string;
  username: string;
  email: string;
  displayName: string;
  disabled: boolean;
  superadmin: boolean;
  roleIds: string[];
  extraPermissions: AdminPermission[];
  deniedPermissions: AdminPermission[];
  isActive: boolean;
  effectivePermissions: AdminPermission[];
};

type RoleData = { roles: ManagedRole[]; users: ManagedUser[] };

export function RoleManagementPanel({
  mode = "all",
}: {
  mode?: "all" | "roles" | "users";
}) {
  const [roles, setRoles] = useState<ManagedRole[]>([]);
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [name, setName] = useState("");
  const [key, setKey] = useState("");
  const [description, setDescription] = useState("");
  const [permissions, setPermissions] = useState<AdminPermission[]>([]);
  const [restrictAssignedCreated, setRestrictAssignedCreated] = useState(false);
  const [permissionSearch, setPermissionSearch] = useState("");
  const [uid, setUid] = useState("");
  const [newUserRoleIds, setNewUserRoleIds] = useState<string[]>([]);
  const [newUserName, setNewUserName] = useState("");
  const [newUsername, setNewUsername] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [pendingUsername, setPendingUsername] = useState<
    Record<string, string>
  >({});
  const [pendingEmail, setPendingEmail] = useState<Record<string, string>>({});
  const [emailVerificationCode, setEmailVerificationCode] = useState<
    Record<string, string>
  >({});
  const [createUserRoleIds, setCreateUserRoleIds] = useState<string[]>([]);
  const [pendingRoles, setPendingRoles] = useState<Record<string, string[]>>(
    {},
  );
  const [pendingExtras, setPendingExtras] = useState<
    Record<string, AdminPermission[]>
  >({});
  const [pendingDenied, setPendingDenied] = useState<
    Record<string, AdminPermission[]>
  >({});
  const [pendingActive, setPendingActive] = useState<Record<string, boolean>>(
    {},
  );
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
          result.users.map((user) => [user.uid, user.roleIds ?? []]),
        ),
      );
      setPendingExtras(
        Object.fromEntries(
          result.users.map((user) => [user.uid, user.extraPermissions ?? []]),
        ),
      );
      setPendingDenied(
        Object.fromEntries(
          result.users.map((user) => [user.uid, user.deniedPermissions ?? []]),
        ),
      );
      setPendingActive(
        Object.fromEntries(
          result.users.map((user) => [user.uid, user.isActive !== false]),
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
    setKey("");
    setDescription("");
    setPermissions([]);
    setRestrictAssignedCreated(false);
    setError("");
    setNotice("");
  }

  const selectedRole = roles.find((role) => role.id === selectedId);

  function editRole(role: ManagedRole) {
    setSelectedId(role.id);
    setName(role.name);
    setKey(role.key);
    setDescription(role.description);
    setPermissions(role.permissions);
    setRestrictAssignedCreated(role.restrictAssignedCreated === true);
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

  function togglePermissionSet(ids: readonly AdminPermission[]) {
    setPermissions((current) => {
      const allSelected = ids.every((id) => current.includes(id));
      const next = new Set(current);
      ids.forEach((id) => (allSelected ? next.delete(id) : next.add(id)));
      return [...next];
    });
  }

  function copyRolePermissions(roleId: string) {
    const source = roles.find((role) => role.id === roleId);
    if (source) setPermissions([...source.permissions]);
  }

  async function saveRole(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    const roleData = selectedId
      ? {
          id: selectedId,
          name,
          description,
          permissions,
          restrictAssignedCreated,
        }
      : {
          key:
            key ||
            name
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "_")
              .replace(/^_|_$/g, ""),
          name,
          description,
          permissions,
          restrictAssignedCreated,
        };
    const parsed = selectedId
      ? adminRoleUpdateSchema.safeParse(roleData)
      : adminRoleInputSchema.safeParse(roleData);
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

  async function assignRole(
    targetUid: string,
    roleIds: string[],
    extraPermissions: AdminPermission[] = [],
    deniedPermissions: AdminPermission[] = [],
    isActive = true,
  ) {
    setError("");
    setNotice("");
    const parsed = adminRoleAssignmentSchema.safeParse({
      uid: targetUid,
      roleIds,
      extraPermissions,
      deniedPermissions,
      isActive,
    });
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
    setError("");
    setNotice("");
    const parsed = adminUserCreateSchema.safeParse({
      username: newUsername,
      displayName: newUserName,
      email: newUserEmail,
      roleIds: createUserRoleIds,
    });
    if (!parsed.success) {
      const nextErrors = zodFieldErrors(parsed.error);
      setFieldErrors(nextErrors);
      const first = Object.keys(nextErrors)[0];
      if (first) document.getElementById(first)?.focus();
      setError("Check the highlighted administrator fields.");
      return;
    }
    setFieldErrors({});
    setSaving(true);
    try {
      await api("/api/admin/users", {
        method: "POST",
        body: JSON.stringify(parsed.data),
      });
      setNewUserName("");
      setNewUsername("");
      setNewUserEmail("");
      setCreateUserRoleIds([]);
      setNotice(
        "Administrator account created. A password setup invitation was sent by email.",
      );
      await load();
    } catch (cause) {
      if (cause instanceof ApiRequestError) setFieldErrors(cause.errors);
      setError(
        cause instanceof Error
          ? cause.message
          : "Administrator account could not be created.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function saveIdentity(user: ManagedUser) {
    const username = pendingUsername[user.uid] ?? user.username;
    const email = pendingEmail[user.uid] ?? user.email;
    const code = emailVerificationCode[user.uid] ?? "";
    setError("");
    setNotice("");
    setSaving(true);
    try {
      if (email !== user.email && !code) {
        await api(
          `/api/admin/users/${encodeURIComponent(user.uid)}/email-verification`,
          { method: "POST", body: JSON.stringify({ email }) },
        );
        setNotice(
          `Verification code sent to ${email}. Enter it to confirm the email change.`,
        );
        return;
      }
      await api(`/api/admin/users/${encodeURIComponent(user.uid)}`, {
        method: "PATCH",
        body: JSON.stringify({
          ...(username !== user.username ? { username } : {}),
          ...(email !== user.email ? { email, emailCode: code } : {}),
        }),
      });
      setNotice(
        "Administrator details updated. Email changes require a new sign in.",
      );
      setEmailVerificationCode((current) => ({ ...current, [user.uid]: "" }));
      await load();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Administrator details could not be updated.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function sendResetLink(user: ManagedUser) {
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await api(
        `/api/admin/users/${encodeURIComponent(user.uid)}/reset-password`,
        { method: "POST" },
      );
      setNotice(`Password setup/reset email sent to ${user.email}.`);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Password reset email could not be sent.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function unlockUser(user: ManagedUser) {
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await api(`/api/admin/users/${encodeURIComponent(user.uid)}/unlock`, {
        method: "POST",
      });
      setNotice(`${user.username || user.email} was unlocked.`);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Account could not be unlocked.",
      );
    } finally {
      setSaving(false);
    }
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
        {mode === "users"
          ? "Create an administrator account and send a secure password setup invitation, or assign roles to an existing Firebase account."
          : "Superadmins can create roles and assign powers. A role can manage only the sections selected below. Superadmin access cannot be granted from this screen. Existing administrators without a role keep legacy full access until assigned a role."}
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

      <div
        className={`grid items-start gap-6 ${mode === "all" ? "xl:grid-cols-[minmax(0,1fr)_minmax(340px,.8fr)]" : "xl:grid-cols-1"}`}
      >
        {mode !== "users" && (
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
              <Button
                variant="custom"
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
                  <Button
                    variant="custom"
                    key={role.id}
                    type="button"
                    onClick={() => editRole(role)}
                    aria-pressed={selectedId === role.id}
                    className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${selectedId === role.id ? "border-brand-deep bg-brand-deep text-white" : "border-border bg-white text-text-secondary hover:bg-background-secondary"}`}
                  >
                    {role.name}
                    {role.isSystem ? " (built in)" : ""}
                  </Button>
                ))}
              </div>
            )}

            <form noValidate onSubmit={saveRole} className="space-y-4">
              <FormErrorSummary
                errors={Object.entries(fieldErrors).map(([id, message]) => ({
                  id,
                  label: id,
                  message,
                }))}
              />
              <FormField
                label="Username"
                htmlFor="username"
                required
                error={fieldErrors.username}
              >
                <input
                  id="username"
                  autoComplete="off"
                  value={newUsername}
                  onChange={(event) =>
                    setNewUsername(event.target.value.toLowerCase())
                  }
                  placeholder="name.surname"
                  className={inputClassName}
                />
              </FormField>
              <FormField
                label="Role name"
                htmlFor="name"
                required
                error={fieldErrors.name}
              >
                <input
                  id="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="For example, Content editor"
                  className={inputClassName}
                />
              </FormField>
              <FormField
                label="Role key"
                htmlFor="key"
                required
                error={fieldErrors.key}
              >
                <input
                  id="key"
                  value={key}
                  onChange={(event) => setKey(event.target.value)}
                  placeholder="content_editor"
                  className={inputClassName}
                  disabled={Boolean(selectedRole)}
                />
              </FormField>
              <FormField
                label="Description"
                htmlFor="description"
                error={fieldErrors.description}
              >
                <input
                  id="description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Describe what this role is responsible for"
                  className={inputClassName}
                />
              </FormField>
              <label className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm">
                <input
                  type="checkbox"
                  checked={restrictAssignedCreated}
                  onChange={(event) =>
                    setRestrictAssignedCreated(event.target.checked)
                  }
                  className="mt-1"
                />
                <span>
                  <span className="font-semibold">
                    Restrict class B work to assigned or created records
                  </span>
                  <span className="block text-xs text-slate-600">
                    When enabled, users in this role see only submissions and
                    career records assigned to them or created by them. Existing
                    role access remains module-wide by default.
                  </span>
                  {restrictAssignedCreated && (
                    <span className="mt-2 block font-semibold text-amber-900">
                      Records without createdBy or assignedToUid will be hidden
                      from restricted users until assignment metadata is
                      backfilled or assigned. All-scope users continue to see
                      unassigned records.
                    </span>
                  )}
                </span>
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-sm font-semibold">
                  Search permissions
                  <input
                    value={permissionSearch}
                    onChange={(event) =>
                      setPermissionSearch(event.target.value)
                    }
                    className={`${inputClassName} mt-1`}
                    placeholder="Search by permission or action"
                  />
                </label>
                <label className="text-sm font-semibold">
                  Copy from role
                  <select
                    value=""
                    onChange={(event) =>
                      copyRolePermissions(event.target.value)
                    }
                    className={`${inputClassName} mt-1`}
                  >
                    <option value="">Choose a role</option>
                    {roles
                      .filter((role) => role.id !== selectedId)
                      .map((role) => (
                        <option key={role.id} value={role.id}>
                          {role.name}
                        </option>
                      ))}
                  </select>
                </label>
              </div>
              <div
                className="flex flex-wrap gap-2"
                aria-label="Select permission action groups"
              >
                {[
                  ...new Set(
                    ADMIN_PERMISSION_CATALOG.map((item) => item.action),
                  ),
                ].map((action) => {
                  const actionPermissions = ADMIN_PERMISSION_CATALOG.filter(
                    (item) => item.action === action,
                  ).map((item) => item.id);
                  return (
                    <label
                      key={action}
                      className="rounded-lg border border-border px-2 py-1 text-xs"
                    >
                      <input
                        type="checkbox"
                        checked={
                          actionPermissions.length > 0 &&
                          actionPermissions.every((id) =>
                            permissions.includes(id),
                          )
                        }
                        onChange={() => togglePermissionSet(actionPermissions)}
                        className="mr-1 accent-orange-600"
                      />
                      All {action}
                    </label>
                  );
                })}
              </div>
              <div className="space-y-3">
                {Object.entries(
                  ADMIN_PERMISSION_CATALOG.reduce<
                    Record<string, typeof ADMIN_PERMISSION_CATALOG>
                  >((groups, item) => {
                    const matches =
                      !permissionSearch ||
                      `${item.id} ${item.label} ${item.description}`
                        .toLowerCase()
                        .includes(permissionSearch.toLowerCase());
                    if (matches) (groups[item.module] ??= []).push(item);
                    return groups;
                  }, {}),
                ).map(([module, items]) => {
                  const ids = items.map((item) => item.id);
                  return (
                    <fieldset
                      key={module}
                      className="rounded-xl border border-border p-3"
                    >
                      <legend className="px-1 text-sm font-bold text-text-primary">
                        {module}
                      </legend>
                      <label className="mb-2 inline-flex items-center gap-2 text-xs font-semibold">
                        <input
                          type="checkbox"
                          checked={ids.every((id) => permissions.includes(id))}
                          onChange={() => togglePermissionSet(ids)}
                          className="accent-orange-600"
                        />
                        Select all in {module}
                      </label>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {items.map((item) => (
                          <label
                            key={item.id}
                            className="flex cursor-pointer items-start gap-2 rounded-lg bg-background-secondary p-2"
                          >
                            <input
                              type="checkbox"
                              checked={permissions.includes(item.id)}
                              onChange={() => togglePermission(item.id)}
                              className="mt-1 accent-orange-600"
                            />
                            <span>
                              <span className="block text-xs font-semibold">
                                {item.action}
                              </span>
                              <span className="block text-[11px] text-text-muted">
                                {item.description}
                              </span>
                              {(item.id.endsWith(".all") ||
                                item.id === "workspace.viewAll" ||
                                item.id === "workspace.manageAll") && (
                                <span className="mt-1 block text-[11px] font-semibold text-amber-800">
                                  Lets this role see every user&apos;s data.
                                </span>
                              )}
                            </span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  variant="custom"
                  type="submit"
                  disabled={saving || selectedRole?.isSystem === true}
                  className="rounded-lg bg-brand-deep px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
                >
                  {saving
                    ? "Saving…"
                    : selectedId
                      ? "Save role"
                      : "Create role"}
                </Button>
                {selectedRole && (
                  <Button
                    variant="custom"
                    type="button"
                    disabled={saving || selectedRole.isSystem === true}
                    onClick={() => void deleteRole(selectedRole)}
                    className="rounded-lg border border-status-danger px-4 py-2.5 text-sm font-semibold text-status-danger disabled:opacity-60"
                  >
                    {selectedRole.isSystem ? "Built-in role" : "Delete role"}
                  </Button>
                )}
              </div>
            </form>
          </section>
        )}

        {mode !== "roles" && (
          <section className="space-y-5 rounded-2xl border border-border bg-white p-5 sm:p-6">
            <div>
              <h2 className="text-xl font-semibold text-text-primary">
                Add an administrator
              </h2>
              <p className="mt-1 text-sm text-text-muted">
                Create an account and email a secure password setup invitation.
              </p>
            </div>

            <form
              noValidate
              onSubmit={createAdministrator}
              className="space-y-3 rounded-xl bg-background-secondary p-4"
            >
              <FormErrorSummary
                errors={Object.entries(fieldErrors).map(([id, message]) => ({
                  id,
                  label: id,
                  message,
                }))}
              />
              <FormField
                label="Full name"
                htmlFor="displayName"
                required
                error={fieldErrors.displayName}
              >
                <input
                  id="displayName"
                  value={newUserName}
                  onChange={(event) => setNewUserName(event.target.value)}
                  placeholder="Administrator name"
                  className={inputClassName}
                />
              </FormField>
              <FormField
                label="Email address"
                htmlFor="email"
                required
                error={fieldErrors.email}
              >
                <input
                  id="email"
                  type="email"
                  value={newUserEmail}
                  onChange={(event) => setNewUserEmail(event.target.value)}
                  placeholder="name@school.in"
                  className={inputClassName}
                />
              </FormField>
              <fieldset className="space-y-2">
                <legend className="text-sm font-semibold">Roles</legend>
                {roles
                  .filter((role) => role.key !== "super_admin")
                  .map((role) => (
                    <label key={role.id} className="flex gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={createUserRoleIds.includes(role.id)}
                        onChange={() =>
                          setCreateUserRoleIds((current) =>
                            current.includes(role.id)
                              ? current.filter((id) => id !== role.id)
                              : [...current, role.id],
                          )
                        }
                      />
                      {role.name}
                    </label>
                  ))}
              </fieldset>
              <Button
                variant="custom"
                type="submit"
                disabled={saving || !roles.length}
                className="rounded-lg bg-brand-deep px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
              >
                {saving ? "Creating…" : "Create & send invitation"}
              </Button>
            </form>

            <div className="border-t border-border pt-5">
              <h3 className="text-base font-semibold text-text-primary">
                Assign an existing account
              </h3>
              <p className="mt-1 text-sm text-text-muted">
                Assign a role to a Firebase user by UID.
              </p>
            </div>

            <form
              noValidate
              onSubmit={(event) => {
                event.preventDefault();
                if (newUserRoleIds.length)
                  void assignRole(uid.trim(), newUserRoleIds);
              }}
              className="space-y-3 rounded-xl bg-background-secondary p-4"
            >
              <FormErrorSummary
                errors={Object.entries(fieldErrors).map(([id, message]) => ({
                  id,
                  label: id,
                  message,
                }))}
              />
              <FormField
                label="Firebase user UID"
                htmlFor="uid"
                required
                error={fieldErrors.uid}
              >
                <input
                  id="uid"
                  value={uid}
                  onChange={(event) => setUid(event.target.value)}
                  placeholder="Paste the user's UID"
                  className={inputClassName}
                />
              </FormField>
              <FormField
                label="Roles to assign"
                htmlFor="newUserRoleId"
                required
                error={fieldErrors.roleIds}
              >
                <select
                  id="newUserRoleId"
                  multiple
                  value={newUserRoleIds}
                  onChange={(event) =>
                    setNewUserRoleIds(
                      Array.from(
                        event.target.selectedOptions,
                        (option) => option.value,
                      ),
                    )
                  }
                  className={inputClassName}
                >
                  {roles
                    .filter((role) => role.key !== "super_admin")
                    .map((role) => (
                      <option key={role.id} value={role.id}>
                        {role.name}
                      </option>
                    ))}
                </select>
              </FormField>
              <Button
                variant="custom"
                type="submit"
                disabled={saving || !uid.trim() || !newUserRoleIds.length}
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
                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        <label className="text-xs font-semibold">
                          Username
                          <input
                            className="mt-1 w-full rounded border p-2"
                            value={pendingUsername[user.uid] ?? user.username}
                            onChange={(event) =>
                              setPendingUsername((current) => ({
                                ...current,
                                [user.uid]: event.target.value.toLowerCase(),
                              }))
                            }
                          />
                        </label>
                        <label className="text-xs font-semibold">
                          Email
                          <input
                            type="email"
                            className="mt-1 w-full rounded border p-2"
                            value={pendingEmail[user.uid] ?? user.email}
                            onChange={(event) =>
                              setPendingEmail((current) => ({
                                ...current,
                                [user.uid]: event.target.value.toLowerCase(),
                              }))
                            }
                          />
                        </label>
                        {(pendingEmail[user.uid] ?? user.email) !==
                          user.email && (
                          <label className="text-xs font-semibold">
                            Email verification code
                            <input
                              inputMode="numeric"
                              maxLength={6}
                              className="mt-1 w-full rounded border p-2"
                              value={emailVerificationCode[user.uid] ?? ""}
                              onChange={(event) =>
                                setEmailVerificationCode((current) => ({
                                  ...current,
                                  [user.uid]: event.target.value
                                    .replace(/\D/g, "")
                                    .slice(0, 6),
                                }))
                              }
                            />
                          </label>
                        )}
                        <div className="flex flex-wrap items-end gap-2">
                          <Button
                            variant="custom"
                            type="button"
                            disabled={saving}
                            onClick={() => void saveIdentity(user)}
                            className="rounded-lg border px-3 py-2 text-xs font-semibold"
                          >
                            Save username/email
                          </Button>
                          <Button
                            variant="custom"
                            type="button"
                            disabled={saving}
                            onClick={() => void sendResetLink(user)}
                            className="rounded-lg border px-3 py-2 text-xs font-semibold"
                          >
                            Send password link
                          </Button>
                          <Button
                            variant="custom"
                            type="button"
                            disabled={saving}
                            onClick={() => void unlockUser(user)}
                            className="rounded-lg border px-3 py-2 text-xs font-semibold"
                          >
                            Unlock
                          </Button>
                        </div>
                      </div>
                    )}
                    {!user.superadmin && (
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <select
                          aria-label={`Role for ${user.email || user.uid}`}
                          multiple
                          value={pendingRoles[user.uid] ?? []}
                          onChange={(event) =>
                            setPendingRoles((current) => ({
                              ...current,
                              [user.uid]: Array.from(
                                event.target.selectedOptions,
                                (option) => option.value,
                              ),
                            }))
                          }
                          className="min-w-0 flex-1 rounded-lg border border-border bg-white px-3 py-2 text-sm"
                        >
                          {roles.map((role) => (
                            <option key={role.id} value={role.id}>
                              {role.name}
                            </option>
                          ))}
                        </select>
                        <Button
                          variant="custom"
                          type="button"
                          disabled={saving || false}
                          onClick={() =>
                            void assignRole(
                              user.uid,
                              pendingRoles[user.uid] ?? [],
                              pendingExtras[user.uid] ?? [],
                              pendingDenied[user.uid] ?? [],
                              pendingActive[user.uid] ?? true,
                            )
                          }
                          className="rounded-lg border border-border px-3 py-2 text-xs font-semibold hover:bg-background-secondary disabled:opacity-50"
                        >
                          Save access
                        </Button>
                      </div>
                    )}
                    {!user.superadmin && (
                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        <label className="text-xs font-semibold">
                          Grant extra permissions
                          <select
                            multiple
                            className="mt-1 min-h-28 w-full rounded border p-2"
                            value={pendingExtras[user.uid] ?? []}
                            onChange={(event) =>
                              setPendingExtras((current) => ({
                                ...current,
                                [user.uid]: Array.from(
                                  event.target.selectedOptions,
                                  (option) => option.value as AdminPermission,
                                ),
                              }))
                            }
                          >
                            {ADMIN_PERMISSION_CATALOG.map((item) => (
                              <option key={item.id} value={item.id}>
                                {item.label}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="text-xs font-semibold">
                          Deny permissions
                          <select
                            multiple
                            className="mt-1 min-h-28 w-full rounded border p-2"
                            value={pendingDenied[user.uid] ?? []}
                            onChange={(event) =>
                              setPendingDenied((current) => ({
                                ...current,
                                [user.uid]: Array.from(
                                  event.target.selectedOptions,
                                  (option) => option.value as AdminPermission,
                                ),
                              }))
                            }
                          >
                            {ADMIN_PERMISSION_CATALOG.map((item) => (
                              <option key={item.id} value={item.id}>
                                {item.label}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="flex items-center gap-2 text-sm">
                          <input
                            type="checkbox"
                            checked={pendingActive[user.uid] ?? true}
                            onChange={(event) =>
                              setPendingActive((current) => ({
                                ...current,
                                [user.uid]: event.target.checked,
                              }))
                            }
                          />
                          Account active
                        </label>
                      </div>
                    )}
                    <details className="mt-3 text-xs">
                      <summary className="cursor-pointer font-semibold">
                        Effective access (
                        {user.effectivePermissions?.length ?? 0} permissions)
                      </summary>
                      <ul className="mt-2 grid list-disc gap-x-4 gap-y-1 pl-5 sm:grid-cols-2">
                        {(user.effectivePermissions ?? []).map((permission) => (
                          <li key={permission}>
                            {ADMIN_PERMISSION_CATALOG.find(
                              (item) => item.id === permission,
                            )?.label ?? permission}
                          </li>
                        ))}
                      </ul>
                    </details>
                  </div>
                ))
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
