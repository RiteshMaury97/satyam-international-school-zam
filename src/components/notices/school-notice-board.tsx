"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  BellRinging,
  BookOpen,
  CalendarBlank,
  FileText,
  Funnel,
  MagnifyingGlass,
  Megaphone,
  PushPin as Pin,
} from "@phosphor-icons/react";
import type { SchoolCalendarItem } from "@/lib/school-calendar-data";

const pageSize = 6;
const categoryStyles: Record<string, string> = {
  General: "bg-blue-100 text-blue-800",
  Academic: "bg-emerald-100 text-emerald-800",
  Events: "bg-purple-100 text-purple-800",
  Circular: "bg-rose-100 text-rose-800",
  Admission: "bg-amber-100 text-amber-800",
  Others: "bg-cyan-100 text-cyan-800",
};

function localToday() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(
    new Date(),
  );
}

function formatDate(value: string) {
  const parsed = new Date(`${value}T00:00:00+05:30`);
  return Number.isNaN(parsed.getTime())
    ? value
    : new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Kolkata",
      }).format(parsed);
}

function monthMatches(value: string) {
  return value.slice(0, 7) === localToday().slice(0, 7);
}

function categoryIcon(category: string) {
  if (category === "Academic") return BookOpen;
  if (category === "Events") return CalendarBlank;
  if (category === "Admission") return FileText;
  if (category === "Circular") return BellRinging;
  return Megaphone;
}

