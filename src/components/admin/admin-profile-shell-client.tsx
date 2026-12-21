"use client";

import {
  ExternalLink as ArrowSquareOut,
  Bell,
  BellRing as BellRinging,
  Briefcase,
  CalendarDays as CalendarBlank,
  ClipboardList as ClipboardText,
  Settings as Gear,
  House,
  List,
  Search as MagnifyingGlass,
  Monitor,
  Newspaper,
  Shield,
  LogOut as SignOut,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { SearchInput } from "@/components/shared/form/SearchInput";
import { NotificationBell as SpectrumNotificationBell } from "@/components/spectrumui/notification-bell";

import type { AdminNavigationItem } from "@/config/admin-navigation";
import { permittedWidgets } from "@/features/dashboard/registry";

const icons = {
  careers: Briefcase,
  bookings: CalendarBlank,
  academics: CalendarBlank,
  masterData: List,
  overview: House,
  submissions: ClipboardText,
  cbseNotices: BellRinging,
  content: Monitor,
  news: Newspaper,
  calendar: CalendarBlank,
  socialPosts: Newspaper,
  roles: Shield,
  notifications: Bell,
  activity: ClipboardText,
  securitySettings: Gear,
};

export function AdminProfileShell({
  children,
  email,
  role,
  permissions,
  superadmin,
  activeSection = "profile",
  visibleTabs: permittedNavigation = [],
}: {
  children: ReactNode;
  email: string;
  role: string;
  permissions: string[];
  superadmin: boolean;
  activeSection?: "profile" | "roles";
  visibleTabs?: AdminNavigationItem[];
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [menuSearch, setMenuSearch] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const sidebarRef = useRef<HTMLElement>(null);
  const touchStartX = useRef<number | null>(null);
  const pathname = usePathname();
  const router = useRouter();
  const dashboardWidgets = permittedWidgets(permissions);
  const searchedTabs = permittedNavigation.filter((item) =>
    item.label.toLowerCase().includes(menuSearch.trim().toLowerCase()),
  );

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
      if (event.key === "Escape") {
        setMobileOpen(false);
        setProfileMenuOpen(false);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);
  useEffect(() => setMobileOpen(false), [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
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
  }, [mobileOpen]);

  async function logout() {
    await fetch("/api/admin/session", { method: "DELETE" });
    window.location.assign("/admin/login");
  }

  return (
    <div className="min-h-screen bg-[#f7f8fc] text-[#101d49] lg:flex">
      {mobileOpen && (
        <button
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden"
        />
      )}
      <aside
        id="admin-profile-sidebar"
        ref={sidebarRef}
        onTouchStart={(event) => {
          touchStartX.current = event.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(event) => {
          const start = touchStartX.current;
          if (start !== null && start - event.changedTouches[0].clientX > 60)
            setMobileOpen(false);
          touchStartX.current = null;
        }}
        aria-label="Admin menu"
        className={`fixed inset-y-0 left-0 z-40 flex w-[250px] flex-col bg-[var(--admin-sidebar-bg)] text-[var(--admin-sidebar-text)] shadow-xl transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 lg:shadow-none ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex min-h-[84px] shrink-0 items-center gap-3 border-b border-[var(--admin-sidebar-border)] px-4">
          <Image
            src="/sis-logo.png"
            alt=""
            width={44}
            height={44}
            className="size-11 shrink-0 rounded-xl bg-white object-contain p-1"
          />
          <div className="min-w-0 flex-1">
            <p className="m-0 whitespace-normal text-sm font-bold leading-[1.2]">
              Satyam International School
            </p>
            <p className="mb-0 mt-1 text-[11px] text-[var(--admin-sidebar-muted)]">
              Admin Console
            </p>
          </div>
          <button
            className="ml-auto min-h-11 min-w-11 rounded-lg p-2 text-slate-300 hover:bg-white/10 lg:hidden"
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
          >
            <X size={19} />
          </button>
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
            value={menuSearch}
            onChange={setMenuSearch}
            placeholder="Search menu"
            icon={<MagnifyingGlass size={17} />}
          />
          <p className="mb-0 mt-1 text-right text-[10px] text-[var(--admin-sidebar-muted)]">
            Ctrl / ⌘ K
          </p>
        </div>
        <nav
          aria-label="Admin"
          className="admin-sidebar-scroll min-h-0 flex-1 space-y-0 overflow-y-auto px-3 pb-4 pt-1"
        >
          {searchedTabs.map((item, index) => {
            const Icon = icons[item.id];
            const href = item.href;
            const selected =
              pathname === href &&
              !["academics", "masterData", "roles", "overview"].includes(
                item.id,
              );
            const containsActive =
              pathname.startsWith(`${href}/`) ||
              (item.id === "overview" &&
                pathname.startsWith("/admin/dashboard/")) ||
              (item.id === "roles" &&
                ["/admin/users", "/admin/roles", "/admin/add-user"].includes(
                  pathname,
                ));
            return (
              <div key={item.id}>
                {(index === 0 ||
                  item.group !== searchedTabs[index - 1]?.group) && (
                  <p className="mb-1.5 mt-4 px-3 text-[10px] font-bold uppercase tracking-[.16em] text-[var(--admin-sidebar-muted)]">
                    {item.group}
                  </p>
                )}
                <Link
                  href={href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={selected ? "page" : undefined}
                  className={`relative flex min-h-10 max-lg:min-h-11 items-center gap-3 rounded-lg px-3 text-[13px] font-semibold transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--admin-sidebar-accent)] ${selected ? "bg-[var(--admin-sidebar-active)] text-white before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:rounded-full before:bg-[var(--admin-sidebar-active-border)]" : containsActive ? "text-white" : "text-[var(--admin-sidebar-text)] hover:bg-[var(--admin-sidebar-hover)]"}`}
                >
                  <Icon
                    size={20}
                    className={
                      selected
                        ? "text-[var(--admin-sidebar-accent)]"
                        : "text-[var(--admin-sidebar-muted)]"
                    }
                  />
                  <span>{item.label}</span>
                </Link>
                {item.id === "overview" && dashboardWidgets.length > 0 && (
                  <div className="ml-9 mt-1 space-y-0.5 border-l border-[var(--admin-sidebar-border)] pl-3">
                    {dashboardWidgets.map((widget) => {
                      const href = `/admin/dashboard/${widget.id}`;
                      const active = pathname === href;
                      const labels: Record<string, string> = {
                        enquiries: "Enquiries",
                        users: "Users & Access",
                        security: "Security & Activity",
                        privacy: "Privacy & Compliance",
                        "my-workspace": "My Workspace",
                        certificates: "Certificates",
                      };
                      return (
                        <Link
                          key={widget.id}
                          href={href}
                          onClick={() => setMobileOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={`flex min-h-9 max-lg:min-h-11 items-center rounded-lg px-3 text-[13px] font-medium transition-colors hover:bg-[var(--admin-sidebar-hover)] hover:text-white ${active ? "bg-white/10 text-white before:mr-2 before:size-1.5 before:rounded-full before:bg-[var(--admin-sidebar-accent)] before:content-['']" : "text-[var(--admin-sidebar-muted)]"}`}
                        >
                          {labels[widget.id] ?? widget.title}
                        </Link>
                      );
                    })}
                  </div>
                )}
                {item.id === "roles" && (
                  <div className="ml-9 mt-1 space-y-1 border-l border-white/10 pl-3">
                    <Link
                      href="/admin/users"
                      onClick={() => setMobileOpen(false)}
                      className={`flex min-h-9 items-center rounded-lg px-3 text-[13px] font-medium text-[var(--admin-sidebar-muted)] transition-colors hover:bg-[var(--admin-sidebar-hover)] hover:text-white ${pathname === "/admin/users" ? "bg-white/10 text-white" : ""}`}
                      aria-current={
                        pathname === "/admin/users" ? "page" : undefined
                      }
                    >
                      Users
                    </Link>
                    <Link
                      href="/admin/roles"
                      onClick={() => setMobileOpen(false)}
                      className={`flex min-h-9 items-center rounded-lg px-3 text-[13px] font-medium text-[var(--admin-sidebar-muted)] transition-colors hover:bg-[var(--admin-sidebar-hover)] hover:text-white ${pathname === "/admin/roles" ? "bg-white/10 text-white" : ""}`}
                      aria-current={
                        pathname === "/admin/roles" ? "page" : undefined
                      }
                    >
                      Roles &amp; Permissions
                    </Link>
                  </div>
                )}
                {item.id === "submissions" &&
                  (superadmin ||
                    permissions.some((permission) =>
                      permission.startsWith("submissions."),
                    )) && (
                    <div className="ml-9 mt-1 space-y-1 border-l border-white/10 pl-3">
                      {(
                        [
                          ["Online Admission", "online-admission"],
                          ["Contact Enquiries", "contact"],
                          ["Parent Complaints", "parent-complaints"],
                          ["Student Complaints", "student-complaints"],
                          ["Privacy Requests", "privacy-requests"],
                        ] as const
                      )
                        .filter(
                          ([, type]) =>
                            superadmin ||
                            permissions.includes(
                              type === "online-admission"
                                ? "submissions.admission.view"
                                : type === "contact"
                                  ? "submissions.enquiries.view"
                                  : type.includes("complaints")
                                    ? "submissions.complaints.view"
                                    : "submissions.privacy.view",
                            ),
                        )
                        .map(([label, type]) => (
                          <Link
                            key={type}
                            href={`/admin/submissions/${type}`}
                            onClick={() => setMobileOpen(false)}
                            className={`flex min-h-9 items-center rounded-lg px-3 text-[13px] font-medium text-[var(--admin-sidebar-muted)] transition-colors hover:bg-[var(--admin-sidebar-hover)] hover:text-white ${pathname === `/admin/submissions/${type}` ? "bg-white/10 text-white" : ""}`}
                            aria-current={
                              pathname === `/admin/submissions/${type}`
                                ? "page"
                                : undefined
                            }
                          >
                            {label}
                          </Link>
                        ))}
                      {(superadmin ||
                        permissions.includes("submissions.enquiries.view")) && (
                        <Link
                          href="/admin/reviews"
                          onClick={() => setMobileOpen(false)}
                          className={`flex min-h-9 items-center rounded-lg px-3 text-[13px] font-medium text-[var(--admin-sidebar-muted)] transition-colors hover:bg-[var(--admin-sidebar-hover)] hover:text-white ${pathname === "/admin/reviews" ? "bg-white/10 text-white" : ""}`}
                          aria-current={
                            pathname === "/admin/reviews" ? "page" : undefined
                          }
                        >
                          Parent &amp; Student Reviews
                        </Link>
                      )}
                    </div>
                  )}
                {item.id === "academics" &&
                  (superadmin ||
                    permissions.some((permission) =>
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
                          ["Syllabus", "syllabus", "academics.cbseSyllabus."],
                          [
                            "Model Papers",
                            "cbse-model-papers",
                            "academics.modelPapers.",
                          ],
                        ] as const
                      )
                        .filter(
                          ([, , prefix]) =>
                            superadmin ||
                            permissions.includes("academics.view") ||
                            permissions.includes("academics.manage") ||
                            permissions.some((permission) =>
                              permission.startsWith(prefix),
                            ),
                        )
                        .map(([label, section]) => (
                          <Link
                            key={section}
                            href={`/admin/academics/${section}`}
                            onClick={() => setMobileOpen(false)}
                            className={`flex min-h-9 items-center rounded-lg px-3 text-[13px] font-medium text-[var(--admin-sidebar-muted)] transition-colors hover:bg-[var(--admin-sidebar-hover)] hover:text-white ${pathname === `/admin/academics/${section}` ? "bg-white/10 text-white" : ""}`}
                            aria-current={
                              pathname === `/admin/academics/${section}`
                                ? "page"
                                : undefined
                            }
                          >
                            {label}
                          </Link>
                        ))}
                    </div>
                  )}
                {item.id === "masterData" &&
                  (superadmin ||
                    permissions.some((permission) =>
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
                          ["Departments", "departments"],
                          ["Exam Types", "exam-types"],
                          ["Weekdays", "weekdays"],
                          ["Period Slots", "period-slots"],
                        ] as const
                      ).map(([label, slug]) => (
                        <Link
                          key={slug}
                          href={`/admin/master-data/${slug}`}
                          onClick={() => setMobileOpen(false)}
                          className={`flex min-h-9 items-center rounded-lg px-3 text-[13px] font-medium text-[var(--admin-sidebar-muted)] transition-colors hover:bg-[var(--admin-sidebar-hover)] hover:text-white ${pathname === `/admin/master-data/${slug}` ? "bg-white/10 text-white" : ""}`}
                          aria-current={
                            pathname === `/admin/master-data/${slug}`
                              ? "page"
                              : undefined
                          }
                        >
                          {label}
                        </Link>
                      ))}
                    </div>
                  )}
                {item.id === "notifications" && (
                  <div className="ml-9 mt-1 space-y-0.5 border-l border-[var(--admin-sidebar-border)] pl-3">
                    {permissions.includes("notifications.broadcast") && (
                      <Link
                        href="/admin/notifications/broadcast"
                        onClick={() => setMobileOpen(false)}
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
                    {permissions.includes("notifications.settings") && (
                      <Link
                        href="/admin/notifications/settings"
                        onClick={() => setMobileOpen(false)}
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
              </div>
            );
          })}
        </nav>
        <div
          data-current={activeSection === "profile" ? "profile" : undefined}
          className="shrink-0 border-t border-[var(--admin-sidebar-border)] p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
        >
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="mb-2 flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-[var(--admin-sidebar-text)] hover:bg-[var(--admin-sidebar-hover)] hover:text-white"
          >
            <ArrowSquareOut size={17} aria-hidden="true" />
            View website
          </a>
          <div className="relative flex items-center gap-2 rounded-xl px-1 py-2">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[var(--admin-sidebar-accent)] text-sm font-bold text-[var(--admin-sidebar-bg)]">
              {(email[0] || "A").toUpperCase()}
            </span>
            <Link
              href="/admin/profile"
              title={email}
              className="min-w-0 flex-1 rounded-lg px-1 py-1 text-white hover:bg-[var(--admin-sidebar-hover)]"
            >
              <span
                className="block truncate text-sm font-semibold"
                title={email}
              >
                {email.split("@")[0] || "Administrator"}
              </span>
              <span className="mt-0.5 inline-flex max-w-full truncate rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-[var(--admin-sidebar-muted)]">
                {role}
              </span>
            </Link>
            <button
              onClick={() => void logout()}
              aria-label="Sign out"
              title="Sign out"
              className="rounded-lg p-2 text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <SignOut size={17} />
            </button>
          </div>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <a
          href="#admin-profile-main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-slate-900 focus:shadow-lg"
        >
          Skip to main content
        </a>
        <header
          role="banner"
          className="sticky top-0 z-20 border-b border-[var(--admin-header-border)] bg-[var(--admin-header-bg)]/95 text-[var(--admin-header-text)] shadow-[0_8px_20px_-22px_rgba(16,35,79,.45)] backdrop-blur"
        >
          <div className="flex min-h-16 items-center gap-3 px-3 sm:px-5 lg:px-7">
            <button
              type="button"
              aria-label="Open navigation"
              onClick={() => setMobileOpen(true)}
              aria-controls="admin-profile-sidebar"
              aria-expanded={mobileOpen}
              className="min-h-11 min-w-11 rounded-lg p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
            >
              <List size={22} />
            </button>
            <div
              className="min-w-0 flex-1"
              title={
                permittedNavigation.find((item) => item.href === pathname)
                  ?.label ?? role
              }
            >
              <p className="m-0 hidden truncate text-[11px] font-medium text-[var(--admin-header-muted)] sm:block">
                Admin Console <span aria-hidden="true">/</span>{" "}
                {permittedNavigation.find((item) => item.href === pathname)
                  ?.group ?? "Account"}
              </p>
              <p className="m-0 truncate text-sm font-semibold text-[var(--admin-header-text)] sm:text-base">
                {permittedNavigation.find((item) => item.href === pathname)
                  ?.label ??
                  (pathname === "/admin/profile" ? "My Profile" : role)}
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
              {permissions.includes("notifications.view") && (
                <SpectrumNotificationBell
                  onClick={() => router.push("/admin/notifications")}
                  className="h-10 w-10 rounded-lg border-0 bg-transparent text-slate-700 shadow-none hover:bg-slate-100 dark:border-0 dark:bg-transparent dark:text-slate-700 dark:hover:bg-slate-100"
                />
              )}
              <div className="relative">
                <button
                  type="button"
                  aria-label="Account menu"
                  aria-haspopup="menu"
                  aria-expanded={profileMenuOpen}
                  onClick={() => setProfileMenuOpen((open) => !open)}
                  className="flex size-10 items-center justify-center rounded-full bg-orange-600 text-sm font-bold text-white ring-offset-2 hover:bg-orange-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-600 sm:size-auto sm:gap-2 sm:rounded-lg sm:px-2 sm:py-1.5 sm:text-slate-800"
                >
                  <span
                    aria-hidden="true"
                    className="grid size-8 place-items-center rounded-full bg-orange-600 text-white sm:bg-orange-100 sm:text-orange-800"
                  >
                    {(email[0] || "A").toUpperCase()}
                  </span>
                  <span className="hidden max-w-36 truncate text-left text-xs font-semibold sm:block">
                    {email.split("@")[0] || "Administrator"}
                    <span className="block text-[10px] font-medium text-slate-500">
                      {superadmin ? "Super Admin" : role}
                    </span>
                  </span>
                </button>
                {profileMenuOpen && (
                  <div
                    role="menu"
                    aria-label="Account"
                    className="absolute right-0 top-full z-50 mt-2 w-[min(18rem,calc(100vw-1.5rem))] rounded-xl border border-slate-200 bg-white p-2 text-[#142456] shadow-xl"
                  >
                    <div className="border-b border-slate-100 px-3 py-2">
                      <p className="m-0 break-words text-sm font-bold">
                        {email}
                      </p>
                      <p className="m-0 text-xs text-slate-500">
                        {superadmin ? "Super Admin" : role}
                      </p>
                    </div>
                    <Link
                      role="menuitem"
                      href="/admin/profile"
                      onClick={() => setProfileMenuOpen(false)}
                      className="block rounded-lg px-3 py-2 text-sm font-semibold hover:bg-orange-50"
                    >
                      My Profile
                    </Link>
                    {permissions.includes("notifications.view") && (
                      <Link
                        role="menuitem"
                        href="/admin/notifications/preferences"
                        onClick={() => setProfileMenuOpen(false)}
                        className="block rounded-lg px-3 py-2 text-sm font-semibold hover:bg-orange-50"
                      >
                        Notification Preferences
                      </Link>
                    )}
                    {superadmin && (
                      <Link
                        role="menuitem"
                        href="/admin/security-settings"
                        onClick={() => setProfileMenuOpen(false)}
                        className="block rounded-lg px-3 py-2 text-sm font-semibold hover:bg-orange-50"
                      >
                        Security Settings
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
            </nav>
          </div>
        </header>
        <main id="admin-profile-main" className="px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
