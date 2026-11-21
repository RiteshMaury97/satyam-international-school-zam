"use client";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/shared/ui/Select";
import { Checkbox } from "@/components/shared/ui/Checkbox";
import { FieldLabel } from "@/components/shared/form/Field";
import { DatePicker } from "@/components/shared/ui/DatePicker/DatePicker";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/shared/ui/DataTable/Table";
import { Button } from "@/components/shared/ui/Button";
import { SearchInput } from "@/components/shared/form/SearchInput";
import { FilterSelect } from "@/components/shared/form/FilterSelect";
import { FilterBar } from "@/components/shared/form/FilterBar";
import { FormField, inputClassName } from "@/components/shared/form/FormField";
import { Dialog } from "@/components/shared/ui/Dialog";
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
  AttachmentTrigger,
} from "@/components/ui/attachment";

import {
  useCallback,
  useEffect,
  useMemo,
  useId,
  useState,
  type FormEvent,
} from "react";
import {
  ArrowDown,
  ArrowUpRight,
  MagnifyingGlass,
  PencilSimple,
  PushPin,
  ArrowsClockwise,
  Star,
  Trash,
} from "@phosphor-icons/react";
import type { CbseNotice, CbseNoticeEditable } from "@/lib/cbse-notice-types";
import { compareCbseNoticesNewestFirst } from "@/lib/cbse-notice-sort";
import { formatSchoolDateTime } from "@/lib/format/date";
import { formatSchoolDate } from "@/lib/format/date";
import { api } from "./shared";

type Counts = {
  total: number;
  published: number;
  drafts: number;
  pending: number;
  exams: number;
  academics: number;
  recent: number;
};
type SyncState = {
  running: boolean;
  lastStatus: string | null;
  lastCompletedAt: string | null;
  lastSuccessfulAt: string | null;
  lastImported: number;
  lastUpdated: number;
  lastUnchanged: number;
  lastSourceResults: Array<{
    name?: string;
    url?: string;
    fetched?: number;
    error?: string;
  }>;
  failedSources: Array<{ name?: string; url?: string; error?: string }>;
};
type ApiPage = {
  notices: CbseNotice[];
  nextCursor: string | null;
  counts: Counts;
  sync: SyncState;
};
const emptyCounts: Counts = {
  total: 0,
  published: 0,
  drafts: 0,
  pending: 0,
  exams: 0,
  academics: 0,
  recent: 0,
};
const emptySync: SyncState = {
  running: false,
  lastStatus: null,
  lastCompletedAt: null,
  lastSuccessfulAt: null,
  lastImported: 0,
  lastUpdated: 0,
  lastUnchanged: 0,
  lastSourceResults: [],
  failedSources: [],
};

function dateTime(value: string | null) {
  if (!value) return "Never";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : formatSchoolDateTime(date);
}

function toList(value: string) {
  return [
    ...new Set(
      value
        .split(",")
        .map((part) => part.trim())
        .filter(Boolean),
    ),
  ];
}

function toAttachments(value: string): CbseNoticeEditable["attachments"] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [
        name = "CBSE attachment",
        language = "",
        originalUrl = "",
        fileSize = "",
      ] = line.split("|").map((part) => part.trim());
      return {
        name,
        language: language || null,
        fileType: "PDF",
        originalUrl,
        fileSize: fileSize || null,
      };
    });
}

function attachmentText(attachments: CbseNotice["attachments"]) {
  return attachments
    .map((item) =>
      [
        item.name,
        item.language ?? "",
        item.originalUrl,
        item.fileSize ?? "",
      ].join(" | "),
    )
    .join("\n");
}

function toEditable(notice: CbseNotice): CbseNoticeEditable {
  return {
    title: notice.title,
    description: notice.description,
    noticeNumber: notice.noticeNumber,
    categories: notice.categories,
    tags: notice.tags,
    targetAudience: notice.targetAudience,
    classes: notice.classes,
    subjects: notice.subjects,
    academicSession: notice.academicSession,
    publicationDate: notice.publicationDate,
    effectiveDate: notice.effectiveDate,
    attachments: notice.attachments,
    languages: notice.languages,
    status: notice.status,
    isFeatured: notice.isFeatured,
    isPinned: notice.isPinned,
  };
}

