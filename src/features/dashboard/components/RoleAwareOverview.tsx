"use client";

import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/shared/ui/DataTable/Table";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowsClockwise,
  Bell,
  BookOpen,
  Briefcase,
  CalendarBlank,
  ChartBar,
  CheckCircle,
  Clock,
  FileText,
  GraduationCap,
  ImageSquare,
  Stack,
  Shield,
  Warning,
  User,
  Users,
  Lightning,
} from "@phosphor-icons/react";
import { Button } from "@/components/shared/ui/Button";
import { Skeleton } from "@/components/shared/ui/Skeleton";
import { CertificatePortalAnalytics } from "@/features/certificate-portal/CertificatePortalAnalytics";
import type { OverviewReport } from "../analytics";

const metricStyles = [
  {
    icon: GraduationCap,
    color: "text-orange-600",
    wash: "bg-orange-50",
    line: "from-orange-200",
  },
  {
    icon: Users,
    color: "text-blue-600",
    wash: "bg-blue-50",
    line: "from-blue-200",
  },
  {
    icon: Briefcase,
    color: "text-violet-600",
    wash: "bg-violet-50",
    line: "from-violet-200",
  },
  {
    icon: BookOpen,
    color: "text-emerald-600",
    wash: "bg-emerald-50",
    line: "from-emerald-200",
  },
  {
    icon: Stack,
    color: "text-orange-600",
    wash: "bg-orange-50",
    line: "from-orange-200",
  },
  {
    icon: Shield,
    color: "text-blue-600",
    wash: "bg-blue-50",
    line: "from-blue-200",
  },
];
const quickIcons = [User, Bell, ImageSquare, FileText, Shield];

