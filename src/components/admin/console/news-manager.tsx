"use client";
import { ToastOnMessage } from "@/components/shared/ui/Toast/ToastProvider";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/shared/ui/Select";
import { Checkbox } from "@/components/shared/ui/Checkbox";
import { FieldLabel } from "@/components/shared/form/Field";
import { DatePicker } from "@/components/shared/ui/DatePicker/DatePicker";
import { Button } from "@/components/shared/ui/Button";
import { formatSchoolDate } from "@/lib/format/date";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { FileUpload } from "@/components/shared/form/FileUpload";
import { EmptyState } from "@/components/shared/ui/EmptyState";
import { SearchInput } from "@/components/shared/form/SearchInput";
import { FilterSelect } from "@/components/shared/form/FilterSelect";
import { FilterBar } from "@/components/shared/form/FilterBar";
import { Skeleton } from "@/components/shared/ui/Skeleton";
import { api, type RecordData } from "./shared";
import { CaretDown, Check } from "@phosphor-icons/react";

const categories = [
  "General",
  "Academic",
  "Events",
  "Circular",
  "Admission",
  "Others",
] as const;
type View = "create" | "all" | "scheduled" | "archived";
const inputClass =
  "mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-normal text-slate-900 outline-none transition focus:border-orange-500 focus:ring-4 focus:ring-orange-100";
const classes = [
  "All Classes",
  ...Array.from({ length: 12 }, (_, index) => `Class ${index + 1}`),
];

function noticeClasses(item: RecordData): string[] {
  const values = Array.isArray(item.classNames)
    ? item.classNames
    : typeof item.className === "string"
      ? item.className.split(",")
      : [];
  const selected = values
    .map((value) => String(value).trim())
    .filter((value) => classes.includes(value));
  return selected.length ? Array.from(new Set(selected)) : ["All Classes"];
}

function localDate() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

function currentSession() {
  const [year, month] = localDate().split("-").map(Number);
  const startYear = month >= 4 ? year : year - 1;
  return `${startYear}-${String(startYear + 1).slice(-2)}`;
}

function isScheduled(item: RecordData) {
  return (
    item.published === true &&
    typeof item.date === "string" &&
    item.date > localDate()
  );
}

