"use client";

import { Button } from "@/components/shared/ui/Button";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  ArrowsDownUp,
  BellRinging,
  Buildings,
  CalendarBlank,
  FileText,
  Funnel,
  GraduationCap,
  Heart,
  MagnifyingGlass,
  PushPin,
  Star,
  Translate,
  UsersThree,
} from "@phosphor-icons/react";
import type { PublicCbseNotice } from "@/lib/cbse-notice-types";
import { compareCbseNoticesNewestFirst } from "@/lib/cbse-notice-sort";
import { SearchInput } from "@/components/shared/form/SearchInput";
import { FilterSelect } from "@/components/shared/form/FilterSelect";
import { FilterBar } from "@/components/shared/form/FilterBar";
import { EmptyState } from "@/components/shared/ui/EmptyState";
import { Pagination } from "@/components/shared/ui/Pagination";

type Props = {
  initialNotices: PublicCbseNotice[];
  initialCursor: string | null;
};

const pageSize = 4;

function dateLabel(value: string | null) {
  if (!value) return "Date not listed by CBSE";
  const date = new Date(`${value.slice(0, 10)}T00:00:00+05:30`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Kolkata",
      });
}

function isNew(value: string | null) {
  if (!value) return false;
  const date = new Date(`${value.slice(0, 10)}T00:00:00+05:30`).getTime();
  const age = Date.now() - date;
  return Number.isFinite(date) && age >= 0 && age < 14 * 86400000;
}

function monthMatch(value: string | null) {
  if (!value) return false;
  const current = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit" }).format(new Date());
  return value.slice(0, 7) === current;
}