export function SchoolNoticeBoard({
  notices,
}: {
  notices: SchoolCalendarItem[];
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [dateRange, setDateRange] = useState("all");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [printAll, setPrintAll] = useState(false);

  const categories = useMemo(
    () =>
      Array.from(
        new Set(
          notices
            .map((notice) => notice.category)
            .filter((value): value is string => Boolean(value)),
        ),
      ).sort(),
    [notices],
  );
  const thisMonth = notices.filter(
    (notice) => notice.date && monthMatches(notice.date),
  ).length;
  const pinnedCount = notices.filter((notice) => notice.pinned === true).length;
  const withDocuments = notices.filter((notice) =>
    Boolean(notice.documentUrl),
  ).length;

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    const today = localToday();
    const fromDate =
      dateRange === "month"
        ? `${today.slice(0, 7)}-01`
        : dateRange === "30days"
          ? new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10)
          : dateRange === "year"
            ? `${today.slice(0, 4)}-01-01`
            : "";
    const toDate =
      dateRange === "month"
        ? today
        : dateRange === "30days"
          ? today
          : dateRange === "year"
            ? `${today.slice(0, 4)}-12-31`
            : "";
    const matches = notices.filter((notice) => {
      if (category !== "all" && notice.category !== category) return false;
      if (
        fromDate &&
        (!notice.date || notice.date < fromDate || notice.date > toDate)
      )
        return false;
      if (!term) return true;
      return [
        notice.title,
        notice.summary,
        notice.body,
        notice.category,
        notice.className,
        notice.session,
      ].some((value) =>
        String(value ?? "")
          .toLowerCase()
          .includes(term),
      );
    });
    matches.sort((a, b) => {
      if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
      if (sort === "oldest") return a.date.localeCompare(b.date);
      if (sort === "title") return a.title.localeCompare(b.title);
      return b.date.localeCompare(a.date);
    });
    return matches;
  }, [notices, search, category, dateRange, sort]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  function downloadAll() {
    setPrintAll(true);
    window.setTimeout(() => window.print(), 100);
    window.addEventListener("afterprint", () => setPrintAll(false), {
      once: true,
    });
  }

  return (
    <main
      id="main-content"
      className="min-h-screen bg-[#fffaf7] text-[#111b46]"
    >
      <section className="relative isolate overflow-hidden bg-[linear-gradient(110deg,#fffaf7_0%,#fff6ef_57%,#ffe5d2_100%)]">
        <div
          aria-hidden="true"
          className="absolute -left-40 top-[-17rem] -z-10 size-[34rem] rounded-full border-[38px] border-orange-200/45"
        />
        <div className="mx-auto grid max-w-[1440px] items-center gap-8 px-5 py-10 sm:px-8 sm:py-14 lg:grid-cols-[.95fr_1.05fr] lg:gap-12 lg:px-10">
          <div className="py-2">
            <p className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-[.12em] text-orange-700">
              <span className="size-2 rounded-full bg-orange-600" /> Satyam
              International School <span className="h-px w-8 bg-orange-500" />
            </p>
            <h1 className="m-0 text-[clamp(2.8rem,6vw,5rem)] font-extrabold leading-[.98] tracking-[-.055em]">
              School <span className="text-orange-600">Notice Board</span>
            </h1>
            <p className="mt-4 max-w-xl text-lg leading-7 text-slate-700">
              Official announcements, circulars and important updates for
              students, parents and staff of Satyam International School.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#latest-notices"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-orange-600 px-5 text-sm font-bold text-white shadow-sm transition hover:bg-orange-700"
              >
                <BellRinging size={19} weight="fill" /> View Latest Notices{" "}
                <ArrowRight size={17} />
              </a>
              <button
                type="button"
                title="Open print options and choose Save as PDF"
                onClick={downloadAll}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-slate-300 bg-white px-5 text-sm font-bold text-[#111b46] hover:border-orange-400 hover:text-orange-700"
              >
                <ArrowDown size={18} /> Download All Notices (PDF)
              </button>
            </div>
            <Link
              href="/cbse-notices"
              className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-slate-600 hover:text-orange-700"
            >
              View the separate CBSE Notice Board <ArrowRight size={15} />
            </Link>
          </div>
          <div className="relative h-64 overflow-hidden rounded-[2rem] shadow-[0_24px_60px_-32px_rgba(100,42,8,.65)] sm:h-80 lg:h-[340px]">
            <Image
              src="/img/school-community-ceremony-wide.jpg"
              alt="Satyam International School community gathering"
              fill
              priority
              sizes="(max-width: 1023px) 100vw, 52vw"
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1b1631]/45 via-transparent to-orange-500/10" />
            <div className="absolute bottom-4 left-4 rounded-xl border border-white/60 bg-white/90 px-4 py-2 text-xs font-bold uppercase tracking-wide text-[#111b46] backdrop-blur">
              Satyam International School · Lodipur
            </div>
          </div>
        </div>
      </section>

      <section
        className="mx-auto max-w-[1440px] px-5 py-6 sm:px-8 lg:px-10"
        aria-label="Notice board summary"
      >
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            value={notices.length}
            label="Total Notices"
            tone="orange"
            icon={<BellRinging size={27} weight="fill" />}
          />
          <StatCard
            value={thisMonth}
            label="This Month"
            tone="blue"
            icon={<CalendarBlank size={27} weight="bold" />}
          />
          <StatCard
            value={pinnedCount}
            label="Important / Pinned"
            tone="amber"
            icon={<Pin size={27} weight="fill" />}
          />
          <StatCard
            value={withDocuments}
            label="With Documents"
            tone="green"
            icon={<FileText size={27} weight="bold" />}
          />
        </div>
      </section>

      <section
        id="latest-notices"
        className="mx-auto max-w-[1440px] px-5 pb-14 sm:px-8 lg:px-10"
        aria-label="Published school notices"
      >
        <div className="mb-7 grid gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm lg:grid-cols-[minmax(240px,1fr)_repeat(3,minmax(150px,.32fr))]">
          <label className="relative block">
            <span className="sr-only">Search notices</span>
            <MagnifyingGlass
              size={19}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search notices by title, keyword or category..."
              className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
            />
          </label>
          <label className="relative">
            <span className="sr-only">Filter category</span>
            <Funnel
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-orange-600"
            />
            <select
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                setPage(1);
              }}
              className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-white pl-9 pr-8 text-sm font-semibold"
            >
              <option value="all">All Categories</option>
              {categories.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label className="relative">
            <span className="sr-only">Filter by date</span>
            <CalendarBlank
              size={17}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-orange-600"
            />
            <select
              value={dateRange}
              onChange={(event) => {
                setDateRange(event.target.value);
                setPage(1);
              }}
              className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-white pl-9 pr-8 text-sm font-semibold"
            >
              <option value="all">All Dates</option>
              <option value="month">This Month</option>
              <option value="30days">Last 30 Days</option>
              <option value="year">This Year</option>
            </select>
          </label>
          <label className="relative">
            <span className="sr-only">Sort notices</span>
            <select
              value={sort}
              onChange={(event) => {
                setSort(event.target.value);
                setPage(1);
              }}
              className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-white px-4 pr-8 text-sm font-semibold"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="title">Title A–Z</option>
            </select>
          </label>
        </div>

        {filtered.length ? (
          <div id="print-notices">
            <div className="mb-5 hidden print:block">
              <h1 className="text-2xl font-bold">
                Satyam International School — School Notices
              </h1>
              <p>
                Official school announcements and circulars · Printed{" "}
                {formatDate(localToday())}
              </p>
            </div>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 print:grid-cols-1">
              {(printAll ? filtered : visible).map((notice) => {
                const Icon = categoryIcon(notice.category ?? "");
                const isOpen = expanded === notice.id;
                return (
                  <article
                    key={notice.id}
                    className={`flex min-h-[216px] flex-col rounded-2xl border bg-white p-4 shadow-[0_5px_15px_-12px_rgba(17,27,70,.4)] transition hover:-translate-y-0.5 hover:shadow-md sm:p-5 ${notice.pinned ? "border-orange-400 bg-[linear-gradient(135deg,#fff7f1_0%,#fff_100%)]" : "border-slate-200"}`}
                  >
                    <div className="mb-3 flex items-center justify-between gap-2">
                      {notice.pinned ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-orange-600 px-3 py-1 text-xs font-bold text-white">
                          <Pin size={14} weight="fill" /> Pinned
                        </span>
                      ) : (
                        <span />
                      )}
                      <time
                        dateTime={notice.date}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600"
                      >
                        <CalendarBlank size={15} className="text-orange-600" />
                        {formatDate(notice.date)}
                      </time>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-orange-100 text-orange-700">
                        <Icon size={24} weight="bold" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <h2 className="m-0 text-lg font-bold leading-6 tracking-tight text-[#111b46]">
                          {notice.title}
                        </h2>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold ${categoryStyles[notice.category ?? ""] ?? "bg-slate-100 text-slate-700"}`}
                          >
                            {notice.category || "General"}
                          </span>
                          {notice.className &&
                            notice.className !== "All Classes" && (
                              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                                {notice.className}
                              </span>
                            )}
                        </div>
                      </div>
                    </div>
                    {notice.summary && (
                      <p className="mb-0 mt-3 line-clamp-2 text-sm leading-5 text-slate-700">
                        {notice.summary}
                      </p>
                    )}
                    {isOpen && (
                      <div className="mt-3 border-t border-slate-200 pt-3">
                        <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">
                          {notice.body}
                        </p>
                        {notice.session && (
                          <p className="mt-3 text-xs font-medium text-slate-500">
                            Session: {notice.session}
                          </p>
                        )}
                      </div>
                    )}
                    <div className="mt-auto flex items-end justify-between gap-3 border-t border-slate-100 pt-3">
                      {notice.documentUrl ? (
                        <a
                          href={notice.documentUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex min-w-0 items-center gap-1.5 truncate text-xs font-semibold text-[#111b46] hover:text-orange-700"
                        >
                          <FileText
                            size={17}
                            className="shrink-0 text-orange-600"
                          />
                          {notice.documentName || "View document"}
                        </a>
                      ) : (
                        <span />
                      )}
                      <button
                        type="button"
                        onClick={() => setExpanded(isOpen ? null : notice.id)}
                        className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-orange-700 hover:text-orange-800"
                      >
                        {isOpen ? "Hide Details" : "View Details"}
                        <ArrowRight size={17} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
            <div className="notice-print-hide mt-8 flex flex-wrap items-center justify-between gap-4 text-sm">
              <p className="m-0 text-slate-700">
                Showing {filtered.length ? (currentPage - 1) * pageSize + 1 : 0}
                –{Math.min(currentPage * pageSize, filtered.length)} of{" "}
                {filtered.length} notices
              </p>
              {pageCount > 1 && (
                <nav
                  aria-label="Notice pages"
                  className="flex items-center gap-2"
                >
                  <button
                    type="button"
                    aria-label="Previous page"
                    disabled={currentPage === 1}
                    onClick={() => setPage((value) => value - 1)}
                    className="grid size-10 place-items-center rounded-xl border border-slate-200 bg-white disabled:opacity-40"
                  >
                    <ArrowLeft size={17} />
                  </button>
                  {Array.from(
                    { length: pageCount },
                    (_, index) => index + 1,
                  ).map((number) => (
                    <button
                      key={number}
                      type="button"
                      aria-current={currentPage === number ? "page" : undefined}
                      onClick={() => setPage(number)}
                      className={`grid size-10 place-items-center rounded-xl border text-sm font-bold ${currentPage === number ? "border-orange-600 bg-orange-600 text-white" : "border-slate-200 bg-white text-[#111b46] hover:border-orange-400"}`}
                    >
                      {number}
                    </button>
                  ))}
                  <button
                    type="button"
                    aria-label="Next page"
                    disabled={currentPage === pageCount}
                    onClick={() => setPage((value) => value + 1)}
                    className="grid size-10 place-items-center rounded-xl border border-slate-200 bg-white disabled:opacity-40"
                  >
                    <ArrowRight size={17} />
                  </button>
                </nav>
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-orange-50 text-orange-600">
              <BellRinging size={27} />
            </span>
            <h2 className="mt-4 text-xl font-bold">
              {notices.length
                ? "No notices match your filters"
                : "No notices have been published yet"}
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-600">
              {notices.length
                ? "Try another search or choose a different category or date range."
                : "New school announcements will appear here when published."}
            </p>
            {notices.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCategory("all");
                  setDateRange("all");
                  setPage(1);
                }}
                className="mt-3 text-sm font-bold text-orange-700 underline"
              >
                Clear filters
              </button>
            )}
          </div>
        )}
      </section>
    </main>
  );
}

function StatCard({
  value,
  label,
  tone,
  icon,
}: {
  value: number;
  label: string;
  tone: "orange" | "blue" | "amber" | "green";
  icon: ReactNode;
}) {
  const styles = {
    orange: "bg-orange-50 text-orange-700",
    blue: "bg-blue-50 text-blue-700",
    amber: "bg-amber-50 text-amber-700",
    green: "bg-emerald-50 text-emerald-700",
  };
  return (
    <div
      className={`flex min-h-[76px] items-center gap-4 rounded-2xl px-4 py-3 ${styles[tone]}`}
    >
      <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white/75">
        {icon}
      </span>
      <div>
        <strong className="block text-2xl font-extrabold leading-7 text-[#111b46]">
          {value}
        </strong>
        <span className="text-sm font-medium text-[#111b46]">{label}</span>
      </div>
    </div>
  );
}
