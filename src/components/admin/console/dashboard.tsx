"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { SearchInput } from "@/components/shared/form/SearchInput";
import { Button } from "@/components/shared/ui/Button";
import { JsonRecordManager, NewsManager, PagesManager } from "./managers";
import { ContactEnquiriesPanel, SubmissionsPanel } from "./dashboard-panels";
import { api, tabs, type Submission, type Tab } from "./shared";
import { CbseNoticesManager } from "./cbse-notices-manager";
import { CareerManagement } from "@/features/admin/careers/components/CareerDashboard";
import { AcademicsManager } from "@/features/academics/components/AcademicsManager";
import { CbseRecordsManager } from "@/features/cbse-curriculum/components/CbseRecordsManager";
import { ModelPapersManager } from "@/features/cbse-model-papers/components/ModelPapersManager";
import { MasterDataManager } from "@/features/master-data/components/MasterDataManager";
import { SchoolCalendarManager } from "@/features/school-calendar/components/SchoolCalendarManager";
import type { MasterType } from "@/lib/services/masterDataService";
import { ALL_PERMISSIONS } from "@/lib/permissions";
import { Can } from "@/components/admin/can";
import { NotificationBell } from "@/components/admin/notifications/notification-bell";
import { NotificationCenter } from "@/components/admin/notifications/notification-center";
import { SystemActivity } from "@/components/admin/system-activity";
import { SecuritySettings } from "@/components/admin/security-settings";
import { SocialPostsAdmin } from "@/components/admin/social-posts-admin";
import { RoleAwareOverview } from "@/features/dashboard/components/RoleAwareOverview";
import { DASHBOARD_WIDGETS } from "@/features/dashboard/registry";
import Image from "next/image";
import {
  Bell,
  BookOpen,
  CalendarBlank,
  ClipboardText,
  BellRinging,
  CaretDown,
  Gear,
  House,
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
  initialNotificationMode,
  initialDashboardSections = [],
  initialRoleLabel = "Administrator",
}: {
  initialAdminEmail: string;
  initialPermissions: string[];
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
  initialMasterDataType?: MasterType | "roles";
  initialNotificationMode?: "list" | "preferences" | "settings" | "broadcast";
  initialDashboardSections?: string[];
  initialRoleLabel?: string;
}) {
  const tabPermission: Partial<Record<Tab, string[]>> = {
    academics: [
      "academics.manage",
      ...ALL_PERMISSIONS.filter(
        (permission) =>
          permission.startsWith("academics.") &&
          permission.split(".").length > 2,
      ),
    ],
    masterData: ["masterData.view", "masterData.manage"],
    careers: ["careers.view", "careers.manage", "careers.applications.view"],
    overview: ["overview.view"],
    submissions: [
      "submissions.admission.view",
      "submissions.enquiries.view",
      "submissions.complaints.view",
      "submissions.privacy.view",
    ],
    cbseNotices: [
      "cbseNotices.view",
      "cbseNotices.create",
      "cbseNotices.edit",
      "cbseNotices.delete",
      "cbseNotices.publish",
    ],
    content: [
      "pages.view",
      "pages.create",
      "pages.edit",
      "pages.delete",
      "pages.publish",
    ],
    news: ["notices.view"],
    calendar: [
      "calendar.view",
      "calendar.create",
      "calendar.edit",
      "calendar.delete",
      "calendar.publish",
      "calendar.manage",
    ],
    socialPosts: [
      "socialPosts.view",
      "socialPosts.create",
      "socialPosts.edit",
      "socialPosts.delete",
      "socialPosts.publish",
    ],
    disclosure: ["disclosure.view", "disclosure.manage"],
    notifications: [
      "notifications.view",
      "notifications.settings",
      "notifications.broadcast",
    ],
    activity: ["activity.view"],
    securitySettings: [],
  };
  const visibleTabs = tabs.filter((item) =>
    item.id === "overview"
      ? true
      : item.id === "roles"
        ? initialSuperadmin ||
          initialPermissions.some((permission) =>
            [
              "users.view",
              "users.manage",
              "roles.view",
              "roles.manage",
              "masterData.roles.manage",
            ].includes(permission),
          )
        : item.id === "securitySettings"
          ? initialSuperadmin
          : initialSuperadmin ||
            (tabPermission[item.id]?.some((permission) =>
              initialPermissions.includes(permission),
            ) ??
              false),
  );
  const dashboardWidgets = DASHBOARD_WIDGETS.filter((widget) =>
    initialDashboardSections.includes(widget.id),
  );
  const [tab, setTab] = useState<Tab>(
    visibleTabs.some((item) => item.id === initialTab)
      ? initialTab
      : (visibleTabs[0]?.id ?? "overview"),
  );
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [search, setSearch] = useState("");
  const [sectionSearch, setSectionSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const adminEmail = initialAdminEmail;
  const canViewUserRoles = initialSuperadmin || initialPermissions.some((permission) =>
    ["users.view", "users.manage", "roles.view", "roles.manage", "masterData.roles.manage"].includes(permission),
  );
  const canViewSecuritySettings = visibleTabs.some((item) => item.id === "securitySettings");
  const navIcons = {
    careers: UsersThree,
    overview: House,
    submissions: ClipboardText,
    cbseNotices: BellRinging,
    content: Monitor,
    news: Newspaper,
    calendar: CalendarBlank,
    socialPosts: Newspaper,
    academics: CalendarBlank,
    masterData: List,
    disclosure: BookOpen,
    roles: Shield,
    notifications: Bell,
    activity: ClipboardText,
    securitySettings: Shield,
  };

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

  function permissionForSubmission(
    row: Submission,
    purpose: "manage" | "export",
  ) {
    const permissions: Record<string, string> = {
      admissionEnquiries:
        purpose === "manage"
          ? "submissions.admission.manage"
          : "submissions.admission.export",
      generalEnquiries:
        purpose === "manage"
          ? "submissions.enquiries.manage"
          : "submissions.enquiries.export",
      parentComplaints:
        purpose === "manage"
          ? "submissions.complaints.resolve"
          : "submissions.complaints.export",
      studentComplaints:
        purpose === "manage"
          ? "submissions.complaints.resolve"
          : "submissions.complaints.export",
      privacyRequests:
        purpose === "manage"
          ? "submissions.privacy.resolve"
          : "submissions.privacy.export",
    };
    return permissions[row.submissionType];
  }
  const canUpdateSubmission = useCallback(
    (row: Submission) =>
      initialSuperadmin ||
      initialPermissions.includes(permissionForSubmission(row, "manage")),
    [initialPermissions, initialSuperadmin],
  );
  const canExportSubmission = useCallback(
    (row: Submission) =>
      initialSuperadmin ||
      initialPermissions.includes(permissionForSubmission(row, "export")),
    [initialPermissions, initialSuperadmin],
  );
  const canExportSubmissions =
    initialSuperadmin || submissions.some(canExportSubmission);
  const canAddSubmission =
    initialSuperadmin ||
    initialPermissions.includes("submissions.enquiries.manage");

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
      if (event.key === "Escape") setProfileMenuOpen(false);
    }
    function onPointerDown(event: PointerEvent) {
      if (!profileMenuRef.current?.contains(event.target as Node))
        setProfileMenuOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);
  async function exportCsv(filters?: {
    type?: string;
    status?: string;
    search?: string;
    assignment?: string;
    category?: string;
    period?: string;
  }) {
    const query = new URLSearchParams();
    const type = filters?.type ?? initialSubmissionType;
    if (type && type !== "all") query.set("type", type);
    if (filters?.status) query.set("status", filters.status);
    if (filters?.search) query.set("search", filters.search);
    if (filters?.assignment) query.set("assignment", filters.assignment);
    if (filters?.category) query.set("category", filters.category);
    if (filters?.period) query.set("period", filters.period);
    const response = await fetch(`/api/admin/submissions/export?${query}`, {
      cache: "no-store",
    });
    if (!response.ok) {
      setError("Submissions could not be exported.");
      return;
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "school-submissions.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function logout() {
    await fetch("/api/admin/session", { method: "DELETE" });
    window.location.assign("/admin/login");
  }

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
              news: "/admin/news",
              calendar: "/admin/school-calendar",
              socialPosts: "/admin/social-posts",
              academics: "/admin/academics/teachers",
              masterData: "/admin/master-data/classes",
              disclosure: "/admin/disclosure",
              roles: "/admin/users",
              notifications: "/admin/notifications",
              activity: "/admin/system-activity",
              securitySettings: "/admin/security-settings",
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
                {item.id === "roles" && (
                  <div className="ml-9 mt-1 space-y-1 border-l border-white/10 pl-3">
                    <Link
                      href="/admin/users"
                      onClick={() => setMobileNavOpen(false)}
                      className="block rounded-lg px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
                    >
                      Users
                    </Link>
                    <Link
                      href="/admin/roles"
                      onClick={() => setMobileNavOpen(false)}
                      className="block rounded-lg px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
                    >
                      Roles &amp; permissions
                    </Link>
                  </div>
                )}
                {item.id === "overview" && dashboardWidgets.length > 0 && (
                  <div className="ml-9 mt-1 space-y-1 border-l border-white/10 pl-3">
                    {dashboardWidgets.map((widget) => (
                      <Link
                        key={widget.id}
                        href={`/admin/dashboard/${widget.id}`}
                        onClick={() => setMobileNavOpen(false)}
                        className="block rounded-lg px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
                      >
                        {widget.title}
                      </Link>
                    ))}
                  </div>
                )}
                {item.id === "submissions" &&
                  (initialSuperadmin ||
                    initialPermissions.some((permission) =>
                      permission.startsWith("submissions."),
                    )) && (
                    <div className="ml-9 mt-1 space-y-1 border-l border-white/10 pl-3">
                      {(
                        [
                          [
                            "Online admission",
                            "admissionEnquiries",
                            "online-admission",
                            "submissions.admission.view",
                          ],
                          [
                            "Contact enquiries",
                            "generalEnquiries",
                            "contact",
                            "submissions.enquiries.view",
                          ],
                          [
                            "Parent complaints",
                            "parentComplaints",
                            "parent-complaints",
                            "submissions.complaints.view",
                          ],
                          [
                            "Student complaints",
                            "studentComplaints",
                            "student-complaints",
                            "submissions.complaints.view",
                          ],
                          [
                            "Privacy requests",
                            "privacyRequests",
                            "privacy-requests",
                            "submissions.privacy.view",
                          ],
                        ] as const
                      )
                        .filter(
                          ([, , , permission]) =>
                            initialSuperadmin ||
                            initialPermissions.includes(permission),
                        )
                        .map(([label, type, slug]) => (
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
                    initialPermissions.some((permission) =>
                      permission.startsWith("academics."),
                    )) && (
                    <div className="ml-9 mt-1 space-y-1 border-l border-white/10 pl-3">
                      {(
                        [
                          ["Teachers", "teachers", "academics.teachers."],
                          ["Classes", "classes", "academics.classes."],
                          [
                            "Class timetable",
                            "timetables/class",
                            "academics.timetables.",
                          ],
                          [
                            "Exam timetable",
                            "timetables/exam",
                            "academics.timetables.",
                          ],
                          [
                            "CBSE Curriculum",
                            "curriculum",
                            "academics.cbseCurriculum.",
                          ],
                          [
                            "CBSE Syllabus",
                            "syllabus",
                            "academics.cbseSyllabus.",
                          ],
                          [
                            "CBSE Model Papers",
                            "cbse-model-papers",
                            "academics.modelPapers.",
                          ],
                        ] as const
                      )
                        .filter(
                          ([, , prefix]) =>
                            initialSuperadmin ||
                            initialPermissions.some((permission) =>
                              permission.startsWith(prefix),
                            ),
                        )
                        .map(([label, section]) => (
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
                    initialPermissions.some((permission) =>
                      permission.startsWith("masterData."),
                    )) && (
                    <div className="ml-9 mt-1 space-y-1 border-l border-white/10 pl-3">
                      {(
                        [
                          ["Roles", "roles"],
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
                      )
                        .filter(
                          ([, slug]) =>
                            slug !== "roles" ||
                            initialSuperadmin ||
                            initialPermissions.includes(
                              "masterData.roles.manage",
                            ),
                        )
                        .map(([label, slug]) => (
                          <Link
                            key={slug}
                            href={
                              slug === "roles"
                                ? "/admin/roles"
                                : `/admin/master-data/${slug}`
                            }
                            onClick={() => setMobileNavOpen(false)}
                            aria-current={
                              initialMasterDataType ===
                                (
                                  {
                                    "exam-types": "examTypes",
                                    "period-slots": "periodSlots",
                                    "class-groups": "classGroups",
                                    roles: "roles",
                                  } as Record<string, MasterType | "roles">
                                )[slug] || initialMasterDataType === slug
                                ? "page"
                                : undefined
                            }
                            className={`block rounded-lg px-3 py-2 text-xs font-medium ${initialMasterDataType === ({ "exam-types": "examTypes", "period-slots": "periodSlots", "class-groups": "classGroups", roles: "roles" } as Record<string, MasterType | "roles">)[slug] || initialMasterDataType === slug ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/10 hover:text-white"}`}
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
        <header className="sticky top-0 z-20 overflow-visible border-b-[3px] border-orange-500 bg-white/95 shadow-[0_8px_24px_-24px_rgba(16,35,79,.8)] backdrop-blur">
          <div className="relative z-10 flex min-h-[82px] flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6 lg:flex-nowrap lg:px-8">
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
            <Link href="/admin" className="relative z-10 flex min-w-0 shrink-0 items-center gap-3 rounded-lg pr-2 text-[#10234f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-600">
              <Image src="/sis-logo.png" alt="" width={50} height={50} className="size-12 shrink-0 object-contain sm:size-[50px]" />
              <span className="hidden min-w-0 sm:block">
                <span className="block max-w-[220px] truncate text-sm font-extrabold leading-5 xl:max-w-[270px] xl:text-base">Satyam International School</span>
                <span className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-orange-600 px-2.5 py-1 text-[10px] font-bold leading-none text-white"><Gear size={12} weight="fill" aria-hidden="true" />Admin Console</span>
              </span>
            </Link>
            <div className="relative z-10 order-3 w-full min-w-0 lg:order-none lg:ml-auto lg:max-w-[520px] [&_input]:pr-20">
            <SearchInput
              inputRef={searchInputRef}
              className="w-full"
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
              <kbd aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded-md border border-slate-300 bg-slate-50 px-2 py-1 text-[10px] font-semibold text-slate-500">Ctrl + K</kbd>
            </div>
            {canViewUserRoles && (
              <Link
                href="/admin/users"
                className="relative z-10 hidden min-h-12 shrink-0 items-center gap-2 rounded-xl border border-orange-500 px-4 text-sm font-bold text-[#142456] transition hover:bg-orange-50 hover:text-orange-700 xl:inline-flex"
              >
                <UsersThree size={18} />
                Users &amp; roles
              </Link>
            )}
            <div className="relative z-10 ml-auto flex shrink-0 items-center gap-2 lg:ml-0">
              <Link href={canViewSecuritySettings ? "/admin/security-settings" : "/admin/profile"} aria-label="Settings" title="Settings" className="grid size-10 place-items-center rounded-xl text-[#142456] transition hover:bg-orange-50 hover:text-orange-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-600">
                <Gear size={22} />
              </Link>
              <span aria-hidden="true" className="hidden h-9 w-px bg-slate-200 sm:block" />
              <Can permission="notifications.view"><NotificationBell /></Can>
              <span aria-hidden="true" className="hidden h-9 w-px bg-slate-200 sm:block" />
              <div ref={profileMenuRef} className="relative">
                <button type="button" aria-haspopup="menu" aria-expanded={profileMenuOpen} onClick={() => setProfileMenuOpen((value) => !value)} className="flex min-h-12 items-center gap-2 rounded-xl px-2 text-left transition hover:bg-orange-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-600 sm:gap-3 sm:px-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-orange-600 text-lg font-extrabold text-white">{(adminEmail[0] || "A").toUpperCase()}</span>
                  <span className="hidden max-w-[160px] sm:block">
                    <span className="block truncate text-sm font-bold text-[#10234f]">{adminEmail}</span>
                    <span className="block text-xs text-slate-500">{initialSuperadmin ? "Super Admin" : initialRoleLabel}</span>
                  </span>
                  <CaretDown size={16} className={`hidden text-[#142456] transition-transform sm:block ${profileMenuOpen ? "rotate-180" : ""}`} aria-hidden="true" />
                </button>
                {profileMenuOpen && (
                  <div role="menu" aria-label="Admin profile" className="absolute right-0 top-full z-50 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                    <div className="border-b border-slate-100 px-3 py-2 sm:hidden">
                      <p className="m-0 truncate text-sm font-bold text-[#10234f]">{adminEmail}</p>
                      <p className="m-0 text-xs text-slate-500">{initialSuperadmin ? "Super Admin" : initialRoleLabel}</p>
                    </div>
                    <Link role="menuitem" href="/admin/profile" onClick={() => setProfileMenuOpen(false)} className="block rounded-lg px-3 py-2 text-sm font-semibold text-[#142456] hover:bg-orange-50">My profile</Link>
                    {canViewSecuritySettings && <Link role="menuitem" href="/admin/security-settings" onClick={() => setProfileMenuOpen(false)} className="block rounded-lg px-3 py-2 text-sm font-semibold text-[#142456] hover:bg-orange-50">Security settings</Link>}
                    <button role="menuitem" type="button" onClick={() => void logout()} className="w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-red-700 hover:bg-red-50">Sign out</button>
                  </div>
                )}
              </div>
            </div>
          </div>
          <svg aria-hidden="true" viewBox="0 0 1440 38" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-7 w-full">
            <path d="M0 36C170 34 300 38 420 35C520 33 536 8 630 0C565 2 535 22 482 31C400 39 194 31 0 29Z" fill="#f97316" />
            <path d="M0 31C170 29 300 33 420 30C505 28 528 10 580 3C539 7 513 20 466 27C390 34 190 26 0 24Z" fill="#10234f" />
          </svg>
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
              className={`mb-6 ${tab === "overview" || tab === "careers" || tab === "notifications" || tab === "activity" || tab === "securitySettings" || (tab === "submissions" && (!initialSubmissionType || initialSubmissionType === "privacyRequests")) ? "hidden" : ""}`}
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

            {tab === "overview" && (
              <RoleAwareOverview
                email={initialAdminEmail}
                superadmin={initialSuperadmin}
                permissions={initialPermissions}
                roleLabel={initialRoleLabel}
              />
            )}

            {tab === "notifications" &&
              (initialSuperadmin ||
                initialPermissions.includes("notifications.view")) && (
                <section className="space-y-5">
                  <nav
                    aria-label="Notification pages"
                    className="flex flex-wrap gap-3 text-sm text-orange-700"
                  >
                    <Link
                      href="/admin/notifications/preferences"
                      className="hover:underline"
                    >
                      Preferences
                    </Link>
                    <Can permission="notifications.settings">
                      <Link
                        href="/admin/notifications/settings"
                        className="hover:underline"
                      >
                        Settings
                      </Link>
                    </Can>
                    <Can permission="notifications.broadcast">
                      <Link
                        href="/admin/notifications/broadcast"
                        className="hover:underline"
                      >
                        Broadcast
                      </Link>
                    </Can>
                  </nav>
                  <NotificationCenter
                    mode={initialNotificationMode ?? "list"}
                  />
                </section>
              )}

            {tab === "activity" &&
              (initialSuperadmin ||
                initialPermissions.includes("activity.view")) && (
                <SystemActivity
                  canExport={
                    initialSuperadmin ||
                    initialPermissions.includes("activity.export")
                  }
                />
              )}

            {tab === "securitySettings" && initialSuperadmin && (
              <SecuritySettings />
            )}

            {tab === "submissions" &&
              (initialSuperadmin ||
                initialPermissions.some((permission) =>
                  permission.startsWith("submissions."),
                )) &&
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
                  canExport={canExportSubmissions}
                  canAddEnquiry={canAddSubmission}
                  canUpdateStatus={canUpdateSubmission}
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
                  canExport={canExportSubmissions}
                  canUpdateStatus={canUpdateSubmission}
                />
              ))}
            {tab === "cbseNotices" &&
              (initialSuperadmin ||
                initialPermissions.includes("cbseNotices.view")) && (
                <CbseNoticesManager
                  canEdit={
                    initialSuperadmin ||
                    initialPermissions.includes("cbseNotices.edit")
                  }
                  canDelete={
                    initialSuperadmin ||
                    initialPermissions.includes("cbseNotices.delete")
                  }
                  canPublish={
                    initialSuperadmin ||
                    initialPermissions.includes("cbseNotices.publish")
                  }
                  canSync={
                    initialSuperadmin ||
                    initialPermissions.includes("cbseNotices.create")
                  }
                />
              )}
            {tab === "careers" &&
              (initialSuperadmin ||
                initialPermissions.some((permission) =>
                  permission.startsWith("careers."),
                )) && (
                <CareerManagement
                  canManage={
                    initialSuperadmin ||
                    initialPermissions.includes("careers.manage")
                  }
                  canViewApplications={
                    initialSuperadmin ||
                    initialPermissions.includes("careers.applications.view")
                  }
                />
              )}
            {tab === "content" &&
              (initialSuperadmin ||
                initialPermissions.some((permission) =>
                  permission.startsWith("pages."),
                )) && (
                <PagesManager
                  onSaved={revalidate}
                  canEdit={
                    initialSuperadmin ||
                    (initialPermissions.includes("pages.edit") &&
                      initialPermissions.includes("pages.publish"))
                  }
                />
              )}
            {tab === "news" &&
              (initialSuperadmin ||
                initialPermissions.some((permission) =>
                  permission.startsWith("calendar."),
                )) && (
                <NewsManager
                  onSaved={revalidate}
                  canCreate={
                    initialSuperadmin ||
                    initialPermissions.includes("notices.create")
                  }
                  canEdit={
                    initialSuperadmin ||
                    initialPermissions.includes("notices.edit")
                  }
                  canDelete={
                    initialSuperadmin ||
                    initialPermissions.includes("notices.delete")
                  }
                  canPublish={
                    initialSuperadmin ||
                    initialPermissions.includes("notices.publish")
                  }
                />
              )}
            {tab === "calendar" &&
              (initialSuperadmin ||
                initialPermissions.some((permission) =>
                  permission.startsWith("calendar."),
                )) && (
                <div className="space-y-10">
                  <SchoolCalendarManager
                    canCreate={
                      initialSuperadmin ||
                      initialPermissions.includes("calendar.create")
                    }
                    canEdit={
                      initialSuperadmin ||
                      initialPermissions.includes("calendar.edit")
                    }
                    canDelete={
                      initialSuperadmin ||
                      initialPermissions.includes("calendar.delete")
                    }
                    canPublish={
                      initialSuperadmin ||
                      initialPermissions.includes("calendar.publish")
                    }
                  />
                </div>
              )}
            {tab === "socialPosts" &&
              (initialSuperadmin ||
                initialPermissions.includes("socialPosts.view")) && (
                <SocialPostsAdmin permissions={initialPermissions} embedded />
              )}
            {tab === "academics" &&
              (initialSuperadmin ||
                initialPermissions.some(
                  (permission) =>
                    permission.startsWith("academics.") &&
                    permission.split(".").length > 2,
                )) &&
              (initialAcademicSection === "cbse-model-papers" ? (
                <ModelPapersManager
                  canCreate={
                    initialSuperadmin ||
                    initialPermissions.includes("academics.modelPapers.create")
                  }
                  canEdit={
                    initialSuperadmin ||
                    initialPermissions.includes("academics.modelPapers.edit")
                  }
                  canDelete={
                    initialSuperadmin ||
                    initialPermissions.includes("academics.modelPapers.delete")
                  }
                  canPublish={
                    initialSuperadmin ||
                    initialPermissions.includes("academics.modelPapers.publish")
                  }
                />
              ) : initialAcademicSection === "curriculum" ||
                initialAcademicSection === "syllabus" ? (
                <CbseRecordsManager
                  kind={initialAcademicSection}
                  canCreate={
                    initialSuperadmin ||
                    initialPermissions.includes(
                      initialAcademicSection === "syllabus"
                        ? "academics.cbseSyllabus.create"
                        : "academics.cbseCurriculum.create",
                    )
                  }
                  canEdit={
                    initialSuperadmin ||
                    initialPermissions.includes(
                      initialAcademicSection === "syllabus"
                        ? "academics.cbseSyllabus.edit"
                        : "academics.cbseCurriculum.edit",
                    )
                  }
                  canDelete={
                    initialSuperadmin ||
                    initialPermissions.includes(
                      initialAcademicSection === "syllabus"
                        ? "academics.cbseSyllabus.delete"
                        : "academics.cbseCurriculum.delete",
                    )
                  }
                  canPublish={
                    initialSuperadmin ||
                    initialPermissions.includes(
                      initialAcademicSection === "syllabus"
                        ? "academics.cbseSyllabus.publish"
                        : "academics.cbseCurriculum.publish",
                    )
                  }
                />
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
                  permissions={initialPermissions}
                  superadmin={initialSuperadmin}
                />
              ))}
            {tab === "masterData" &&
              (initialSuperadmin ||
                initialPermissions.some((permission) =>
                  permission.startsWith("masterData."),
                )) && (
                <MasterDataManager
                  initialType={initialMasterDataType}
                  canManage={
                    initialSuperadmin ||
                    initialPermissions.includes("masterData.manage")
                  }
                />
              )}
            {tab === "disclosure" &&
              (initialSuperadmin ||
                initialPermissions.some((permission) =>
                  permission.startsWith("disclosure."),
                )) && (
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
                    canCreate={
                      initialSuperadmin ||
                      initialPermissions.includes("disclosure.manage")
                    }
                    canEdit={
                      initialSuperadmin ||
                      initialPermissions.includes("disclosure.manage")
                    }
                    canDelete={
                      initialSuperadmin ||
                      initialPermissions.includes("disclosure.manage")
                    }
                    canPublish={
                      initialSuperadmin ||
                      initialPermissions.includes("disclosure.manage")
                    }
                    fields={["section", "key", "label", "value", "order"]}
                    onSaved={revalidate}
                  />
                </div>
              )}
          </main>
        </div>
      </div>
    </div>
  );
}
