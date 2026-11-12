"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  BookOpen,
  CalendarBlank,
  CheckCircle,
  Clock,
  EnvelopeSimple,
  FloppyDisk,
  House,
  IdentificationCard,
  MapPin,
  PencilSimple,
  ShieldCheck,
  Stack,
  User,
  UserCircle,
  UsersThree,
  XCircle,
} from "@phosphor-icons/react";
import { api } from "./console/shared";
import { StatusBadge } from "@/components/shared/ui/StatusBadge";
import { formatSchoolDate } from "@/lib/format/date";
import {
  ActiveAdminSessions,
  ChangeAdminPassword,
} from "@/components/admin/account-security-actions";
import { FormField, inputClassName } from "@/components/shared/form/FormField";
import { FormErrorSummary } from "@/components/shared/form/FormErrorSummary";
import { adminProfileUpdateSchema } from "@/lib/validation/admin";
import { zodFieldErrors } from "@/lib/validation/api-errors";
import { readValidationFailure } from "@/lib/validation/client-errors";

type Profile = {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  role: string;
  superadmin: boolean;
  createdAt: string;
  lastSignInAt: string;
  emailVerified: boolean;
  disabled: boolean;
  mfaEnabled: boolean;
  accessLevel: string;
  permissions: { id: string; label: string }[];
};
type ProfileTab = "overview" | "personal" | "security" | "roles" | "activity";
type AuditEntry = {
  id: string;
  actorEmail: string;
  action: string;
  target: string;
  details: Record<string, unknown>;
  createdAt: string;
};

const tabs: { id: ProfileTab; label: string; icon: typeof User }[] = [
  { id: "overview", label: "Overview", icon: House },
  { id: "personal", label: "Personal Details", icon: User },
  { id: "security", label: "Account & Security", icon: ShieldCheck },
  { id: "roles", label: "Roles & Permissions", icon: Stack },
  { id: "activity", label: "Activity Log", icon: Clock },
];

function dateLabel(value: string) {
  return (
    formatSchoolDate(value, { dateStyle: "medium", timeStyle: "short" }) ||
    "Not available"
  );
}

function BooleanStatusBadge({
  ok,
  yes,
  no,
}: {
  ok: boolean;
  yes: string;
  no: string;
}) {
  return (
    <StatusBadge tone={ok ? "active" : "inactive"}>
      <span
        className={`size-1.5 rounded-full ${ok ? "bg-green-600" : "bg-amber-600"}`}
      />
      {ok ? yes : no}
    </StatusBadge>
  );
}

