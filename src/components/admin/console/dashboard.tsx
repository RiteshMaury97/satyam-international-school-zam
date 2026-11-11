"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { signOut } from "firebase/auth";
import Link from "next/link";
import { getFirebaseAuth } from "@/lib/firebase-client";
import { FileUpload } from "@/components/shared/form/FileUpload";
import { SearchInput } from "@/components/shared/form/SearchInput";
import { Button } from "@/components/shared/ui/Button";
import {
  JsonRecordManager,
  NewsManager,
  PagesManager,
  SettingsManager,
} from "./managers";
import {
  ContactEnquiriesPanel,
  OverviewPanel,
  SubmissionsPanel,
} from "./dashboard-panels";
import {
  api,
  tabs,
  type DashboardData,
  type Submission,
  type Tab,
} from "./shared";
import { RoleManagementPanel } from "./role-management";
import { CbseNoticesManager } from "./cbse-notices-manager";
import { CareerManagement } from "@/features/admin/careers/components/CareerDashboard";
import { AcademicsManager } from "@/features/academics/components/AcademicsManager";
import { CbseRecordsManager } from "@/features/cbse-curriculum/components/CbseRecordsManager";
import { ModelPapersManager } from "@/features/cbse-model-papers/components/ModelPapersManager";
import { MasterDataManager } from "@/features/master-data/components/MasterDataManager";
import { SchoolCalendarManager } from "@/features/school-calendar/components/SchoolCalendarManager";
import type { MasterType } from "@/lib/services/masterDataService";
import type { AdminPermission } from "@/lib/admin-permissions";
import Image from "next/image";
import {
  Bell,
  BookOpen,
  CalendarBlank,
  ClipboardText,
  BellRinging,
  Folder,
  Gear,
  House,
  Image as ImageIcon,
  List,
  MagnifyingGlass,
  Monitor,
  Newspaper,
  Shield,
  SignOut,
  UsersThree,
  UserCircle,
  X,
} from "@phosphor-icons/react";

