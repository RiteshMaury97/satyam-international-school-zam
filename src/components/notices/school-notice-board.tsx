"use client";

import {
  ArrowDown,
  ArrowRight,
  BellRing as BellRinging,
  BookOpen,
  CalendarDays as CalendarBlank,
  FileText,
  Filter as Funnel,
  Search as MagnifyingGlass,
  Megaphone,
  Pin,
  X,
} from "lucide-react";
import { Button } from "@/components/shared/ui/Button";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import type { SchoolCalendarItem } from "@/lib/school-calendar-data";
import { EmptyState } from "@/components/shared/ui/EmptyState";
import { SearchInput } from "@/components/shared/form/SearchInput";
import { FilterSelect } from "@/components/shared/form/FilterSelect";
import { FilterBar } from "@/components/shared/form/FilterBar";
import { Pagination } from "@/components/shared/ui/Pagination";
import { StatCard } from "@/components/shared/ui/StatCard";
import { formatSchoolDate } from "@/lib/format/date";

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
  return (
    formatSchoolDate(parsed, {
      day: "2-digit",
      month: "long",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    }) || value
  );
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

function noticeClassNames(
  notice: Pick<SchoolCalendarItem, "classNames" | "className">,
) {
  const names = notice.classNames?.length
    ? notice.classNames
    : (notice.className?.split(",") ?? []);
  return names.map((name) => name.trim()).filter(Boolean);
}