export function NewsManager({
  onSaved,
  canCreate = true,
  canEdit = true,
  canDelete = true,
  canPublish = true,
}: {
  onSaved: (type: string) => Promise<void>;
  canCreate?: boolean;
  canEdit?: boolean;
  canDelete?: boolean;
  canPublish?: boolean;
}) {
  const [items, setItems] = useState<RecordData[]>([]);
  const [view, setView] = useState<View>(canCreate ? "create" : "all");
  const [id, setId] = useState("");
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(localDate());
  const [eventDate, setEventDate] = useState("");
  const [classNames, setClassNames] = useState<string[]>(["All Classes"]);
  const [session, setSession] = useState(currentSession());
  const [category, setCategory] = useState<(typeof categories)[number] | "">(
    "",
  );
  const [summary, setSummary] = useState("");
  const [body, setBody] = useState("");
  const [documentUrl, setDocumentUrl] = useState("");
  const [documentName, setDocumentName] = useState("");
  const [documentMode, setDocumentMode] = useState<"upload" | "link">("upload");
  const [published, setPublished] = useState(true);
  const [pinned, setPinned] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [classFilter, setClassFilter] = useState("all");
  const [sessionFilter, setSessionFilter] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api<{ items: RecordData[] }>("/api/admin/notices");
      setItems(
        result.items.sort((a, b) =>
          String(b.date ?? "").localeCompare(String(a.date ?? "")),
        ),
      );
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "School notices could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  const availableSessions = useMemo(
    () =>
      Array.from(
        new Set([
          currentSession(),
          ...items.map((item) => String(item.session ?? "")).filter(Boolean),
        ]),
      )
        .sort()
        .reverse(),
    [items],
  );
  const visibleItems = useMemo(
    () =>
      items.filter((item) => {
        const archived = item.archived === true;
        if (view === "archived" ? !archived : archived) return false;
        if (view === "scheduled" && !isScheduled(item)) return false;
        const status = archived
          ? "archived"
          : item.published !== true
            ? "draft"
            : isScheduled(item)
              ? "scheduled"
              : "published";
        if (statusFilter !== "all" && statusFilter !== status) return false;
        if (categoryFilter !== "all" && item.category !== categoryFilter)
          return false;
        if (classFilter !== "all" && !noticeClasses(item).includes(classFilter))
          return false;
        if (sessionFilter !== "all" && item.session !== sessionFilter)
          return false;
        const noticeDate = String(item.date ?? "");
        if (fromDate && noticeDate < fromDate) return false;
        if (toDate && noticeDate > toDate) return false;
        const text = [
          item.title,
          item.summary,
          item.body,
          item.category,
          noticeClasses(item).join(" "),
          item.session,
        ]
          .map((value) => String(value ?? ""))
          .join(" ")
          .toLowerCase();
        return !search.trim() || text.includes(search.trim().toLowerCase());
      }),
    [
      items,
      view,
      statusFilter,
      categoryFilter,
      classFilter,
      sessionFilter,
      fromDate,
      toDate,
      search,
    ],
  );

  function resetForm() {
    setId("");
    setTitle("");
    setDate(localDate());
    setEventDate("");
    setCategory("");
    setClassNames(["All Classes"]);
    setSession(currentSession());
    setSummary("");
    setBody("");
    setDocumentUrl("");
    setDocumentName("");
    setDocumentMode("upload");
    setPublished(true);
    setShowPreview(false);
    setPinned(false);
  }

  function edit(item: RecordData) {
    if (!canEdit) return;
    setId(String(item.id));
    setTitle(String(item.title ?? ""));
    setDate(String(item.date ?? ""));
    setEventDate(String(item.eventDate ?? ""));
    setClassNames(noticeClasses(item));
    setSession(String(item.session ?? currentSession()));
    setCategory(
      categories.includes(item.category as (typeof categories)[number])
        ? (item.category as (typeof categories)[number])
        : "Others",
    );
    setSummary(String(item.summary ?? ""));
    setBody(String(item.body ?? ""));
    setDocumentUrl(String(item.documentUrl ?? ""));
    setDocumentName(String(item.documentName ?? ""));
    setDocumentMode(item.documentMode === "link" ? "link" : "upload");
    setPublished(item.published === true);
    setShowPreview(false);
    setError("");
    setNotice("");
    setView("create");
    setPinned(item.pinned === true);
  }

  async function save() {
    if (id ? !canEdit : !canCreate) return;
    if (!title.trim() || !date || !category || !body.trim()) {
      setError(
        "Enter a title, date, category, and notice details before saving.",
      );
      return;
    }
    if (summary.length > 200) {
      setError("The summary must be 200 characters or fewer.");
      return;
    }
    if (documentMode === "link" && documentUrl) {
      try {
        const parsedUrl = new URL(documentUrl);
        if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:")
          throw new Error();
      } catch {
        setError(
          "Enter a valid document link starting with https:// or http://.",
        );
        return;
      }
    }
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await api("/api/admin/notices", {
        method: "POST",
        body: JSON.stringify({
          id,
          type: "School",
          title: title.trim(),
          date,
          eventDate,
          category,
          classNames,
          className: classNames.join(", "),
          session,
          summary: summary.trim(),
          body: body.trim(),
          documentUrl,
          documentName,
          documentMode,
          published: canPublish ? published : Boolean(id && published),
          pinned,
          archived: false,
          status: (canPublish ? published : Boolean(id && published))
            ? date > localDate()
              ? "scheduled"
              : "published"
            : "draft",
        }),
      });
      await onSaved("calendar");
      setNotice(id ? "School notice updated." : "School notice created.");
      resetForm();
      await load();
      setView("all");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "School notice could not be saved.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function setArchived(item: RecordData, archived: boolean) {
    if (!canEdit) return;
    setError("");
    try {
      await api("/api/admin/notices", {
        method: "POST",
        body: JSON.stringify({ id: item.id, type: "School", archived }),
      });
      await onSaved("calendar");
      await load();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Notice status could not be updated.",
      );
    }
  }

  async function deleteNotice(item: RecordData) {
    if (!canDelete) return;
    const noticeId = String(item.id ?? "");
    if (
      !noticeId ||
      // Keep the existing native confirmation before deleting a notice.
      // eslint-disable-next-line no-alert
      !window.confirm(
        `Permanently delete “${String(item.title ?? "this notice")}” from the database? This cannot be undone.`,
      )
    )
      return;
    setDeletingId(noticeId);
    setError("");
    try {
      await api(`/api/admin/notices?id=${encodeURIComponent(noticeId)}`, {
        method: "DELETE",
      });
      await onSaved("calendar");
      setNotice("Notice permanently deleted.");
      await load();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Notice could not be deleted.",
      );
    } finally {
      setDeletingId("");
    }
  }

  const tabs: { id: View; label: string; count?: number }[] = [
    ...(canCreate || canEdit
      ? [
          {
            id: "create" as const,
            label: canCreate ? "Create Notice" : "Edit Notice",
          },
        ]
      : []),
    {
      id: "all",
      label: "All Notices",
      count: items.filter((item) => item.archived !== true).length,
    },
    {
      id: "scheduled",
      label: "Scheduled",
      count: items.filter((item) => item.archived !== true && isScheduled(item))
        .length,
    },
    {
      id: "archived",
      label: "Archived",
      count: items.filter((item) => item.archived === true).length,
    },
  ];

  return (
    <div className="mx-auto max-w-5xl pb-8">
      <div className="mb-6 flex items-center gap-2 text-sm text-slate-500">
        <Link
          href="/admin"
          className="font-semibold text-orange-700 hover:underline"
        >
          Admin
        </Link>
        <span>/</span>
        <span>School Information</span>
        <span>/</span>
        <span className="font-semibold text-orange-700">School Notices</span>
      </div>
      <header className="mb-7 flex items-center gap-4">
        <span
          className="grid size-14 shrink-0 place-items-center rounded-2xl bg-orange-100 text-2xl text-orange-700"
          aria-hidden="true"
        >
          📣
        </span>
        <div>
          <h1 className="m-0 text-3xl font-bold tracking-tight text-[#111b46]">
            School Notices
          </h1>
          <p className="mb-0 mt-1 text-sm text-slate-600">
            Manage school notices, circulars and important announcements for
            students, parents and staff.
          </p>
        </div>
      </header>

      <nav
        aria-label="School notice sections"
        className="mb-7 grid grid-cols-2 gap-1 rounded-2xl border border-slate-200 bg-white p-1 sm:grid-cols-4"
      >
        {tabs
          .filter((tab) => tab.id !== "create" || canCreate || canEdit)
          .map((tab) => (
            <Button
              variant="custom"
              key={tab.id}
              type="button"
              onClick={() => {
                setView(tab.id);
                setError("");
                setNotice("");
              }}
              className={`min-h-12 rounded-xl px-3 text-sm font-bold transition ${view === tab.id ? "bg-orange-600 text-white shadow-sm" : "text-slate-700 hover:bg-orange-50 hover:text-orange-800"}`}
            >
              {tab.label}
              {tab.count !== undefined && (
                <span
                  className={`ml-2 rounded-full px-2 py-0.5 text-xs ${view === tab.id ? "bg-white/20" : "bg-slate-100"}`}
                >
                  {tab.count}
                </span>
              )}
            </Button>
          ))}
      </nav>

      {view === "create" && (canCreate || (id && canEdit)) ? (
        <section className="rounded-2xl border border-orange-200 bg-white p-5 shadow-[0_15px_45px_-35px_rgba(15,23,42,.55)] sm:p-7">
          <div className="mb-6">
            <p className="mb-1 text-xs font-bold uppercase tracking-[0.16em] text-orange-700">
              School Notice Board
            </p>
            <h2 className="m-0 text-2xl font-bold text-[#111b46]">
              {id ? "Edit School Notice" : "Write a School Notice"}
            </h2>
            <p className="mb-0 mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              Publish official school announcements with a date and an optional
              downloadable PDF. School notices appear separately from official
              CBSE notices.
            </p>
          </div>
          <div className="space-y-5">
            <FieldLabel className="block text-sm font-bold text-slate-900">
              Notice Title <span className="text-red-600">*</span>
              <Input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter a clear and short notice title"
                className={inputClass}
              />
            </FieldLabel>
            <div className="grid gap-5 sm:grid-cols-2">
              <FieldLabel className="block text-sm font-bold text-slate-900">
                Publish Date <span className="text-red-600">*</span>
                <span className="mt-1 block text-xs font-normal text-slate-500">
                  The date this notice will be published on the website.
                </span>
                <DatePicker
                  required
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className={inputClass}
                />
              </FieldLabel>
              <FieldLabel className="block text-sm font-bold text-slate-900">
                Category <span className="text-red-600">*</span>
                <Select
                  required
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as typeof category)
                  }
                  className={inputClass}
                >
                  <option value="">Select category</option>
                  {categories.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </Select>
              </FieldLabel>
            </div>
            <FieldLabel className="block text-sm font-bold text-slate-900">
              Event / Activity Date{" "}
              <span className="font-normal text-slate-500">(optional)</span>
              <span className="mt-1 block text-xs font-normal text-slate-500">
                When the meeting, event, deadline or other activity will happen.
              </span>
              <DatePicker
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className={inputClass}
              />
            </FieldLabel>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <span className="block text-sm font-bold text-slate-900">
                  Class
                </span>
                <details className="group relative mt-2">
                  <summary
                    aria-label="Choose one or more classes"
                    className={`${inputClass} flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 text-left [&::-webkit-details-marker]:hidden`}
                  >
                    <span className="truncate">
                      {classNames.includes("All Classes")
                        ? "All Classes"
                        : classNames.join(", ") || "Choose classes"}
                    </span>
                    <CaretDown
                      size={18}
                      className="shrink-0 text-slate-500 transition group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <div
                    role="group"
                    aria-label="Choose notice classes"
                    className="absolute left-0 right-0 top-full z-30 mt-1 max-h-80 overflow-y-auto rounded-xl border-2 border-orange-400 bg-white p-1.5 shadow-xl"
                  >
                    {classes.map((item) => {
                      const selected = classNames.includes(item);
                      return (
                        <button
                          key={item}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => {
                            if (item === "All Classes") {
                              setClassNames(["All Classes"]);
                              return;
                            }
                            const next = selected
                              ? classNames.filter(
                                  (value) =>
                                    value !== item && value !== "All Classes",
                                )
                              : [
                                  ...classNames.filter(
                                    (value) => value !== "All Classes",
                                  ),
                                  item,
                                ];
                            setClassNames(next.length ? next : ["All Classes"]);
                          }}
                          className="flex min-h-9 w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm font-normal text-slate-700 hover:bg-orange-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-500"
                        >
                          <span className="grid size-4 shrink-0 place-items-center text-[#111b46]">
                            {selected && (
                              <Check
                                size={15}
                                weight="bold"
                                aria-hidden="true"
                              />
                            )}
                          </span>
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </details>
              </div>
              <FieldLabel className="block text-sm font-bold text-slate-900">
                Session
                <Select
                  value={session}
                  onChange={(e) => setSession(e.target.value)}
                  className={inputClass}
                >
                  {availableSessions.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </Select>
              </FieldLabel>
            </div>
            <FieldLabel className="block text-sm font-bold text-slate-900">
              Summary{" "}
              <span className="font-normal text-slate-500">
                (optional, up to 200 characters)
              </span>
              <Textarea
                rows={3}
                maxLength={200}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Write a brief summary shown in the notice list"
                className={inputClass}
              />
              <span className="mt-1 block text-right text-xs font-medium text-slate-500">
                {summary.length} / 200
              </span>
            </FieldLabel>
            <FieldLabel className="block text-sm font-bold text-slate-900">
              Notice Details <span className="text-red-600">*</span>
              <Textarea
                required
                rows={10}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write the complete notice details here..."
                className={`${inputClass} resize-y`}
              />
            </FieldLabel>
            <div className="rounded-2xl border border-dashed border-orange-300 bg-orange-50/40 p-4">
              <div className="mb-4">
                <p className="m-0 text-sm font-bold text-slate-900">
                  Attach a document{" "}
                  <span className="font-normal text-slate-500">(optional)</span>
                </p>
                <p className="mb-0 mt-1 text-xs text-slate-600">
                  Upload a PDF up to 10 MB or provide a document link.
                </p>
              </div>
              <div
                className="mb-4 inline-flex rounded-lg border border-orange-200 bg-white p-1"
                role="group"
                aria-label="Choose document method"
              >
                <Button
                  variant="custom"
                  type="button"
                  aria-pressed={documentMode === "upload"}
                  onClick={() => {
                    setDocumentMode("upload");
                    setDocumentUrl("");
                    setDocumentName("");
                  }}
                  className={`rounded-md px-3 py-2 text-xs font-semibold ${documentMode === "upload" ? "bg-orange-600 text-white" : "text-slate-700 hover:bg-orange-50"}`}
                >
                  Upload PDF
                </Button>
                <Button
                  variant="custom"
                  type="button"
                  aria-pressed={documentMode === "link"}
                  onClick={() => {
                    setDocumentMode("link");
                    setDocumentUrl("");
                    setDocumentName("");
                  }}
                  className={`rounded-md px-3 py-2 text-xs font-semibold ${documentMode === "link" ? "bg-orange-600 text-white" : "text-slate-700 hover:bg-orange-50"}`}
                >
                  Add a link
                </Button>
              </div>
              {documentMode === "upload" ? (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <FileUpload
                      folder="sis-school/notices"
                      accept="application/pdf,.pdf"
                      maxBytes={10 * 1024 * 1024}
                      compact
                      onUploaded={(asset) => {
                        setDocumentUrl(asset.secure_url);
                        setDocumentName(
                          asset.original_filename || "Notice document.pdf",
                        );
                        setDocumentMode("upload");
                      }}
                    />
                  </div>
                  {documentName && (
                    <span className="max-w-56 truncate text-xs font-semibold text-green-700">
                      Attached: {documentName}
                    </span>
                  )}
                  {documentUrl && (
                    <Button
                      variant="custom"
                      type="button"
                      onClick={() => {
                        setDocumentUrl("");
                        setDocumentName("");
                      }}
                      className="text-sm font-semibold text-red-700 underline"
                    >
                      Remove file
                    </Button>
                  )}
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-[1fr_0.7fr]">
                  <FieldLabel className="block text-sm font-semibold text-slate-800">
                    Document URL
                    <Input
                      type="url"
                      value={documentUrl}
                      onChange={(event) => setDocumentUrl(event.target.value)}
                      placeholder="https://example.com/document.pdf"
                      className={inputClass}
                    />
                  </FieldLabel>
                  <FieldLabel className="block text-sm font-semibold text-slate-800">
                    Link label{" "}
                    <span className="font-normal text-slate-500">
                      (optional)
                    </span>
                    <Input
                      value={documentName}
                      onChange={(event) => setDocumentName(event.target.value)}
                      placeholder="Open document"
                      className={inputClass}
                    />
                  </FieldLabel>
                </div>
              )}
            </div>
            {canPublish && (
              <FieldLabel className="flex cursor-pointer items-start gap-3 rounded-xl bg-slate-50 p-4 text-sm">
                <Checkbox
                  checked={published}
                  onChange={(e) => setPublished(e.target.checked)}
                  className="mt-0.5 size-4 accent-orange-600"
                />
                <span>
                  <strong className="block text-slate-900">
                    Publish this school notice
                  </strong>
                  <span className="mt-1 block text-xs leading-5 text-slate-600">
                    {date > localDate()
                      ? "It will be published on the public notice board on the selected publish date."
                      : "It will be visible on the website notice board after saving."}
                  </span>
                </span>
              </FieldLabel>
            )}
            <FieldLabel className="flex cursor-pointer items-start gap-3 rounded-xl bg-orange-50 p-4 text-sm">
              <Checkbox
                checked={pinned}
                onChange={(e) => setPinned(e.target.checked)}
                className="mt-0.5 size-4 accent-orange-600"
              />
              <span>
                <strong className="block text-slate-900">
                  Pin as an important notice
                </strong>
                <span className="mt-1 block text-xs leading-5 text-slate-600">
                  Pinned notices are highlighted and appear before other
                  notices.
                </span>
              </span>
            </FieldLabel>
            <ToastOnMessage message={error} variant="error" />
            <ToastOnMessage message={notice} variant="success" />
            {showPreview && (
              <article className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-800">
                    School
                  </span>
                  {classNames.map((item) => (
                    <span
                      key={item}
                      className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700"
                    >
                      {item}
                    </span>
                  ))}
                  {category && (
                    <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-700">
                      {category}
                    </span>
                  )}
                  <span className="text-xs text-slate-500">
                    Publish date: {date}
                  </span>
                  {eventDate && (
                    <span className="text-xs font-semibold text-orange-700">
                      Event date: {formatSchoolDate(eventDate)}
                    </span>
                  )}
                </div>
                <h3 className="mt-3 text-xl font-bold text-[#111b46]">
                  {title || "Notice title preview"}
                </h3>
                {summary && (
                  <p className="mt-2 text-sm text-slate-600">{summary}</p>
                )}
                <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                  {body || "Notice details preview"}
                </p>
                {documentUrl && (
                  <p className="mt-3 text-sm font-semibold text-orange-700">
                    Document: {documentName || "Open document"}
                  </p>
                )}
              </article>
            )}
            <div className="flex flex-wrap gap-3">
              {(id ? canEdit : canCreate) && (
                <Button
                  type="button"
                  disabled={saving}
                  onClick={() => void save()}
                  className="min-h-12 px-6"
                >
                  {saving
                    ? "Saving…"
                    : id
                      ? "Update School Notice"
                      : "Create School Notice"}
                </Button>
              )}
              <Button
                variant="custom"
                type="button"
                onClick={() => setShowPreview((shown) => !shown)}
                className="min-h-12 rounded-xl border border-orange-500 px-5 font-bold text-orange-700 hover:bg-orange-50"
              >
                {showPreview ? "Hide Preview" : "Preview"}
              </Button>
              {id && (
                <Button
                  variant="custom"
                  type="button"
                  onClick={() => {
                    resetForm();
                    setView("all");
                  }}
                  className="min-h-12 rounded-xl px-4 text-sm font-semibold text-slate-600 underline"
                >
                  Cancel edit
                </Button>
              )}
            </div>
          </div>
        </section>
      ) : (
        <section className="rounded-2xl border border-orange-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="m-0 text-2xl font-bold text-[#111b46]">
                {tabs.find((tab) => tab.id === view)?.label}
              </h2>
              <p className="mb-0 mt-1 text-sm text-slate-600">
                Browse school notices.
              </p>
            </div>
            {canCreate && (
              <Button
                type="button"
                onClick={() => {
                  resetForm();
                  setView("create");
                }}
              >
                Create Notice
              </Button>
            )}
          </div>
          <FilterBar className="mb-5 rounded-xl border border-orange-200 p-3">
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
              <SearchInput
                className="lg:col-span-1"
                label="Search notices"
                value={search}
                onChange={setSearch}
                placeholder="Search title, notice, keyword or tag"
              />
              <FilterSelect
                label="Status"
                value={statusFilter}
                onChange={setStatusFilter}
                allLabel="All status"
                options={[
                  { value: "published", label: "Published" },
                  { value: "draft", label: "Draft" },
                  { value: "scheduled", label: "Scheduled" },
                  { value: "archived", label: "Archived" },
                ]}
              />
              <FilterSelect
                label="Category"
                value={categoryFilter}
                onChange={setCategoryFilter}
                allLabel="All category"
                options={categories}
              />
              <FilterSelect
                label="Class"
                value={classFilter}
                onChange={setClassFilter}
                allLabel="All class"
                options={classes.slice(1)}
              />
              <FilterSelect
                label="Session"
                value={sessionFilter}
                onChange={setSessionFilter}
                allLabel="All session"
                options={availableSessions}
              />
            </div>
            <div className="mt-3 grid max-w-md gap-2 sm:grid-cols-2">
              <FieldLabel className="text-xs font-medium text-slate-600">
                From
                <DatePicker
                  aria-label="Filter from date"
                  type="date"
                  value={fromDate}
                  onChange={(event) => setFromDate(event.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-2 text-sm text-slate-800"
                />
              </FieldLabel>
              <FieldLabel className="text-xs font-medium text-slate-600">
                To
                <DatePicker
                  aria-label="Filter to date"
                  type="date"
                  value={toDate}
                  onChange={(event) => setToDate(event.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-2 text-sm text-slate-800"
                />
              </FieldLabel>
            </div>
          </FilterBar>
          <ToastOnMessage message={error} variant="error" />
          {loading ? (
            <div
              className="space-y-3"
              role="status"
              aria-label="Loading notices"
            >
              {[1, 2, 3].map((row) => (
                <Skeleton key={row} className="h-20" />
              ))}
            </div>
          ) : visibleItems.length === 0 ? (
            <EmptyState
              title="No matching notices"
              description="Adjust the filters or create a school notice."
            />
          ) : (
            <ul className="m-0 list-none divide-y divide-slate-100 p-0">
              {visibleItems.map((item) => (
                <li
                  key={String(item.id)}
                  className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <Button
                    variant="custom"
                    type="button"
                    onClick={() => edit(item)}
                    className="min-w-0 text-left"
                  >
                    <span className="flex flex-wrap items-center gap-2">
                      <strong className="text-base text-[#111b46]">
                        {String(item.title ?? "Untitled notice")}
                      </strong>
                      <span className="rounded-full bg-orange-100 px-2.5 py-1 text-[11px] font-bold text-orange-800">
                        School
                      </span>
                      {typeof item.category === "string" && (
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                          {item.category}
                        </span>
                      )}
                    </span>
                    <span className="mt-1 block text-xs text-slate-500">
                      {typeof item.date === "string"
                        ? formatSchoolDate(item.date) || "Date not set"
                        : "Date not set"}{" "}
                      ·{" "}
                      {item.archived === true
                        ? "Archived"
                        : isScheduled(item)
                          ? "Scheduled"
                          : item.published === true
                            ? "Published"
                            : "Draft"}
                      {` · ${noticeClasses(item).join(", ")}`}
                      {typeof item.session === "string"
                        ? ` · ${item.session}`
                        : ""}
                      {item.documentName
                        ? ` · PDF: ${String(item.documentName)}`
                        : ""}
                    </span>
                  </Button>
                  <div className="flex shrink-0 gap-2">
                    <Button
                      variant="custom"
                      type="button"
                      onClick={() => edit(item)}
                      className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:border-orange-400"
                    >
                      Edit
                    </Button>
                    <Button
                      variant="custom"
                      type="button"
                      onClick={() =>
                        void setArchived(item, item.archived !== true)
                      }
                      className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:border-orange-400"
                    >
                      {item.archived === true ? "Restore" : "Archive"}
                    </Button>
                    <Button
                      variant="custom"
                      type="button"
                      disabled={deletingId === String(item.id)}
                      onClick={() => void deleteNotice(item)}
                      className="rounded-lg border border-status-danger-bg px-3 py-2 text-xs font-semibold text-status-danger hover:border-status-danger disabled:opacity-50"
                    >
                      {deletingId === String(item.id)
                        ? "Deleting\u2026"
                        : "Delete"}
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