export function AdminConsole({
  initialAdminEmail,
  initialPermissions,
  initialSuperadmin,
  initialTab = "overview",
  initialSubmissionType,
  initialAcademicSection,
  initialTimetableSection,
  initialMasterDataType,
}: {
  initialAdminEmail: string;
  initialPermissions: AdminPermission[];
  initialSuperadmin: boolean;
  initialTab?: Tab;
  initialSubmissionType?: string;
  initialAcademicSection?:
    | "teachers"
    | "classes"
    | "timetables"
    | "curriculum"
    | "syllabus"
    | "cbse-model-papers";
  initialTimetableSection?: "weekly" | "exam";
  initialMasterDataType?: MasterType;
}) {
  const tabPermission: Partial<Record<Tab, AdminPermission>> = {
    academics: "academics",
    masterData: "academics",
    careers: "careers",
    overview: "overview",
    submissions: "submissions",
    cbseNotices: "cbseNotices",
    content: "pages",
    settings: "settings",
    news: "calendar",
    calendar: "calendar",
    uploads: "uploads",
    gallery: "gallery",
    staff: "staff",
    disclosure: "disclosure",
  };
  const visibleTabs = tabs.filter((item) =>
    item.id === "roles"
      ? initialSuperadmin
      : initialSuperadmin ||
        (tabPermission[item.id] !== undefined &&
          initialPermissions.includes(tabPermission[item.id]!)),
  );
  const [tab, setTab] = useState<Tab>(
    visibleTabs.some((item) => item.id === initialTab)
      ? initialTab
      : (visibleTabs[0]?.id ?? "overview"),
  );
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [search, setSearch] = useState("");
  const [sectionSearch, setSectionSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const adminEmail = initialAdminEmail;
  const navIcons = {
    careers: UsersThree,
    overview: House,
    submissions: ClipboardText,
    cbseNotices: BellRinging,
    content: Monitor,
    settings: Gear,
    news: Newspaper,
    calendar: CalendarBlank,
    uploads: Folder,
    gallery: ImageIcon,
    staff: UsersThree,
    academics: CalendarBlank,
    masterData: List,
    disclosure: BookOpen,
    roles: Shield,
  };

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
      if (initialSubmissionType) query.set("type", initialSubmissionType);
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
  }, [initialSubmissionType, search, status]);

  useEffect(() => {
    if (initialSuperadmin || initialPermissions.includes("overview"))
      void loadDashboard();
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

  async function addEnquiry(values: Record<string, unknown>) {
    setError("");
    await api("/api/admin/submissions", {
      method: "POST",
      body: JSON.stringify(values),
    });
    await loadSubmissions();
    await loadDashboard();
  }

  async function addSubmissionNote(row: Submission, note: string) {
    setError("");
    await api("/api/admin/submission-status", {
      method: "POST",
      body: JSON.stringify({
        action: "add-note",
        id: row.id,
        collection: row.submissionType,
        note,
      }),
    });
    await loadSubmissions();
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
        columns
          .map((column) => {
            const value = row[column];
            if (
              column === "attachment" &&
              typeof value === "object" &&
              value !== null &&
              "originalName" in value
            ) {
              return escape(value.originalName);
            }
            return escape(value);
          })
          .join(","),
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
        [
          "Online admission forms",
          dashboard.byType.admissionEnquiries.total,
          dashboard.byType.admissionEnquiries.new,
          dashboard.byType.admissionEnquiries.contacted,
          dashboard.byType.admissionEnquiries.closed,
        ],
        [
          "Contact enquiries",
          dashboard.byType.generalEnquiries.total,
          dashboard.byType.generalEnquiries.new,
          dashboard.byType.generalEnquiries.contacted,
          dashboard.byType.generalEnquiries.closed,
        ],
        [
          "Parent complaints",
          dashboard.byType.parentComplaints.total,
          dashboard.byType.parentComplaints.new,
          dashboard.byType.parentComplaints.contacted,
          dashboard.byType.parentComplaints.closed,
        ],
        [
          "Student complaints",
          dashboard.byType.studentComplaints.total,
          dashboard.byType.studentComplaints.new,
          dashboard.byType.studentComplaints.contacted,
          dashboard.byType.studentComplaints.closed,
        ],
        [
          "Privacy requests",
          dashboard.byType.privacyRequests.total,
          dashboard.byType.privacyRequests.new,
          dashboard.byType.privacyRequests.contacted,
          dashboard.byType.privacyRequests.closed,
        ],
        [
          "All submissions",
          dashboard.counts.total,
          dashboard.counts.new,
          dashboard.counts.contacted,
          dashboard.counts.closed,
        ],
      ] as const)
    : [];

  return (
    <div className="min-h-screen bg-[#f7f8fc] lg:flex">
      {mobileNavOpen && (
        <button
          aria-label="Close navigation"
          onClick={() => setMobileNavOpen(false)}
          className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[292px] flex-col bg-[#171a3a] text-white shadow-xl transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 lg:shadow-none ${mobileNavOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex min-h-[112px] items-center gap-3 border-b border-white/10 px-6">
          <Image
            src="/sis-logo.png"
            alt=""
            width={52}
            height={52}
            className="h-[52px] w-[52px] rounded-xl bg-white object-contain p-1"
          />
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-bold leading-5">
              Satyam International School
            </p>
            <p className="mt-1 text-xs text-slate-300">Admin Console</p>
          </div>
          <Button
            variant="custom"
            type="button"
            iconOnly
            className="rounded-lg p-2 text-slate-300 hover:bg-white/10 lg:hidden"
            aria-label="Close menu"
            onClick={() => setMobileNavOpen(false)}
          >
            <X size={20} />
          </Button>
        </div>
        <nav
          aria-label="Admin sections"
          className="flex-1 space-y-1 overflow-y-auto px-4 py-5"
        >
          {visibleTabs.map((item) => {
            const destinations: Record<Tab, string> = {
              overview: "/admin",
              submissions: "/admin/submissions",
              careers: "/admin/careers",
              cbseNotices: "/admin/cbse-notices",
              content: "/admin/pages",
              settings: "/admin/settings",
              news: "/admin/news",
              calendar: "/admin/school-calendar",
              uploads: "/admin/uploads",
              gallery: "/admin/gallery",
              staff: "/admin/staff",
              academics: "/admin/academics/teachers",
              masterData: "/admin/master-data/classes",
              disclosure: "/admin/disclosure",
              roles: "/admin/users",
            };
            const Icon = navIcons[item.id];
            const selected = tab === item.id && !initialSubmissionType;
            return (
              <div key={item.id}>
                <Link
                  href={destinations[item.id]}
                  onClick={() => setMobileNavOpen(false)}
                  aria-current={selected ? "page" : undefined}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition-colors ${selected ? "bg-[#ed6a08] text-white shadow-lg shadow-orange-950/20" : "text-slate-200 hover:bg-white/10 hover:text-white"}`}
                >
                  <Icon
                    size={21}
                    weight={selected ? "fill" : "regular"}
                    aria-hidden="true"
                  />
                  <span>
                    {item.label === "Overview" ? "Dashboard" : item.label}
                  </span>
                  {item.id === "submissions" && (
                    <span className="ml-auto text-slate-400" aria-hidden="true">
                      ⌄
                    </span>
                  )}
                </Link>
                {item.id === "submissions" &&
                  (initialSuperadmin ||
                    initialPermissions.includes("submissions")) && (
                    <div className="ml-9 mt-1 space-y-1 border-l border-white/10 pl-3">
                      {(
                        [
                          [
                            "Online admission",
                            "admissionEnquiries",
                            "online-admission",
                          ],
                          ["Contact enquiries", "generalEnquiries", "contact"],
                          [
                            "Parent complaints",
                            "parentComplaints",
                            "parent-complaints",
                          ],
                          [
                            "Student complaints",
                            "studentComplaints",
                            "student-complaints",
                          ],
                          [
                            "Privacy requests",
                            "privacyRequests",
                            "privacy-requests",
                          ],
                        ] as const
                      ).map(([label, type, slug]) => (
                        <Link
                          key={type}
                          href={`/admin/submissions/${slug}`}
                          onClick={() => setMobileNavOpen(false)}
                          className={`block rounded-lg px-3 py-2 text-xs font-medium ${initialSubmissionType === type ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/10 hover:text-white"}`}
                        >
                          {label}
                        </Link>
                      ))}
                    </div>
                  )}
                {item.id === "academics" &&
                  (initialSuperadmin ||
                    initialPermissions.includes("academics")) && (
                    <div className="ml-9 mt-1 space-y-1 border-l border-white/10 pl-3">
                      {(
                        [
                          ["Teachers", "teachers"],
                          ["Classes", "classes"],
                          ["Class timetable", "timetables/class"],
                          ["Exam timetable", "timetables/exam"],
                          ["CBSE Curriculum", "curriculum"],
                          ["CBSE Syllabus", "syllabus"],
                          ["CBSE Model Papers", "cbse-model-papers"],
                        ] as const
                      ).map(([label, section]) => (
                        <Link
                          key={section}
                          href={`/admin/academics/${section}`}
                          onClick={() => setMobileNavOpen(false)}
                          aria-current={
                            (section === "timetables/class" &&
                              initialTimetableSection === "weekly") ||
                            (section === "timetables/exam" &&
                              initialTimetableSection === "exam") ||
                            section === initialAcademicSection
                              ? "page"
                              : undefined
                          }
                          className={`block rounded-lg px-3 py-2 text-xs font-medium ${(section === "timetables/class" && initialTimetableSection === "weekly") || (section === "timetables/exam" && initialTimetableSection === "exam") || section === initialAcademicSection ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/10 hover:text-white"}`}
                        >
                          {label}
                        </Link>
                      ))}
                    </div>
                  )}
                {item.id === "masterData" &&
                  (initialSuperadmin ||
                    initialPermissions.includes("academics")) && (
                    <div className="ml-9 mt-1 space-y-1 border-l border-white/10 pl-3">
                      {(
                        [
                          ["Class groups", "class-groups"],
                          ["Streams", "streams"],
                          ["Classes", "classes"],
                          ["Sections", "sections"],
                          ["Sessions", "sessions"],
                          ["Subjects", "subjects"],
                          ["Designations", "designations"],
                          ["Exam types", "exam-types"],
                          ["Weekdays", "weekdays"],
                          ["Period slots", "period-slots"],
                        ] as const
                      ).map(([label, slug]) => (
                        <Link
                          key={slug}
                          href={`/admin/master-data/${slug}`}
                          onClick={() => setMobileNavOpen(false)}
                          aria-current={
                            initialMasterDataType ===
                              (
                                {
                                  "exam-types": "examTypes",
                                  "period-slots": "periodSlots",
                                  "class-groups": "classGroups",
                                } as Record<string, MasterType>
                              )[slug] || initialMasterDataType === slug
                              ? "page"
                              : undefined
                          }
                          className={`block rounded-lg px-3 py-2 text-xs font-medium ${initialMasterDataType === ({ "exam-types": "examTypes", "period-slots": "periodSlots", "class-groups": "classGroups" } as Record<string, MasterType>)[slug] || initialMasterDataType === slug ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/10 hover:text-white"}`}
                        >
                          {label}
                        </Link>
                      ))}
                    </div>
                  )}
              </div>
            );
          })}
          <Link
            href="/admin/profile"
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
          >
            <UserCircle size={21} aria-hidden="true" />
            <span>My profile</span>
          </Link>
        </nav>
        <div className="border-t border-white/15 p-4">
          <div className="flex items-center gap-2 rounded-xl px-2 py-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#ed6a08] text-lg font-semibold">
              {(adminEmail[0] || "A").toUpperCase()}
            </span>
            <Link
              href="/admin/profile"
              className="min-w-0 flex-1 rounded-lg px-1 py-1 text-white hover:text-orange-200"
            >
              <span className="block truncate text-sm font-semibold">
                {adminEmail}
              </span>
              <span className="block text-xs text-slate-300">
                {initialSuperadmin
                  ? "Superadmin · Profile"
                  : "Administrator · Profile"}
              </span>
            </Link>
            <Button
              variant="custom"
              type="button"
              iconOnly
              onClick={() => void logout()}
              aria-label="Sign out"
              title="Sign out"
              className="rounded-lg p-2 text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <SignOut size={19} />
            </Button>
          </div>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="flex h-[76px] items-center gap-4 px-4 sm:px-6 lg:px-8">
            <Button
              variant="custom"
              type="button"
              iconOnly
              aria-label="Open navigation"
              onClick={() => setMobileNavOpen(true)}
              className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
            >
              <List size={23} />
            </Button>
            <div className="hidden min-w-0 sm:block">
              <p className="truncate text-sm font-semibold text-slate-900">
                Satyam International School
              </p>
              <p className="text-xs text-slate-500">Admin Console</p>
            </div>
            <SearchInput
              className="ml-auto w-full max-w-[520px]"
              label="Search admin sections"
              value={sectionSearch}
              onChange={setSectionSearch}
              placeholder="Search students, admissions..."
              icon={<MagnifyingGlass size={20} />}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  const match = visibleTabs.find((item) =>
                    item.label
                      .toLowerCase()
                      .includes(event.currentTarget.value.toLowerCase()),
                  );
                  if (match) setTab(match.id);
                }
              }}
            />
            {initialSuperadmin && (
              <Link
                href="/admin/users"
                className="hidden items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-[#142456] hover:border-orange-400 hover:text-orange-700 xl:inline-flex"
              >
                <UsersThree size={18} />
                Users &amp; roles
              </Link>
            )}
            <Link
              href="/admin/profile"
              aria-label="Administrator profile"
              title="Profile"
              className="rounded-lg p-2 text-slate-600 hover:bg-orange-50 hover:text-orange-700"
            >
              <UserCircle size={22} />
            </Link>
            <Button
              variant="custom"
              type="button"
              iconOnly
              aria-label="Notifications"
              className="relative hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100 sm:block"
            >
              <Bell size={21} />
              <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-orange-500" />
            </Button>
            <div className="hidden items-center gap-3 border-l border-slate-200 pl-4 md:flex">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-orange-500 text-lg font-semibold text-white">
                {(adminEmail[0] || "A").toUpperCase()}
              </span>
              <span className="max-w-[180px]">
                <span className="block truncate text-sm font-semibold text-slate-900">
                  Admin User
                </span>
                <span className="block text-xs text-slate-500">
                  {initialSuperadmin ? "Super Admin" : "Administrator"}
                </span>
              </span>
              <Button
                variant="custom"
                type="button"
                onClick={() => void logout()}
                className="rounded-lg px-2 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Sign out
              </Button>
            </div>
          </div>
        </header>

        <div className="px-4 py-7 sm:px-6 lg:px-8">
          <main id="main-content" className="mx-auto max-w-[1500px]">
            {visibleTabs.length === 0 && (
              <p className="rounded-xl border border-border bg-white p-5 text-sm text-text-secondary">
                This role has no admin section access yet. Ask a superadmin to
                assign powers.
              </p>
            )}
            <div
              className={`mb-6 ${tab === "submissions" && (!initialSubmissionType || initialSubmissionType === "privacyRequests") ? "hidden" : ""}`}
            >
              <h1 className="text-3xl font-semibold leading-9">
                {initialSubmissionType
                  ? (
                      {
                        admissionEnquiries: "Online Admission Forms",
                        generalEnquiries: "Contact Enquiries",
                        contactEnquiries: "Contact Enquiries",
                        parentComplaints: "Parent Complaints",
                        studentComplaints: "Student Complaints",
                        privacyRequests: "Privacy Requests",
                      } as Record<string, string>
                    )[initialSubmissionType]
                  : visibleTabs.find((item) => item.id === tab)?.label}
              </h1>
              <p className="text-sm font-normal leading-5 mt-2 text-text-muted">
                {initialSubmissionType === "contactEnquiries"
                  ? "Manage enquiries, admission queries and general messages received from the website."
                  : initialSubmissionType === "parentComplaints"
                    ? "Review parent concerns, track follow up and keep a clear record of each resolution."
                    : initialSubmissionType === "studentComplaints"
                      ? "Review student concerns, track follow up and keep each complaint confidential."
                      : initialSubmissionType === "privacyRequests"
                        ? "Manage personal information requests and record each response securely."
                        : tab === "cbseNotices"
                          ? "Import, review and publish official CBSE notices and circulars."
                          : "Manage school enquiries, website content and published information."}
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

            {tab === "overview" &&
              (initialSuperadmin ||
                initialPermissions.includes("overview")) && (
                <OverviewPanel
                  dashboard={dashboard}
                  loading={loading}
                  countCards={countCards}
                  canViewSubmissions={
                    initialSuperadmin ||
                    initialPermissions.includes("submissions")
                  }
                  onViewAll={() => setTab("submissions")}
                />
              )}

            {tab === "submissions" &&
              (initialSuperadmin ||
                initialPermissions.includes("submissions")) &&
              (!initialSubmissionType ||
              initialSubmissionType === "contactEnquiries" ||
              initialSubmissionType === "parentComplaints" ||
              initialSubmissionType === "studentComplaints" ||
              initialSubmissionType === "privacyRequests" ? (
                <ContactEnquiriesPanel
                  complaintMode={
                    initialSubmissionType === "parentComplaints" ||
                    initialSubmissionType === "studentComplaints"
                  }
                  studentComplaintMode={
                    initialSubmissionType === "studentComplaints"
                  }
                  privacyMode={initialSubmissionType === "privacyRequests"}
                  allSubmissionsMode={!initialSubmissionType}
                  loading={loading}
                  submissions={submissions}
                  onUpdateStatus={updateStatus}
                  onExport={exportCsv}
                  onAddEnquiry={addEnquiry}
                  onAddNote={addSubmissionNote}
                />
              ) : (
                <SubmissionsPanel
                  privacyMode={initialSubmissionType === "privacyRequests"}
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
              ))}
            {tab === "cbseNotices" &&
              (initialSuperadmin ||
                initialPermissions.includes("cbseNotices")) && (
                <CbseNoticesManager />
              )}
            {tab === "careers" &&
              (initialSuperadmin || initialPermissions.includes("careers")) && (
                <CareerManagement />
              )}
            {tab === "content" &&
              (initialSuperadmin || initialPermissions.includes("pages")) && (
                <PagesManager onSaved={revalidate} />
              )}
            {tab === "settings" &&
              (initialSuperadmin ||
                initialPermissions.includes("settings")) && (
                <SettingsManager onSaved={revalidate} />
              )}
            {tab === "news" &&
              (initialSuperadmin ||
                initialPermissions.includes("calendar")) && (
                <NewsManager onSaved={revalidate} />
              )}
            {tab === "calendar" &&
              (initialSuperadmin ||
                initialPermissions.includes("calendar")) && (
                <div className="space-y-10">
                  <SchoolCalendarManager />
                </div>
              )}
            {tab === "uploads" &&
              (initialSuperadmin || initialPermissions.includes("uploads")) && (
                <div className="grid gap-4 lg:grid-cols-2">
                  <FileUpload folder="sis-school/images" />
                  <p className="text-sm font-normal leading-5 text-text-muted lg:col-span-2">
                    Uploads are signed on the server. The resulting secure URL
                    and public ID are saved to the mediaAssets collection.
                  </p>
                </div>
              )}
            {tab === "gallery" &&
              (initialSuperadmin || initialPermissions.includes("gallery")) && (
                <div className="space-y-8">
                  <section>
                    <h2 className="mb-2 font-semibold">
                      Gallery albums and photos
                    </h2>
                    <p className="mb-4 text-sm text-text-muted">
                      Each document in the gallery collection represents one
                      album. Add photos as a JSON array. Every photo needs a
                      title and an ImageKit file path or URL.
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
            {tab === "staff" &&
              (initialSuperadmin || initialPermissions.includes("staff")) && (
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
            {tab === "academics" &&
              (initialSuperadmin || initialPermissions.includes("academics")) &&
              (initialAcademicSection === "cbse-model-papers" ? (
                <ModelPapersManager />
              ) : initialAcademicSection === "curriculum" ||
              initialAcademicSection === "syllabus" ? (
                <CbseRecordsManager kind={initialAcademicSection} />
              ) : (
                <AcademicsManager
                  initialSection={
                    initialAcademicSection as
                      | "teachers"
                      | "classes"
                      | "timetables"
                      | undefined
                  }
                  initialTimetableSection={initialTimetableSection}
                />
              ))}
            {tab === "masterData" &&
              (initialSuperadmin ||
                initialPermissions.includes("academics")) && (
                <MasterDataManager initialType={initialMasterDataType} />
              )}
            {tab === "disclosure" &&
              (initialSuperadmin ||
                initialPermissions.includes("disclosure")) && (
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
                      <code>affiliation-number</code>,{" "}
                      <code>board-results</code>, or <code>campus-area</code>.
                      Set a numeric order to control the row position. Records
                      are published when saved.
                    </p>
                    <p className="mt-2">
                      Board result rows use keys such as{" "}
                      <code>class-x-year</code>, <code>class-x-registered</code>
                      , <code>class-x-passed</code>,{" "}
                      <code>class-x-pass-percentage</code>, and{" "}
                      <code>class-x-remarks</code>. Use the same keys with{" "}
                      <code>class-xii</code> for Class XII.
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
    </div>
  );
}
