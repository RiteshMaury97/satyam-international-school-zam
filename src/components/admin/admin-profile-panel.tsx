"use client";
import {
  ArrowRight,
  ArrowUpRight,
  RefreshCw as ArrowsClockwise,
  Bell,
  BookOpen,
  CalendarDays as CalendarBlank,
  CircleCheck as CheckCircle,
  Clock,
  Mail as EnvelopeSimple,
  Save as FloppyDisk,
  House,
  Info,
  ContactRound as IdentificationCard,
  MapPin,
  Pencil as PencilSimple,
  ShieldCheck,
  Layers as Stack,
  User,
  UserCircle,
  UsersRound as UsersThree,
  CircleX as XCircle,
} from "lucide-react";
import { ToastOnMessage } from "@/components/shared/ui/Toast/ToastProvider";

import { Input } from "@/components/ui/input";
import { Select } from "@/components/shared/ui/Select";
import { FieldLabel } from "@/components/shared/form/Field";
import { SearchInput } from "@/components/shared/form/SearchInput";
import { DatePicker } from "@/components/shared/ui/DatePicker/DatePicker";
import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

import { api } from "./console/shared";
import { StatusBadge } from "@/components/shared/ui/StatusBadge";
import { formatSchoolDate } from "@/lib/format/date";
import {
  ActiveAdminSessions,
  ChangeAdminPassword,
} from "@/components/admin/account-security-actions";
import { FormField, inputClassName } from "@/components/shared/form/FormField";
import { FormErrorSummary } from "@/components/shared/form/FormErrorSummary";
import { profileUpdateSchema } from "@/features/profile/schema";
import { zodFieldErrors } from "@/lib/validation/api-errors";
import { readValidationFailure } from "@/lib/validation/client-errors";
import { ProfileAvatar } from "@/features/profile/components/ProfileAvatar";
import { ProfilePhotoUpload } from "@/features/profile/components/ProfilePhotoUpload";
import {
  PROFILE_TAB_IDS,
  type Profile,
  type ProfileTab,
} from "@/features/profile/types";