export function CbseNoticesManager({
  canEdit = true,
  canDelete = true,
  canPublish = true,
  canSync = true,
}: {
  canEdit?: boolean;
  canDelete?: boolean;
  canPublish?: boolean;
  canSync?: boolean;
}) {
  const [notices, setNotices] = useState<CbseNotice[]>([]);
  const [counts, setCounts] = useState(emptyCounts);
  const [sync, setSync] = useState(emptySync);
  const [cursor, setCursor] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  const [schoolClass, setSchoolClass] = useState("all");
  const [session, setSession] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selected, setSelected] = useState<CbseNotice | null>(null);
  const [form, setForm] = useState<CbseNoticeEditable | null>(null);
  const [error, setError] = useState("");
  const [noticeMessage, setNoticeMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncWindowOpen, setSyncWindowOpen] = useState(false);

  const load = useCallback(
    async (nextCursor?: string | null, append = false) => {
      setLoading(true);
      setError("");
      try {
        const query = nextCursor
          ? `?cursor=${encodeURIComponent(nextCursor)}`
          : "";
        const result = await api<ApiPage>(`/api/admin/cbse-notices${query}`);
        setNotices((current) =>
          append ? [...current, ...result.notices] : result.notices,
        );
        setCursor(result.nextCursor);
        setCounts(result.counts);
        setSync(result.sync);
      } catch (cause) {
        setError(
          cause instanceof Error
            ? cause.message
            : "CBSE notices could not be loaded.",
        );
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const updateSyncWindow = () => {
      const hour = Number(
        new Intl.DateTimeFormat("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          hourCycle: "h23",
        }).format(new Date()),
      );
      setSyncWindowOpen(hour >= 19);
    };
    updateSyncWindow();
    const interval = window.setInterval(updateSyncWindow, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  const categories = useMemo(
    () => [...new Set(notices.flatMap((item) => item.categories))].sort(),
    [notices],
  );
  const classes = useMemo(
    () => [...new Set(notices.flatMap((item) => item.classes))].sort(),
    [notices],
  );
  const sessions = useMemo(
    () =>
      [
        ...new Set(
          notices.flatMap((item) =>
            item.academicSession ? [item.academicSession] : [],
          ),
        ),
      ]
        .sort()
        .reverse(),
    [notices],
  );
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return notices
      .filter((item) => {
        const haystack = [
          item.title,
          item.description,
          item.noticeNumber ?? "",
          ...item.categories,
          ...item.tags,
          ...item.subjects,
        ]
          .join(" ")
          .toLowerCase();
        const published = item.publicationDate?.slice(0, 10) ?? "";
        return (
          (!query || haystack.includes(query)) &&
          (status === "all" || item.status === status) &&
          (category === "all" || item.categories.includes(category)) &&
          (schoolClass === "all" || item.classes.includes(schoolClass)) &&
          (session === "all" || item.academicSession === session) &&
          (!fromDate || (published && published >= fromDate)) &&
          (!toDate || (published && published <= toDate))
        );
      })
      .sort(compareCbseNoticesNewestFirst);
  }, [
    category,
    fromDate,
    notices,
    schoolClass,
    search,
    session,
    status,
    toDate,
  ]);

  function openEditor(notice: CbseNotice) {
    if (!canEdit) return;
    setSelected(notice);
    setForm(toEditable(notice));
    setError("");
    setNoticeMessage("");
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canEdit || !selected || !form) return;
    if (!selected || !form) return;
    setSaving(true);
    setError("");
    try {
      await api("/api/admin/cbse-notices", {
        method: "PATCH",
        body: JSON.stringify({ id: selected.id, notice: form }),
      });
      setSelected(null);
      setForm(null);
      setNoticeMessage("CBSE notice saved.");
      await load();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "The notice could not be saved.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteNotice(notice: CbseNotice) {
    if (!canDelete) return;
    if (
      // eslint-disable-next-line no-alert -- confirm before a permanent admin deletion.
      !window.confirm(
        `Delete “${notice.title}” from the notice board? This cannot be undone.`,
      )
    )
      return;
    setError("");
    try {
      await api(`/api/admin/cbse-notices?id=${encodeURIComponent(notice.id)}`, {
        method: "DELETE",
      });
      setNoticeMessage("CBSE notice deleted.");
      await load();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "The notice could not be deleted.",
      );
    }
  }

  async function syncNow() {
    if (!canSync) return;
    setSyncing(true);
    setError("");
    setNoticeMessage("");
    try {
      const result = await api<{
        status: string;
        imported: number;
        updated: number;
        unchanged: number;
        retentionDeleted?: number;
        protectedByFeatured?: number;
        error?: string;
      }>("/api/cbse/sync", { method: "POST", body: JSON.stringify({}) });
      if (result.status === "already-running")
        setNoticeMessage("A CBSE synchronization is already running.");
      else if (result.status === "already-ran-today")
        setNoticeMessage(
          "CBSE sync has already completed today. It runs again after 7:00 PM India time tomorrow.",
        );
      else
        setNoticeMessage(
          `Sync ${result.status}: ${result.imported} imported, ${result.updated} updated, ${result.unchanged} unchanged; ${result.retentionDeleted ?? 0} notices older than 14 days removed; ${result.protectedByFeatured ?? 0} expired featured notices retained.`,
        );
      await load();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "CBSE synchronization failed.",
      );
    } finally {
      setSyncing(false);
    }
  }

  const cards = [
    ["Total CBSE notices", counts.total, "bg-orange-50 text-orange-800"],
    ["Published", counts.published, "bg-emerald-50 text-emerald-800"],
    ["Drafts", counts.drafts, "bg-slate-100 text-slate-700"],
    ["Pending approval", counts.pending, "bg-amber-50 text-amber-800"],
    ["Examination", counts.exams, "bg-blue-50 text-blue-800"],
    ["Academic", counts.academics, "bg-violet-50 text-violet-800"],
    ["Recently imported · 7 days", counts.recent, "bg-cyan-50 text-cyan-800"],
    [
      "Failed imports · last run",
      sync.failedSources.length,
      sync.failedSources.length
        ? "bg-red-50 text-red-800"
        : "bg-emerald-50 text-emerald-800",
    ],
  ] as const;

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-orange-100 bg-gradient-to-r from-orange-50 via-white to-blue-50 p-5">
        <div>
          <p className="m-0 text-xs font-bold uppercase tracking-[.16em] text-orange-700">
            CBSE · Automatic source sync
          </p>
          <h2 className="mb-0 mt-1 text-2xl font-bold text-[#142456]">
            CBSE Notice Management
          </h2>
          <p className="mb-0 mt-1 text-sm text-slate-600">
            Curate imported notices and manage what appears on the public notice
            board.
          </p>
        </div>
        {canSync && (
          <Button
            variant="custom"
            type="button"
            onClick={() => void syncNow()}
            disabled={syncing || sync.running || !syncWindowOpen}
            className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-orange-700 disabled:opacity-60"
          >
            <ArrowsClockwise
              size={18}
              className={syncing || sync.running ? "animate-spin" : ""}
            />
            {syncing || sync.running
              ? "Syncing…"
              : syncWindowOpen
                ? "Sync now"
                : "Available after 7 PM IST"}
          </Button>
        )}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([label, value, style]) => (
          <div
            key={label}
            className={`rounded-2xl border border-white p-4 ${style}`}
          >
            <p className="m-0 text-xs font-semibold">{label}</p>
            <p className="mb-0 mt-2 text-2xl font-bold">
              {loading ? "—" : value}
            </p>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
        <span>
          Last successful sync:{" "}
          <strong className="text-slate-800">
            {dateTime(sync.lastSuccessfulAt)}
          </strong>
        </span>
        <span>
          Last run:{" "}
          <strong className="capitalize text-slate-800">
            {sync.lastStatus ?? "Never"}
          </strong>
        </span>
        <span>
          Most recent run completed:{" "}
          <strong className="text-slate-800">
            {dateTime(sync.lastCompletedAt)}
          </strong>
        </span>
      </div>
      {sync.lastCompletedAt && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
          <span>
            Last check:{" "}
            <strong className="text-slate-800">{sync.lastImported} new</strong>,{" "}
            <strong className="text-slate-800">
              {sync.lastUpdated} updated
            </strong>
            ,{" "}
            <strong className="text-slate-800">
              {sync.lastUnchanged} unchanged
            </strong>
          </span>
          {sync.lastSourceResults.map((source, index) => (
            <span key={`${source.name ?? "source"}-${index}`}>
              {source.name ?? "CBSE source"}: {source.fetched ?? 0} notices
              checked
              {source.error ? " · check failed" : ""}
            </span>
          ))}
        </div>
      )}
      {sync.failedSources.length > 0 && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          <strong>Last sync reported failures</strong>
          <ul className="mb-0 mt-2 list-disc pl-5">
            {sync.failedSources.map((item, index) => (
              <li key={`${item.name}-${index}`}>
                {item.name || "Import"}: {item.error || "Unknown error"}
              </li>
            ))}
          </ul>
        </div>
      )}
      {noticeMessage && (
        <p
          role="status"
          className="m-0 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800"
        >
          {noticeMessage}
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="m-0 rounded-lg bg-red-50 p-3 text-sm text-red-800"
        >
          {error}
        </p>
      )}

      <FilterBar className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-3 sm:grid-cols-2 xl:grid-cols-6">
        <SearchInput
          className="xl:col-span-2"
          value={search}
          onChange={setSearch}
          label="Search CBSE notices"
          placeholder="Search title, notice no., keyword or tag"
          icon={<MagnifyingGlass size={18} />}
        />
        <FilterSelect
          label="Status"
          value={status}
          onChange={setStatus}
          options={["draft", "pending", "published", "unpublished"]}
        />
        <FilterSelect
          label="Category"
          value={category}
          onChange={setCategory}
          options={categories}
        />
        <FilterSelect
          label="Class"
          value={schoolClass}
          onChange={setSchoolClass}
          options={classes}
        />
        <FilterSelect
          label="Session"
          value={session}
          onChange={setSession}
          options={sessions}
        />
        <FieldLabel className="text-[11px] font-semibold text-slate-600">
          From
          <DatePicker
            aria-label="Filter from publication date"
            type="date"
            value={fromDate}
            onChange={(event) => setFromDate(event.target.value)}
            className="mt-1 block w-full rounded-lg border border-slate-200 px-2 py-2 text-xs"
          />
        </FieldLabel>
        <FieldLabel className="text-[11px] font-semibold text-slate-600">
          To
          <DatePicker
            aria-label="Filter to publication date"
            type="date"
            value={toDate}
            onChange={(event) => setToDate(event.target.value)}
            className="mt-1 block w-full rounded-lg border border-slate-200 px-2 py-2 text-xs"
          />
        </FieldLabel>
      </FilterBar>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <Table className="w-full min-w-[1100px] text-left text-sm">
            <TableHeader className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
              <TableRow>
                {[
                  "Notice title",
                  "Notice no.",
                  "Category",
                  "Tags",
                  "Publication date",
                  "Session",
                  "Source",
                  "Import type",
                  "Status",
                  "Actions",
                ].map((item) => (
                  <TableHead key={item} className="px-3 py-3">
                    {item}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100">
              {filtered.map((notice) => (
                <TableRow
                  key={notice.id}
                  className="align-top hover:bg-orange-50/20"
                >
                  <TableCell className="max-w-[280px] px-3 py-3">
                    <Button
                      variant="custom"
                      type="button"
                      disabled={!canEdit}
                      onClick={() => openEditor(notice)}
                      className="text-left font-semibold text-[#142456] hover:text-orange-700"
                    >
                      {notice.title}
                    </Button>
                    <span className="mt-1 block text-[11px] text-slate-500">
                      {notice.isPinned ? "Pinned · " : ""}
                      {notice.isFeatured ? "Featured · " : ""}
                      {notice.attachments.length} attachment
                      {notice.attachments.length === 1 ? "" : "s"}
                      {notice.favoriteCount > 0
                        ? ` · ${notice.favoriteCount} favorite${notice.favoriteCount === 1 ? "" : "s"}`
                        : ""}
                    </span>
                  </TableCell>
                  <TableCell className="px-3 py-3 text-xs">
                    {notice.noticeNumber || "—"}
                  </TableCell>
                  <TableCell className="px-3 py-3 text-xs">
                    {notice.categories.join(", ") || "—"}
                  </TableCell>
                  <TableCell className="max-w-[180px] px-3 py-3 text-xs">
                    {notice.tags.slice(0, 5).join(", ") || "—"}
                  </TableCell>
                  <TableCell className="whitespace-nowrap px-3 py-3 text-xs">
                    {notice.publicationDate
                      ? formatSchoolDate(notice.publicationDate)
                      : "Not specified"}
                  </TableCell>
                  <TableCell className="px-3 py-3 text-xs">
                    {notice.academicSession || "—"}
                  </TableCell>
                  <TableCell className="px-3 py-3 text-xs">
                    <a
                      href={notice.sourcePageUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-blue-800"
                    >
                      CBSE <ArrowUpRight size={13} />
                    </a>
                  </TableCell>
                  <TableCell className="px-3 py-3 text-xs">
                    {notice.isAutomatic ? "Automatic" : "Manual"}
                  </TableCell>
                  <TableCell className="px-3 py-3">
                    <span
                      className={`rounded-full px-2 py-1 text-[11px] font-bold ${notice.status === "published" ? "bg-emerald-50 text-emerald-800" : notice.status === "pending" ? "bg-amber-50 text-amber-800" : "bg-slate-100 text-slate-700"}`}
                    >
                      {notice.status}
                    </span>
                  </TableCell>
                  <TableCell className="px-3 py-3">
                    <div className="flex gap-1">
                      {canEdit && (
                        <Button
                          variant="custom"
                          type="button"
                          title="Edit notice"
                          aria-label={`Edit ${notice.title}`}
                          onClick={() => openEditor(notice)}
                          className="rounded-lg p-2 text-slate-600 hover:bg-orange-50 hover:text-orange-700"
                        >
                          <PencilSimple size={17} />
                        </Button>
                      )}
                      {canEdit && (
                        <Button
                          variant="custom"
                          type="button"
                          title={
                            notice.isPinned ? "Unpin notice" : "Pin notice"
                          }
                          aria-label={
                            notice.isPinned
                              ? `Unpin ${notice.title}`
                              : `Pin ${notice.title}`
                          }
                          onClick={() =>
                            openEditor({
                              ...notice,
                              isPinned: !notice.isPinned,
                            })
                          }
                          className={`rounded-lg p-2 ${notice.isPinned ? "text-amber-700" : "text-slate-500 hover:bg-amber-50"}`}
                        >
                          <PushPin
                            size={17}
                            weight={notice.isPinned ? "fill" : "regular"}
                          />
                        </Button>
                      )}
                      {canEdit && (
                        <Button
                          variant="custom"
                          type="button"
                          title={
                            notice.isFeatured
                              ? "Remove featured"
                              : "Feature notice"
                          }
                          aria-label={
                            notice.isFeatured
                              ? `Remove featured ${notice.title}`
                              : `Feature ${notice.title}`
                          }
                          onClick={() =>
                            openEditor({
                              ...notice,
                              isFeatured: !notice.isFeatured,
                            })
                          }
                          className={`rounded-lg p-2 ${notice.isFeatured ? "text-violet-700" : "text-slate-500 hover:bg-violet-50"}`}
                        >
                          <Star
                            size={17}
                            weight={notice.isFeatured ? "fill" : "regular"}
                          />
                        </Button>
                      )}
                      {canDelete && (
                        <Button
                          variant="custom"
                          type="button"
                          title="Delete notice"
                          aria-label={`Delete ${notice.title}`}
                          onClick={() => void deleteNotice(notice)}
                          className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash size={17} />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {!loading && filtered.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={10}
                    className="p-10 text-center text-sm text-slate-500"
                  >
                    No CBSE notices match these filters.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-3 text-xs text-slate-600">
          <span>
            Showing {filtered.length} of {notices.length} loaded notices ·{" "}
            {counts.total} total
          </span>
          {cursor && (
            <Button
              variant="custom"
              type="button"
              disabled={loading}
              onClick={() => void load(cursor, true)}
              className="rounded-lg border border-slate-200 px-3 py-2 font-bold text-[#142456] disabled:opacity-50"
            >
              {loading ? "Loading…" : "Load more notices"}
            </Button>
          )}
        </div>
      </div>

      {selected && form && (
        <Dialog
          open
          onClose={() => {
            setSelected(null);
            setForm(null);
          }}
          title="Edit CBSE notice"
          size="lg"
        >
          <form
            noValidate
            onSubmit={(event) => void save(event)}
            className="max-h-[calc(94vh-5rem)] space-y-4 overflow-y-auto p-5 sm:p-7"
          >
            <p className="m-0 text-xs font-bold uppercase tracking-wider text-orange-700">
              {selected?.isAutomatic
                ? "Automatic CBSE import"
                : "Manual notice"}
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field
                label="Notice title"
                value={form.title}
                onChange={(value) => setForm({ ...form, title: value })}
              />
              <Field
                label="Notice number"
                value={form.noticeNumber ?? ""}
                onChange={(value) =>
                  setForm({ ...form, noticeNumber: value || null })
                }
              />
              <Field
                label="Categories · comma separated"
                value={form.categories.join(", ")}
                onChange={(value) =>
                  setForm({ ...form, categories: toList(value) })
                }
              />
              <Field
                label="Tags · comma separated"
                value={form.tags.join(", ")}
                onChange={(value) => setForm({ ...form, tags: toList(value) })}
              />
              <Field
                label="Target audience · comma separated"
                value={form.targetAudience.join(", ")}
                onChange={(value) =>
                  setForm({ ...form, targetAudience: toList(value) })
                }
              />
              <Field
                label="Classes · comma separated"
                value={form.classes.join(", ")}
                onChange={(value) =>
                  setForm({ ...form, classes: toList(value) })
                }
              />
              <Field
                label="Subjects · comma separated"
                value={form.subjects.join(", ")}
                onChange={(value) =>
                  setForm({ ...form, subjects: toList(value) })
                }
              />
              <Field
                label="Academic session"
                value={form.academicSession ?? ""}
                onChange={(value) =>
                  setForm({ ...form, academicSession: value || null })
                }
              />
              <Field
                label="Publication date · ISO date if known"
                value={form.publicationDate ?? ""}
                onChange={(value) =>
                  setForm({ ...form, publicationDate: value || null })
                }
              />
              <Field
                label="Effective date"
                value={form.effectiveDate ?? ""}
                onChange={(value) =>
                  setForm({ ...form, effectiveDate: value || null })
                }
              />
              <Field
                label="Languages · comma separated"
                value={form.languages.join(", ")}
                onChange={(value) =>
                  setForm({ ...form, languages: toList(value) })
                }
              />
              {canPublish && (
                <FieldLabel className="text-sm font-semibold text-slate-700">
                  Status
                  <Select
                    value={form.status}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        status: event.target
                          .value as CbseNoticeEditable["status"],
                      })
                    }
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal"
                  >
                    <option value="draft">Draft</option>
                    <option value="pending">Pending approval</option>
                    <option value="published">Published</option>
                    <option value="unpublished">Unpublished</option>
                  </Select>
                </FieldLabel>
              )}
              <FieldLabel className="text-sm font-semibold text-slate-700 sm:col-span-2">
                Description
                <Textarea
                  rows={6}
                  value={form.description}
                  onChange={(event) =>
                    setForm({ ...form, description: event.target.value })
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-normal"
                />
              </FieldLabel>
              <FieldLabel className="text-sm font-semibold text-slate-700 sm:col-span-2">
                PDF attachments · one per line: name | language | official URL |
                file size
                <Textarea
                  rows={4}
                  value={attachmentText(form.attachments)}
                  onChange={(event) => {
                    try {
                      setForm({
                        ...form,
                        attachments: toAttachments(event.target.value),
                      });
                    } catch {
                      /* schema validation reports malformed URLs on save */
                    }
                  }}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-mono text-xs font-normal"
                />
              </FieldLabel>
              <FieldLabel className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <Checkbox
                  checked={form.isPinned}
                  onChange={(event) =>
                    setForm({ ...form, isPinned: event.target.checked })
                  }
                />
                Pin this notice
              </FieldLabel>
              <FieldLabel className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <Checkbox
                  checked={form.isFeatured}
                  onChange={(event) =>
                    setForm({ ...form, isFeatured: event.target.checked })
                  }
                />
                <Star size={16} />
                Feature this notice
              </FieldLabel>
            </div>
            <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-4">
              <Attachment size="xs" className="border-slate-200 bg-white">
                <AttachmentMedia className="bg-orange-50 text-orange-700" />
                <AttachmentContent>
                  <AttachmentTitle>Original CBSE source</AttachmentTitle>
                  <AttachmentDescription>
                    Open source page
                  </AttachmentDescription>
                </AttachmentContent>
                <AttachmentTrigger
                  render={
                    <a
                      href={selected.sourcePageUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="Open original CBSE source"
                    />
                  }
                />
              </Attachment>
              {selected.attachments.map((item) => (
                <Attachment
                  key={item.originalUrl}
                  size="xs"
                  className="border-slate-200 bg-white"
                >
                  <AttachmentMedia className="bg-orange-50 text-orange-700" />
                  <AttachmentContent>
                    <AttachmentTitle>{item.name}</AttachmentTitle>
                    <AttachmentDescription>
                      {item.fileType}
                      {item.language ? ` · ${item.language}` : ""}
                      {item.fileSize ? ` · ${item.fileSize}` : ""}
                    </AttachmentDescription>
                  </AttachmentContent>
                  <AttachmentTrigger
                    render={
                      <a
                        href={item.originalUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Open ${item.name}`}
                      />
                    }
                  />
                </Attachment>
              ))}
            </div>
            {selected.revisionHistory.length > 0 && (
              <details className="rounded-lg bg-slate-50 p-3">
                <summary className="cursor-pointer text-sm font-bold text-slate-700">
                  Import and edit history ({selected.revisionHistory.length})
                </summary>
                <ol className="mb-0 mt-3 max-h-40 space-y-2 overflow-y-auto pl-5 text-xs text-slate-600">
                  {[...selected.revisionHistory]
                    .reverse()
                    .map((item, index) => (
                      <li key={index}>
                        <strong>{String(item.action ?? "Updated")}</strong>
                        {Array.isArray(item.changedFields) &&
                        item.changedFields.length > 0
                          ? ` · ${item.changedFields.join(", ")}`
                          : ""}
                        {Array.isArray(item.changedSourceFields) &&
                        item.changedSourceFields.length > 0
                          ? ` · Source changes: ${item.changedSourceFields.join(", ")}`
                          : ""}
                      </li>
                    ))}
                </ol>
              </details>
            )}
            <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
              <Button
                variant="custom"
                type="button"
                onClick={() => {
                  setSelected(null);
                  setForm(null);
                }}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-bold text-slate-700"
              >
                Cancel
              </Button>
              {canEdit && (
                <Button
                  variant="custom"
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
                >
                  {saving ? "Saving…" : "Save notice"}
                </Button>
              )}
            </div>
          </form>
        </Dialog>
      )}
    </section>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const inputId = useId();
  return (
    <FormField
      htmlFor={inputId}
      label={label}
      labelClassName="block text-sm font-semibold text-text-primary"
    >
      <Input
        id={inputId}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={inputClassName}
      />
    </FormField>
  );
}
