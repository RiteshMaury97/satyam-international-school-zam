"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SearchInput } from "@/components/shared/form/SearchInput";
import { Button } from "@/components/shared/ui/Button";
import { JsonRecordManager, NewsManager } from "./managers";
import { ContactEnquiriesPanel, SubmissionsPanel } from "./dashboard-panels";
import { api, type Submission, type Tab } from "./shared";
import { CbseNoticesManager } from "./cbse-notices-manager";
import { CareerManagement } from "@/features/admin/careers/components/CareerDashboard";
import { AcademicsManager } from "@/features/academics/components/AcademicsManager";
import { CbseRecordsManager } from "@/features/cbse-curriculum/components/CbseRecordsManager";
import { ModelPapersManager } from "@/features/cbse-model-papers/components/ModelPapersManager";
import { MasterDataManager } from "@/features/master-data/components/MasterDataManager";
import { SchoolCalendarManager } from "@/features/school-calendar/components/SchoolCalendarManager";
import type { MasterType } from "@/lib/services/masterDataService";
import { Can } from "@/components/admin/can";
import { NotificationBell } from "@/components/admin/notifications/notification-bell";
import { NotificationCenter } from "@/components/admin/notifications/notification-center";
import { SystemActivity } from "@/components/admin/system-activity";
import { SecuritySettings } from "@/components/admin/security-settings";
import { SocialPostsAdmin } from "@/components/admin/social-posts-admin";
import { RoleAwareOverview } from "@/features/dashboard/components/RoleAwareOverview";
import {
  DASHBOARD_WIDGETS,
  permittedWidgets,
} from "@/features/dashboard/registry";
import type { AdminNavigationItem } from "@/config/admin-navigation";
import Image from "next/image";
import {
  Bell,
  ArrowSquareOut,
  CalendarBlank,
  ClipboardText,
  BellRinging,
  CaretDown,
  House,
  List,
  MagnifyingGlass,
  Monitor,
  Newspaper,
  Shield,
  SignOut,
  UsersThree,
  X,
} from "@phosphor-icons/react";

