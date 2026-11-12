"use client";
import { useEffect, useState } from "react";
import { VacanciesTab } from "./VacanciesTab";
import { ApplicationsTab } from "./ApplicationsTab";
import { ReportsTab } from "./ReportsTab";
import { InterviewsTab } from "./InterviewsTab";
import { FormField, inputClassName } from "@/components/shared/form/FormField";
import { FormErrorSummary } from "@/components/shared/form/FormErrorSummary";
import { careerSettingsSchema } from "@/lib/validation/admin-careers";
import { zodFieldErrors } from "@/lib/validation/api-errors";
import { readValidationFailure } from "@/lib/validation/client-errors";

type Tab = "overview" | "vacancies" | "applications" | "interviews" | "reports" | "settings";
export function CareerManagement({ canManage, canViewApplications }: { canManage: boolean; canViewApplications: boolean }) {
  const [tab, setTab] = useState<Tab>(canManage ? "overview" : "applications");
  const allTabs: { id: Tab; label: string }[] = [
    { id: "overview", label: "Dashboard" },
    { id: "vacancies", label: "Vacancies" },
    { id: "applications", label: "Applications" },
    { id: "interviews", label: "Interviews" },
    { id: "reports", label: "Reports" },
    { id: "settings", label: "Settings" },
  ];
  const tabs = allTabs.filter((item) =>
    item.id === "applications" ? canViewApplications : canManage,
  );
  return (
    <section className="space-y-5">
      <header>
        <p className="text-xs font-bold uppercase tracking-wider text-orange-700">
          Administration · Recruitment
        </p>
        <h1 className="text-2xl font-black text-[#142456]">
          Career Management
        </h1>
        <p className="text-sm text-slate-600">
          Manage vacancies, review candidates and coordinate interviews
          securely.
        </p>
      </header>
      <nav
        aria-label="Career management tabs"
        className="flex flex-wrap gap-2 rounded-xl border bg-white p-2"
      >
        {tabs.map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            aria-current={tab === item.id ? "page" : undefined}
            className={`rounded-lg px-4 py-2 text-sm font-bold ${tab === item.id ? "bg-orange-600 text-white" : "text-slate-700 hover:bg-orange-50"}`}
          >
            {item.label}
          </button>
        ))}
      </nav>
      {tab === "overview" && canManage && <Overview />}
      {tab === "vacancies" && canManage && <VacanciesTab />}
      {tab === "applications" && canViewApplications && <ApplicationsTab canManage={canManage} />}
      {tab === "interviews" && canManage && <InterviewsTab />}
      {tab === "reports" && canManage && <ReportsTab />}
      {tab === "settings" && canManage && <RecruitmentSettings />}
    </section>
  );
}
function Overview() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <section className="rounded-xl border bg-white p-5">
        <h2 className="text-xl font-bold">Recruitment at a glance</h2>
        <p className="mt-2 text-sm text-slate-600">
          Use vacancies to publish roles and Applications to review candidate
          profiles, documents, status history, private notes, interviews and
          evaluation scores.
        </p>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {[
            "Review applicant details",
            "Shortlist or update status",
            "Schedule interviews / demos",
            "Record private evaluations",
            "Download protected documents",
            "Export application CSV",
          ].map((x) => (
            <li key={x} className="rounded-lg bg-orange-50 p-3 text-sm">
              ✓ {x}
            </li>
          ))}
        </ul>
      </section>
      <ReportsTab />
    </div>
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
      .then((r) => r.json())
      .then(
        (x: {
          settings?: { notificationEmail?: string; retentionMonths?: number };
        }) => {
          setEmail(x.settings?.notificationEmail || "");
          setMonths(x.settings?.retentionMonths || 24);
        },
      );
  }, []);
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const parsed = careerSettingsSchema.safeParse({ notificationEmail: email, retentionMonths: months });
    if (!parsed.success) { setErrors(zodFieldErrors(parsed.error)); return; }
    setErrors({}); setSaving(true);
    try {
      const response = await fetch("/api/admin/careers/settings", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
      if (!response.ok) { const failure = await readValidationFailure(response); setErrors(failure.errors ?? {}); setMessage(failure.message ?? "Settings could not be saved."); return; }
      setMessage("Recruitment settings saved.");
    } catch { setMessage("Settings could not be saved. Check your connection and try again."); }
    finally { setSaving(false); }
  }
  return (
    <form
      noValidate
      onSubmit={save}
      className="max-w-xl space-y-4 rounded-xl border bg-white p-5"
    >
      <h2 className="text-xl font-bold">Recruitment settings</h2>
      <FormErrorSummary errors={Object.entries(errors).map(([id, error]) => ({ id, label: id === "notificationEmail" ? "Recruitment notification email" : "Retention months", message: error }))} />
      <FormField label="Recruitment notification email" htmlFor="recruitment-email" required error={errors.notificationEmail}>
        <input id="recruitment-email" type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputClassName}
        />
      </FormField>
      <FormField label="Suggested applicant record retention (months)" htmlFor="retention-months" required error={errors.retentionMonths}>
        <input id="retention-months" type="number"
          value={months}
          onChange={(e) => setMonths(Number(e.target.value))}
          className={inputClassName}
        />
      </FormField>
      <p className="text-xs text-slate-500">
        Retention value documents the school&apos;s policy; automated deletion is not
        enabled until approved retention/legal-hold policy is configured.
      </p>
      <button disabled={saving} className="rounded-lg bg-orange-600 px-4 py-2 font-bold text-white disabled:opacity-50">
        {saving ? "Saving…" : "Save settings"}
      </button>
      {message && <p role="status">{message}</p>}
    </form>
  );
}