export function SchoolNoticeBoard({
  notices,
}: {
  notices: SchoolCalendarItem[];
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [dateRange, setDateRange] = useState("all");
  const [sort, setSort] = useState("upcoming");
  const [page, setPage] = useState(1);
  const [selectedNotice, setSelectedNotice] =
    useState<SchoolCalendarItem | null>(null);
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
      if (sort === "upcoming") {
        const aUpcoming = Boolean(a.eventDate && a.eventDate >= today);
        const bUpcoming = Boolean(b.eventDate && b.eventDate >= today);
        if (aUpcoming !== bUpcoming) return aUpcoming ? -1 : 1;
        if (aUpcoming && bUpcoming) {
          return (
            a.eventDate!.localeCompare(b.eventDate!) ||
            b.date.localeCompare(a.date)
          );
        }
        if (a.eventDate && b.eventDate) {
          return (
            b.eventDate.localeCompare(a.eventDate) ||
            b.date.localeCompare(a.date)
          );
        }
        if (a.eventDate !== b.eventDate) return a.eventDate ? -1 : 1;
      }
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

  useEffect(() => {
    if (!selectedNotice) return;
    const scrollY = window.scrollY;
    const bodyStyle = document.body.style;
    const rootStyle = document.documentElement.style;
    const previousStyles = {
      bodyOverflow: bodyStyle.overflow,
      bodyPosition: bodyStyle.position,
      bodyTop: bodyStyle.top,
      bodyWidth: bodyStyle.width,
      rootOverflow: rootStyle.overflow,
    };
    rootStyle.overflow = "hidden";
    document.body.style.overflow = "hidden";
    bodyStyle.position = "fixed";
    bodyStyle.top = `-${scrollY}px`;
    bodyStyle.width = "100%";
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setSelectedNotice(null);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      bodyStyle.overflow = previousStyles.bodyOverflow;
      bodyStyle.position = previousStyles.bodyPosition;
      bodyStyle.top = previousStyles.bodyTop;
      bodyStyle.width = previousStyles.bodyWidth;
      rootStyle.overflow = previousStyles.rootOverflow;
      window.scrollTo(0, scrollY);
    };
  }, [selectedNotice]);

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
                <BellRinging size={19} /> View Latest Notices{" "}
                <ArrowRight size={17} />
              </a>
              <Button
                variant="custom"
                type="button"
                title="Open print options and choose Save as PDF"
                onClick={downloadAll}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-slate-300 bg-white px-5 text-sm font-bold text-[#111b46] hover:border-orange-400 hover:text-orange-700"
              >
                <ArrowDown size={18} /> Download All Notices (PDF)
              </Button>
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
            icon={<BellRinging size={27} />}
          />
          <StatCard
            value={thisMonth}
            label="This Month"
            tone="blue"
            icon={<CalendarBlank size={27} />}
          />
          <StatCard
            value={pinnedCount}
            label="Important / Pinned"
            tone="amber"
            icon={<Pin size={27} />}
          />
          <StatCard
            value={withDocuments}
            label="With Documents"
            tone="green"
            icon={<FileText size={27} />}
          />
        </div>
      </section>

      <section
        id="latest-notices"
        className="mx-auto max-w-[1440px] px-5 pb-14 sm:px-8 lg:px-10"
        aria-label="Published school notices"
      >
        <FilterBar className="mb-7 grid gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm lg:grid-cols-[minmax(240px,1fr)_repeat(3,minmax(150px,.32fr))]">
          <SearchInput
            className="relative block"
            label="Search notices"
            value={search}
            onChange={(value) => {
              setSearch(value);
              setPage(1);
            }}
            placeholder="Search notices by title, keyword or category..."
            icon={<MagnifyingGlass size={19} />}
          />
          <FilterSelect
            label="Filter category"
            srOnly
            value={category}
            allLabel="All Categories"
            options={categories}
            icon={<Funnel size={16} />}
            onChange={(value) => {
              setCategory(value);
              setPage(1);
            }}
          />
          <FilterSelect
            label="Filter by date"
            srOnly
            value={dateRange}
            allLabel="All Dates"
            options={[
              { value: "month", label: "This Month" },
              { value: "30days", label: "Last 30 Days" },
              { value: "year", label: "This Year" },
            ]}
            icon={<CalendarBlank size={17} />}
            onChange={(value) => {
              setDateRange(value);
              setPage(1);
            }}
          />
          <FilterSelect
            label="Sort notices"
            srOnly
            value={sort}
            options={[
              { value: "upcoming", label: "Upcoming Events First" },
              { value: "newest", label: "Newest First" },
              { value: "oldest", label: "Oldest First" },
              { value: "title", label: "Title A\u2013Z" },
            ]}
            onChange={(value) => {
              setSort(value);
              setPage(1);
            }}
          />
        </FilterBar>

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
                return (
                  <article
                    key={notice.id}
                    className={`flex min-h-[216px] flex-col rounded-2xl border bg-white p-4 shadow-[0_5px_15px_-12px_rgba(17,27,70,.4)] transition hover:-translate-y-0.5 hover:shadow-md sm:p-5 ${notice.pinned ? "border-orange-400 bg-[linear-gradient(135deg,#fff7f1_0%,#fff_100%)]" : "border-slate-200"}`}
                  >
                    <div className="mb-3 flex items-center justify-between gap-2">
                      {notice.pinned ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-orange-600 px-3 py-1 text-xs font-bold text-white">
                          <Pin size={14} /> Pinned
                        </span>
                      ) : (
                        <span />
                      )}
                      <time
                        dateTime={notice.date}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600"
                      >
                        <CalendarBlank size={15} className="text-orange-600" />
                        Notice: {formatDate(notice.date)}
                      </time>
                    </div>
                    {notice.eventDate && (
                      <p className="mb-3 mt-0 inline-flex items-center gap-1.5 text-sm font-semibold text-orange-700">
                        <CalendarBlank size={15} aria-hidden="true" />
                        Event / activity: {formatDate(notice.eventDate)}
                      </p>
                    )}
                    <div className="flex items-start gap-3">
                      <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-orange-100 text-orange-700">
                        <Icon size={24} />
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
                          {noticeClassNames(notice).map((className) => (
                            <span
                              key={className}
                              className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700"
                            >
                              {className}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    {notice.summary && (
                      <p className="mb-0 mt-3 line-clamp-2 text-sm leading-5 text-slate-700">
                        {notice.summary}
                      </p>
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
                      <Button
                        variant="custom"
                        type="button"
                        onClick={() => setSelectedNotice(notice)}
                        className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-orange-700 hover:text-orange-800"
                      >
                        View Details
                        <ArrowRight size={17} />
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>
            {selectedNotice && (
              <div
                className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
                onMouseDown={(event) => {
                  if (event.target === event.currentTarget)
                    setSelectedNotice(null);
                }}
              >
                <section
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="notice-dialog-title"
                  className="max-h-[90vh] w-full max-w-2xl overscroll-contain overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7"
                >
                  <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                    <div>
                      <p className="m-0 text-sm font-semibold text-orange-700">
                        {selectedNotice.category || "General"} notice
                      </p>
                      <h2
                        id="notice-dialog-title"
                        className="mb-0 mt-2 text-2xl font-bold leading-tight text-[#111b46]"
                      >
                        {selectedNotice.title}
                      </h2>
                    </div>
                    <Button
                      variant="custom"
                      type="button"
                      onClick={() => setSelectedNotice(null)}
                      aria-label="Close notice details"
                      className="grid size-10 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200"
                    >
                      <X size={20} aria-hidden="true" />
                    </Button>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarBlank size={16} className="text-orange-600" />
                      Notice: {formatDate(selectedNotice.date)}
                    </span>
                    {selectedNotice.eventDate && (
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarBlank size={16} className="text-orange-600" />
                        Event / activity: {formatDate(selectedNotice.eventDate)}
                      </span>
                    )}
                  </div>
                  {selectedNotice.summary && (
                    <p className="mt-5 text-base font-medium leading-7 text-slate-800">
                      {selectedNotice.summary}
                    </p>
                  )}
                  <div className="mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-700">
                    {selectedNotice.body ||
                      selectedNotice.summary ||
                      "No additional details are available for this notice."}
                  </div>
                  {(selectedNotice.session ||
                    noticeClassNames(selectedNotice).length > 0) && (
                    <p className="mt-5 text-sm font-medium text-slate-500">
                      {[
                        selectedNotice.session,
                        noticeClassNames(selectedNotice).join(", "),
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  )}
                  {selectedNotice.documentUrl && (
                    <a
                      href={selectedNotice.documentUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-6 inline-flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-3 text-sm font-bold text-white hover:bg-orange-700"
                    >
                      <FileText size={18} />
                      {selectedNotice.documentName || "View attached document"}
                      <ArrowRight size={16} />
                    </a>
                  )}
                </section>
              </div>
            )}
            <div className="notice-print-hide mt-8 flex flex-wrap items-center justify-between gap-4 text-sm">
              <p className="m-0 text-slate-700">
                Showing {filtered.length ? (currentPage - 1) * pageSize + 1 : 0}
                –{Math.min(currentPage * pageSize, filtered.length)} of{" "}
                {filtered.length} notices
              </p>
              {pageCount > 1 && (
                <Pagination
                  page={currentPage}
                  pageCount={pageCount}
                  onPageChange={setPage}
                  ariaLabel="Notice pages"
                />
              )}
            </div>
          </div>
        ) : (
          <EmptyState
            icon={<BellRinging size={27} />}
            title={
              notices.length
                ? "No notices match your filters"
                : "No notices have been published yet"
            }
            description={
              notices.length
                ? "Try another search or choose a different category or date range."
                : "New school announcements will appear here when published."
            }
            action={
              notices.length > 0 ? (
                <Button
                  variant="custom"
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
                </Button>
              ) : undefined
            }
          />
        )}
      </section>
    </main>
  );
}
