"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Bell,
  BellRinging,
  Briefcase,
  BookOpen,
  CalendarBlank,
  ClipboardText,
  Folder,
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
import { ALL_PERMISSIONS } from "@/lib/permissions";
import { tabs, type Tab } from "./console/shared";

const icons = {
  careers: Briefcase,
  academics: CalendarBlank,
  masterData: List,
  overview: House,
  submissions: ClipboardText,
  cbseNotices: BellRinging,
  content: Monitor,
  settings: Gear,
  news: Newspaper,
  calendar: CalendarBlank,
  uploads: Folder,
  socialPosts: Newspaper,
  disclosure: BookOpen,
  roles: Shield,
  notifications: Bell,
  activity: ClipboardText,
  securitySettings: Gear,
};

const permissionByTab: Partial<Record<Tab, string[]>> = {
  careers: ["careers.view", "careers.manage", "careers.applications.view"],
  overview: ["overview.view"],
  submissions: [
    "submissions.admission.view",
    "submissions.enquiries.view",
    "submissions.complaints.view",
    "submissions.privacy.view",
  ],
  cbseNotices: ["cbseNotices.view"],
  content: ["pages.view", "pages.edit"],
  settings: ["settings.view", "settings.manage"],
  news: ["notices.view"],
  calendar: ["calendar.view", "calendar.manage"],
  uploads: ["uploads.view", "uploads.manage"],
  socialPosts: [
    "socialPosts.view",
    "socialPosts.create",
    "socialPosts.edit",
    "socialPosts.delete",
    "socialPosts.publish",
  ],
  academics: [
    "academics.view",
    "academics.manage",
    ...ALL_PERMISSIONS.filter((permission) =>
      permission.startsWith("academics."),
    ),
  ],
  masterData: ["masterData.view", "masterData.manage"],
  disclosure: ["disclosure.view", "disclosure.manage"],
  notifications: ["notifications.view"],
  activity: ["activity.view"],
  securitySettings: [],
};

