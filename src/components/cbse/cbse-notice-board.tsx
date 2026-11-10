"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  BellRinging,
  Funnel,
  Heart,
  MagnifyingGlass,
  PushPin,
  Star,
} from "@phosphor-icons/react";
import type { PublicCbseNotice } from "@/lib/cbse-notice-types";

type Props = {
  initialNotices: PublicCbseNotice[];
  initialCursor: string | null;
};

function dateLabel(value: string | null) {
  if (!value) return "Date not listed by CBSE";
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
}

function isNew(value: string | null) {
  if (!value) return false;
  const date = new Date(`${value.slice(0, 10)}T00:00:00`).getTime();
  return Number.isFinite(date) && Date.now() - date < 14 * 86400000;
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
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [favoriteBusy, setFavoriteBusy] = useState<Set<string>>(new Set());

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
      .sort(
        (a, b) =>
          Number(b.isPinned) - Number(a.isPinned) ||
          String(b.publicationDate ?? "").localeCompare(
            String(a.publicationDate ?? ""),
          ),
      );
  }, [
    audience,
    category,
    fromDate,
    language,
    notices,
    schoolClass,
    search,
    session,
    tag,
    toDate,
  ]);

  async function loadMore() {
    if (!cursor || loading) return;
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
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "More notices could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="bg-brand-deep px-5 py-14 text-white sm:px-[max(1.25rem,calc((100vw-1180px)/2))] sm:py-16">
        <p className="mb-3 text-xs font-bold uppercase tracking-[.14em] text-brand-accent">
          Satyam International School · Affiliation No. 2134306 · School No.
          72252
        </p>
        <h1 className="m-0 text-[clamp(2.3rem,5vw,4rem)] font-semibold tracking-[-.05em]">
          CBSE Notice Board
        </h1>
        <p className="mb-0 mt-4 max-w-[760px] text-base leading-7 text-white/75">
          Official notices and circulars from CBSE. Each notice links to its
          original CBSE source and available documents.
        </p>
        <p className="mb-0 mt-2 text-sm text-white/60">
          Lodipur, Zamania Kasba, Ghazipur, Uttar Pradesh 232329
        </p>
      </div>
      <section
        className="mx-auto mb-24 mt-8 w-[calc(100%-2rem)] max-w-6xl sm:mt-12"
        aria-label="CBSE notices"
      >
        <div className="mb-6 rounded-2xl border border-border-default bg-white p-4 shadow-sm sm:p-5">
          <div className="mb-4 flex items-center gap-2 text-sm font-bold text-brand-deep">
            <Funnel size={19} className="text-brand-action" />
            Search and filter notices
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="flex min-w-0 items-center gap-2 rounded-xl border border-border-default px-3 py-2.5 focus-within:border-brand-action sm:col-span-2">
              <MagnifyingGlass size={18} className="shrink-0 text-text-muted" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search title, notice number or keyword"
                aria-label="Search CBSE notices"
                className="min-w-0 flex-1 bg-transparent text-sm outline-none"
              />
            </label>
            <FilterSelect
              label="Category"
              value={category}
              onChange={setCategory}
              options={choices.categories}
            />
            <FilterSelect
              label="Tag"
              value={tag}
              onChange={setTag}
              options={choices.tags}
            />
            <FilterSelect
              label="Class"
              value={schoolClass}
              onChange={setSchoolClass}
              options={choices.classes}
            />
            <FilterSelect
              label="Academic session"
              value={session}
              onChange={setSession}
              options={choices.sessions}
            />
            <FilterSelect
              label="Target audience"
              value={audience}
              onChange={setAudience}
              options={choices.audiences}
            />
            <FilterSelect
              label="Language"
              value={language}
              onChange={setLanguage}
              options={choices.languages}
            />
            <label className="text-xs font-semibold text-text-secondary">
              Published from
              <input
                type="date"
                value={fromDate}
                onChange={(event) => setFromDate(event.target.value)}
                className="mt-1.5 block w-full rounded-xl border border-border-default px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs font-semibold text-text-secondary">
              Published to
              <input
                type="date"
                value={toDate}
                onChange={(event) => setToDate(event.target.value)}
                className="mt-1.5 block w-full rounded-xl border border-border-default px-3 py-2 text-sm"
              />
            </label>
          </div>
        </div>

        <div className="mb-4 flex items-center justify-between gap-3 text-sm text-text-muted">
          <span>{filtered.length} notices match the loaded results</span>
          <a
            href="https://www.cbse.gov.in/cbsenew/cbse.html"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-brand-french"
          >
            Visit CBSE <ArrowUpRight size={16} />
          </a>
        </div>
        {filtered.length ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {filtered.map((notice) => (
              <article
                key={notice.id}
                className="flex h-full flex-col rounded-2xl border border-border-default bg-white p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6"
              >
                <div className="flex flex-wrap items-center gap-2">
                  {notice.isPinned && (
                    <Badge
                      icon={<PushPin size={13} weight="fill" />}
                      text="Pinned"
                      style="bg-amber-50 text-amber-800"
                    />
                  )}
                  {notice.isFeatured && (
                    <Badge
                      icon={<Star size={13} weight="fill" />}
                      text="Featured"
                      style="bg-violet-50 text-violet-800"
                    />
                  )}
                  {isNew(notice.publicationDate) && (
                    <Badge
                      icon={<BellRinging size={13} />}
                      text="New"
                      style="bg-emerald-50 text-emerald-800"
                    />
                  )}
                  {notice.categories.slice(0, 2).map((item) => (
                    <Badge
                      key={item}
                      text={item}
                      style="bg-orange-50 text-orange-800"
                    />
                  ))}
                  <button
                    type="button"
                    onClick={() => void toggleFavorite(notice.id)}
                    disabled={favoriteBusy.has(notice.id)}
                    aria-label={
                      favoriteIds.has(notice.id)
                        ? "Remove from favorites"
                        : "Add to favorites"
                    }
                    aria-pressed={favoriteIds.has(notice.id)}
                    title={
                      favoriteIds.has(notice.id)
                        ? "Remove from favorites"
                        : "Keep this notice for longer"
                    }
                    className="ml-auto grid size-9 place-items-center rounded-full border border-border-default text-brand-action transition hover:bg-orange-50 disabled:opacity-50"
                  >
                    <Heart
                      size={18}
                      weight={favoriteIds.has(notice.id) ? "fill" : "regular"}
                    />
                  </button>
                </div>
                <h2 className="mb-0 mt-4 text-xl font-bold leading-7 text-brand-deep">
                  <Link
                    href={`/cbse-notices/${notice.id}`}
                    className="hover:text-brand-action"
                  >
                    {notice.title}
                  </Link>
                </h2>
                {notice.noticeNumber && (
                  <p className="mb-0 mt-2 text-xs font-semibold text-text-muted">
                    Notice no. {notice.noticeNumber}
                  </p>
                )}
                {notice.description && (
                  <p className="mb-0 mt-3 line-clamp-4 whitespace-pre-line text-sm leading-6 text-text-secondary">
                    {notice.description}
                  </p>
                )}
                <dl className="mb-0 mt-4 grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
                  <Info
                    label="Publication date"
                    value={dateLabel(notice.publicationDate)}
                  />
                  <Info
                    label="Academic session"
                    value={notice.academicSession || "Not specified"}
                  />
                  <Info
                    label="Applicable classes"
                    value={notice.classes.join(", ") || "Not specified"}
                  />
                  <Info
                    label="Audience"
                    value={notice.targetAudience.join(", ") || "Not specified"}
                  />
                  <Info
                    label="Language"
                    value={notice.languages.join(", ") || "Not specified"}
                  />
                </dl>
                {notice.tags.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {notice.tags.slice(0, 8).map((item) => (
                      <span
                        key={item}
                        className="rounded-full bg-background-secondary px-2.5 py-1 text-[11px] font-medium text-text-secondary"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                )}
                <div className="mt-auto flex flex-wrap gap-2 border-t border-border-default pt-4">
                  <Link
                    href={`/cbse-notices/${notice.id}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-brand-action px-3 py-2 text-xs font-bold text-white hover:opacity-90"
                  >
                    View notice <ArrowUpRight size={15} />
                  </Link>
                  {notice.attachments.map((attachment) => (
                    <a
                      key={attachment.originalUrl}
                      href={attachment.originalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-border-default px-3 py-2 text-xs font-bold text-brand-deep hover:border-brand-action"
                    >
                      <ArrowDown size={15} />
                      {attachment.language
                        ? `PDF · ${attachment.language}`
                        : "Download PDF"}
                    </a>
                  ))}
                  {notice.originalNoticeUrl && (
                    <a
                      href={notice.originalNoticeUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2 py-2 text-xs font-semibold text-brand-french"
                    >
                      Official source <ArrowUpRight size={14} />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border-default bg-white px-6 py-12 text-center">
            <h2 className="m-0 text-lg font-bold text-brand-deep">
              No CBSE notices match these filters
            </h2>
            <p className="mb-0 mt-2 text-sm text-text-secondary">
              Try clearing a filter or using a shorter search phrase.
            </p>
          </div>
        )}
        {error && (
          <p role="alert" className="mt-4 text-sm text-status-danger">
            {error}
          </p>
        )}
        {cursor && (
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => void loadMore()}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-border-default bg-white px-5 py-3 text-sm font-bold text-brand-deep shadow-sm hover:border-brand-action disabled:opacity-60"
            >
              {loading ? "Loading notices…" : "Load more notices"}{" "}
              {!loading && <ArrowDown size={17} />}
            </button>
          </div>
        )}
      </section>
    </>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
}) {
  return (
    <label className="text-xs font-semibold text-text-secondary">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={`Filter by ${label.toLowerCase()}`}
        className="mt-1.5 block w-full rounded-xl border border-border-default bg-white px-3 py-2.5 text-sm"
      >
        <option value="all">All {label.toLowerCase()}s</option>
        {options.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>
    </label>
  );
}

function Badge({
  text,
  style,
  icon,
}: {
  text: string;
  style: string;
  icon?: React.ReactNode;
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

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="font-semibold text-text-muted">{label}</dt>
      <dd className="mb-0 mt-0.5 font-medium text-text-secondary">{value}</dd>
    </div>
  );
}