export function AdminConsole({
  initialAdminEmail,
  initialDisplayName,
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
  initialVisibleTabs,
}: {
  initialAdminEmail: string;
  initialDisplayName?: string;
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
  initialVisibleTabs?: AdminNavigationItem[];
}) {
  const visibleTabs = initialVisibleTabs ?? [];
  const pathname = usePathname();
  const dashboardWidgets = initialDashboardSections.length
    ? DASHBOARD_WIDGETS.filter((widget) =>
        initialDashboardSections.includes(widget.id),
      )
    : permittedWidgets(initialPermissions);
  const [tab, setTab] = useState<Tab>(
    visibleTabs.some((item) => item.id === initialTab)
      ? initialTab
      : (visibleTabs[0]?.id ?? "overview"),
  );
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [search, setSearch] = useState("");
  const [sectionSearch, setSectionSearch] = useState("");
  const dashboardLabels: Record<string, string> = {
    admissions: "Admissions",
    enquiries: "Enquiries",
    careers: "Careers",
    academics: "Academics",
    content: "Content",
    users: "Users & Access",
    security: "Security & Activity",
    privacy: "Privacy & Compliance",
    "my-workspace": "My Workspace",
    certificates: "Certificates",
  };
  const childSearchLabels: Partial<Record<Tab, string[]>> = {
    overview: dashboardWidgets.map(
      (widget) => dashboardLabels[widget.id] ?? widget.title,
    ),
    submissions: [
      "Online Admission",
      "Contact Enquiries",
      "Parent Complaints",
      "Student Complaints",
      "Privacy Requests",
    ],
    academics: [
      "Teachers",
      "Classes",
      "Class Timetable",
      "Exam Timetable",
      "Curriculum",
      "Syllabus",
      "Model Papers",
    ],
    masterData: [
      "Sessions",
      "Class Groups",
      "Streams",
      "Classes",
      "Sections",
      "Subjects",
      "Designations",
      "Exam Types",
      "Weekdays",
      "Period Slots",
    ],
    roles: ["Users", "Roles & Permissions"],
    notifications: ["Broadcast", "Notification Settings"],
  };
  const menuQuery = sectionSearch.trim().toLowerCase();
  const searchFilteredTabs = visibleTabs.filter(
    (item) =>
      !menuQuery ||
      item.label.toLowerCase().includes(menuQuery) ||
      childSearchLabels[item.id]?.some((label) =>
        label.toLowerCase().includes(menuQuery),
      ),
  );
  const matchesMenuLabel = (label: string) =>
    !menuQuery || label.toLowerCase().includes(menuQuery);
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [openMenuGroups, setOpenMenuGroups] = useState<Tab[]>([initialTab]);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const sidebarRef = useRef<HTMLElement>(null);
  const touchStartX = useRef<number | null>(null);
  const adminEmail = initialAdminEmail;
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
    roles: Shield,
    notifications: Bell,
    activity: ClipboardText,
    securitySettings: Shield,
  };
  const menuGroupsWithChildren: Tab[] = [
    "overview",
    "submissions",
    "academics",
    "masterData",
    "roles",
    "notifications",
  ];
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem("sis-admin-menu-groups");
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setOpenMenuGroups(
            parsed.filter(
              (id): id is Tab =>
                typeof id === "string" &&
                [
                  "overview",
                  "submissions",
                  "academics",
                  "masterData",
                  "roles",
                  "notifications",
                ].includes(id),
            ),
          );
        }
      }
    } catch {
      // Keep the active group's initial state when storage is unavailable.
    }
  }, []);
  function toggleMenuGroup(id: Tab) {
    setOpenMenuGroups((current) => {
      const next = current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id];
      try {
        window.localStorage.setItem(
          "sis-admin-menu-groups",
          JSON.stringify(next),
        );
      } catch {
        /* Storage is optional. */
      }
      return next;
    });
  }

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
      if (event.key === "Escape") {
        setProfileMenuOpen(false);
        setMobileNavOpen(false);
      }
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
  useEffect(() => setMobileNavOpen(false), [pathname]);
  useEffect(() => {
    if (!mobileNavOpen) return;
    const previousOverflow = document.body.style.overflow;
    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    document.body.style.overflow = "hidden";
    const sidebar = sidebarRef.current;
    const focusable = () =>
      sidebar?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
    focusable()?.[0]?.focus();
    function trapFocus(event: KeyboardEvent) {
      if (event.key !== "Tab") return;
      const items = focusable();
      if (!items?.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", trapFocus);
    return () => {
      document.removeEventListener("keydown", trapFocus);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [mobileNavOpen]);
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
        id="admin-sidebar"
        ref={sidebarRef}
        onTouchStart={(event) => {
          touchStartX.current = event.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(event) => {
          const start = touchStartX.current;
          if (start !== null && start - event.changedTouches[0].clientX > 60)
            setMobileNavOpen(false);
          touchStartX.current = null;
        }}
        aria-label="Admin menu"
        className={`fixed inset-y-0 left-0 z-40 flex w-[292px] flex-col bg-[var(--admin-sidebar-bg)] text-[var(--admin-sidebar-text)] shadow-xl transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 lg:shadow-none ${mobileNavOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex min-h-[84px] shrink-0 items-center gap-3 border-b border-[var(--admin-sidebar-border)] px-4">
          <Image
            src="/sis-logo.png"
            alt=""
            width={52}
            height={52}
            className="h-[44px] w-[44px] shrink-0 rounded-xl bg-white object-contain p-1"
          />
          <div className="min-w-0 flex-1">
            <p className="m-0 whitespace-normal text-[14px] font-bold leading-[1.2]">
              Satyam International School
            </p>
            <p className="mb-0 mt-1 text-[11px] text-[var(--admin-sidebar-muted)]">
              Admin Console
            </p>
          </div>
          <Button
            variant="custom"
            type="button"
            iconOnly
            className="min-h-11 min-w-11 rounded-lg p-2 text-slate-300 hover:bg-white/10 lg:hidden"
            aria-label="Close menu"
            onClick={() => setMobileNavOpen(false)}
          >
            <X size={20} />
          </Button>
        </div>
        <div className="shrink-0 px-3 pb-2 pt-3">
          <SearchInput
            inputRef={searchInputRef}
            className="w-full"
            surfaceClassName="h-10 gap-2 rounded-xl border-orange-300 bg-[#fffaf6] px-3 text-[#101f43] shadow-sm transition focus-within:border-orange-500 focus-within:ring-2 focus-within:ring-orange-200"
            inputClassName="text-sm text-[#101f43]"
            iconContainerClassName="text-orange-600"
            placeholderClassName="text-sm text-slate-500"
            label="Search menu"
            value={sectionSearch}
            onChange={setSectionSearch}
            placeholder="Search menu"
            icon={<MagnifyingGlass size={17} />}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                const match =
                  searchFilteredTabs.find((item) =>
                    item.label
                      .toLowerCase()
                      .includes(event.currentTarget.value.toLowerCase()),
                  ) ?? searchFilteredTabs[0];
                if (match) setTab(match.id);
              }
            }}
          />
          <p className="mb-0 mt-1 text-right text-[10px] text-[var(--admin-sidebar-muted)]">
            Ctrl / ⌘ K
          </p>
        </div>
        <nav
          aria-label="Admin"
          className="admin-sidebar-scroll relative min-h-0 flex-1 space-y-0 overflow-y-auto px-3 pb-4 pt-1"
        >
          {searchFilteredTabs.map((item, index) => {
            const Icon = navIcons[item.id];
            const selected =
              pathname === item.href &&
              !["academics", "masterData", "roles"].includes(item.id);
            const containsActive = tab === item.id && !selected;
            return (
              <div key={item.id}>
                {(index === 0 ||
                  item.group !== searchFilteredTabs[index - 1]?.group) && (
                  <p className="mb-1.5 mt-4 px-3 text-[10px] font-bold uppercase tracking-[.16em] text-[var(--admin-sidebar-muted)]">
                    {item.group}
                  </p>
                )}
                <div className="flex items-center gap-1">
                  <Link
                    href={item.href}
                    onClick={() => setMobileNavOpen(false)}
                    aria-current={selected ? "page" : undefined}
                    className={`relative flex min-h-10 max-lg:min-h-11 min-w-0 flex-1 items-center gap-3 rounded-lg px-3 text-left text-[13px] font-semibold transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--admin-sidebar-accent)] motion-reduce:transition-none ${selected ? "bg-[var(--admin-sidebar-active)] text-white before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:rounded-full before:bg-[var(--admin-sidebar-active-border)]" : containsActive ? "text-white" : "text-[var(--admin-sidebar-text)] hover:bg-[var(--admin-sidebar-hover)]"}`}
                  >
                    <Icon
                      size={20}
                      weight={selected ? "fill" : "regular"}
                      className={
                        selected
                          ? "text-[var(--admin-sidebar-accent)]"
                          : "text-[var(--admin-sidebar-muted)]"
                      }
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                    {item.id === "submissions" && (
                      <span
                        className="ml-auto text-slate-400"
                        aria-hidden="true"
                      >
                        ⌄
                      </span>
                    )}
                  </Link>
                  {menuGroupsWithChildren.includes(item.id) &&
                    (item.id !== "overview" || dashboardWidgets.length > 0) && (
                      <button
                        type="button"
                        aria-label={`${openMenuGroups.includes(item.id) ? "Collapse" : "Expand"} ${item.label}`}
                        aria-expanded={openMenuGroups.includes(item.id)}
                        aria-controls={`admin-menu-children-${item.id}`}
                        onClick={() => toggleMenuGroup(item.id)}
                        className={`grid size-10 shrink-0 place-items-center rounded-lg text-[var(--admin-sidebar-muted)] transition-colors hover:bg-[var(--admin-sidebar-hover)] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--admin-sidebar-accent)] max-lg:size-11 motion-reduce:transition-none ${containsActive ? "text-white" : ""}`}
                      >
                        <CaretDown
                          size={16}
                          className={`transition-transform duration-150 motion-reduce:transition-none ${openMenuGroups.includes(item.id) ? "rotate-180" : ""}`}
                          aria-hidden="true"
                        />
                      </button>
                    )}
                </div>
                <div
                  id={`admin-menu-children-${item.id}`}
                  className={`grid transition-[grid-template-rows] duration-200 motion-reduce:transition-none ${menuGroupsWithChildren.includes(item.id) && openMenuGroups.includes(item.id) ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                >
                  <div className="min-h-0 overflow-hidden">
                    {item.id === "roles" && (
                      <div className="ml-9 mt-1 space-y-1 border-l border-white/10 pl-3">
                        {matchesMenuLabel("Users") && (
                          <Link
                            href="/admin/users"
                            onClick={() => setMobileNavOpen(false)}
                            className={`flex min-h-9 items-center rounded-lg px-3 text-[13px] font-medium transition-colors hover:bg-[var(--admin-sidebar-hover)] hover:text-white ${pathname === "/admin/users" ? "bg-white/10 text-white" : "text-[var(--admin-sidebar-muted)]"}`}
                            aria-current={
                              pathname === "/admin/users" ? "page" : undefined
                            }
                          >
                            Users
                          </Link>
                        )}
                        {matchesMenuLabel("Roles & Permissions") && (
                          <Link
                            href="/admin/roles"
                            onClick={() => setMobileNavOpen(false)}
                            className={`flex min-h-9 items-center rounded-lg px-3 text-[13px] font-medium transition-colors hover:bg-[var(--admin-sidebar-hover)] hover:text-white ${pathname === "/admin/roles" ? "bg-white/10 text-white" : "text-[var(--admin-sidebar-muted)]"}`}
                            aria-current={
                              pathname === "/admin/roles" ? "page" : undefined
                            }
                          >
                            Roles &amp; Permissions
                          </Link>
                        )}
                      </div>
                    )}
                    {item.id === "notifications" && (
                      <div className="ml-9 mt-1 space-y-0.5 border-l border-[var(--admin-sidebar-border)] pl-3">
                        {initialPermissions.includes(
                          "notifications.broadcast",
                        ) &&
                          matchesMenuLabel("Broadcast") && (
                            <Link
                              href="/admin/notifications/broadcast"
                              onClick={() => setMobileNavOpen(false)}
                              aria-current={
                                pathname === "/admin/notifications/broadcast"
                                  ? "page"
                                  : undefined
                              }
                              className={`flex min-h-9 max-lg:min-h-11 items-center rounded-lg px-3 text-[13px] font-medium text-[var(--admin-sidebar-muted)] transition-colors hover:bg-[var(--admin-sidebar-hover)] hover:text-white ${pathname === "/admin/notifications/broadcast" ? "bg-white/10 text-white" : ""}`}
                            >
                              Broadcast
                            </Link>
                          )}
                        {initialPermissions.includes(
                          "notifications.settings",
                        ) &&
                          matchesMenuLabel("Notification Settings") && (
                            <Link
                              href="/admin/notifications/settings"
                              onClick={() => setMobileNavOpen(false)}
                              aria-current={
                                pathname === "/admin/notifications/settings"
                                  ? "page"
                                  : undefined
                              }
                              className={`flex min-h-9 max-lg:min-h-11 items-center rounded-lg px-3 text-[13px] font-medium text-[var(--admin-sidebar-muted)] transition-colors hover:bg-[var(--admin-sidebar-hover)] hover:text-white ${pathname === "/admin/notifications/settings" ? "bg-white/10 text-white" : ""}`}
                            >
                              Notification Settings
                            </Link>
                          )}
                      </div>
                    )}
                    {item.id === "overview" && dashboardWidgets.length > 0 && (
                      <div className="ml-9 mt-1 space-y-1 border-l border-white/10 pl-3">
                        {dashboardWidgets
                          .filter((widget) =>
                            matchesMenuLabel(
                              dashboardLabels[widget.id] ?? widget.title,
                            ),
                          )
                          .map((widget) => (
                            <Link
                              key={widget.id}
                              href={`/admin/dashboard/${widget.id}`}
                              onClick={() => setMobileNavOpen(false)}
                              aria-current={
                                pathname === `/admin/dashboard/${widget.id}`
                                  ? "page"
                                  : undefined
                              }
                              className={`flex min-h-9 items-center rounded-lg px-3 text-[13px] font-medium transition-colors hover:bg-[var(--admin-sidebar-hover)] hover:text-white ${pathname === `/admin/dashboard/${widget.id}` ? "bg-white/10 text-white before:mr-2 before:size-1.5 before:rounded-full before:bg-[var(--admin-sidebar-accent)] before:content-['']" : "text-[var(--admin-sidebar-muted)]"}`}
                            >
                              {dashboardLabels[widget.id] ?? widget.title}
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
                                "Online Admission",
                                "admissionEnquiries",
                                "online-admission",
                                "submissions.admission.view",
                              ],
                              [
                                "Contact Enquiries",
                                "generalEnquiries",
                                "contact",
                                "submissions.enquiries.view",
                              ],
                              [
                                "Parent Complaints",
                                "parentComplaints",
                                "parent-complaints",
                                "submissions.complaints.view",
                              ],
                              [
                                "Student Complaints",
                                "studentComplaints",
                                "student-complaints",
                                "submissions.complaints.view",
                              ],
                              [
                                "Privacy Requests",
                                "privacyRequests",
                                "privacy-requests",
                                "submissions.privacy.view",
                              ],
                            ] as const
                          )
                            .filter(
                              ([label, , , permission]) =>
                                matchesMenuLabel(label) &&
                                (initialSuperadmin ||
                                  initialPermissions.includes(permission)),
                            )
                            .map(([label, type, slug]) => (
                              <Link
                                key={type}
                                href={`/admin/submissions/${slug}`}
                                onClick={() => setMobileNavOpen(false)}
                                aria-current={
                                  initialSubmissionType === type
                                    ? "page"
                                    : undefined
                                }
                                className={`flex min-h-9 items-center rounded-lg px-3 text-[13px] font-medium transition-colors hover:bg-[var(--admin-sidebar-hover)] hover:text-white ${initialSubmissionType === type ? "bg-white/10 text-white before:mr-2 before:size-1.5 before:rounded-full before:bg-[var(--admin-sidebar-accent)] before:content-['']" : "text-[var(--admin-sidebar-muted)]"}`}
                              >
                                {label}
                              </Link>
                            ))}
                          {(initialSuperadmin ||
                            initialPermissions.includes(
                              "submissions.enquiries.view",
                            )) &&
                            matchesMenuLabel("Parent & Student Reviews") && (
                              <Link
                                href="/admin/reviews"
                                onClick={() => setMobileNavOpen(false)}
                                aria-current={
                                  pathname === "/admin/reviews"
                                    ? "page"
                                    : undefined
                                }
                                className={`flex min-h-9 items-center rounded-lg px-3 text-[13px] font-medium transition-colors hover:bg-[var(--admin-sidebar-hover)] hover:text-white ${pathname === "/admin/reviews" ? "bg-white/10 text-white before:mr-2 before:size-1.5 before:rounded-full before:bg-[var(--admin-sidebar-accent)] before:content-['']" : "text-[var(--admin-sidebar-muted)]"}`}
                              >
                                Parent &amp; Student Reviews
                              </Link>
                            )}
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
                                "Class Timetable",
                                "timetables/class",
                                "academics.timetables.",
                              ],
                              [
                                "Exam Timetable",
                                "timetables/exam",
                                "academics.timetables.",
                              ],
                              [
                                "Curriculum",
                                "curriculum",
                                "academics.cbseCurriculum.",
                              ],
                              [
                                "Syllabus",
                                "syllabus",
                                "academics.cbseSyllabus.",
                              ],
                              [
                                "Model Papers",
                                "cbse-model-papers",
                                "academics.modelPapers.",
                              ],
                            ] as const
                          )
                            .filter(
                              ([label, , prefix]) =>
                                matchesMenuLabel(label) &&
                                (initialSuperadmin ||
                                  initialPermissions.some((permission) =>
                                    permission.startsWith(prefix),
                                  )),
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
                                className={`flex min-h-9 items-center rounded-lg px-3 text-[13px] font-medium transition-colors hover:bg-[var(--admin-sidebar-hover)] hover:text-white ${(section === "timetables/class" && initialTimetableSection === "weekly") || (section === "timetables/exam" && initialTimetableSection === "exam") || section === initialAcademicSection ? "bg-white/10 text-white before:mr-2 before:size-1.5 before:rounded-full before:bg-[var(--admin-sidebar-accent)] before:content-['']" : "text-[var(--admin-sidebar-muted)]"}`}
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
                              ["Sessions", "sessions"],
                              ["Class Groups", "class-groups"],
                              ["Streams", "streams"],
                              ["Classes", "classes"],
                              ["Sections", "sections"],
                              ["Subjects", "subjects"],
                              ["Designations", "designations"],
                              ["Exam Types", "exam-types"],
                              ["Weekdays", "weekdays"],
                              ["Period slots", "period-slots"],
                            ] as const
                          )
                            .filter(([label]) => matchesMenuLabel(label))
                            .map(([label, slug]) => (
                              <Link
                                key={slug}
                                href={`/admin/master-data/${slug}`}
                                onClick={() => setMobileNavOpen(false)}
                                aria-current={
                                  pathname === `/admin/master-data/${slug}`
                                    ? "page"
                                    : undefined
                                }
                                className={`flex min-h-9 items-center rounded-lg px-3 text-[13px] font-medium transition-colors hover:bg-[var(--admin-sidebar-hover)] hover:text-white ${pathname === `/admin/master-data/${slug}` ? "bg-white/10 text-white before:mr-2 before:size-1.5 before:rounded-full before:bg-[var(--admin-sidebar-accent)] before:content-['']" : "text-[var(--admin-sidebar-muted)]"}`}
                              >
                                {label}
                              </Link>
                            ))}
                        </div>
                      )}
                  </div>
                </div>
              </div>
            );
          })}
        </nav>
        <div className="shrink-0 border-t border-[var(--admin-sidebar-border)] p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="mb-2 flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-[var(--admin-sidebar-text)] hover:bg-[var(--admin-sidebar-hover)] hover:text-white"
          >
            <ArrowSquareOut size={17} aria-hidden="true" />
            View website
          </a>
          <div className="flex items-center gap-2 rounded-xl px-2 py-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[var(--admin-sidebar-accent)] text-sm font-bold text-[var(--admin-sidebar-bg)]">
              {(adminEmail[0] || "A").toUpperCase()}
            </span>
            <Link
              href="/admin/profile"
              title={adminEmail}
              className="min-w-0 flex-1 rounded-lg px-1 py-1 text-white hover:text-orange-200"
            >
              <span className="block truncate text-sm font-semibold">
                {adminEmail.split("@")[0] || "Administrator"}
              </span>
              <span className="mt-0.5 inline-flex max-w-full truncate rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-[var(--admin-sidebar-muted)]">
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
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-slate-900 focus:shadow-lg"
        >
          Skip to main content
        </a>
        <header
          role="banner"
          className="sticky top-0 z-20 border-b border-[var(--admin-header-border)] bg-[var(--admin-header-bg)]/95 text-[var(--admin-header-text)] shadow-[0_8px_20px_-22px_rgba(16,35,79,.45)] backdrop-blur"
        >
          <div className="flex min-h-16 items-center gap-3 px-3 sm:px-5 lg:px-7">
            <Button
              variant="custom"
              type="button"
              iconOnly
              aria-label="Open navigation"
              aria-controls="admin-sidebar"
              aria-expanded={mobileNavOpen}
              onClick={() => setMobileNavOpen(true)}
              className="min-h-11 min-w-11 rounded-lg p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
            >
              <List size={23} />
            </Button>
            <div
              className="min-w-0 flex-1"
              title={
                initialSubmissionType
                  ? (
                      {
                        admissionEnquiries: "Admissions",
                        generalEnquiries: "Enquiries",
                        contactEnquiries: "Enquiries",
                        parentComplaints: "Parent Complaints",
                        studentComplaints: "Student Complaints",
                        privacyRequests: "Privacy Requests",
                      } as Record<string, string>
                    )[initialSubmissionType]
                  : (visibleTabs.find((item) => item.id === tab)?.label ??
                    "Admin Console")
              }
            >
              <p className="m-0 hidden truncate text-[11px] font-medium text-[var(--admin-header-muted)] sm:block">
                Admin Console <span aria-hidden="true">/</span>{" "}
                {visibleTabs.find((item) => item.id === tab)?.label ??
                  "Dashboard"}
              </p>
              <p className="m-0 truncate text-sm font-semibold text-[var(--admin-header-text)] sm:text-base">
                {initialSubmissionType
                  ? (
                      {
                        admissionEnquiries: "Admissions",
                        generalEnquiries: "Enquiries",
                        contactEnquiries: "Enquiries",
                        parentComplaints: "Parent Complaints",
                        studentComplaints: "Student Complaints",
                        privacyRequests: "Privacy Requests",
                      } as Record<string, string>
                    )[initialSubmissionType]
                  : (visibleTabs.find((item) => item.id === tab)?.label ??
                    "Dashboard")}
              </p>
            </div>
            {process.env.NEXT_PUBLIC_APP_ENV &&
              process.env.NEXT_PUBLIC_APP_ENV !== "production" && (
                <span className="hidden rounded-md border border-amber-300 bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-900 md:inline-flex">
                  {process.env.NEXT_PUBLIC_APP_ENV === "staging"
                    ? "Staging"
                    : "Development"}
                </span>
              )}
            <nav
              aria-label="Admin header actions"
              className="ml-auto flex shrink-0 items-center gap-1"
            >
              <span
                aria-hidden="true"
                className="hidden h-9 w-px bg-slate-200 sm:block"
              />
              <Can permission="notifications.view">
                <NotificationBell />
              </Can>
            </nav>
            <div ref={profileMenuRef} className="relative">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={profileMenuOpen}
                onClick={() => setProfileMenuOpen((value) => !value)}
                className="flex min-h-12 items-center gap-2 rounded-xl px-2 text-left transition hover:bg-orange-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-600 sm:gap-3 sm:px-3"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-orange-600 text-lg font-extrabold text-white">
                  {(adminEmail[0] || "A").toUpperCase()}
                </span>
                <span className="hidden max-w-[160px] sm:block">
                  <span className="block truncate text-sm font-bold text-[#10234f]">
                    {adminEmail}
                  </span>
                  <span className="block text-xs text-slate-500">
                    {initialSuperadmin ? "Super Admin" : initialRoleLabel}
                  </span>
                </span>
                <CaretDown
                  size={16}
                  className={`hidden text-[#142456] transition-transform sm:block ${profileMenuOpen ? "rotate-180" : ""}`}
                  aria-hidden="true"
                />
              </button>
              {profileMenuOpen && (
                <div
                  role="menu"
                  aria-label="Admin profile"
                  className="absolute right-0 top-full z-50 mt-2 w-[min(18rem,calc(100vw-1.5rem))] rounded-xl border border-slate-200 bg-white p-2 shadow-xl"
                >
                  <div className="border-b border-slate-100 px-3 py-2">
                    <p className="m-0 break-words text-sm font-bold text-[#10234f]">
                      {adminEmail}
                    </p>
                    <p className="m-0 text-xs text-slate-500">
                      {initialSuperadmin ? "Super Admin" : initialRoleLabel}
                    </p>
                  </div>
                  <Link
                    role="menuitem"
                    href="/admin/profile"
                    onClick={() => setProfileMenuOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm font-semibold text-[#142456] hover:bg-orange-50"
                  >
                    My profile
                  </Link>
                  {initialSuperadmin && (
                    <Link
                      role="menuitem"
                      href="/admin/security-settings"
                      onClick={() => setProfileMenuOpen(false)}
                      className="block rounded-lg px-3 py-2 text-sm font-semibold text-[#142456] hover:bg-orange-50"
                    >
                      Security Settings
                    </Link>
                  )}
                  {initialPermissions.includes("notifications.view") && (
                    <Link
                      role="menuitem"
                      href="/admin/notifications/preferences"
                      onClick={() => setProfileMenuOpen(false)}
                      className="block rounded-lg px-3 py-2 text-sm font-semibold text-[#142456] hover:bg-orange-50"
                    >
                      Notification Preferences
                    </Link>
                  )}
                  <button
                    role="menuitem"
                    type="button"
                    onClick={() => void logout()}
                    className="w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-red-700 hover:bg-red-50"
                  >
                    Sign out
                  </button>
                </div>
              )}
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
                displayName={initialDisplayName}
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
            {tab === "news" &&
              (initialSuperadmin ||
                initialPermissions.some((permission) =>
                  permission.startsWith("notices."),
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
          </main>
        </div>
      </div>
    </div>
  );
}