export function AdminProfileShell({
  children,
  email,
  role,
  permissions,
  superadmin,
  activeSection = "profile",
}: {
  children: ReactNode;
  email: string;
  role: string;
  permissions: string[];
  superadmin: boolean;
  activeSection?: "profile" | "roles";
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const visibleTabs = tabs.filter((item) =>
    item.id === "roles"
      ? superadmin || permissions.some((permission) => ["users.view", "users.manage", "roles.view", "roles.manage", "masterData.roles.manage"].includes(permission))
      : superadmin ||
        (permissionByTab[item.id]?.some((permission) =>
          permissions.includes(permission),
        ) ??
          false),
  );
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
    socialPosts: "/admin/social-posts",
    academics: "/admin/academics/teachers",
    masterData: "/admin/master-data/classes",
    disclosure: "/admin/disclosure",
    roles: "/admin/users",
    notifications: "/admin/notifications",
    activity: "/admin/system-activity",
    securitySettings: "/admin/security-settings",
  };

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
        className={`fixed inset-y-0 left-0 z-40 flex w-[238px] flex-col bg-[#171a3a] text-white shadow-xl transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 lg:shadow-none ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex min-h-[88px] items-center gap-3 border-b border-white/10 px-4">
          <Image
            src="/sis-logo.png"
            alt=""
            width={42}
            height={42}
            className="size-[42px] rounded-xl bg-white object-contain p-1"
          />
          <div>
            <p className="m-0 text-sm font-bold leading-4">
              Satyam International School
            </p>
            <p className="mb-0 mt-1 text-xs text-slate-300">Admin Console</p>
          </div>
          <button
            className="ml-auto rounded-lg p-1 text-slate-300 hover:bg-white/10 lg:hidden"
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
          >
            <X size={19} />
          </button>
        </div>
        <nav
          aria-label="Admin sections"
          className="flex-1 space-y-1 overflow-y-auto px-3 py-4"
        >
          {visibleTabs.map((item) => {
            const Icon = icons[item.id];
            const href = destinations[item.id];
            return (
              <div key={item.id}>
                <Link
                  href={href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={
                    activeSection === "roles" && item.id === "roles"
                      ? "page"
                      : undefined
                  }
                  className={`flex min-h-10 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition ${activeSection === "roles" && item.id === "roles" ? "bg-[#ed6a08] text-white" : "text-slate-200 hover:bg-white/10 hover:text-white"}`}
                >
                  <Icon size={19} />
                  <span>
                    {item.id === "overview" ? "Dashboard" : item.label}
                  </span>
                </Link>
                {item.id === "roles" && (
                  <div className="ml-9 mt-1 space-y-1 border-l border-white/10 pl-3">
                    <Link
                      href="/admin/users"
                      onClick={() => setMobileOpen(false)}
                      className="block rounded-lg px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
                    >
                      Users
                    </Link>
                    <Link
                      href="/admin/roles"
                      onClick={() => setMobileOpen(false)}
                      className="block rounded-lg px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
                    >
                      Roles &amp; permissions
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
                          ["Online admission", "online-admission"],
                          ["Contact enquiries", "contact"],
                          ["Parent complaints", "parent-complaints"],
                          ["Student complaints", "student-complaints"],
                          ["Privacy requests", "privacy-requests"],
                        ] as const
                      ).map(([label, type]) => (
                        <Link
                          key={type}
                          href={`/admin/submissions/${type}`}
                          onClick={() => setMobileOpen(false)}
                          className="block rounded-lg px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
                        >
                          {label}
                        </Link>
                      ))}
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
                          onClick={() => setMobileOpen(false)}
                          className="block rounded-lg px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
                        >
                          {label}
                        </Link>
                      ))}
                    </div>
                  )}
                {item.id === "masterData" &&
                  (superadmin ||
                    permissions.some((permission) =>
                      permission.startsWith("academics."),
                    )) && (
                    <div className="ml-9 mt-1 space-y-1 border-l border-white/10 pl-3">
                      {(
                        [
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
                          onClick={() => setMobileOpen(false)}
                          className="block rounded-lg px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
                        >
                          {label}
                        </Link>
                      ))}
                    </div>
                  )}
              </div>
            );
          })}
          {superadmin && (
            <>
              <Link
                href="/admin/system-activity"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-10 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-slate-200 hover:bg-white/10 hover:text-white"
              >
                <Shield size={19} />
                <span>System activity</span>
              </Link>
              <Link
                href="/admin/security-settings"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-10 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-slate-200 hover:bg-white/10 hover:text-white"
              >
                <Gear size={19} />
                <span>Security settings</span>
              </Link>
            </>
          )}
          <Link
            href="/admin/profile"
            aria-current={activeSection === "profile" ? "page" : undefined}
            className={`flex min-h-10 items-center gap-3 rounded-xl px-3 text-sm font-bold transition ${activeSection === "profile" ? "bg-[#ed6a08] text-white" : "text-slate-200 hover:bg-white/10 hover:text-white"}`}
          >
            <UserCircle size={19} />
            <span>My profile</span>
          </Link>
        </nav>
        <div className="border-t border-white/15 p-3">
          <div className="flex items-center gap-2 rounded-xl px-1 py-2">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#ed6a08] font-semibold">
              {(email[0] || "A").toUpperCase()}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-semibold">
                {email}
              </span>
              <span className="block text-[11px] text-slate-300">{role}</span>
            </span>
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
        <header className="sticky top-0 z-20 border-b border-orange-200 bg-white/95 backdrop-blur">
          <div className="flex min-h-[72px] items-center gap-3 px-4 sm:px-6">
            <button
              type="button"
              aria-label="Open navigation"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
            >
              <List size={22} />
            </button>
            <div className="hidden min-w-[180px] sm:block">
              <p className="m-0 text-sm font-semibold text-slate-900">
                Satyam International School
              </p>
              <p className="m-0 text-xs text-slate-500">Admin Console</p>
            </div>
            <label className="ml-auto flex w-full max-w-[390px] items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-500">
              <MagnifyingGlass size={18} />
              <input
                aria-label="Search admin"
                maxLength={100}
                placeholder="Search students and admissions..."
                className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400"
              />
            </label>
            {superadmin && (
              <Link
                href="/admin/users"
                className="hidden items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-[#142456] hover:border-orange-400 hover:text-orange-700 md:inline-flex"
              >
                <UsersThree size={17} />
                Users &amp; roles
              </Link>
            )}
            <Link
              href="/admin/profile"
              aria-label="Administrator profile"
              className="rounded-lg p-2 text-slate-600 hover:bg-orange-50 hover:text-orange-700"
            >
              <UserCircle size={21} />
            </Link>
            <button
              aria-label="Notifications"
              className="relative hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100 sm:block"
            >
              <Bell size={20} />
              <span className="absolute right-1 top-1 size-2 rounded-full bg-orange-500" />
            </button>
            <span className="hidden items-center gap-2 border-l border-slate-200 pl-3 md:flex">
              <span className="grid size-9 place-items-center rounded-full bg-orange-500 font-semibold text-white">
                {(email[0] || "A").toUpperCase()}
              </span>
              <span>
                <strong className="block text-xs text-slate-900">
                  Admin User
                </strong>
                <span className="block text-[11px] text-slate-500">{role}</span>
              </span>
            </span>
          </div>
        </header>
        <div className="px-4 py-6 sm:px-6 lg:px-8">{children}</div>
      </div>
    </div>
  );
}