export function RoleAwareOverview({
  email,
  superadmin,
  permissions,
  roleLabel,
}: {
  email: string;
  superadmin: boolean;
  permissions: readonly string[];
  roleLabel: string;
}) {
  const [report, setReport] = useState<OverviewReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/analytics/overview", {
        cache: "no-store",
      });
      const result = (await response.json()) as OverviewReport & {
        error?: string;
      };
      if (!response.ok)
        throw new Error(result.error ?? "Dashboard could not be loaded.");
      setReport(result);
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
  useEffect(() => {
    void load();
  }, [load]);

  const firstName =
    email
      .split("@")[0]
      ?.replace(/[._-]+/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase()) || "there";
  const accessChips = [
    ...(superadmin ? ["Super Admin"] : [roleLabel]),
    ...(permissions.some((item) => item.startsWith("submissions.admission"))
      ? ["Admissions"]
      : []),
    ...(permissions.some((item) => item.startsWith("academics."))
      ? ["Academics"]
      : []),
    ...(permissions.some((item) => item.startsWith("careers."))
      ? ["Careers"]
      : []),
    ...(permissions.some((item) =>
      ["pages.", "notices.", "gallery.", "socialPosts."].some((prefix) =>
        item.startsWith(prefix),
      ),
    )
      ? ["Content"]
      : []),
  ];
  const updated = report?.updatedAt
    ? Math.max(
        0,
        Math.floor((Date.now() - Date.parse(report.updatedAt)) / 60_000),
      )
    : null;
  const maximum = Math.max(
    1,
    ...(report?.activityByDay.map((item) => item.value) ?? []),
  );
  const formattedDate = new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <main className="mx-auto max-w-[1500px] space-y-4 bg-[#fffdfb] p-4 sm:p-6 lg:p-8">
      <header className="flex items-center gap-4">
        <span className="h-10 w-3 shrink-0 rounded-full bg-orange-600" />
        <div>
          <h1 className="m-0 text-2xl font-extrabold tracking-tight text-[#111b46] sm:text-3xl">
            Overview
          </h1>
          <p className="m-0 text-sm text-slate-600">
            Manage school enquiries, website content and published information.
          </p>
        </div>
      </header>
      <section className="relative overflow-hidden rounded-2xl border border-orange-200 bg-gradient-to-br from-white via-orange-50/50 to-orange-50/80 p-5 shadow-sm sm:px-8 sm:py-6">
        <div className="relative z-10 max-w-3xl">
          <p className="mb-2 flex items-center gap-2 text-sm font-bold text-orange-700">
            <CalendarBlank size={18} />
            {formattedDate}
          </p>
          <h2 className="m-0 text-3xl font-extrabold tracking-tight text-[#111b46] sm:text-[2rem]">
            Good day, {firstName}
          </h2>
          <p className="mb-4 mt-1 text-sm text-slate-600">
            Your school and website overview at a glance.
          </p>
          <div className="flex flex-wrap gap-2">
            {accessChips.map((chip, index) => (
              <span
                key={chip}
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold shadow-sm ${index === 0 && superadmin ? "border-orange-600 bg-orange-600 text-white" : "border-slate-200 bg-white/90 text-[#182348]"}`}
              >
                <Shield size={14} />
                {chip}
              </span>
            ))}
          </div>
        </div>
        <div
          className="absolute right-8 top-1/2 hidden -translate-y-1/2 text-orange-300/70 xl:block"
          aria-hidden="true"
        >
          <GraduationCap size={122} strokeWidth={1} />
        </div>
        <div className="relative z-10 mt-5 flex flex-wrap items-center gap-3 sm:absolute sm:bottom-5 sm:right-6 sm:mt-0">
          <span className="text-xs text-slate-600">
            {updated === null
              ? ""
              : updated < 1
                ? "Last refreshed just now"
                : `Updated ${updated} min ago`}
          </span>
          <Button
            type="button"
            variant="outline"
            onClick={() => void load()}
            disabled={loading}
          >
            <ArrowsClockwise size={16} /> Refresh
          </Button>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          {error}
          <Button type="button" variant="outline" onClick={() => void load()}>
            Retry
          </Button>
        </div>
      )}
      {loading && !report ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <Skeleton key={item} className="h-32 rounded-2xl" />
          ))}
        </div>
      ) : (
        report && (
          <>
            {report.widgets.length ? (
              <section
                aria-label="Overview metrics"
                className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3"
              >
                {report.widgets.map((widget, index) => {
                  const style = metricStyles[index % metricStyles.length];
                  const Icon = style.icon;
                  const delta = widget.value - widget.previous;
                  return (
                    <Link
                      key={widget.id}
                      href={widget.href}
                      className="group relative min-h-32 overflow-hidden rounded-2xl border border-orange-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-orange-400 hover:shadow-md"
                    >
                      <div className="flex items-start gap-4">
                        <span
                          className={`grid h-14 w-14 shrink-0 place-items-center rounded-full ${style.wash} ${style.color}`}
                        >
                          <Icon size={28} />
                        </span>
                        <div className="min-w-0">
                          <p className="m-0 text-3xl font-extrabold leading-none text-[#111b46]">
                            {widget.value.toLocaleString()}
                          </p>
                          <h3 className="mb-1 mt-1 text-sm font-bold text-[#111b46]">
                            {widget.title}
                          </h3>
                          <p
                            className={`m-0 text-xs font-semibold ${delta >= 0 ? "text-green-700" : "text-red-700"}`}
                          >
                            {delta > 0 ? "↑" : delta < 0 ? "↓" : "•"}{" "}
                            {delta === 0
                              ? "No change"
                              : `${Math.abs(delta)} change`}{" "}
                            from last period
                          </p>
                        </div>
                      </div>
                      <p className="mb-0 mt-2 flex items-center gap-1 text-sm font-semibold text-orange-700">
                        View details <ArrowRight size={15} />
                      </p>
                      <span
                        className={`pointer-events-none absolute -bottom-3 right-0 h-12 w-24 rounded-tl-full bg-gradient-to-t ${style.line} to-transparent opacity-50`}
                      />
                    </Link>
                  );
                })}
              </section>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
                Your workspace is ready. Use the links below to get started.{" "}
                <Link
                  href="/admin/profile"
                  className="ml-2 font-semibold text-orange-700 underline"
                >
                  Open my profile
                </Link>
              </div>
            )}

            {permissions.includes("certificatePortal.view") && (
              <CertificatePortalAnalytics />
            )}

            <div className="grid gap-4 xl:grid-cols-2">
              <section className="rounded-2xl border border-orange-200 bg-white p-4 sm:p-5">
                <h2 className="mb-3 flex items-center gap-3 text-lg font-extrabold text-[#111b46]">
                  <Warning className="text-orange-600" />
                  Needs attention
                </h2>
                {report.attention.length ? (
                  <ul className="m-0 list-none space-y-2 p-0">
                    {report.attention.slice(0, 6).map((item) => (
                      <li
                        key={item.href}
                        className="flex items-center justify-between gap-3 rounded-xl bg-amber-50/80 px-3 py-2.5"
                      >
                        <span className="flex items-center gap-3 text-sm font-medium text-[#182348]">
                          <Warning
                            size={17}
                            className="shrink-0 text-orange-600"
                          />
                          {item.title}
                        </span>
                        <Link
                          href={item.href}
                          className="inline-flex shrink-0 items-center gap-1 rounded-full border border-orange-200 bg-white px-3 py-1 text-xs font-bold text-orange-700"
                        >
                          {item.count} · Review <ArrowRight size={14} />
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-slate-500">
                    Nothing needs attention right now.
                  </p>
                )}
              </section>
              <section className="rounded-2xl border border-orange-200 bg-white p-4 sm:p-5">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="m-0 flex items-center gap-3 text-lg font-extrabold text-[#111b46]">
                    <ChartBar className="text-orange-600" />
                    Activity over the last 7 days
                  </h2>
                  <span className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-[#182348]">
                    Daily counts
                  </span>
                </div>
                <div
                  role="img"
                  aria-label="Bar chart of daily activity for the last seven days"
                  className="flex h-40 items-end justify-between gap-2 border-b border-slate-200 px-2 pt-3"
                >
                  {report.activityByDay.map((item) => (
                    <div
                      key={item.day}
                      className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"
                    >
                      <span className="text-xs font-semibold text-[#182348]">
                        {item.value}
                      </span>
                      <span
                        className="w-full max-w-12 rounded-t-sm bg-orange-600"
                        style={{
                          height: `${Math.max(5, (item.value / maximum) * 76)}%`,
                        }}
                      />
                      <span className="text-[10px] text-slate-600">
                        {item.day}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {report.activity.length > 0 && (
              <section className="overflow-hidden rounded-2xl border border-orange-200 bg-white p-4 sm:p-5">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="m-0 flex items-center gap-3 text-lg font-extrabold text-[#111b46]">
                    <Clock className="text-orange-600" />
                    Recent activity
                  </h2>
                  <Link
                    href="/admin/system-activity"
                    className="flex items-center gap-1 text-sm font-semibold text-orange-700 underline"
                  >
                    View all <ArrowRight size={15} />
                  </Link>
                </div>
                <div className="overflow-x-auto">
                  <Table className="w-full min-w-[700px] border-collapse text-left text-sm">
                    <TableHeader>
                      <TableRow className="bg-orange-50 text-xs uppercase text-slate-700">
                        <TableHead className="px-3 py-2">Action</TableHead>
                        <TableHead className="px-3 py-2">Details</TableHead>
                        <TableHead className="px-3 py-2">User</TableHead>
                        <TableHead className="px-3 py-2">Date &amp; time</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {report.activity.slice(0, 8).map((item) => (
                        <TableRow
                          key={item.id}
                          className="border-b border-slate-100 last:border-0"
                        >
                          <TableCell className="px-3 py-2.5 font-semibold text-[#182348]">
                            <span className="mr-2 inline-flex align-middle text-green-600">
                              <CheckCircle size={17} />
                            </span>
                            {item.action}
                            <span className="ml-2 rounded-full border border-slate-200 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                              {item.category}
                            </span>
                          </TableCell>
                          <TableCell className="px-3 py-2.5 text-slate-600">
                            {item.action.replace(/[._]/g, " ")}
                          </TableCell>
                          <TableCell className="px-3 py-2.5 text-slate-700">
                            <User size={15} className="mr-1 inline" />
                            {firstName}
                          </TableCell>
                          <TableCell className="whitespace-nowrap px-3 py-2.5 text-slate-700">
                            {item.createdAt
                              ? new Date(item.createdAt).toLocaleString(
                                  "en-IN",
                                  {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  },
                                )
                              : "—"}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </section>
            )}

            {report.quickActions.length > 0 && (
              <section className="rounded-2xl border border-orange-200 bg-white p-4 sm:p-5">
                <h2 className="mb-4 flex items-center gap-3 text-lg font-extrabold text-[#111b46]">
                  <Lightning className="text-orange-600" />
                  Quick actions
                </h2>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                  {report.quickActions.map((item, index) => {
                    const Icon = quickIcons[index % quickIcons.length];
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="flex min-h-14 items-center justify-center gap-3 rounded-xl bg-[#171d43] px-4 py-3 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700"
                      >
                        <Icon size={20} />
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              </section>
            )}
          </>
        )
      )}
    </main>
  );
}
