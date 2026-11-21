"use client";
import { ToastOnMessage } from "@/components/shared/ui/Toast/ToastProvider";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/shared/ui/Select";
import { Checkbox } from "@/components/shared/ui/Checkbox";
import {
  MultipleSelector,
  type Option,
} from "@/components/shared/ui/MultipleSelector";
import { FieldLabel } from "@/components/shared/form/Field";
import { SearchInput } from "@/components/shared/form/SearchInput";
import { DatePicker } from "@/components/shared/ui/DatePicker/DatePicker";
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
} from "@/lib/validation/admin";
import { zodFieldErrors } from "@/lib/validation/api-errors";
import {
  userCreateSchema,
  type UserAccountType,
} from "@/features/users/schema";
import { usernameSuggestions, usernameSchema } from "@/features/users/username";
import { FieldError } from "@/components/shared/form/FieldError";

type ManagedRole = {
  id: string;
  key: string;
  accountType: UserAccountType;
  isActive?: boolean;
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
  canManage = true,
}: {
  mode?: "all" | "roles" | "users";
  canManage?: boolean;
}) {
  const [roles, setRoles] = useState<ManagedRole[]>([]);
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [name, setName] = useState("");
  const [key, setKey] = useState("");
  const [description, setDescription] = useState("");
  const [permissions, setPermissions] = useState<AdminPermission[]>([]);
  const [restrictAssignedCreated, setRestrictAssignedCreated] = useState(false);
  const [originalRoleSnapshot, setOriginalRoleSnapshot] = useState(
    JSON.stringify({
      name: "",
      key: "",
      description: "",
      permissions: [],
      restrictAssignedCreated: false,
    }),
  );
  const [permissionSearch, setPermissionSearch] = useState("");
  const [uid, setUid] = useState("");
  const [newUserRoleIds, setNewUserRoleIds] = useState<string[]>([]);
  const [newUserName, setNewUserName] = useState("");
  const [newUsername, setNewUsername] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserPhone, setNewUserPhone] = useState("");
  const [newAccountType, setNewAccountType] =
    useState<UserAccountType>("admin");
  const [newTeacherId, setNewTeacherId] = useState("");
  const [newDepartment, setNewDepartment] = useState("");
  const [newDesignationId, setNewDesignationId] = useState("");
  const [newEmployeeId, setNewEmployeeId] = useState("");
  const [newJoiningDate, setNewJoiningDate] = useState("");
  const [newStatus, setNewStatus] = useState<"active" | "inactive">("active");
  const [requirePasswordChange, setRequirePasswordChange] = useState(true);
  const [usernameTouched, setUsernameTouched] = useState(false);
  const [usernameState, setUsernameState] = useState<
    "idle" | "checking" | "available" | "taken" | "invalid"
  >("idle");
  const [usernameMessage, setUsernameMessage] = useState("");
  const [usernameAlternatives, setUsernameAlternatives] = useState<string[]>(
    [],
  );
  const [designations, setDesignations] = useState<
    { id: string; name: string }[]
  >([]);
  const [teacherOptions, setTeacherOptions] = useState<
    { id: string; name: string }[]
  >([]);
  const [accountSearch, setAccountSearch] = useState("");
  const [accountMatches, setAccountMatches] = useState<
    { uid: string; fullName: string; email: string; username: string }[]
  >([]);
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
  const [showRoleList, setShowRoleList] = useState(false);
  const [expandedModules, setExpandedModules] = useState<
    Record<string, boolean>
  >(() =>
    Object.fromEntries(
      [...new Set(ADMIN_PERMISSION_CATALOG.map((item) => item.module))].map(
        (module) => [module, true],
      ),
    ),
  );
  const currentRoleSnapshot = JSON.stringify({
    name,
    key,
    description,
    permissions,
    restrictAssignedCreated,
  });

  useEffect(() => {
    if (mode !== "roles" || currentRoleSnapshot === originalRoleSnapshot)
      return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [currentRoleSnapshot, mode, originalRoleSnapshot]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await api<RoleData>(
        mode === "roles"
          ? "/api/admin/roles?definitions=1"
          : "/api/admin/roles",
      );
      const options =
        mode === "roles"
          ? { designations: [], teachers: [] }
          : await api<{
              designations: { id: string; name: string }[];
              teachers: { id: string; name: string }[];
            }>("/api/admin/users?options=1");
      const resultUsers = result.users ?? [];
      setRoles(result.roles);
      setUsers(resultUsers);
      setDesignations(options.designations ?? []);
      setTeacherOptions(options.teachers ?? []);
      setPendingRoles(
        Object.fromEntries(
          resultUsers.map((user) => [user.uid, user.roleIds ?? []]),
        ),
      );
      setPendingExtras(
        Object.fromEntries(
          resultUsers.map((user) => [user.uid, user.extraPermissions ?? []]),
        ),
      );
      setPendingDenied(
        Object.fromEntries(
          resultUsers.map((user) => [user.uid, user.deniedPermissions ?? []]),
        ),
      );
      setPendingActive(
        Object.fromEntries(
          resultUsers.map((user) => [user.uid, user.isActive !== false]),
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
  }, [mode]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!newUsername) {
      setUsernameState("idle");
      setUsernameAlternatives([]);
      return;
    }
    const parsed = usernameSchema.safeParse(newUsername);
    if (!parsed.success) {
      setUsernameState("invalid");
      setUsernameMessage(
        parsed.error.issues[0]?.message ?? "Enter a valid username.",
      );
      return;
    }
    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setUsernameState("checking");
      setUsernameMessage("");
      try {
        const response = await fetch(
          `/api/admin/users/username-check?u=${encodeURIComponent(parsed.data)}`,
          { signal: controller.signal, cache: "no-store" },
        );
        const result = (await response.json()) as {
          state: "available" | "taken" | "invalid";
          message?: string;
          suggestions?: string[];
        };
        setUsernameState(result.state);
        setUsernameMessage(result.message ?? "");
        setUsernameAlternatives(result.suggestions ?? []);
      } catch (cause) {
        if (!(cause instanceof DOMException && cause.name === "AbortError")) {
          setUsernameState("invalid");
          setUsernameMessage("Username availability could not be checked.");
        }
      }
    }, 400);
    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [newUsername]);

  function resetRoleForm() {
    setSelectedId("");
    setName("");
    setKey("");
    setDescription("");
    setPermissions([]);
    setRestrictAssignedCreated(false);
    setOriginalRoleSnapshot(
      JSON.stringify({
        name: "",
        key: "",
        description: "",
        permissions: [],
        restrictAssignedCreated: false,
      }),
    );
    setPermissionSearch("");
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
    setOriginalRoleSnapshot(
      JSON.stringify({
        name: role.name,
        key: role.key,
        description: role.description,
        permissions: role.permissions,
        restrictAssignedCreated: role.restrictAssignedCreated === true,
      }),
    );
    setError("");
    setNotice("");
  }

  function duplicateRole(role: ManagedRole) {
    setSelectedId("");
    setName(`${role.name} Copy`);
    setKey(`${role.key}_copy`);
    setDescription(role.description);
    setPermissions([...role.permissions]);
    setRestrictAssignedCreated(role.restrictAssignedCreated === true);
    setOriginalRoleSnapshot(
      JSON.stringify({
        name: "",
        key: "",
        description: "",
        permissions: [],
        restrictAssignedCreated: false,
      }),
    );
    setError("");
    setNotice("");
    setShowRoleList(false);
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

  function setAllModulesExpanded(expanded: boolean) {
    setExpandedModules(
      Object.fromEntries(
        [...new Set(ADMIN_PERMISSION_CATALOG.map((item) => item.module))].map(
          (module) => [module, expanded],
        ),
      ),
    );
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
    if (
      usernameState === "checking" ||
      usernameState === "taken" ||
      usernameState === "invalid"
    ) {
      setFieldErrors({
        username: usernameMessage || "Choose an available username.",
      });
      setError("Check the highlighted administrator fields.");
      return;
    }
    const common = {
      fullName: newUserName,
      username: newUsername,
      email: newUserEmail,
      phone: newUserPhone,
      roleIds: createUserRoleIds,
      status: newStatus,
      designationId: newDesignationId || undefined,
      employeeId: newEmployeeId || undefined,
      joiningDate: newJoiningDate || undefined,
      mustChangePassword: requirePasswordChange,
    };
    const userInput =
      newAccountType === "teacher"
        ? {
            ...common,
            accountType: "teacher" as const,
            teacherId: newTeacherId,
          }
        : newAccountType === "staff"
          ? {
              ...common,
              accountType: "staff" as const,
              department: newDepartment,
            }
          : { ...common, accountType: "admin" as const };
    const parsed = userCreateSchema.safeParse(userInput);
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
        `Account created for ${newUsername} (${newUserEmail}). A password setup invitation was sent by email.`,
      );
      setNewUserPhone("");
      setNewAccountType("admin");
      setNewDesignationId("");
      setNewEmployeeId("");
      setNewJoiningDate("");
      setNewTeacherId("");
      setNewDepartment("");
      setNewStatus("active");
      setRequirePasswordChange(true);
      setUsernameTouched(false);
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
    if (username !== user.username) {
      const validation = usernameSchema.safeParse(username);
      if (!validation.success) {
        setFieldErrors({
          username:
            validation.error.issues[0]?.message ?? "Choose a valid username.",
        });
        setError("Check the highlighted identity fields.");
        return;
      }
    }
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
      {mode === "roles" && (
        <header className="flex flex-wrap items-start justify-between gap-4 py-1">
          <div className="flex items-start gap-4">
            <span className="mt-1 h-14 w-1.5 rounded-full bg-orange-600" />
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-[#111b3b]">
                Roles &amp; Permissions
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Create, edit and manage user roles to control access and
                permissions across the school system.
              </p>
            </div>
          </div>
          {canManage && (
            <Button
              variant="custom"
              type="button"
              onClick={resetRoleForm}
              className="rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-orange-700"
            >
              + Add New Role
            </Button>
          )}
        </header>
      )}
      <div className="rounded-2xl border border-orange-200 bg-orange-50 p-4 text-sm leading-6 text-orange-950">
        {mode === "users"
          ? "Create an administrator account and send a secure password setup invitation, or assign roles to an existing Firebase account."
          : "Manage role definitions and access. A role can manage only the sections selected below. Superadmin access cannot be granted from this screen."}
      </div>
      <ToastOnMessage message={error} variant="error" />
      <ToastOnMessage message={notice} variant="success" />

      <div
        className={`grid items-start gap-6 ${mode === "all" ? "xl:grid-cols-[minmax(0,1fr)_minmax(340px,.8fr)]" : "xl:grid-cols-1"}`}
      >
        {mode === "roles" && !canManage && (
          <section className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4">
            <h2 className="text-lg font-bold">Role definitions</h2>
            {roles.map((role) => (
              <article key={role.id} className="rounded-lg border p-3">
                <strong>{role.name}</strong>
                <p className="mb-1 text-sm text-slate-600">
                  {role.description || "No description"}
                </p>
                <p className="mb-0 text-xs text-slate-500">
                  {role.permissions.length} permissions
                </p>
              </article>
            ))}
          </section>
        )}
        {mode !== "users" && (mode !== "roles" || canManage) && (
          <section
            className={`space-y-5 rounded-2xl border border-orange-200 bg-white p-4 sm:p-5 ${mode === "roles" ? "xl:col-span-1" : ""}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-[#111b3b]">
                  Role Details
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Enter the basic information for the user role.
                </p>
              </div>
              <Button
                variant="custom"
                type="button"
                onClick={() => setShowRoleList((current) => !current)}
                className="rounded-lg border border-orange-300 px-3 py-2 text-sm font-semibold text-orange-700 hover:bg-orange-50"
              >
                {showRoleList ? "Hide Roles" : "View Roles"}
              </Button>
            </div>

            {showRoleList && roles.length > 0 && (
              <div className="flex flex-wrap gap-2 rounded-xl border border-orange-100 bg-orange-50/40 p-3">
                {roles.map((role) => (
                  <div key={role.id} className="flex items-center gap-1">
                    <Button
                      variant="custom"
                      type="button"
                      onClick={() => editRole(role)}
                      aria-pressed={selectedId === role.id}
                      className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${selectedId === role.id ? "border-orange-600 bg-orange-600 text-white" : "border-orange-200 bg-white text-slate-700 hover:bg-orange-50"}`}
                    >
                      {role.name}
                      {role.isSystem ? " (built in)" : ""}
                    </Button>
                    {role.key !== "super_admin" && (
                      <Button
                        variant="custom"
                        type="button"
                        onClick={() => duplicateRole(role)}
                        className="rounded-full border border-slate-200 px-2 py-1.5 text-xs font-semibold text-slate-600"
                        aria-label={`Duplicate ${role.name}`}
                      >
                        Duplicate
                      </Button>
                    )}
                  </div>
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
              <div className="grid gap-4 md:grid-cols-2">
                <FormField
                  label="Role name"
                  htmlFor="name"
                  required
                  error={fieldErrors.name}
                >
                  <Input
                    id="name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="e.g. Principal, Teacher"
                    className={inputClassName}
                  />
                </FormField>
                <FormField
                  label="Role slug"
                  htmlFor="key"
                  required
                  error={fieldErrors.key}
                >
                  <Input
                    id="key"
                    value={key}
                    onChange={(event) => setKey(event.target.value)}
                    placeholder="e.g. principal, teacher"
                    className={inputClassName}
                    disabled={Boolean(selectedRole)}
                  />
                </FormField>
              </div>
              <FormField
                label="Description"
                htmlFor="description"
                error={fieldErrors.description}
              >
                <Textarea
                  id="description"
                  rows={2}
                  maxLength={240}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Describe the purpose and access scope of this role…"
                  className={`${inputClassName} min-h-20 resize-y`}
                />
                <span className="mt-1 block text-right text-xs text-slate-500">
                  {description.length} / 240
                </span>
              </FormField>
              <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm">
                <p className="font-bold text-[#111b3b]">
                  Select the permissions to grant to this role.
                </p>
                <p className="text-xs text-slate-700">
                  Permissions are grouped by modules. Enable only the access
                  this role requires. You can update these anytime later.
                </p>
              </div>
              <section className="space-y-3 rounded-xl border border-orange-200 bg-white p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-[#111b3b]">
                      Quick Permissions{" "}
                      <span className="text-xs font-normal text-slate-500">
                        (Optional)
                      </span>
                    </h3>
                    <p className="text-xs text-slate-600">
                      Choose an existing role to copy its permissions, then
                      customize them below.
                    </p>
                  </div>
                  <Select
                    value=""
                    onChange={(event) =>
                      copyRolePermissions(event.target.value)
                    }
                    className={`${inputClassName} max-w-xs`}
                    aria-label="Choose a permission preset"
                  >
                    <option value="">Choose a preset…</option>
                    {roles
                      .filter(
                        (role) =>
                          role.id !== selectedId && role.key !== "super_admin",
                      )
                      .map((role) => (
                        <option key={role.id} value={role.id}>
                          {role.name}
                        </option>
                      ))}
                  </Select>
                </div>
                <div className="flex flex-wrap gap-2">
                  {roles
                    .filter(
                      (role) =>
                        role.id !== selectedId && role.key !== "super_admin",
                    )
                    .slice(0, 7)
                    .map((role) => (
                      <Button
                        key={role.id}
                        variant="custom"
                        type="button"
                        onClick={() => copyRolePermissions(role.id)}
                        className="rounded-lg border border-orange-200 bg-orange-50/50 px-3 py-1.5 text-xs font-semibold text-orange-800 hover:bg-orange-100"
                      >
                        {role.name}
                      </Button>
                    ))}
                </div>
              </section>
              <FieldLabel className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm">
                <Checkbox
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
              </FieldLabel>

              <div className="flex flex-wrap items-end justify-between gap-3">
                <SearchInput
                  className="min-w-[240px] flex-1"
                  label="Search permissions"
                  visibleLabel
                  value={permissionSearch}
                  onChange={setPermissionSearch}
                  debounceMs={0}
                  placeholder="Search by permission or action"
                />
                <FieldLabel className="inline-flex items-center gap-2 px-2 py-2 text-xs font-semibold">
                  <Checkbox
                    checked={ADMIN_PERMISSION_CATALOG.every((item) =>
                      permissions.includes(item.id),
                    )}
                    onChange={() =>
                      togglePermissionSet(
                        ADMIN_PERMISSION_CATALOG.map((item) => item.id),
                      )
                    }
                    className="accent-orange-600"
                  />
                  Select All
                </FieldLabel>
                <Button
                  variant="custom"
                  type="button"
                  onClick={() => setAllModulesExpanded(true)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold"
                >
                  Expand All
                </Button>
                <Button
                  variant="custom"
                  type="button"
                  onClick={() => setAllModulesExpanded(false)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold"
                >
                  Collapse All
                </Button>
              </div>
              {permissions.some(
                (permission) =>
                  permission === "users.manage" ||
                  permission === "roles.manage" ||
                  permission === "roles.assign" ||
                  permission === "masterData.roles.manage" ||
                  permission.endsWith(".delete"),
              ) && (
                <p
                  role="status"
                  className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950"
                >
                  This role includes sensitive access:{" "}
                  {permissions
                    .filter(
                      (permission) =>
                        permission === "users.manage" ||
                        permission === "roles.manage" ||
                        permission === "roles.assign" ||
                        permission === "masterData.roles.manage" ||
                        permission.endsWith(".delete"),
                    )
                    .join(", ")}
                  .
                </p>
              )}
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
                    <section
                      key={module}
                      className="overflow-hidden rounded-xl border border-orange-300"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 bg-orange-50/70 px-3 py-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedModules((current) => ({
                              ...current,
                              [module]: !current[module],
                            }))
                          }
                          aria-expanded={expandedModules[module] !== false}
                          className="text-left"
                        >
                          <span className="block text-sm font-bold text-[#111b3b]">
                            {module}
                          </span>
                          <span className="text-xs text-slate-600">
                            Manage {module.toLowerCase()} and related records.
                          </span>
                        </button>
                        <div className="flex items-center gap-3">
                          <span className="rounded-full bg-orange-100 px-2.5 py-1 text-xs font-bold text-orange-800">
                            {
                              ids.filter((id) => permissions.includes(id))
                                .length
                            }{" "}
                            selected / {ids.length}
                          </span>
                          <FieldLabel className="inline-flex items-center gap-2 text-xs font-semibold">
                            <Checkbox
                              checked={
                                ids.length > 0 &&
                                ids.every((id) => permissions.includes(id))
                              }
                              onChange={() => togglePermissionSet(ids)}
                              className="accent-orange-600"
                            />
                            Select all
                          </FieldLabel>
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedModules((current) => ({
                                ...current,
                                [module]: !current[module],
                              }))
                            }
                            aria-label={`${expandedModules[module] !== false ? "Collapse" : "Expand"} ${module}`}
                            className="px-1 font-bold text-orange-700"
                          >
                            {expandedModules[module] !== false ? "⌄" : "›"}
                          </button>
                        </div>
                      </div>
                      {expandedModules[module] !== false && (
                        <div className="grid gap-2 border-t border-orange-100 p-3 sm:grid-cols-2">
                          {items.map((item) => (
                            <FieldLabel
                              key={item.id}
                              className="flex cursor-pointer items-start gap-2 rounded-lg bg-background-secondary p-2"
                            >
                              <Checkbox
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
                            </FieldLabel>
                          ))}
                        </div>
                      )}
                    </section>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-orange-100 pt-4">
                <Button
                  variant="custom"
                  type="button"
                  disabled={saving}
                  onClick={resetRoleForm}
                  className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {selectedId ? "Cancel" : "Reset Form"}
                </Button>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="custom"
                    type="submit"
                    disabled={saving || selectedRole?.isSystem === true}
                    className="rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-700 disabled:opacity-60"
                  >
                    {saving
                      ? "Saving…"
                      : selectedId
                        ? "Save Role"
                        : "Create Role"}
                  </Button>
                  {selectedRole && (
                    <Button
                      variant="custom"
                      type="button"
                      disabled={saving || selectedRole.isSystem === true}
                      onClick={() => void deleteRole(selectedRole)}
                      className="rounded-lg border border-red-300 px-4 py-2.5 text-sm font-semibold text-red-700 disabled:opacity-60"
                    >
                      {selectedRole.isSystem ? "Built-in role" : "Delete role"}
                    </Button>
                  )}
                </div>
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
                htmlFor="fullName"
                required
                error={fieldErrors.fullName}
              >
                <Input
                  id="fullName"
                  value={newUserName}
                  onChange={(event) => {
                    const value = event.target.value;
                    setNewUserName(value);
                    if (!usernameTouched)
                      setNewUsername(usernameSuggestions(value)[0] ?? "");
                  }}
                  placeholder="Full name"
                  className={inputClassName}
                />
              </FormField>
              <FormField
                label="Username"
                htmlFor="username"
                required
                error={fieldErrors.username}
                hint="4–20 characters; lowercase letters, numbers, dots, underscores, and hyphens."
              >
                <Input
                  id="username"
                  autoComplete="username"
                  value={newUsername}
                  onChange={(event) => {
                    setUsernameTouched(true);
                    setNewUsername(event.target.value.toLowerCase());
                  }}
                  placeholder="e.g. ritesh.maurya"
                  className={inputClassName}
                />
              </FormField>
              {usernameState === "available" && (
                <p className="text-sm text-green-700" aria-live="polite">
                  Username is available.
                </p>
              )}
              {usernameState === "checking" && (
                <p className="text-sm text-slate-600" aria-live="polite">
                  Checking username…
                </p>
              )}
              {(usernameState === "invalid" || usernameState === "taken") && (
                <FieldError
                  message={
                    usernameState === "taken"
                      ? "This username is already taken."
                      : usernameMessage
                  }
                />
              )}
              {usernameState === "taken" && usernameAlternatives.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {usernameAlternatives.map((candidate) => (
                    <button
                      type="button"
                      key={candidate}
                      className="rounded-full border border-orange-300 px-3 py-1 text-sm text-orange-800"
                      onClick={() => {
                        setUsernameTouched(true);
                        setNewUsername(candidate);
                      }}
                    >
                      {candidate}
                    </button>
                  ))}
                </div>
              )}
              <FormField
                label="Email address"
                htmlFor="email"
                required
                error={fieldErrors.email}
              >
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={newUserEmail}
                  onChange={(event) => setNewUserEmail(event.target.value)}
                  placeholder="name@school.in"
                  className={inputClassName}
                />
              </FormField>
              <FormField
                label="Phone number"
                htmlFor="phone"
                required
                error={fieldErrors.phone}
                hint="Enter a 10-digit Indian mobile number, optionally prefixed with +91."
              >
                <Input
                  id="phone"
                  type="tel"
                  autoComplete="tel"
                  value={newUserPhone}
                  onChange={(event) =>
                    setNewUserPhone(
                      event.target.value.replace(/[^0-9+ -]/g, ""),
                    )
                  }
                  placeholder="9876543210"
                  className={inputClassName}
                />
              </FormField>
              <FieldLabel className="block text-sm font-semibold">
                Account type{" "}
                <Select
                  className={inputClassName}
                  value={newAccountType}
                  onChange={(event) => {
                    setNewAccountType(event.target.value as UserAccountType);
                    setCreateUserRoleIds([]);
                  }}
                >
                  <option value="admin">Admin</option>
                  <option value="teacher">Teacher</option>
                  <option value="staff">Staff</option>
                </Select>
              </FieldLabel>
              {newAccountType === "teacher" && (
                <FieldLabel className="block text-sm font-semibold">
                  Teacher profile <span className="text-red-600">*</span>
                  <Select
                    className={inputClassName}
                    value={newTeacherId}
                    onChange={(event) => setNewTeacherId(event.target.value)}
                  >
                    <option value="">Choose teacher</option>
                    {teacherOptions.map((teacher) => (
                      <option key={teacher.id} value={teacher.id}>
                        {teacher.name}
                      </option>
                    ))}
                  </Select>
                </FieldLabel>
              )}
              {newAccountType === "staff" && (
                <FormField
                  label="Department"
                  htmlFor="department"
                  required
                  error={fieldErrors.department}
                >
                  <Input
                    id="department"
                    value={newDepartment}
                    onChange={(event) => setNewDepartment(event.target.value)}
                    className={inputClassName}
                  />
                </FormField>
              )}
              <FieldLabel className="block text-sm font-semibold">
                Designation (optional)
                <Select
                  className={inputClassName}
                  value={newDesignationId}
                  onChange={(event) => setNewDesignationId(event.target.value)}
                >
                  <option value="">No designation</option>
                  {designations.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </Select>
              </FieldLabel>
              <FormField
                label="Employee ID (optional)"
                htmlFor="employeeId"
                error={fieldErrors.employeeId}
              >
                <Input
                  id="employeeId"
                  value={newEmployeeId}
                  onChange={(event) => setNewEmployeeId(event.target.value)}
                  className={inputClassName}
                />
              </FormField>
              <FormField
                label="Joining date (optional)"
                htmlFor="joiningDate"
                error={fieldErrors.joiningDate}
              >
                <DatePicker
                  id="joiningDate"
                  type="date"
                  value={newJoiningDate}
                  onChange={(event) => setNewJoiningDate(event.target.value)}
                  className={inputClassName}
                />
              </FormField>
              <FieldLabel className="block text-sm font-semibold">
                Status{" "}
                <Select
                  className={inputClassName}
                  value={newStatus}
                  onChange={(event) =>
                    setNewStatus(event.target.value as "active" | "inactive")
                  }
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </Select>
              </FieldLabel>
              <FieldLabel className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={requirePasswordChange}
                  onChange={(event) =>
                    setRequirePasswordChange(event.target.checked)
                  }
                />{" "}
                Require password change on first login
              </FieldLabel>
              <fieldset className="space-y-2">
                <legend className="text-sm font-semibold">
                  Roles <span className="text-red-600">*</span>
                </legend>
                {roles
                  .filter(
                    (role) =>
                      role.key !== "super_admin" &&
                      role.accountType === newAccountType &&
                      role.isActive !== false,
                  )
                  .map((role) => (
                    <FieldLabel key={role.id} className="flex gap-2 text-sm">
                      <Checkbox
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
                    </FieldLabel>
                  ))}
              </fieldset>
              {createUserRoleIds.length > 0 && (
                <div className="rounded-lg border border-orange-200 bg-orange-50 p-3 text-xs">
                  <strong>Role permissions</strong>
                  <p className="mb-1 mt-1">
                    {roles
                      .filter((role) => createUserRoleIds.includes(role.id))
                      .map((role) => role.name)
                      .join(", ")}
                  </p>
                  <p className="mb-0">
                    {[
                      ...new Set(
                        roles
                          .filter((role) => createUserRoleIds.includes(role.id))
                          .flatMap((role) => role.permissions),
                      ),
                    ].join(", ") || "No permissions assigned"}
                  </p>
                </div>
              )}
              <Button
                variant="custom"
                type="submit"
                disabled={
                  saving ||
                  !roles.length ||
                  usernameState === "checking" ||
                  usernameState === "taken" ||
                  usernameState === "invalid" ||
                  usernameState !== "available"
                }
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
                Find an account by email or username, or enter its Firebase UID.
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
                label="Search by email or username"
                htmlFor="accountSearch"
              >
                <SearchInput
                  id="accountSearch"
                  label="Search by email or username"
                  value={accountSearch}
                  onChange={async (value) => {
                    setAccountSearch(value);
                    if (value.trim().length < 3) {
                      setAccountMatches([]);
                      return;
                    }
                    try {
                      const response = await api<{
                        users: {
                          uid: string;
                          fullName: string;
                          email: string;
                          username: string;
                        }[];
                      }>(
                        `/api/admin/users?lookup=1&search=${encodeURIComponent(value)}`,
                      );
                      setAccountMatches(response.users);
                    } catch {
                      setAccountMatches([]);
                    }
                  }}
                  placeholder="Search email or username"
                  debounceMs={0}
                />
              </FormField>
              {accountMatches.length > 0 && (
                <div className="max-h-36 overflow-y-auto rounded-lg border border-border bg-white">
                  {accountMatches.map((account) => (
                    <button
                      type="button"
                      key={account.uid}
                      className="block w-full px-3 py-2 text-left text-sm hover:bg-orange-50"
                      onClick={() => {
                        setUid(account.uid);
                        setAccountSearch(
                          `${account.fullName} · ${account.email} · ${account.username}`,
                        );
                        setAccountMatches([]);
                      }}
                    >
                      {account.fullName} · {account.email} · {account.username}
                    </button>
                  ))}
                </div>
              )}
              <FormField
                label="Firebase user UID"
                htmlFor="uid"
                required
                error={fieldErrors.uid}
              >
                <Input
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
                <MultipleSelector
                  value={roles
                    .filter((role) => newUserRoleIds.includes(role.id))
                    .map(
                      (role): Option => ({ value: role.id, label: role.name }),
                    )}
                  defaultOptions={roles
                    .filter((role) => role.key !== "super_admin")
                    .map(
                      (role): Option => ({ value: role.id, label: role.name }),
                    )}
                  onChange={(selected) =>
                    setNewUserRoleIds(selected.map((option) => option.value))
                  }
                  placeholder="Select roles to assign..."
                  className="mt-1 bg-white"
                  inputProps={{
                    id: "newUserRoleId",
                    "aria-label": "Roles to assign",
                    "aria-required": true,
                    "aria-invalid": Boolean(fieldErrors.roleIds),
                    "aria-describedby": fieldErrors.roleIds
                      ? "newUserRoleId-error"
                      : undefined,
                  }}
                  emptyIndicator={
                    <p className="py-2 text-center text-sm text-text-muted">
                      No matching roles.
                    </p>
                  }
                />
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
                        <FieldLabel className="text-xs font-semibold">
                          Username
                          <Input
                            className="mt-1 w-full rounded border p-2"
                            value={pendingUsername[user.uid] ?? user.username}
                            onChange={(event) =>
                              setPendingUsername((current) => ({
                                ...current,
                                [user.uid]: event.target.value.toLowerCase(),
                              }))
                            }
                          />
                        </FieldLabel>
                        <FieldLabel className="text-xs font-semibold">
                          Email
                          <Input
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
                        </FieldLabel>
                        {(pendingEmail[user.uid] ?? user.email) !==
                          user.email && (
                          <FieldLabel className="text-xs font-semibold">
                            Email verification code
                            <Input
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
                          </FieldLabel>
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
                        <MultipleSelector
                          value={roles
                            .filter((role) =>
                              (pendingRoles[user.uid] ?? []).includes(role.id),
                            )
                            .map(
                              (role): Option => ({
                                value: role.id,
                                label: role.name,
                              }),
                            )}
                          defaultOptions={roles.map(
                            (role): Option => ({
                              value: role.id,
                              label: role.name,
                            }),
                          )}
                          onChange={(selected) =>
                            setPendingRoles((current) => ({
                              ...current,
                              [user.uid]: selected.map(
                                (option) => option.value,
                              ),
                            }))
                          }
                          placeholder="Select roles..."
                          className="min-w-0 flex-1 bg-white"
                          inputProps={{
                            "aria-label": `Roles for ${user.email || user.uid}`,
                          }}
                          emptyIndicator={
                            <p className="py-2 text-center text-sm text-text-muted">
                              No matching roles.
                            </p>
                          }
                        />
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
                        <div className="text-xs font-semibold">
                          <FieldLabel htmlFor={`extra-permissions-${user.uid}`}>
                            Grant extra permissions
                          </FieldLabel>
                          <MultipleSelector
                            value={ADMIN_PERMISSION_CATALOG.filter((item) =>
                              (pendingExtras[user.uid] ?? []).includes(item.id),
                            ).map(
                              (item): Option => ({
                                value: item.id,
                                label: item.label,
                              }),
                            )}
                            defaultOptions={ADMIN_PERMISSION_CATALOG.map(
                              (item): Option => ({
                                value: item.id,
                                label: item.label,
                              }),
                            )}
                            onChange={(selected) =>
                              setPendingExtras((current) => ({
                                ...current,
                                [user.uid]: selected.map(
                                  (option) => option.value as AdminPermission,
                                ),
                              }))
                            }
                            placeholder="Select extra permissions..."
                            className="mt-1 bg-white"
                            inputProps={{
                              id: `extra-permissions-${user.uid}`,
                              "aria-label": `Grant extra permissions for ${user.email || user.uid}`,
                            }}
                            emptyIndicator={
                              <p className="py-2 text-center text-sm text-text-muted">
                                No matching permissions.
                              </p>
                            }
                          />
                        </div>
                        <div className="text-xs font-semibold">
                          <FieldLabel
                            htmlFor={`denied-permissions-${user.uid}`}
                          >
                            Deny permissions
                          </FieldLabel>
                          <MultipleSelector
                            value={ADMIN_PERMISSION_CATALOG.filter((item) =>
                              (pendingDenied[user.uid] ?? []).includes(item.id),
                            ).map(
                              (item): Option => ({
                                value: item.id,
                                label: item.label,
                              }),
                            )}
                            defaultOptions={ADMIN_PERMISSION_CATALOG.map(
                              (item): Option => ({
                                value: item.id,
                                label: item.label,
                              }),
                            )}
                            onChange={(selected) =>
                              setPendingDenied((current) => ({
                                ...current,
                                [user.uid]: selected.map(
                                  (option) => option.value as AdminPermission,
                                ),
                              }))
                            }
                            placeholder="Select denied permissions..."
                            className="mt-1 bg-white"
                            inputProps={{
                              id: `denied-permissions-${user.uid}`,
                              "aria-label": `Deny permissions for ${user.email || user.uid}`,
                            }}
                            emptyIndicator={
                              <p className="py-2 text-center text-sm text-text-muted">
                                No matching permissions.
                              </p>
                            }
                          />
                        </div>
                        <FieldLabel className="flex items-center gap-2 text-sm">
                          <Checkbox
                            checked={pendingActive[user.uid] ?? true}
                            onChange={(event) =>
                              setPendingActive((current) => ({
                                ...current,
                                [user.uid]: event.target.checked,
                              }))
                            }
                          />
                          Account active
                        </FieldLabel>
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
