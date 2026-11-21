"use client";
import { useEffect, useState } from "react";
import { formatSchoolDate } from "@/lib/format/date";
import { VacanciesTab } from "./VacanciesTab";
import { ApplicationsTab } from "./ApplicationsTab";
import { ReportsTab } from "./ReportsTab";
import { InterviewsTab } from "./InterviewsTab";
import { FormField, inputClassName } from "@/components/shared/form/FormField";
import { FormErrorSummary } from "@/components/shared/form/FormErrorSummary";
import { careerSettingsSchema } from "@/lib/validation/admin-careers";
import { zodFieldErrors } from "@/lib/validation/api-errors";
import { readValidationFailure } from "@/lib/validation/client-errors";
import Link from "next/link";
import {
  ArrowRight,
  ArrowSquareOut,
  Briefcase,
  CalendarCheck,
  ChartBar,
  ClipboardText,
  DownloadSimple,
  EnvelopeSimple,
  FloppyDisk,
  Gear,
  Plus,
  ShieldCheck,
  SquaresFour,
  UsersThree,
} from "@phosphor-icons/react/dist/ssr";

type Tab =
  | "overview"
  | "vacancies"
  | "applications"
  | "interviews"
  | "reports"
  | "settings";
export function CareerManagement({
  canManage,
  canViewApplications,
}: {
  canManage: boolean;
  canViewApplications: boolean;
}) {
  const [tab, setTab] = useState<Tab>(canManage ? "overview" : "applications");
  const allTabs: { id: Tab; label: string; icon: typeof Briefcase }[] = [
    { id: "overview", label: "Dashboard", icon: SquaresFour },
    { id: "vacancies", label: "Vacancies", icon: Briefcase },
    { id: "applications", label: "Applications", icon: UsersThree },
    { id: "interviews", label: "Interviews", icon: CalendarCheck },
    { id: "reports", label: "Reports", icon: ChartBar },
    { id: "settings", label: "Settings", icon: Gear },
  ];
  const tabs = allTabs.filter((item) =>
    item.id === "applications" ? canViewApplications : canManage,
  );
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get(
      "tab",
    ) as Tab | null;
    if (requested && tabs.some((item) => item.id === requested))
      setTab(requested);
  }, [canManage, canViewApplications]);
  return (
    <section className="space-y-5 rounded-3xl bg-[#fffaf6] p-1 text-[#10234f] sm:p-2">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#fffaf6] py-1">
        <div className="flex items-center gap-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-orange-100 text-orange-700">
            <Briefcase size={28} weight="duotone" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-orange-700">
              Administration · Recruitment
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#10234f] sm:text-4xl">
              Career <span className="text-orange-600">Management</span>
            </h1>
            <p className="text-sm text-slate-600">
              Manage vacancies, review candidates and coordinate interviews
              securely.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/careers"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-orange-300 bg-white px-4 text-sm font-bold text-orange-800 transition hover:bg-orange-50"
          >
            <ArrowSquareOut size={17} aria-hidden="true" />
            View Career Page
          </Link>
          {canManage && (
            <button
              type="button"
              onClick={() => setTab("vacancies")}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-orange-600 px-4 text-sm font-bold text-white transition hover:bg-orange-700"
            >
              <Plus size={18} weight="bold" aria-hidden="true" />
              Add Vacancy
            </button>
          )}
        </div>
      </header>
      <nav
        aria-label="Career management tabs"
        className="flex flex-wrap gap-1.5 rounded-2xl border border-[#eadfd8] bg-white p-2 shadow-sm"
      >
        {tabs.map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            aria-current={tab === item.id ? "page" : undefined}
            className={`inline-flex min-h-10 items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${tab === item.id ? "bg-orange-600 text-white shadow-sm" : "text-slate-700 hover:bg-orange-50 hover:text-orange-800"}`}
          >
            <item.icon
              size={18}
              weight={tab === item.id ? "fill" : "regular"}
              aria-hidden="true"
            />
            {item.label}
          </button>
        ))}
      </nav>
      {tab === "overview" && canManage && (
        <Overview
          onNavigate={setTab}
          canViewApplications={canViewApplications}
        />
      )}
      {tab === "vacancies" && canManage && <VacanciesTab />}
      {tab === "applications" && canViewApplications && (
        <ApplicationsTab canManage={canManage} />
      )}
      {tab === "interviews" && canManage && <InterviewsTab />}
      {tab === "reports" && canManage && <ReportsTab />}
      {tab === "settings" && canManage && <RecruitmentSettings />}
    </section>
  );
}
function Overview({
  onNavigate,
  canViewApplications,
}: {
  onNavigate: (tab: Tab) => void;
  canViewApplications: boolean;
}) {
  const actions = [
    {
      title: "Create a New Vacancy",
      detail: "Add and publish a job opening",
      icon: Plus,
      tab: "vacancies" as const,
    },
    {
      title: "Manage Vacancies",
      detail: "Edit, close, or extend openings",
      icon: Briefcase,
      tab: "vacancies" as const,
    },
    {
      title: "Schedule Interviews",
      detail: "Plan and manage interview slots",
      icon: CalendarCheck,
      tab: "interviews" as const,
    },
    {
      title: "Review Applications",
      detail: "Track candidates and their status",
      icon: UsersThree,
      tab: "applications" as const,
    },
    {
      title: "View Recruitment Reports",
      detail: "Review application trends and summaries",
      icon: ChartBar,
      tab: "reports" as const,
    },
  ];
  return (
    <div className="space-y-5">
      <ReportsTab compact />
      <div className="grid gap-5 xl:grid-cols-[1.15fr_.85fr]">
        <section className="rounded-2xl border border-[#eadfd8] bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-orange-100 text-orange-700">
              <ClipboardText size={22} weight="duotone" aria-hidden="true" />
            </span>
            <div>
              <h2 className="m-0 text-lg font-extrabold">
                Recruitment at a Glance
              </h2>
              <p className="mb-0 mt-0.5 text-sm text-slate-600">
                Choose a task to manage the recruitment process.
              </p>
            </div>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {actions
              .filter(
                (action) =>
                  action.tab !== "applications" || canViewApplications,
              )
              .map(({ title, detail, icon: Icon, tab }) => (
                <button
                  key={title}
                  type="button"
                  onClick={() => onNavigate(tab)}
                  className="group flex min-h-[68px] items-center gap-3 rounded-xl bg-[#fff7f2] p-3 text-left transition hover:bg-orange-100"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-orange-100 text-orange-700 transition group-hover:bg-white">
                    <Icon size={21} weight="duotone" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-extrabold">
                      {title}
                    </span>
                    <span className="mt-0.5 block text-xs leading-4 text-slate-600">
                      {detail}
                    </span>
                  </span>
                  <ArrowRight
                    size={18}
                    className="shrink-0 text-orange-700 transition group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </button>
              ))}
            {canViewApplications && (
              <button
                type="button"
                onClick={() => onNavigate("applications")}
                className="group flex min-h-[68px] items-center gap-3 rounded-xl bg-[#fff7f2] p-3 text-left transition hover:bg-orange-100"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-orange-100 text-orange-700 group-hover:bg-white">
                  <DownloadSimple
                    size={21}
                    weight="duotone"
                    aria-hidden="true"
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-extrabold">
                    Export Applications
                  </span>
                  <span className="mt-0.5 block text-xs leading-4 text-slate-600">
                    Download application data in CSV format.
                  </span>
                </span>
                <ArrowRight
                  size={18}
                  className="shrink-0 text-orange-700"
                  aria-hidden="true"
                />
              </button>
            )}
          </div>
        </section>
        {canViewApplications ? (
          <RecentApplications onViewAll={() => onNavigate("applications")} />
        ) : (
          <section className="rounded-2xl border border-[#eadfd8] bg-white p-5 shadow-sm sm:p-6">
            <h2 className="m-0 text-lg font-extrabold">Recruitment overview</h2>
            <p className="mb-0 mt-2 text-sm leading-6 text-slate-600">
              Use the dashboard tabs to manage vacancies, interviews, and
              recruitment reports.
            </p>
          </section>
        )}
      </div>
    </div>
  );
}

