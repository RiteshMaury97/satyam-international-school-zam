"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { signOut } from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase-client";
import { CloudinaryUpload } from "@/components/admin/cloudinary-upload";
import {
  JsonRecordManager,
  NewsManager,
  PagesManager,
  SettingsManager,
} from "./managers";
import { OverviewPanel, SubmissionsPanel } from "./dashboard-panels";
import { api, tabs, type DashboardData, type Submission, type Tab } from "./shared";
import { RoleManagementPanel } from "./role-management";
import type { AdminPermission } from "@/lib/admin-permissions";

export function AdminConsole({
  initialAdminEmail,
  initialPermissions,
  initialSuperadmin,
}: {
  initialAdminEmail: string;
  initialPermissions: AdminPermission[];
  initialSuperadmin: boolean;
}) {
  const tabPermission: Partial<Record<Tab, AdminPermission>> = {
    overview: "overview",
    submissions: "submissions",
    content: "pages",
    settings: "settings",
    news: "news",
    uploads: "uploads",
    gallery: "gallery",
    documents: "documents",
    staff: "staff",
    disclosure: "disclosure",
  };
  const visibleTabs = tabs.filter((item) =>
    item.id === "roles"
      ? initialSuperadmin
      : initialSuperadmin || (tabPermission[item.id] !== undefined && initialPermissions.includes(tabPermission[item.id]!)),
  );
  const [tab, setTab] = useState<Tab>(visibleTabs[0]?.id ?? "overview");
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const adminEmail = initialAdminEmail;

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await api<DashboardData>("/api/admin/dashboard");
      setDashboard(result);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Dashboard could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const loadSubmissions = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const query = new URLSearchParams({ search, status });
      const result = await api<{ submissions: Submission[] }>(
        `/api/admin/submissions?${query.toString()}`,
      );
      setSubmissions(result.submissions);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Submissions could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    if (initialSuperadmin || initialPermissions.includes("overview")) void loadDashboard();
  }, [initialPermissions, initialSuperadmin, loadDashboard]);

  useEffect(() => {
    if (tab === "submissions") void loadSubmissions();
  }, [tab, loadSubmissions]);

  async function revalidate(type: string, slug?: string) {
    await api("/api/revalidate", {
      method: "POST",
      body: JSON.stringify({ type, slug }),
    });
  }

  async function updateStatus(
    row: Submission,
    nextStatus: Submission["status"],
  ) {
    setError("");
    try {
      await api("/api/admin/submission-status", {
        method: "POST",
        body: JSON.stringify({
          id: row.id,
          collection: row.submissionType,
          status: nextStatus,
        }),
      });
      await loadSubmissions();
      await loadDashboard();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Status could not be updated.",
      );
    }
  }

  const filteredForExport = useMemo(() => submissions, [submissions]);

  function exportCsv() {
    const columns = [
      "id",
      "submissionType",
      "status",
      "createdAt",
      "parentName",
      "name",
      "studentName",
      "classSection",
      "rollNumber",
      "incidentDate",
      "childName",
      "phone",
      "email",
      "subject",
      "category",
      "message",
      "attachment",
    ];
    const escape = (value: unknown) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;
    const lines = [
      columns.map(escape).join(","),
      ...filteredForExport.map((row) =>
        columns.map((column) => {
          const value = row[column];
          if (column === "attachment" && typeof value === "object" && value !== null && "originalName" in value) {
            return escape(value.originalName);
          }
          return escape(value);
        }).join(","),
      ),
    ];
    const blob = new Blob([`\uFEFF${lines.join("\r\n")}`], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "school-submissions.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function logout() {
    await fetch("/api/admin/session", { method: "DELETE" });
    await signOut(getFirebaseAuth()).catch(() => undefined);
    window.location.assign("/admin/login");
  }

  const countCards = dashboard
    ? ([
        ["New admission enquiries", dashboard.counts.admissions],
        ["New general enquiries", dashboard.counts.enquiries],
        ["New complaints", dashboard.counts.complaints],
      ] as const)
    : [];

  return (
    <div className="min-h-screen">
      <header className="border-b border-border bg-white">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div>
            <p className="text-sm font-normal leading-5 text-brand-deep">
              Satyam International School
            </p>
            <p className="text-lg font-semibold text-text-primary">
              School administration
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-text-muted sm:block">
              {adminEmail}
            </span>
            <button
              type="button"
              onClick={() => void logout()}
              className="rounded-lg border border-border px-3 py-2 text-sm font-semibold hover:bg-background-secondary"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8">
        <nav
          aria-label="Admin sections"
          className="mb-6 flex gap-2 overflow-x-auto pb-2"
        >
          {visibleTabs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setError("");
              }}
              className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${tab === item.id ? "bg-brand-deep text-white" : "bg-white text-text-secondary hover:bg-background-secondary"}`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <main id="main-content">
          {visibleTabs.length === 0 && (
            <p className="rounded-xl border border-border bg-white p-5 text-sm text-text-secondary">
              This role has no admin section access yet. Ask a superadmin to assign powers.
            </p>
          )}
          <div className="mb-6">
            <h1 className="text-3xl font-semibold leading-9">
              {visibleTabs.find((item) => item.id === tab)?.label}
            </h1>
            <p className="text-sm font-normal leading-5 mt-2 text-text-muted">
              Manage school enquiries, website content and published
              information.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-status-danger bg-status-danger-bg px-4 py-3 text-sm text-status-danger"
            >
              {error}
            </div>
          )}

          {tab === "overview" && (initialSuperadmin || initialPermissions.includes("overview")) && (
            <OverviewPanel
              dashboard={dashboard}
              loading={loading}
              countCards={countCards}
              canViewSubmissions={initialSuperadmin || initialPermissions.includes("submissions")}
              onViewAll={() => setTab("submissions")}
            />
          )}

          {tab === "submissions" && (initialSuperadmin || initialPermissions.includes("submissions")) && (
            <SubmissionsPanel
              loading={loading}
              submissions={submissions}
              search={search}
              status={status}
              onSearchChange={setSearch}
              onStatusChange={setStatus}
              onSearch={() => void loadSubmissions()}
              onExport={exportCsv}
              onUpdateStatus={updateStatus}
            />
          )}
          {tab === "content" && (initialSuperadmin || initialPermissions.includes("pages")) && <PagesManager onSaved={revalidate} />}
          {tab === "settings" && (initialSuperadmin || initialPermissions.includes("settings")) && <SettingsManager onSaved={revalidate} />}
          {tab === "news" && (initialSuperadmin || initialPermissions.includes("news")) && <NewsManager onSaved={revalidate} />}
          {tab === "uploads" && (initialSuperadmin || initialPermissions.includes("uploads")) && (
            <div className="grid gap-4 lg:grid-cols-2">
              <CloudinaryUpload folder="sis-school/images" />
              <CloudinaryUpload folder="sis-school/documents" />
              <p className="text-sm font-normal leading-5 text-text-muted lg:col-span-2">
                Uploads are signed on the server. The resulting secure URL and
                public ID are saved to the mediaAssets collection.
              </p>
            </div>
          )}
          {tab === "gallery" && (initialSuperadmin || initialPermissions.includes("gallery")) && (
            <div className="space-y-8">
              <section>
                <h2 className="mb-2 font-semibold">
                  Gallery albums and photos
                </h2>
                <p className="mb-4 text-sm text-text-muted">
                  Each document in the gallery collection represents one album.
                  Add photos as a JSON array. Every photo needs a title and a
                  Cloudinary public_id or secure_url.
                </p>
                <JsonRecordManager
                  resource="gallery"
                  title="Gallery album"
                  fields={[
                    "title",
                    "date",
                    "coverTitle",
                    "coverPublicId",
                    "coverUrl",
                    "photosJson",
                  ]}
                  onSaved={revalidate}
                />
                <p className="mt-3 text-xs text-text-muted">
                  {
                    'Example photos JSON: [{"title":"Annual day","public_id":"sis-school/gallery/annual-day"}]'
                  }
                </p>
              </section>
            </div>
          )}
          {tab === "documents" && (initialSuperadmin || initialPermissions.includes("documents")) && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-border bg-white p-5 text-sm text-text-secondary">
                <h2 className="mb-2 font-semibold text-text-primary">
                  Document categories
                </h2>
                <p className="mb-2">
                  Use one of these exact category values so the PDF appears on
                  the correct page:
                </p>
                <ul className="list-inside list-disc space-y-1">
                  <li>
                    <code>class-time-table</code>
                  </li>
                  <li>
                    <code>model-paper</code>
                  </li>
                  <li>
                    <code>annual-exam-time-table</code>
                  </li>
                  <li>
                    <code>half-yearly-time-table</code>
                  </li>
                  <li>
                    <code>sis-syllabus</code>
                  </li>
                  <li>
                    <code>cbse-curriculum</code>
                  </li>
                </ul>
                <p className="mt-3">
                  For syllabus documents, enter the academic year such as{" "}
                  <code>2025-26</code>. Set a numeric order to control display
                  order. Use class values such as <code>Class 5</code>,{" "}
                  <code>9</code> or <code>10</code>.
                </p>
              </div>
              <JsonRecordManager
                resource="documents"
                title="Document"
                fields={[
                  "category",
                  "title",
                  "class",
                  "academicYear",
                  "disclosureSection",
                  "secure_url",
                  "public_id",
                  "fileName",
                  "bytes",
                  "order",
                ]}
                onSaved={revalidate}
              />
            </div>
          )}
          {tab === "staff" && (initialSuperadmin || initialPermissions.includes("staff")) && (
            <JsonRecordManager
              resource="staff"
              title="Staff member"
              fields={[
                "name",
                "role",
                "department",
                "qualification",
                "experience",
                "photoAlt",
                "photoUrl",
                "photoPublicId",
                "order",
              ]}
              onSaved={revalidate}
            />
          )}
          {tab === "disclosure" && (initialSuperadmin || initialPermissions.includes("disclosure")) && (
            <div className="space-y-4">
              <div className="rounded-xl border border-border bg-white p-4 text-sm text-text-secondary">
                <h2 className="mb-2 font-semibold text-text-primary">
                  Disclosure section keys
                </h2>
                <p>
                  Use one of these exact section values:{" "}
                  <code>general-information</code>,{" "}
                  <code>documents-and-information</code>,{" "}
                  <code>results-and-academics</code>,{" "}
                  <code>staff-teaching</code>,{" "}
                  <code>school-infrastructure</code>.
                </p>
                <p className="mt-2">
                  Enter a stable field key such as <code>principal</code>,{" "}
                  <code>affiliation-number</code>, <code>board-results</code>,
                  or <code>campus-area</code>. Set a numeric order to control
                  the row position. Records are published when saved.
                </p>
                <p className="mt-2">
                  Board result rows use keys such as <code>class-x-year</code>,{" "}
                  <code>class-x-registered</code>, <code>class-x-passed</code>,{" "}
                  <code>class-x-pass-percentage</code>, and <code>class-x-remarks</code>. Use the same keys with <code>class-xii</code> for Class XII.
                </p>
              </div>
              <JsonRecordManager
                resource="disclosure"
                title="Disclosure item"
                fields={["section", "key", "label", "value", "order"]}
                onSaved={revalidate}
              />
            </div>
          )}
          {tab === "roles" && initialSuperadmin && <RoleManagementPanel />}
        </main>
      </div>
    </div>
  );
}