function Panel({
  title,
  icon: Icon,
  action,
  children,
  className = "",
}: {
  title: string;
  icon: typeof User;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-2xl border border-[#f0ddd2] bg-white p-5 shadow-[0_6px_22px_-20px_rgba(37,43,78,.4)] sm:p-6 ${className}`}
    >
      <div className="mb-4 flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <h2 className="m-0 flex items-center gap-2.5 text-base font-extrabold text-[#142456]">
          <Icon size={21} weight="duotone" className="text-orange-600" />
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function AdminProfilePanel() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [photoURL, setPhotoURL] = useState("");
  const [activeTab, setActiveTab] = useState<ProfileTab>("overview");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [auditEntries, setAuditEntries] = useState<AuditEntry[]>([]);
  const [auditLoading, setAuditLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await api<Profile>("/api/admin/profile");
      setProfile(result);
      setDisplayName(result.displayName);
      setPhotoURL(result.photoURL);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Profile could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  useEffect(() => {
    if (activeTab !== "activity") return;
    setAuditLoading(true);
    void api<{ entries: AuditEntry[] }>("/api/admin/audit-log")
      .then((result) => setAuditEntries(result.entries))
      .catch(() => setAuditEntries([]))
      .finally(() => setAuditLoading(false));
  }, [activeTab]);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    const parsed = adminProfileUpdateSchema.safeParse({
      displayName,
      photoURL,
    });
    if (!parsed.success) {
      const nextErrors = zodFieldErrors(parsed.error);
      setFieldErrors(nextErrors);
      const first = Object.keys(nextErrors)[0];
      if (first) document.getElementById(first)?.focus();
      setError("Check the highlighted profile fields.");
      return;
    }
    setFieldErrors({});
    setSaving(true);
    try {
      const response = await fetch("/api/admin/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      if (!response.ok) {
        const failure = await readValidationFailure(response);
        setFieldErrors(failure.errors ?? {});
        throw new Error(failure.message);
      }
      setNotice("Your profile was updated.");
      await load();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Profile could not be saved.",
      );
    } finally {
      setSaving(false);
    }
  }

  const identity = (
    <div className="min-w-0">
      <div className="relative h-[108px] overflow-hidden rounded-t-2xl bg-slate-200">
        <Image
          src="/schoolbuilding/satyam-school-building.jpeg"
          alt="Satyam International School campus"
          fill
          sizes="(max-width: 768px) 100vw, 360px"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111e49]/50 to-transparent" />
      </div>
      <div className="relative px-5 pb-5">
        <div className="-mt-11 flex items-end justify-between">
          <span className="grid size-[88px] place-items-center overflow-hidden rounded-full border-4 border-white bg-orange-600 text-4xl font-extrabold text-white shadow-md">
            {profile?.photoURL ? (
              <Image
                src={profile.photoURL}
                alt="Profile photo"
                width={80}
                height={80}
                unoptimized
                className="size-full object-cover"
              />
            ) : (
              profile?.displayName?.[0]?.toUpperCase() || (
                <UserCircle size={56} weight="fill" />
              )
            )}
          </span>
          <BooleanStatusBadge
            ok={!profile?.disabled}
            yes="Active"
            no="Disabled"
          />
        </div>
        <h2 className="mb-0 mt-2 text-xl font-extrabold text-[#142456]">
          {profile?.displayName || "Administrator"}
        </h2>
        <span className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-orange-100 px-3 py-1.5 text-xs font-bold text-orange-900">
          <ShieldCheck size={15} weight="fill" />
          {profile?.role || "Administrator"}
        </span>
        <div className="mt-4 space-y-2.5 border-b border-slate-100 pb-4 text-sm text-slate-700">
          <p className="m-0 flex min-w-0 items-center gap-2.5">
            <EnvelopeSimple size={17} className="shrink-0 text-slate-500" />
            <span className="truncate">
              {profile?.email || "Email not available"}
            </span>
          </p>
          <p className="m-0 flex items-center gap-2.5">
            <MapPin size={17} className="shrink-0 text-slate-500" />
            <span>Zamania, Ghazipur (U.P.) – 232329</span>
          </p>
        </div>
        <div className="mt-4 space-y-2 text-xs text-slate-600">
          <p className="m-0 flex justify-between gap-2">
            <span className="inline-flex items-center gap-2">
              <CalendarBlank size={15} />
              Joined
            </span>
            <strong className="text-slate-800">
              {dateLabel(profile?.createdAt ?? "")}
            </strong>
          </p>
          <p className="m-0 flex justify-between gap-2">
            <span className="inline-flex items-center gap-2">
              <Clock size={15} />
              Last sign in
            </span>
            <strong className="text-right text-slate-800">
              {dateLabel(profile?.lastSignInAt ?? "")}
            </strong>
          </p>
        </div>
      </div>
    </div>
  );

  const accountRows = [
    ["Username", profile?.email || "Not available"],
    ["Role", profile?.role || "Administrator"],
    ["Access level", profile?.accessLevel || "No access assigned"],
    [
      "Account status",
      <BooleanStatusBadge
        key="status"
        ok={!profile?.disabled}
        yes="Active"
        no="Disabled"
      />,
    ],
    [
      "Email verification",
      <BooleanStatusBadge
        key="email"
        ok={Boolean(profile?.emailVerified)}
        yes="Verified"
        no="Unverified"
      />,
    ],
    [
      "Two-factor authentication",
      <BooleanStatusBadge
        key="mfa"
        ok={Boolean(profile?.mfaEnabled)}
        yes="Enabled"
        no="Not enabled"
      />,
    ],
  ] as const;

  return (
    <main className="mx-auto max-w-[1500px]">
      <nav
        aria-label="Breadcrumb"
        className="mb-4 flex items-center gap-2 text-xs text-slate-600"
      >
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 font-semibold text-orange-700 hover:text-orange-900"
        >
          <House size={15} />
          Home
        </Link>
        <span aria-hidden="true">›</span>
        <span aria-current="page" className="font-semibold text-[#142456]">
          My Profile
        </span>
      </nav>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-3">
          <User size={34} weight="duotone" className="text-orange-600" />
          <div>
            <h1 className="m-0 text-2xl font-extrabold tracking-tight sm:text-3xl">
              My Profile
            </h1>
            <p className="mb-0 mt-1 text-sm text-slate-600">
              View and manage your profile, account details, roles, and security
              settings.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setActiveTab("personal");
            setNotice("");
          }}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-orange-600 px-4 text-sm font-bold text-white shadow-sm transition hover:bg-orange-700"
        >
          <PencilSimple size={17} />
          Edit Profile
        </button>
      </div>

      <div
        role="tablist"
        aria-label="Profile sections"
        className="mt-6 flex gap-1 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm"
      >
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            id={`profile-tab-${id}`}
            role="tab"
            type="button"
            aria-selected={activeTab === id}
            aria-controls={`profile-panel-${id}`}
            onClick={() => {
              setActiveTab(id);
              setError("");
              setNotice("");
            }}
            className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-xl px-3 text-xs font-semibold transition sm:px-4 sm:text-sm ${activeTab === id ? "bg-orange-600 text-white shadow-sm" : "text-slate-700 hover:bg-orange-50 hover:text-orange-800"}`}
          >
            <Icon size={17} />
            {label}
          </button>
        ))}
      </div>

      {error && (
        <p
          role="alert"
          className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        >
          {error}
        </p>
      )}
      {notice && (
        <p
          role="status"
          className="mt-5 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-800"
        >
          {notice}
        </p>
      )}
      {loading ? (
        <div className="mt-6 rounded-2xl border border-orange-100 bg-white p-8 text-sm text-slate-500">
          Loading account details…
        </div>
      ) : (
        <div
          id={`profile-panel-${activeTab}`}
          role="tabpanel"
          aria-labelledby={`profile-tab-${activeTab}`}
          className="mt-6"
        >
          {activeTab === "overview" && (
            <div className="grid items-start gap-5 xl:grid-cols-[minmax(280px,.9fr)_minmax(0,1.1fr)_minmax(300px,1.1fr)]">
              <section className="overflow-hidden rounded-2xl border border-[#f0ddd2] bg-white shadow-sm">
                {identity}
              </section>
              <Panel title="Account Information" icon={IdentificationCard}>
                <dl className="m-0 divide-y divide-slate-100">
                  {accountRows.map(([label, value]) => (
                    <div
                      key={label}
                      className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3 py-3 text-sm first:pt-0 last:pb-0"
                    >
                      <dt className="text-slate-600">{label}</dt>
                      <dd className="m-0 min-w-0 break-words text-right font-semibold text-[#142456]">
                        {value}
                      </dd>
                    </div>
                  ))}
                  <div className="grid grid-cols-2 gap-3 py-3 text-sm">
                    <dt className="text-slate-600">Last sign in</dt>
                    <dd className="m-0 text-right font-semibold text-[#142456]">
                      {dateLabel(profile?.lastSignInAt ?? "")}
                    </dd>
                  </div>
                </dl>
              </Panel>
              <Panel
                title="Roles & Permissions"
                icon={BookOpen}
                action={
                  <button
                    onClick={() => setActiveTab("roles")}
                    className="text-xs font-bold text-orange-700 hover:text-orange-900"
                  >
                    View all <ArrowRight className="inline" size={14} />
                  </button>
                }
              >
                <p className="-mt-2 mb-3 text-xs text-slate-600">
                  Assigned role and enabled admin sections.
                </p>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-orange-100 px-3 py-1.5 text-xs font-bold text-orange-900">
                  <ShieldCheck size={15} weight="fill" />
                  {profile?.role || "Administrator"}
                </span>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {profile?.permissions.slice(0, 8).map((permission) => (
                    <span
                      key={permission.id}
                      className="flex items-center gap-2 rounded-lg bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-700"
                    >
                      <CheckCircle
                        size={16}
                        weight="fill"
                        className="shrink-0 text-green-600"
                      />
                      {permission.label}
                    </span>
                  ))}
                </div>
                {!profile?.permissions.length && (
                  <p className="mb-0 mt-3 text-sm text-slate-500">
                    No section permissions are assigned.
                  </p>
                )}
              </Panel>
              <Panel title="Quick Actions" icon={Bell}>
                <div className="space-y-2">
                  <button
                    onClick={() => setActiveTab("personal")}
                    className="flex w-full items-center justify-between rounded-lg border border-slate-200 px-3 py-2.5 text-left text-sm font-semibold text-[#142456] transition hover:border-orange-300 hover:bg-orange-50"
                  >
                    <span className="flex items-center gap-2">
                      <PencilSimple size={17} className="text-orange-600" />
                      Edit profile details
                    </span>
                    <ArrowRight size={16} />
                  </button>
                  <button
                    onClick={() => setActiveTab("security")}
                    className="flex w-full items-center justify-between rounded-lg border border-slate-200 px-3 py-2.5 text-left text-sm font-semibold text-[#142456] transition hover:border-orange-300 hover:bg-orange-50"
                  >
                    <span className="flex items-center gap-2">
                      <ShieldCheck size={17} className="text-orange-600" />
                      Review account security
                    </span>
                    <ArrowRight size={16} />
                  </button>
                  <Link
                    href="/admin/users"
                    className={`flex w-full items-center justify-between rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-semibold text-[#142456] transition hover:border-orange-300 hover:bg-orange-50 ${profile?.superadmin ? "" : "hidden"}`}
                  >
                    <span className="flex items-center gap-2">
                      <UsersThree size={17} className="text-orange-600" />
                      Manage users and roles
                    </span>
                    <ArrowUpRight size={16} />
                  </Link>
                </div>
              </Panel>
              <Panel title="Recent Activity" icon={Clock}>
                <ol className="m-0 list-none space-y-4 p-0">
                  <li className="flex items-start gap-3">
                    <span className="mt-1 size-2.5 rounded-full bg-green-600 ring-4 ring-green-50" />
                    <span>
                      <strong className="block text-sm text-[#142456]">
                        Last successful sign in
                      </strong>
                      <span className="text-xs text-slate-600">
                        {dateLabel(profile?.lastSignInAt ?? "")}
                      </span>
                    </span>
                  </li>
                </ol>
                <button
                  type="button"
                  onClick={() => setActiveTab("activity")}
                  className="mt-4 border-t border-slate-100 pt-3 text-left text-xs font-semibold text-orange-700 hover:text-orange-900"
                >
                  View administrator audit log →
                </button>
              </Panel>
              <Panel title="Security Status" icon={ShieldCheck}>
                <div className="space-y-3">
                  {[
                    {
                      label: "Two-factor authentication",
                      detail: "Multi-factor authentication status",
                      ok: Boolean(profile?.mfaEnabled),
                      yes: "Enabled",
                      no: "Not enabled",
                    },
                    {
                      label: "Email verification",
                      detail: "Administrator email address",
                      ok: Boolean(profile?.emailVerified),
                      yes: "Verified",
                      no: "Unverified",
                    },
                    {
                      label: "Account status",
                      detail: "Firebase account availability",
                      ok: !profile?.disabled,
                      yes: "Active",
                      no: "Disabled",
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center gap-3 border-b border-slate-100 pb-3 last:border-0 last:pb-0"
                    >
                      <span
                        className={
                          item.ok ? "text-green-600" : "text-amber-600"
                        }
                      >
                        {item.ok ? (
                          <CheckCircle size={23} weight="fill" />
                        ) : (
                          <XCircle size={23} weight="fill" />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <strong className="block text-sm text-[#142456]">
                          {item.label}
                        </strong>
                        <span className="text-xs text-slate-500">
                          {item.detail}
                        </span>
                      </span>
                      <BooleanStatusBadge
                        ok={item.ok}
                        yes={item.yes}
                        no={item.no}
                      />
                    </div>
                  ))}
                </div>
              </Panel>
            </div>
          )}

          {activeTab === "personal" && (
            <Panel title="Personal Details" icon={User} className="max-w-3xl">
              <form noValidate onSubmit={save} className="space-y-5">
                {profile?.photoURL && (
                  <div className="flex items-center gap-4">
                    <Image
                      src={profile.photoURL}
                      alt="Profile photo preview"
                      width={72}
                      height={72}
                      unoptimized
                      className="size-[72px] rounded-full object-cover"
                    />
                    <span className="text-sm text-slate-600">
                      Profile photo preview
                    </span>
                  </div>
                )}
                <FormErrorSummary
                  errors={Object.entries(fieldErrors).map(([id, message]) => ({
                    id,
                    label:
                      id === "displayName"
                        ? "Display name"
                        : "Profile photo URL",
                    message,
                  }))}
                />
                <FormField
                  label="Display name"
                  htmlFor="displayName"
                  required
                  error={fieldErrors.displayName}
                >
                  <input
                    id="displayName"
                    value={displayName}
                    onChange={(event) => setDisplayName(event.target.value)}
                    className={inputClassName}
                  />
                </FormField>
                <label className="block text-sm font-semibold text-slate-800">
                  Email address
                  <input
                    readOnly
                    value={profile?.email ?? ""}
                    className="mt-1.5 w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500"
                  />
                </label>
                <FormField
                  label="Profile photo URL (optional, HTTPS)"
                  htmlFor="photoURL"
                  error={fieldErrors.photoURL}
                >
                  <input
                    id="photoURL"
                    type="url"
                    value={photoURL}
                    onChange={(event) => setPhotoURL(event.target.value)}
                    placeholder="https://example.com/photo.jpg"
                    className={inputClassName}
                  />
                </FormField>
                {error && (
                  <p role="alert" className="text-sm text-red-700">
                    {error}
                  </p>
                )}
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
                  <p className="m-0 text-xs text-slate-500">
                    UID: <code>{profile?.uid}</code>
                  </p>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-orange-600 px-5 text-sm font-bold text-white transition hover:bg-orange-700 disabled:opacity-60"
                  >
                    <FloppyDisk size={18} />
                    {saving ? "Saving…" : "Save profile"}
                  </button>
                </div>
              </form>
            </Panel>
          )}

          {activeTab === "security" && (
            <div className="space-y-5">
              <div className="grid gap-5 lg:grid-cols-2">
                <Panel title="Account & Security" icon={ShieldCheck}>
                  <dl className="m-0 divide-y divide-slate-100">
                    {[
                      [
                        "Account status",
                        <BooleanStatusBadge
                          key="status"
                          ok={!profile?.disabled}
                          yes="Active"
                          no="Disabled"
                        />,
                      ],
                      [
                        "Email verified",
                        <BooleanStatusBadge
                          key="verified"
                          ok={Boolean(profile?.emailVerified)}
                          yes="Verified"
                          no="Unverified"
                        />,
                      ],
                      [
                        "Email OTP verification",
                        <BooleanStatusBadge
                          key="mfa"
                          ok
                          yes="Required at every sign in"
                          no="Not enabled"
                        />,
                      ],
                      ["Created", dateLabel(profile?.createdAt ?? "")],
                      ["Last sign in", dateLabel(profile?.lastSignInAt ?? "")],
                    ].map(([label, value]) => (
                      <div
                        key={String(label)}
                        className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                      >
                        <dt className="text-sm text-slate-600">{label}</dt>
                        <dd className="m-0 text-right text-sm font-semibold text-[#142456]">
                          {value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </Panel>
                <Panel title="Sign-in security" icon={ShieldCheck}>
                  <p className="m-0 text-sm leading-6 text-slate-600">
                    Each administrator sign-in requires a one-time code sent to
                    the account email. Passwords are managed by Firebase
                    Authentication.
                  </p>
                  <p className="mb-0 mt-4 rounded-xl bg-orange-50 p-4 text-xs leading-5 text-orange-950">
                    Never share password reset links or verification codes. The
                    school will not ask for your password.
                  </p>
                </Panel>
              </div>
              <ChangeAdminPassword email={profile?.email ?? ""} />
              <ActiveAdminSessions />
            </div>
          )}

          {activeTab === "roles" && (
            <div className="grid gap-5 lg:grid-cols-[minmax(250px,.7fr)_minmax(0,1.3fr)]">
              <Panel title="Assigned Role" icon={ShieldCheck}>
                <span className="inline-flex items-center gap-2 rounded-lg bg-orange-100 px-3 py-2 text-sm font-bold text-orange-900">
                  <ShieldCheck size={18} weight="fill" />
                  {profile?.role || "Administrator"}
                </span>
                <p className="mb-0 mt-4 text-sm text-slate-600">
                  {profile?.superadmin
                    ? "Superadmins have full access to all admin console sections."
                    : "Your role determines which sections and tools are available in the admin console."}
                </p>
                <p className="mb-0 mt-3 text-xs text-slate-500">
                  Access level:{" "}
                  <strong className="text-[#142456]">
                    {profile?.accessLevel}
                  </strong>
                </p>
              </Panel>
              <Panel title="Permission list" icon={Stack}>
                <div className="grid gap-2 sm:grid-cols-2">
                  {profile?.permissions.map((permission) => (
                    <div
                      key={permission.id}
                      className="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50 px-3 py-3 text-sm font-medium text-[#142456]"
                    >
                      <CheckCircle
                        size={18}
                        weight="fill"
                        className="shrink-0 text-green-600"
                      />
                      {permission.label}
                    </div>
                  ))}
                </div>
                {!profile?.permissions.length && (
                  <p className="mb-0 text-sm text-slate-500">
                    No permissions assigned. Contact a superadmin to request
                    access.
                  </p>
                )}
                {profile?.superadmin && (
                  <p className="mb-0 mt-4 text-xs text-slate-500">
                    All available permissions are enabled for this superadmin
                    account.
                  </p>
                )}
              </Panel>
            </div>
          )}

          {activeTab === "activity" && (
            <Panel title="Activity Log" icon={Clock} className="max-w-3xl">
              <p className="mt-0 text-sm text-slate-600">
                {profile?.superadmin
                  ? "Recent actions by all administrators."
                  : "Your recent account and content actions."}
              </p>
              {auditLoading ? (
                <p className="text-sm text-slate-500">Loading activity…</p>
              ) : auditEntries.length ? (
                <ol className="m-0 divide-y divide-slate-100 p-0">
                  {auditEntries.map((entry) => (
                    <li key={entry.id} className="list-none py-3 first:pt-0">
                      <div className="flex flex-wrap justify-between gap-2">
                        <strong className="text-sm capitalize text-[#142456]">
                          {entry.action.replaceAll(".", " ")}
                        </strong>
                        <time className="text-xs text-slate-500">
                          {dateLabel(entry.createdAt)}
                        </time>
                      </div>
                      {profile?.superadmin && (
                        <p className="mb-0 mt-1 text-xs font-semibold text-orange-800">
                          {entry.actorEmail || "Administrator"}
                        </p>
                      )}
                      <p className="mb-0 mt-1 break-all text-xs text-slate-600">
                        {entry.target}
                      </p>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mb-0 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                  No logged actions yet. New changes will appear here.
                </p>
              )}
            </Panel>
          )}
        </div>
      )}
    </main>
  );
}