function RecentApplications({ onViewAll }: { onViewAll: () => void }) {
  const [applications, setApplications] = useState<
    Array<Record<string, unknown>>
  >([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    void fetch("/api/admin/careers/applications?status=all&assignment=all")
      .then(async (response) => {
        const data = (await response.json()) as {
          applications?: Array<Record<string, unknown>>;
          error?: string;
        };
        if (!response.ok)
          throw new Error(data.error || "Applications could not be loaded.");
        setApplications((data.applications || []).slice(0, 5));
      })
      .catch((cause: unknown) =>
        setError(
          cause instanceof Error
            ? cause.message
            : "Applications could not be loaded.",
        ),
      )
      .finally(() => setLoading(false));
  }, []);
  return (
    <section className="rounded-2xl border border-[#eadfd8] bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-orange-100 text-orange-700">
            <UsersThree size={22} weight="duotone" aria-hidden="true" />
          </span>
          <div>
            <h2 className="m-0 text-lg font-extrabold">Recent Applications</h2>
            <p className="mb-0 mt-0.5 text-xs text-slate-600">
              Latest applications received.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onViewAll}
          className="inline-flex items-center gap-1 text-sm font-bold text-orange-700 hover:text-orange-900"
        >
          View All <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
      {error && (
        <p
          role="alert"
          className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800"
        >
          {error}
        </p>
      )}
      {loading && (
        <p role="status" className="mt-4 text-sm text-slate-500">
          Loading recent applications…
        </p>
      )}
      {!loading && !error && applications.length === 0 && (
        <p className="mb-0 mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
          No applications received yet.
        </p>
      )}
      {!loading && applications.length > 0 && (
        <ul className="mt-4 divide-y divide-[#eee5df]">
          {applications.map((application, index) => {
            const applicant =
              application.applicant && typeof application.applicant === "object"
                ? (application.applicant as Record<string, unknown>)
                : {};
            const submittedAt =
              typeof application.submittedAt === "string"
                ? new Date(application.submittedAt)
                : null;
            const status = String(application.status || "submitted").replaceAll(
              "_",
              " ",
            );
            return (
              <li
                key={String(application.id)}
                className="grid grid-cols-[1.2rem_1fr_auto] items-center gap-2 py-3 text-sm"
              >
                <span className="text-xs font-bold text-slate-400">
                  {index + 1}
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-bold text-[#10234f]">
                    {String(applicant.fullName || "Applicant")}
                  </span>
                  <span className="block truncate text-xs text-slate-500">
                    {String(application.jobTitle || "Position not specified")}
                  </span>
                </span>
                <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold capitalize text-blue-700">
                  {status}
                  {submittedAt && !Number.isNaN(submittedAt.valueOf())
                    ? ` · ${formatSchoolDate(submittedAt)}`
                    : ""}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
function RecruitmentSettings() {
  const [email, setEmail] = useState("");
  const [months, setMonths] = useState(24);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    fetch("/api/admin/careers/settings")
      .then((response) => response.json())
      .then(
        (data: {
          settings?: { notificationEmail?: string; retentionMonths?: number };
        }) => {
          setEmail(data.settings?.notificationEmail || "");
          setMonths(data.settings?.retentionMonths || 24);
        },
      );
  }, []);
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const parsed = careerSettingsSchema.safeParse({
      notificationEmail: email,
      retentionMonths: months,
    });
    if (!parsed.success) {
      setErrors(zodFieldErrors(parsed.error));
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      const response = await fetch("/api/admin/careers/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      if (!response.ok) {
        const failure = await readValidationFailure(response);
        setErrors(failure.errors ?? {});
        setMessage(failure.message ?? "Settings could not be saved.");
        return;
      }
      setMessage("Recruitment settings saved.");
    } catch {
      setMessage(
        "Settings could not be saved. Check your connection and try again.",
      );
    } finally {
      setSaving(false);
    }
  }
  return (
    <div className="grid gap-4 xl:grid-cols-[250px_minmax(0,1fr)]">
      <aside
        className="h-fit rounded-2xl border border-[#eadfd8] bg-white p-3 shadow-sm"
        aria-label="Settings sections"
      >
        <p className="mb-2 px-3 text-xs font-extrabold uppercase tracking-wider text-slate-500">
          Recruitment settings
        </p>
        <a
          href="#general-settings"
          className="flex min-h-11 items-center gap-3 rounded-xl bg-orange-50 px-3 text-sm font-bold text-orange-700"
        >
          <Gear size={19} aria-hidden="true" />
          General Settings
        </a>
        <a
          href="#notification-settings"
          className="mt-1 flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-slate-700 hover:bg-orange-50"
        >
          <EnvelopeSimple size={19} aria-hidden="true" />
          Email &amp; Notifications
        </a>
        <a
          href="#retention-settings"
          className="mt-1 flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-slate-700 hover:bg-orange-50"
        >
          <ShieldCheck size={19} aria-hidden="true" />
          Data &amp; Privacy
        </a>
      </aside>
      <form
        id="general-settings"
        noValidate
        onSubmit={save}
        className="space-y-4 rounded-2xl border border-[#eadfd8] bg-white p-4 shadow-sm sm:p-5"
      >
        <header className="flex items-center gap-3 border-b border-[#f0e8e3] pb-4">
          <span className="grid size-12 place-items-center rounded-2xl bg-orange-100 text-orange-700">
            <Gear size={26} weight="duotone" aria-hidden="true" />
          </span>
          <div>
            <h2 className="m-0 text-xl font-extrabold text-[#10234f]">
              Recruitment Settings
            </h2>
            <p className="mb-0 mt-1 text-sm text-slate-600">
              Configure recruitment contact and applicant record policy.
            </p>
          </div>
        </header>
        <FormErrorSummary
          errors={Object.entries(errors).map(([id, error]) => ({
            id,
            label:
              id === "notificationEmail"
                ? "Recruitment notification email"
                : "Retention months",
            message: error,
          }))}
        />
        <div className="grid gap-4 lg:grid-cols-2">
          <section
            id="notification-settings"
            className="space-y-4 rounded-2xl border border-[#eee5df] p-4 sm:p-5"
          >
            <div className="flex items-center gap-3">
              <EnvelopeSimple
                size={24}
                className="text-orange-600"
                aria-hidden="true"
              />
              <div>
                <h3 className="m-0 font-extrabold text-[#10234f]">
                  Email &amp; Notifications
                </h3>
                <p className="mb-0 mt-1 text-xs text-slate-600">
                  Set the mailbox that receives recruitment notifications.
                </p>
              </div>
            </div>
            <FormField
              label="Recruitment contact email"
              htmlFor="recruitment-email"
              required
              error={errors.notificationEmail}
            >
              <input
                id="recruitment-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={inputClassName}
                placeholder="careers@school.in"
              />
            </FormField>
          </section>
          <section
            id="retention-settings"
            className="space-y-4 rounded-2xl border border-[#eee5df] p-4 sm:p-5"
          >
            <div className="flex items-center gap-3">
              <ShieldCheck
                size={24}
                className="text-orange-600"
                aria-hidden="true"
              />
              <div>
                <h3 className="m-0 font-extrabold text-[#10234f]">
                  Data &amp; Privacy
                </h3>
                <p className="mb-0 mt-1 text-xs text-slate-600">
                  Document the school&apos;s applicant record retention policy.
                </p>
              </div>
            </div>
            <FormField
              label="Suggested applicant record retention (months)"
              htmlFor="retention-months"
              required
              error={errors.retentionMonths}
            >
              <input
                id="retention-months"
                type="number"
                min="1"
                max="120"
                value={months}
                onChange={(event) => setMonths(Number(event.target.value))}
                className={inputClassName}
              />
            </FormField>
            <p className="m-0 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-900">
              This value documents the school&apos;s policy. Applicant records
              are not automatically deleted; approved retention and legal-hold
              rules must be configured first.
            </p>
          </section>
        </div>
        <div className="flex flex-wrap items-center gap-3 border-t border-[#f0e8e3] pt-4">
          <button
            disabled={saving}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-orange-600 px-5 text-sm font-bold text-white shadow-sm hover:bg-orange-700 disabled:opacity-50"
          >
            <FloppyDisk size={18} aria-hidden="true" />
            {saving ? "Saving…" : "Save Settings"}
          </button>
          {message && (
            <p
              role="status"
              className="m-0 text-sm font-semibold text-emerald-700"
            >
              {message}
            </p>
          )}
        </div>
      </form>
    </div>
  );
}