type AuditEntry = {
  id: string;
  action: string;
  targetType: string;
  category: string;
  summary: string;
  status?: string;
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
          <Icon size={21} className="text-orange-600" />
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
  const [draft, setDraft] = useState({
    displayName: "",
    phone: "",
    photoURL: "",
    gender: "",
    dateOfBirth: "",
    address: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
  });
  const [activeTab, setActiveTab] = useState<ProfileTab>("overview");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [auditEntries, setAuditEntries] = useState<AuditEntry[]>([]);
  const [auditLoading, setAuditLoading] = useState(false);
  const [permissionSearch, setPermissionSearch] = useState("");
  const [permissionModule, setPermissionModule] = useState("all");
  const [activityPage, setActivityPage] = useState(1);
  const [activityType, setActivityType] = useState("all");
  const [activityRange, setActivityRange] = useState("30");
  const [activeSessionCount, setActiveSessionCount] = useState(0);

  const hasChanges = Boolean(
    profile &&
    Object.keys(draft).some(
      (key) =>
        String(draft[key as keyof typeof draft]) !==
        String(profile[key as keyof typeof draft] ?? ""),
    ),
  );
  const changeTab = (next: ProfileTab) => {
    // eslint-disable-next-line no-alert -- confirm before discarding unsaved profile edits.
    if (
      activeTab === "personal" &&
      hasChanges &&
      !window.confirm("Discard your unsaved profile changes?")
    )
      return;
    setActiveTab(next);
    setError("");
    setNotice("");
    window.history.replaceState(
      null,
      "",
      next === "overview" ? "/admin/profile" : `/admin/profile?tab=${next}`,
    );
  };

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await api<Profile>("/api/admin/profile");
      setProfile(result);
      setDraft({
        displayName: result.displayName,
        phone: result.phone,
        photoURL: result.photoURL,
        gender: result.gender,
        dateOfBirth: result.dateOfBirth,
        address: result.address,
        emergencyContactName: result.emergencyContactName,
        emergencyContactPhone: result.emergencyContactPhone,
      });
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
    const current = new URLSearchParams(window.location.search).get(
      "tab",
    ) as ProfileTab | null;
    if (current && PROFILE_TAB_IDS.includes(current)) setActiveTab(current);
    const sync = () => {
      const tab = new URLSearchParams(window.location.search).get(
        "tab",
      ) as ProfileTab | null;
      setActiveTab(tab && PROFILE_TAB_IDS.includes(tab) ? tab : "overview");
    };
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  const loadActivity = useCallback(async () => {
    setAuditLoading(true);
    setError("");
    try {
      const result = await api<{ entries: AuditEntry[] }>(
        "/api/admin/audit-log",
      );
      setAuditEntries(result.entries);
    } catch {
      setError("Your activity could not be loaded. Try again.");
    } finally {
      setAuditLoading(false);
    }
  }, []);
  useEffect(() => {
    if (activeTab === "activity" || activeTab === "overview")
      void loadActivity();
  }, [activeTab, loadActivity]);
  useEffect(() => {
    void fetch("/api/admin/sessions", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { sessions?: unknown[] } | null) =>
        setActiveSessionCount(data?.sessions?.length ?? 0),
      )
      .catch(() => setActiveSessionCount(0));
  }, []);
  useEffect(() => {
    if (!hasChanges) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [hasChanges]);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    const parsed = profileUpdateSchema.safeParse(draft);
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
          src="/img/schoolbuilding/satyam-school-building.jpeg"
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
              <ProfileAvatar
                src={profile.photoURL}
                name={profile.displayName}
                size={80}
              />
            ) : (
              profile?.displayName?.[0]?.toUpperCase() || (
                <UserCircle size={56} />
              )
            )}
          </span>
          <BooleanStatusBadge
            ok={profile?.status === "Active"}
            yes="Active"
            no="Disabled"
          />
        </div>
        <h2 className="mb-0 mt-2 text-xl font-extrabold text-[#142456]">
          {profile?.displayName || "Administrator"}
        </h2>
        <span className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-orange-100 px-3 py-1.5 text-xs font-bold text-orange-900">
          <ShieldCheck size={15} />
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
    ["Username", profile?.username || "Not available"],
    ["Role", profile?.role || "Administrator"],
    ["Access level", profile?.accessLevel || "No access assigned"],
    [
      "Account status",
      <BooleanStatusBadge
        key="status"
        ok={profile?.status === "Active"}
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
  const rangeStart = Date.now() - Number(activityRange) * 86_400_000;
  const filteredAuditEntries = auditEntries.filter(
    (entry) =>
      (activityType === "all" ||
        entry.action.toLowerCase().includes(activityType) ||
        entry.category.toLowerCase().includes(activityType)) &&
      Date.parse(entry.createdAt) >= rangeStart,
  );
  const activityPageCount = Math.max(
    1,
    Math.ceil(filteredAuditEntries.length / 10),
  );
  const pageAuditEntries = filteredAuditEntries.slice(
    (activityPage - 1) * 10,
    activityPage * 10,
  );
  const completionFields = [
    draft.displayName,
    draft.phone,
    profile?.photoURL,
    draft.gender,
    draft.dateOfBirth,
    draft.address,
    draft.emergencyContactName,
    draft.emergencyContactPhone,
  ];
  const completion = Math.round(
    (completionFields.filter((value) => Boolean(value?.trim())).length /
      completionFields.length) *
      100,
  );
  const permissionModules = [
    ...new Set(
      (profile?.permissions ?? []).map(
        (permission) => permission.id.split(".")[0] || "Other",
      ),
    ),
  ].sort();
  const permissionGroups = (profile?.permissions ?? [])
    .filter((permission) => {
      const permissionArea = permission.id.split(".")[0] || "Other";
      return (
        (permissionModule === "all" || permissionModule === permissionArea) &&
        (permission.label
          .toLowerCase()
          .includes(permissionSearch.toLowerCase()) ||
          permission.id.toLowerCase().includes(permissionSearch.toLowerCase()))
      );
    })
    .reduce<Record<string, Profile["permissions"]>>((groups, permission) => {
      const group = permission.id.split(".")[0] || "Other";
      groups[group] = [...(groups[group] ?? []), permission];
      return groups;
    }, {});

  return (
    <main className="mx-auto w-full max-w-none">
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
        <Link href="/admin/profile" className="font-semibold text-orange-700">
          My Profile
        </Link>
        <span aria-hidden="true">›</span>
        <span aria-current="page" className="font-semibold text-[#142456]">
          {tabs.find((item) => item.id === activeTab)?.label ?? "Overview"}
        </span>
      </nav>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-3">
          <User size={34} className="text-orange-600" />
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
            changeTab("personal");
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
            aria-current={activeTab === id ? "page" : undefined}
            aria-controls={`profile-panel-${id}`}
            onClick={() => {
              changeTab(id);
            }}
            className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-xl px-3 text-xs font-semibold transition sm:px-4 sm:text-sm ${activeTab === id ? "bg-orange-600 text-white shadow-sm" : "text-slate-700 hover:bg-orange-50 hover:text-orange-800"}`}
          >
            <Icon size={17} />
            {label}
          </button>
        ))}
      </div>

      <ToastOnMessage
        message={error}
        actionLabel={!profile ? "Try again" : undefined}
        onAction={() => void load()}
      />
      <ToastOnMessage message={notice} variant="success" />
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
            <div className="space-y-5">
              <Panel title="Profile Completeness" icon={User}>
                <div className="flex flex-wrap items-center gap-4">
                  <div
                    className="h-3 min-w-40 flex-1 overflow-hidden rounded-full bg-orange-50"
                    role="progressbar"
                    aria-label="Profile completeness"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={completion}
                  >
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-orange-600 to-orange-500 transition-[width]"
                      style={{ width: `${completion}%` }}
                    />
                  </div>
                  <strong className="rounded-full bg-slate-100 px-3 py-1.5 text-sm text-[#142456]">
                    {completion}% Complete
                  </strong>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <p className="m-0 flex items-center gap-2 text-xs text-slate-600">
                    <Info size={15} className="shrink-0" />
                    Complete your profile to keep your account information up to
                    date.
                  </p>
                  {completion < 100 && (
                    <button
                      type="button"
                      onClick={() => changeTab("personal")}
                      className="text-xs font-bold text-orange-700 hover:text-orange-900"
                    >
                      Complete profile{" "}
                      <ArrowRight className="inline" size={14} />
                    </button>
                  )}
                </div>
              </Panel>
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
                      onClick={() => changeTab("roles")}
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
                    <ShieldCheck size={15} />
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
                      onClick={() => changeTab("personal")}
                      className="flex w-full items-center justify-between rounded-lg border border-slate-200 px-3 py-2.5 text-left text-sm font-semibold text-[#142456] transition hover:border-orange-300 hover:bg-orange-50"
                    >
                      <span className="flex items-center gap-2">
                        <PencilSimple size={17} className="text-orange-600" />
                        Edit profile details
                      </span>
                      <ArrowRight size={16} />
                    </button>
                    <button
                      onClick={() => changeTab("security")}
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
                  {auditLoading ? (
                    <p className="m-0 text-sm text-slate-500">
                      Loading recent activity…
                    </p>
                  ) : auditEntries.length ? (
                    <ol className="m-0 list-none space-y-3 p-0">
                      {auditEntries.slice(0, 5).map((entry) => (
                        <li
                          key={entry.id}
                          className="flex items-center justify-between gap-3"
                        >
                          <strong className="text-sm capitalize text-[#142456]">
                            {entry.action.replaceAll(".", " ")}
                          </strong>
                          <time className="shrink-0 text-xs text-slate-500">
                            {dateLabel(entry.createdAt)}
                          </time>
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <p className="m-0 text-sm text-slate-500">
                      Last sign in {dateLabel(profile?.lastSignInAt ?? "")}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => changeTab("activity")}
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
                        detail: "Extra sign-in protection for your account",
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
                        ok: profile?.status === "Active",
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
                            <CheckCircle size={23} />
                          ) : (
                            <XCircle size={23} />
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
                <Panel
                  title="Recent personal activity"
                  icon={Clock}
                  action={
                    <button
                      onClick={() => changeTab("activity")}
                      className="text-xs font-bold text-orange-700"
                    >
                      View all →
                    </button>
                  }
                >
                  {auditLoading ? (
                    <p className="m-0 text-sm text-slate-500">
                      Loading activity…
                    </p>
                  ) : auditEntries.slice(0, 5).length ? (
                    <ol className="m-0 space-y-3 p-0">
                      {auditEntries.slice(0, 5).map((entry) => (
                        <li
                          key={entry.id}
                          className="flex items-center justify-between gap-3"
                        >
                          <span className="text-sm font-medium capitalize text-[#142456]">
                            {entry.action.replaceAll(".", " ")}
                          </span>
                          <time className="shrink-0 text-xs text-slate-500">
                            {dateLabel(entry.createdAt)}
                          </time>
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <p className="m-0 text-sm text-slate-500">
                      No activity recorded yet.
                    </p>
                  )}
                </Panel>
              </div>
            </div>
          )}

          {activeTab === "personal" && (
            <Panel title="Personal Details" icon={User}>
              <p className="-mt-2 mb-5 text-sm text-slate-600">
                Update your personal information used to identify your account.
              </p>
              <form noValidate onSubmit={save} className="space-y-6">
                <section
                  aria-label="Profile photo"
                  className="flex flex-wrap items-center gap-5 border-b border-slate-100 pb-5"
                >
                  <ProfileAvatar
                    src={draft.photoURL}
                    name={draft.displayName}
                    size={88}
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="m-0 text-sm font-bold text-[#142456]">
                      Profile Photo
                    </h3>
                    <p className="mb-3 mt-1 text-xs text-slate-600">
                      JPG, PNG, or WebP. Maximum size 2 MB.
                    </p>
                    <div className="flex flex-wrap items-center gap-3">
                      <ProfilePhotoUpload
                        onUploaded={(url) =>
                          setDraft((current) => ({ ...current, photoURL: url }))
                        }
                      />
                      {draft.photoURL && (
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((current) => ({
                              ...current,
                              photoURL: "",
                            }))
                          }
                          className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          Remove photo
                        </button>
                      )}
                    </div>
                  </div>
                </section>
                <FormErrorSummary
                  errors={Object.entries(fieldErrors).map(([id, message]) => ({
                    id,
                    label: id
                      .replace(/([A-Z])/g, " $1")
                      .replace(/^./, (c) => c.toUpperCase()),
                    message,
                  }))}
                />
                <div className="grid gap-x-7 gap-y-4 md:grid-cols-2">
                  <FormField
                    label="Full name"
                    htmlFor="displayName"
                    required
                    error={fieldErrors.displayName}
                  >
                    <Input
                      id="displayName"
                      value={draft.displayName}
                      onChange={(event) =>
                        setDraft({ ...draft, displayName: event.target.value })
                      }
                      className={inputClassName}
                    />
                  </FormField>
                  <FormField
                    label="Phone number"
                    htmlFor="phone"
                    required
                    error={fieldErrors.phone}
                  >
                    <Input
                      id="phone"
                      inputMode="numeric"
                      maxLength={10}
                      value={draft.phone}
                      onChange={(event) =>
                        setDraft({
                          ...draft,
                          phone: event.target.value.replace(/\D/g, ""),
                        })
                      }
                      placeholder="10-digit Indian mobile"
                      className={inputClassName}
                    />
                  </FormField>
                  <FormField
                    label="Profile photo URL (optional, HTTPS image)"
                    htmlFor="photoURL"
                    error={fieldErrors.photoURL}
                  >
                    <Input
                      id="photoURL"
                      value={draft.photoURL}
                      onChange={(event) =>
                        setDraft({ ...draft, photoURL: event.target.value })
                      }
                      placeholder="https://example.com/photo.jpg"
                      className={inputClassName}
                    />
                  </FormField>
                  <FormField
                    label="Gender (optional)"
                    htmlFor="gender"
                    error={fieldErrors.gender}
                  >
                    <Select
                      id="gender"
                      value={draft.gender}
                      onChange={(event) =>
                        setDraft({ ...draft, gender: event.target.value })
                      }
                      className={inputClassName}
                    >
                      <option value="">Not provided</option>
                      <option value="female">Female</option>
                      <option value="male">Male</option>
                      <option value="other">Other</option>
                      <option value="prefer_not_to_say">
                        Prefer not to say
                      </option>
                    </Select>
                  </FormField>
                  <FormField
                    label="Date of birth (optional)"
                    htmlFor="dateOfBirth"
                    error={fieldErrors.dateOfBirth}
                  >
                    <DatePicker
                      id="dateOfBirth"
                      type="date"
                      value={draft.dateOfBirth}
                      onChange={(event) =>
                        setDraft({ ...draft, dateOfBirth: event.target.value })
                      }
                      className={inputClassName}
                    />
                  </FormField>
                  <FormField
                    label="Address (optional, for contact purposes)"
                    htmlFor="address"
                    error={fieldErrors.address}
                  >
                    <Input
                      id="address"
                      maxLength={240}
                      value={draft.address}
                      onChange={(event) =>
                        setDraft({ ...draft, address: event.target.value })
                      }
                      className={inputClassName}
                    />
                  </FormField>
                  <FieldLabel className="block text-sm font-semibold text-slate-800">
                    Email address (managed through verified email change)
                    <Input
                      readOnly
                      value={profile?.email ?? ""}
                      className="mt-1.5 w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500"
                    />
                  </FieldLabel>
                  <FieldLabel className="block text-sm font-semibold text-slate-800">
                    Username (managed through administrator flow)
                    <Input
                      readOnly
                      value={profile?.username ?? ""}
                      className="mt-1.5 w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500"
                    />
                  </FieldLabel>
                </div>
                <div className="grid gap-4 rounded-2xl border border-orange-100 bg-orange-50/70 p-4 sm:grid-cols-2">
                  <p className="m-0 text-sm font-bold text-[#142456] sm:col-span-2">
                    Emergency Contact{" "}
                    <span className="font-normal text-slate-600">
                      (Optional, used only if the school needs to reach someone
                      in an emergency)
                    </span>
                  </p>
                  <FormField
                    label="Contact Name (optional)"
                    htmlFor="emergencyContactName"
                    error={fieldErrors.emergencyContactName}
                  >
                    <Input
                      id="emergencyContactName"
                      value={draft.emergencyContactName}
                      onChange={(event) =>
                        setDraft({
                          ...draft,
                          emergencyContactName: event.target.value,
                        })
                      }
                      placeholder="Enter emergency contact name"
                      className={inputClassName}
                    />
                  </FormField>
                  <FormField
                    label="Contact Phone (optional)"
                    htmlFor="emergencyContactPhone"
                    error={fieldErrors.emergencyContactPhone}
                  >
                    <Input
                      id="emergencyContactPhone"
                      inputMode="numeric"
                      maxLength={10}
                      value={draft.emergencyContactPhone}
                      onChange={(event) =>
                        setDraft({
                          ...draft,
                          emergencyContactPhone: event.target.value.replace(
                            /\D/g,
                            "",
                          ),
                        })
                      }
                      placeholder="Enter emergency contact phone"
                      className={inputClassName}
                    />
                  </FormField>
                </div>
                <div className="rounded-xl border border-slate-100 p-4">
                  <h3 className="m-0 text-sm font-bold text-[#142456]">
                    Work information (read only)
                  </h3>
                  <p className="mb-0 mt-2 text-sm text-slate-600">
                    {[
                      profile?.designation,
                      profile?.department,
                      profile?.employeeId,
                      profile?.joiningDate,
                    ]
                      .filter(Boolean)
                      .join(" · ") ||
                      "No work information is linked to this profile."}
                  </p>
                </div>
                {profile?.teacher && (
                  <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4">
                    <h3 className="m-0 text-sm font-bold text-[#142456]">
                      Linked teacher record
                    </h3>
                    <p className="mb-1 mt-2 text-sm text-slate-700">
                      {profile.teacher.name}
                    </p>
                    <p className="m-0 text-xs text-slate-600">
                      Subjects:{" "}
                      {profile.teacher.subjects.join(", ") || "None linked"} ·
                      Classes:{" "}
                      {profile.teacher.classes.join(", ") || "None linked"}
                    </p>
                  </div>
                )}
                <ToastOnMessage message={error} variant="error" />
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
                  <p className="m-0 text-xs text-slate-500">
                    <span>
                      User ID:{" "}
                      <code className="break-all font-semibold text-[#142456]">
                        {profile?.uid}
                      </code>
                    </span>{" "}
                    <button
                      type="button"
                      onClick={() => {
                        if (profile?.uid)
                          void navigator.clipboard.writeText(profile.uid);
                      }}
                      className="font-bold text-orange-700 underline underline-offset-2"
                    >
                      Copy
                    </button>
                  </p>
                  <button
                    type="submit"
                    disabled={saving || !hasChanges}
                    className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-orange-600 px-6 text-sm font-bold text-white shadow-sm transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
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
              <div className="grid w-full gap-5 xl:grid-cols-2">
                <Panel title="Account & Security" icon={ShieldCheck}>
                  <dl className="m-0 divide-y divide-slate-100">
                    {[
                      [
                        "Account status",
                        <BooleanStatusBadge
                          key="status"
                          ok={profile?.status === "Active"}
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
                        "Two-factor authentication (2FA)",
                        <BooleanStatusBadge
                          key="mfa"
                          ok
                          yes="Required & Enabled"
                          no="Not enabled"
                        />,
                      ],
                      ["Created", dateLabel(profile?.createdAt ?? "")],
                      ["Last sign in", dateLabel(profile?.lastSignInAt ?? "")],
                      [
                        "Last password change",
                        dateLabel(profile?.passwordChangedAt ?? ""),
                      ],
                      [
                        "Active sessions",
                        `${activeSessionCount} session${activeSessionCount === 1 ? "" : "s"}`,
                      ],
                      [
                        "Google sign-in",
                        profile?.googleLinked ? "Linked" : "Not linked",
                      ],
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
                <Panel title="Sign-in Security" icon={ShieldCheck}>
                  <p className="m-0 text-sm leading-6 text-slate-600">
                    Each administrator sign-in requires a one-time code sent to
                    the account email. Passwords are managed by Firebase
                    Authentication.
                  </p>
                  <p className="mb-0 mt-4 rounded-xl bg-orange-50 p-4 text-xs leading-5 text-orange-950">
                    Never share password reset links or verification codes. The
                    school will not ask for your password.
                  </p>
                  <div className="mt-4 rounded-xl border border-slate-100 p-4">
                    <h3 className="m-0 text-sm font-bold text-[#142456]">
                      Username Information
                    </h3>
                    <p className="mb-3 mt-2 text-sm text-slate-600">
                      Your username is used to sign in to the admin portal and
                      cannot be changed here. Contact an administrator if you
                      need to update it.
                    </p>
                    <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                      <span className="text-xs text-slate-600">Username</span>
                      <strong className="min-w-0 truncate text-sm text-[#142456]">
                        {profile?.username || "Not available"}
                      </strong>
                      <button
                        type="button"
                        disabled={!profile?.username}
                        onClick={() => {
                          if (profile?.username)
                            void navigator.clipboard.writeText(
                              profile.username,
                            );
                        }}
                        aria-label="Copy username"
                        className="rounded-md p-2 text-orange-700 hover:bg-orange-50 disabled:opacity-40"
                      >
                        Copy
                      </button>
                    </div>
                    {(profile?.superadmin ||
                      profile?.permissions.some(
                        (permission) => permission.id === "users.manage",
                      )) && (
                      <Link
                        href="/admin/users"
                        className="mt-3 inline-block text-sm font-semibold text-orange-700 underline"
                      >
                        Open user management
                      </Link>
                    )}
                  </div>
                </Panel>
              </div>
              <ChangeAdminPassword email={profile?.email ?? ""} />
              <ActiveAdminSessions />
            </div>
          )}

          {activeTab === "roles" && (
            <div className="grid w-full items-start gap-5 lg:grid-cols-[minmax(280px,.85fr)_minmax(0,2fr)]">
              <Panel title="Assigned Role" icon={ShieldCheck}>
                <div className="rounded-2xl border border-orange-100 bg-gradient-to-br from-orange-50 to-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="mb-1 mt-0 text-xs font-bold uppercase tracking-wide text-orange-700">
                        Current Role
                      </p>
                      <h3 className="m-0 text-2xl font-extrabold text-[#142456]">
                        {profile?.role || "Administrator"}
                      </h3>
                    </div>
                    <span className="grid size-12 place-items-center rounded-xl bg-orange-100 text-orange-700">
                      <ShieldCheck size={27} />
                    </span>
                  </div>
                  <p className="mb-0 mt-3 text-sm leading-6 text-slate-700">
                    {profile?.superadmin
                      ? "Super Admin accounts have full access to all admin console sections, including user management and system settings."
                      : "Your assigned role controls which sections and tools are available in the admin console."}
                  </p>
                </div>
                <div className="mt-5 border-t border-slate-100 pt-4">
                  <h3 className="mb-3 mt-0 text-base font-extrabold text-[#142456]">
                    Role Details
                  </h3>
                  <dl className="m-0 divide-y divide-slate-100 rounded-xl border border-slate-100">
                    {[
                      [
                        "Access Level",
                        profile?.accessLevel || "No access assigned",
                      ],
                      [
                        "Role Type",
                        profile?.superadmin ? "System Role" : "Assigned Role",
                      ],
                      ["Account Created", dateLabel(profile?.createdAt ?? "")],
                      ["Status", profile?.status || "Unknown"],
                    ].map(([label, value]) => (
                      <div
                        key={label}
                        className="flex items-center justify-between gap-3 px-3 py-3 text-sm"
                      >
                        <dt className="font-medium text-slate-600">{label}</dt>
                        <dd className="m-0 text-right font-bold text-[#142456]">
                          {value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
                <div className="mt-5 rounded-xl bg-orange-50 p-4">
                  <h3 className="m-0 text-sm font-extrabold text-[#142456]">
                    About This Role
                  </h3>
                  <p className="mb-0 mt-2 text-sm leading-6 text-slate-700">
                    {profile?.superadmin
                      ? "This role grants complete access to all features and permissions. Reserve it for trusted administrators."
                      : "Role access is managed by an administrator. Contact your administrator if your responsibilities change."}
                  </p>
                </div>
              </Panel>
              <Panel
                title="Permission Directory"
                icon={Stack}
                action={
                  <button
                    type="button"
                    onClick={() => void load()}
                    disabled={loading}
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-orange-300 px-3 text-xs font-bold text-orange-700 hover:bg-orange-50 disabled:opacity-50"
                  >
                    <ArrowsClockwise
                      size={16}
                      className={loading ? "animate-spin" : ""}
                    />
                    Refresh Permissions
                  </button>
                }
              >
                <p className="-mt-2 mb-4 text-sm text-slate-600">
                  Search and review the permissions assigned to your role.
                </p>
                <div className="mb-5 grid gap-3 md:grid-cols-[minmax(0,1fr)_220px]">
                  <SearchInput
                    className="w-full"
                    label="Search permissions"
                    value={permissionSearch}
                    onChange={setPermissionSearch}
                    debounceMs={0}
                    placeholder="Search permissions (e.g. workspace, overview, certificate)…"
                  />
                  <Select
                    aria-label="Filter permissions by module"
                    value={permissionModule}
                    onChange={(event) =>
                      setPermissionModule(event.target.value)
                    }
                    className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold text-[#142456]"
                  >
                    <option value="all">All Modules</option>
                    {permissionModules.map((module) => (
                      <option key={module} value={module}>
                        {module
                          .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
                          .replace(/[._-]/g, " ")
                          .replace(/\b\w/g, (letter) => letter.toUpperCase())}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-5">
                  {Object.entries(permissionGroups).map(
                    ([group, permissions]) => (
                      <section key={group}>
                        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-orange-50 px-3 py-2.5">
                          <h3 className="m-0 text-sm font-extrabold uppercase text-[#142456]">
                            {group
                              .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
                              .replace(/[._-]/g, " ")}
                          </h3>
                          <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-slate-700">
                            {permissions.length}{" "}
                            {permissions.length === 1
                              ? "permission"
                              : "permissions"}
                          </span>
                        </div>
                        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                          {permissions.map((permission) => (
                            <div
                              key={permission.id}
                              className="flex items-center gap-2.5 rounded-xl border border-green-100 bg-green-50 px-3 py-2.5 text-sm font-medium text-[#142456]"
                            >
                              <CheckCircle
                                size={18}
                                className="shrink-0 text-green-600"
                              />
                              {permission.label}
                            </div>
                          ))}
                        </div>
                      </section>
                    ),
                  )}
                </div>
                {Object.keys(permissionGroups).length === 0 && (
                  <p className="mb-0 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
                    No permissions match your search. Try another term or select
                    a different module.
                  </p>
                )}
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
                <p className="mb-0 mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
                  Roles are managed by an administrator. Contact your
                  administrator if your access needs to change.
                </p>
              </Panel>
            </div>
          )}

          {activeTab === "activity" && (
            <Panel title="Activity Log" icon={Clock} className="max-w-3xl">
              <p className="mt-0 text-sm text-slate-600">
                Your own account activity only. Sensitive values and full IP
                addresses are never shown.
              </p>
              <div className="mb-4 flex flex-wrap gap-3">
                <FieldLabel className="text-xs font-semibold text-slate-600">
                  Date range
                  <Select
                    value={activityRange}
                    onChange={(event) => {
                      setActivityRange(event.target.value);
                      setActivityPage(1);
                    }}
                    className="ml-2 min-h-9 rounded-lg border border-slate-300 bg-white px-2 text-sm"
                  >
                    <option value="7">7 days</option>
                    <option value="30">30 days</option>
                    <option value="90">90 days</option>
                    <option value="365">1 year</option>
                  </Select>
                </FieldLabel>
                <FieldLabel className="text-xs font-semibold text-slate-600">
                  Event type
                  <Select
                    value={activityType}
                    onChange={(event) => {
                      setActivityType(event.target.value);
                      setActivityPage(1);
                    }}
                    className="ml-2 min-h-9 rounded-lg border border-slate-300 bg-white px-2 text-sm"
                  >
                    <option value="all">All events</option>
                    <option value="auth">Sign in</option>
                    <option value="profile">Profile edits</option>
                    <option value="password">Password changes</option>
                    <option value="session">Session changes</option>
                  </Select>
                </FieldLabel>
              </div>
              {auditLoading ? (
                <p className="text-sm text-slate-500">Loading activity…</p>
              ) : error ? (
                <ToastOnMessage
                  message={error}
                  title="Activity unavailable"
                  description="Your activity could not be loaded. Retry to try again."
                  actionLabel="Retry"
                  onAction={() => void loadActivity()}
                />
              ) : pageAuditEntries.length ? (
                <ol className="m-0 divide-y divide-slate-100 p-0">
                  {pageAuditEntries.map((entry) => (
                    <li
                      key={entry.id}
                      className={`list-none py-3 first:pt-0 ${entry.status === "failure" ? "rounded-lg bg-red-50 px-3" : ""}`}
                    >
                      <div className="flex flex-wrap justify-between gap-2">
                        <strong className="text-sm capitalize text-[#142456]">
                          {entry.action.replaceAll(".", " ")}
                        </strong>
                        <time className="text-xs text-slate-500">
                          {dateLabel(entry.createdAt)}
                        </time>
                      </div>
                      <p className="mb-0 mt-1 text-xs text-slate-600">
                        {entry.summary || entry.category}
                        {entry.status === "failure" ? " · Failed" : ""}
                      </p>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mb-0 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                  No activity matches these filters.
                </p>
              )}
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-sm">
                <span>
                  Page {activityPage} of {activityPageCount}
                </span>
                <div className="flex gap-2">
                  <button
                    disabled={activityPage <= 1}
                    onClick={() => setActivityPage((page) => page - 1)}
                    className="rounded-lg border px-3 py-1 disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    disabled={activityPage >= activityPageCount}
                    onClick={() => setActivityPage((page) => page + 1)}
                    className="rounded-lg border px-3 py-1 disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            </Panel>
          )}
        </div>
      )}
    </main>
  );
}