export function CbseNoticeBoard({ initialNotices, initialCursor }: Props) {
  const [notices, setNotices] = useState(initialNotices);
  const [cursor, setCursor] = useState(initialCursor);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [tag, setTag] = useState("all");
  const [schoolClass, setSchoolClass] = useState("all");
  const [session, setSession] = useState("all");
  const [audience, setAudience] = useState("all");
  const [language, setLanguage] = useState("all");
  const [sort, setSort] = useState("newest");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [favoriteBusy, setFavoriteBusy] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(1);

  useEffect(() => {
    let active = true;
    void fetch("/api/cbse-notices/favorites", { cache: "no-store" })
      .then(async (response) => {
        const result = (await response.json()) as {
          favorites?: string[];
          error?: string;
        };
        if (!response.ok)
          throw new Error(result.error || "Favorites could not be loaded.");
        if (active) setFavoriteIds(new Set(result.favorites ?? []));
      })
      .catch((cause) => {
        if (active)
          setError(
            cause instanceof Error
              ? cause.message
              : "Favorites could not be loaded.",
          );
      });
    return () => {
      active = false;
    };
  }, []);

  async function toggleFavorite(noticeId: string) {
    const favorite = !favoriteIds.has(noticeId);
    setFavoriteBusy((current) => new Set(current).add(noticeId));
    setError("");
    try {
      const response = await fetch(`/api/cbse-notices/${noticeId}/favorite`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ favorite }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok)
        throw new Error(result.error || "Favorite could not be updated.");
      setFavoriteIds((current) => {
        const next = new Set(current);
        if (favorite) next.add(noticeId);
        else next.delete(noticeId);
        return next;
      });
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Favorite could not be updated.",
      );
    } finally {
      setFavoriteBusy((current) => {
        const next = new Set(current);
        next.delete(noticeId);
        return next;
      });
    }
  }

  const choices = useMemo(
    () => ({
      categories: [
        ...new Set(notices.flatMap((notice) => notice.categories)),
      ].sort(),
      tags: [...new Set(notices.flatMap((notice) => notice.tags))].sort(),
      classes: [...new Set(notices.flatMap((notice) => notice.classes))].sort(),
      sessions: [
        ...new Set(
          notices.flatMap((notice) =>
            notice.academicSession ? [notice.academicSession] : [],
          ),
        ),
      ]
        .sort()
        .reverse(),
      audiences: [
        ...new Set(notices.flatMap((notice) => notice.targetAudience)),
      ].sort(),
      languages: [
        ...new Set(notices.flatMap((notice) => notice.languages)),
      ].sort(),
    }),
    [notices],
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return notices
      .filter((notice) => {
        const searchText = [
          notice.title,
          notice.description,
          notice.noticeNumber ?? "",
          ...notice.categories,
          ...notice.tags,
          ...notice.subjects,
        ]
          .join(" ")
          .toLowerCase();
        const date = notice.publicationDate?.slice(0, 10) ?? "";
        return (
          (!query || searchText.includes(query)) &&
          (category === "all" || notice.categories.includes(category)) &&
          (tag === "all" || notice.tags.includes(tag)) &&
          (schoolClass === "all" || notice.classes.includes(schoolClass)) &&
          (session === "all" || notice.academicSession === session) &&
          (audience === "all" || notice.targetAudience.includes(audience)) &&
          (language === "all" || notice.languages.includes(language)) &&
          (!fromDate || (date && date >= fromDate)) &&
          (!toDate || (date && date <= toDate))
        );
      })
      .sort((a, b) => {
        if (sort === "oldest") return compareCbseNoticesNewestFirst(b, a);
        if (sort === "title") return a.title.localeCompare(b.title);
        return compareCbseNoticesNewestFirst(a, b);
      });
  }, [
    audience,
    category,
    fromDate,
    language,
    notices,
    schoolClass,
    search,
    sort,
    session,
    tag,
    toDate,
  ]);

  const currentMonthCount = notices.filter((notice) => monthMatch(notice.publicationDate)).length;
  const importantCount = notices.filter((notice) => notice.isPinned || notice.isFeatured || isNew(notice.publicationDate)).length;
  const withDocumentsCount = notices.filter((notice) => notice.attachments.length > 0).length;
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const pageNotices = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  async function loadMore() {
    if (!cursor || loading) return false;
    setLoading(true);
    setError("");
    try {
      const response = await fetch(
        `/api/cbse-notices?cursor=${encodeURIComponent(cursor)}`,
      );
      const result = (await response.json()) as {
        notices?: PublicCbseNotice[];
        nextCursor?: string | null;
        error?: string;
      };
      if (!response.ok)
        throw new Error(result.error || "More notices could not be loaded.");
      setNotices((current) => [
        ...current,
        ...(result.notices ?? []).filter(
          (item) => !current.some((existing) => existing.id === item.id),
        ),
      ]);
      setCursor(result.nextCursor ?? null);
      return true;
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "More notices could not be loaded.",
      );
      return false;
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <section className="relative isolate overflow-hidden border-b border-orange-100 bg-[linear-gradient(110deg,#fffaf7_0%,#fff7f1_55%,#ffe3cc_100%)]">
        <div aria-hidden="true" className="absolute -left-36 -top-60 -z-10 size-[34rem] rounded-full border-[40px] border-orange-200/45" />
        <div className="mx-auto grid max-w-[1440px] items-center gap-8 px-5 py-9 sm:px-8 sm:py-12 lg:grid-cols-[.98fr_1.02fr] lg:gap-12 lg:px-10">
          <div>
            <div className="mb-4 flex items-center gap-3">
              <Image src="/sis-logo.png" alt="Satyam International School emblem" width={48} height={48} className="size-12 object-contain" />
              <div>
                <p className="m-0 text-sm font-extrabold uppercase tracking-wide text-orange-700">Satyam International School</p>
                <p className="m-0 mt-0.5 text-[10px] font-bold uppercase tracking-wide text-[#111b46]">Affiliated to CBSE ? Affiliation No. 2134306 ? School No. 72252</p>
              </div>
            </div>
            <h1 className="m-0 text-[clamp(2.7rem,5.8vw,5rem)] font-extrabold leading-[.98] tracking-[-.055em] text-[#101b46]">CBSE <span className="text-orange-600">Notice Board</span></h1>
            <p className="mb-0 mt-4 max-w-[650px] text-base leading-6 text-slate-700 sm:text-lg sm:leading-7">Official notices, circulars and updates from the Central Board of Secondary Education (CBSE). Each notice links to its original CBSE source and available documents.</p>
            <p className="mb-0 mt-3 flex items-center gap-2 text-sm font-medium text-slate-600"><Buildings size={17} className="text-orange-700" /> Lodipur, Zamania Kasba, Ghazipur, Uttar Pradesh ? 232329</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a href="https://www.cbse.gov.in/cbsenew/cbse.html" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-orange-600 px-5 text-sm font-bold text-white shadow-sm hover:bg-orange-700">Visit CBSE Official Website <ArrowUpRight size={17} /></a>
              <a href="#cbse-latest" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-slate-300 bg-white px-5 text-sm font-bold text-[#111b46] hover:border-orange-400"><BellRinging size={18} className="text-orange-600" /> CBSE Latest Updates</a>
            </div>
          </div>
          <div className="relative h-64 overflow-hidden rounded-[2rem] shadow-[0_24px_60px_-32px_rgba(100,42,8,.65)] sm:h-80 lg:h-[330px]">
            <Image src="/img/school-community-ceremony-wide.jpg" alt="Satyam International School community gathering" fill priority sizes="(max-width: 1023px) 100vw, 52vw" className="object-cover object-center" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#121b40]/35 via-transparent to-orange-500/10" />
            <div className="absolute bottom-4 left-4 rounded-xl border border-white/60 bg-white/90 px-4 py-2 text-xs font-bold uppercase tracking-wide text-[#111b46] backdrop-blur">CBSE affiliated ? Classes VIII?XII</div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 pb-20 sm:px-8 lg:px-10" aria-label="CBSE notices">
        <div className="grid grid-cols-2 gap-3 py-5 lg:grid-cols-4 lg:py-6">
          <SummaryCard value={notices.length} label="Notices Loaded" tone="orange" icon={<FileText size={26} weight="bold" />} />
          <SummaryCard value={currentMonthCount} label="This Month" tone="blue" icon={<CalendarBlank size={26} weight="bold" />} />
          <SummaryCard value={importantCount} label="Important / Recent" tone="amber" icon={<Star size={26} weight="bold" />} />
          <SummaryCard value={withDocumentsCount} label="With Documents" tone="green" icon={<ArrowDown size={26} weight="bold" />} />
        </div>

        <div id="cbse-latest" className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="m-0 flex items-center gap-2 text-base font-bold text-[#111b46]"><Funnel size={20} className="text-orange-600" /> Search and Filter Notices</h2>
            <Button variant="custom" type="button" onClick={() => { setSearch(""); setCategory("all"); setTag("all"); setSchoolClass("all"); setSession("all"); setAudience("all"); setLanguage("all"); setFromDate(""); setToDate(""); setSort("newest"); setPage(1); }} className="inline-flex items-center gap-2 rounded-lg border border-orange-300 px-3 py-2 text-xs font-bold text-orange-700 hover:bg-orange-50">Reset Filters</Button>
          </div>
          <FilterBar className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <SearchInput className="sm:col-span-2" label="Search CBSE notices" value={search} onChange={(value) => { setSearch(value); setPage(1); }} placeholder="Search by title, notice number or keyword..." icon={<MagnifyingGlass size={18} />} />
            <FilterSelect label="Category" value={category} onChange={(value) => { setCategory(value); setPage(1); }} options={choices.categories} allLabel="All Categories" />
            <FilterSelect label="Type" value={tag} onChange={(value) => { setTag(value); setPage(1); }} options={choices.tags} allLabel="All Types" />
            <FilterSelect label="Class" value={schoolClass} onChange={(value) => { setSchoolClass(value); setPage(1); }} options={choices.classes} allLabel="All Classes" icon={<GraduationCap size={16} />} />
            <FilterSelect label="Academic session" value={session} onChange={(value) => { setSession(value); setPage(1); }} options={choices.sessions} allLabel="All Academic Sessions" icon={<CalendarBlank size={16} />} />
            <FilterSelect label="Target audience" value={audience} onChange={(value) => { setAudience(value); setPage(1); }} options={choices.audiences} allLabel="All Target Audiences" icon={<UsersThree size={16} />} />
            <FilterSelect label="Language" value={language} onChange={(value) => { setLanguage(value); setPage(1); }} options={choices.languages} allLabel="All Languages" icon={<Translate size={16} />} />
            <label className="text-xs font-semibold text-slate-600">Published From<input type="date" value={fromDate} onChange={(event) => { setFromDate(event.target.value); setPage(1); }} className="mt-1.5 block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" /></label>
            <label className="text-xs font-semibold text-slate-600">Published To<input type="date" value={toDate} onChange={(event) => { setToDate(event.target.value); setPage(1); }} className="mt-1.5 block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" /></label>
          </FilterBar>
        </div>

        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-sm">
          <span className="font-semibold text-slate-700">{filtered.length} notices found in loaded results</span>
          <label className="flex items-center gap-2 font-semibold text-slate-700"><ArrowsDownUp size={17} className="text-orange-600" /> Sort by:
              <select value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }} className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-[#111b46]"><option value="newest">Newest First</option><option value="oldest">Oldest First</option><option value="title">Title A-Z</option></select>
          </label>
        </div>

        {pageNotices.length ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {pageNotices.map((notice) => (
              <article key={notice.id} className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_7px_22px_-17px_rgba(17,27,70,.55)] transition hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-md sm:p-5">
                <div className="flex flex-wrap items-start gap-1.5">
                  <Badge text={notice.sourceName} style="bg-slate-100 text-[#111b46]" />
                  {isNew(notice.publicationDate) && <Badge text="New" style="bg-emerald-100 text-emerald-800" />}
                  {notice.isPinned && <Badge icon={<PushPin size={13} weight="fill" />} text="Pinned" style="bg-amber-100 text-amber-800" />}
                  {notice.isFeatured && <Badge icon={<Star size={13} weight="fill" />} text="Important" style="bg-purple-100 text-purple-800" />}
                  {notice.categories.slice(0, 2).map((item) => <Badge key={item} text={item} style="bg-orange-100 text-orange-800" />)}
                  <Button variant="custom" type="button" onClick={() => void toggleFavorite(notice.id)} disabled={favoriteBusy.has(notice.id)} aria-label={favoriteIds.has(notice.id) ? "Remove from favorites" : "Add to favorites"} aria-pressed={favoriteIds.has(notice.id)} title={favoriteIds.has(notice.id) ? "Remove from favorites" : "Keep this notice for longer"} className="ml-auto grid size-9 shrink-0 place-items-center rounded-full border border-orange-100 bg-orange-50 text-orange-600 transition hover:bg-orange-100 disabled:opacity-50">
                    <Heart size={18} weight={favoriteIds.has(notice.id) ? "fill" : "regular"} />
                  </Button>
                </div>
                <div className="mt-2 flex items-start gap-3">
                  <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-orange-50 text-orange-600"><FileText size={25} weight="bold" /></span>
                  <div className="min-w-0 flex-1">
                    <h2 className="m-0 text-lg font-extrabold leading-6 text-[#101b46] sm:text-xl"><Link href={`/cbse-notices/${notice.id}`} className="hover:text-orange-700">{notice.title}</Link></h2>
                    {notice.noticeNumber && <p className="mb-0 mt-1 text-xs font-semibold text-slate-500">Notice No. {notice.noticeNumber}</p>}
                    {notice.description && <p className="mb-0 mt-2 line-clamp-3 whitespace-pre-line text-sm leading-5 text-slate-700">{notice.description}</p>}
                  </div>
                </div>
                <dl className="mb-0 mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 text-[11px] sm:gap-3 sm:text-xs">
                  <Info icon={<CalendarBlank size={15} />} label="Published on" value={dateLabel(notice.publicationDate)} />
                  <Info icon={<CalendarBlank size={15} />} label="Academic session" value={notice.academicSession || "Not specified"} />
                  <Info icon={<UsersThree size={15} />} label="Target audience" value={notice.targetAudience.join(", ") || notice.classes.join(", ") || "Not specified"} />
                </dl>
                {notice.languages.length > 0 && <p className="mb-0 mt-2 text-xs text-slate-500">Languages: {notice.languages.join(", ")}</p>}
                <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                  <Link href={`/cbse-notices/${notice.id}`} className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-orange-600 px-3 text-xs font-bold text-white hover:bg-orange-700">View Notice <ArrowUpRight size={14} /></Link>
                  {notice.attachments.map((attachment) => <a key={attachment.originalUrl} href={attachment.originalUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-300 px-3 text-xs font-bold text-[#111b46] hover:border-orange-400"><ArrowDown size={14} className="text-orange-600" />Download PDF{attachment.fileSize ? ` (${attachment.fileSize})` : attachment.language ? ` (${attachment.language})` : ""}</a>)}
                  {notice.originalNoticeUrl && <a href={notice.originalNoticeUrl} target="_blank" rel="noreferrer" className="ml-auto inline-flex items-center gap-1 px-1 py-2 text-xs font-semibold text-[#111b46] hover:text-orange-700">Official Source <ArrowUpRight size={14} /></a>}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState title="No CBSE notices match these filters" description="Try resetting a filter or using a shorter search phrase." />
        )}
        {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-sm">
          <span className="text-slate-700">Showing {filtered.length ? (currentPage - 1) * pageSize + 1 : 0}-{Math.min(currentPage * pageSize, filtered.length)} of {filtered.length} loaded notices</span>
          <Pagination page={currentPage} pageCount={pageCount} onPageChange={setPage} ariaLabel="CBSE notice pages" />
        </div>
        {cursor && <Button variant="custom" type="button" onClick={() => void loadMore()} disabled={loading} className="mt-4 rounded-lg border border-border-default bg-white px-4 py-2 text-sm font-semibold text-text-primary disabled:opacity-50">{loading ? "Loading\u2026" : "Load more notices"}</Button>}
      </section>
    </>
  );
}

function Badge({
  text,
  style,
  icon,
}: {
  text: string;
  style: string;
  icon?: ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${style}`}
    >
      {icon}
      {text}
    </span>
  );
}

function Info({ label, value, icon }: { label: string; value: string; icon?: ReactNode }) {
  return (
    <div>
      <dt className="flex items-center gap-1 font-semibold text-text-muted">{icon && <span className="text-orange-600">{icon}</span>}{label}</dt>
      <dd className="mb-0 mt-0.5 font-medium text-text-secondary">{value}</dd>
    </div>
  );
}

function SummaryCard({ value, label, tone, icon }: { value: number; label: string; tone: "orange" | "blue" | "amber" | "green"; icon: ReactNode }) {
  const styles = {
    orange: "bg-orange-50 text-orange-700",
    blue: "bg-blue-50 text-blue-700",
    amber: "bg-amber-50 text-amber-700",
    green: "bg-emerald-50 text-emerald-700",
  };
  return <div className={`flex min-h-[76px] items-center gap-3 rounded-2xl px-4 py-3 ${styles[tone]}`}><span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white/75">{icon}</span><div><strong className="block text-2xl font-extrabold leading-7 text-[#111b46]">{value}</strong><span className="text-sm font-medium text-[#111b46]">{label}</span></div></div>;
}
