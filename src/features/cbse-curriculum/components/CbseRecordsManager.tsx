"use client";
import {
  BookOpen,
  CircleCheck as CheckCircle,
  FileText,
  Layers as Stack,
  Search as MagnifyingGlass,
} from "lucide-react";
import { ToastOnMessage } from "@/components/shared/ui/Toast/ToastProvider";

import { Select } from "@/components/shared/ui/Select";
import { FieldLabel } from "@/components/shared/form/Field";
import { SearchInput } from "@/components/shared/form/SearchInput";
import { RadioGroup, RadioGroupItem } from "@/components/shared/ui/RadioGroup";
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
import { useCallback, useEffect, useState } from "react";

import { Button } from "@/components/shared/ui/Button";
import { Dialog } from "@/components/shared/ui/Dialog";
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
  AttachmentTrigger,
} from "@/components/ui/attachment";

type Item = Record<string, unknown> & { id: string };
type Master = Item & { name: string };
type FileRef = {
  url: string;
  fileId: string;
  filePath: string;
  fileName: string;
  size: number;
  mimeType: string;
};
const input =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm";

function SummaryCard({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: number | string;
  icon: typeof BookOpen;
  tone: string;
}) {
  return (
    <article className="flex min-h-[82px] items-center gap-3 rounded-2xl border border-[#eee5df] bg-white p-4 shadow-sm">
      <span
        className={`grid size-11 shrink-0 place-items-center rounded-xl ${tone}`}
      >
        <Icon size={24} aria-hidden="true" />
      </span>
      <div>
        <p className="m-0 text-xs font-semibold text-slate-600">{label}</p>
        <p className="mb-0 mt-1 text-2xl font-black leading-none text-[#10234f]">
          {value}
        </p>
      </div>
    </article>
  );
}

export function CbseRecordsManager({
  kind,
  canCreate = true,
  canEdit = true,
  canDelete = true,
  canPublish = true,
}: {
  kind: "curriculum" | "syllabus";
  canCreate?: boolean;
  canEdit?: boolean;
  canDelete?: boolean;
  canPublish?: boolean;
}) {
  const endpoint = `/api/admin/cbse-${kind}`;
  const [items, setItems] = useState<Item[]>([]);
  const [sessions, setSessions] = useState<Master[]>([]);
  const [groups, setGroups] = useState<Master[]>([]);
  const [classes, setClasses] = useState<Master[]>([]);
  const [subjects, setSubjects] = useState<Master[]>([]);
  const [draft, setDraft] = useState<Record<string, unknown>>({
    title: "",
    description: "",
    sessionId: "",
    streamId: null,
    resourceType: kind,
    source: "file",
    file: null,
    externalUrl: "",
    classGroupId: "",
    classId: "",
    subjectId: "",
    isActive: true,
    order: 0,
  });
  const [editing, setEditing] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [pendingDeleteId, setPendingDeleteId] = useState<string>();
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [groupFilter, setGroupFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [r, ss, gg, cc, su] = await Promise.all([
        fetch(endpoint, { cache: "no-store" }),
        fetch("/api/admin/master-data?type=sessions", { cache: "no-store" }),
        fetch("/api/admin/master-data?type=classGroups", { cache: "no-store" }),
        fetch("/api/admin/master-data?type=classes", { cache: "no-store" }),
        fetch("/api/admin/master-data?type=subjects", { cache: "no-store" }),
      ]);
      const [rd, sd, gd, cd, sud] = await Promise.all([
        r.json(),
        ss.json(),
        gg.json(),
        cc.json(),
        su.json(),
      ]);
      if (![r, ss, gg, cc, su].every((x) => x.ok))
        throw new Error(
          rd.error ||
            sd.error ||
            gd.error ||
            cd.error ||
            sud.error ||
            "Could not load CBSE records and academic data.",
        );
      setItems(rd.items);
      setSessions(sd.items);
      setGroups(gd.items);
      setClasses(cd.items);
      setSubjects(sud.items);
      setDraft((d) => ({
        ...d,
        sessionId: String(
          d.sessionId ||
            sd.items.find((x: Master) => x.isCurrent)?.id ||
            sd.items[0]?.id ||
            "",
        ),
        classGroupId: String(d.classGroupId || gd.items[0]?.id || ""),
        classId: String(d.classId || cd.items[0]?.id || ""),
        subjectId: String(d.subjectId || sud.items[0]?.id || ""),
      }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load records.");
    } finally {
      setLoading(false);
    }
  }, [endpoint]);
  useEffect(() => {
    void load();
  }, [load]);

  function reset() {
    setEditing("");
    setDraft({
      title: "",
      description: "",
      sessionId: sessions.find((x) => x.isCurrent)?.id || sessions[0]?.id || "",
      streamId: null,
      resourceType: kind,
      source: "file",
      file: null,
      externalUrl: "",
      classGroupId: groups[0]?.id || "",
      classId: classes[0]?.id || "",
      subjectId: subjects[0]?.id || "",
      isActive: true,
      order: 0,
    });
  }
  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (editing ? !canEdit : !canCreate) return;
    const submitter = (e.nativeEvent as SubmitEvent)
      .submitter as HTMLButtonElement | null;
    const publishOnSave = submitter?.value === "publish" && canPublish;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const data = { ...draft };
      if (kind === "curriculum") {
        delete data.classId;
        delete data.subjectId;
      } else {
        delete data.classGroupId;
      }
      const response = await fetch(endpoint, {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          editing
            ? { action: "update", id: editing, data, publish: publishOnSave }
            : { action: publishOnSave ? "create-published" : "create", data },
        ),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Could not save the record.");
      setNotice(
        editing
          ? publishOnSave
            ? "Changes saved and published."
            : "Changes saved."
          : publishOnSave
            ? "Record added and published."
            : "Record added as a draft.",
      );
      reset();
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save the record.");
    } finally {
      setSaving(false);
    }
  }
  async function action(id: string, actionName: string) {
    setError("");
    setNotice("");
    try {
      const response = await fetch(endpoint, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: actionName, id }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Action failed.");
      setNotice("Record updated.");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Action failed.");
    }
  }
  async function upload(file: File) {
    setError("");
    const body = new FormData();
    body.append("folder", "sis-school/cbse-curriculum");
    body.append("file", file);
    try {
      const response = await fetch("/api/admin/imagekit/upload", {
        method: "POST",
        body,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Upload failed.");
      setDraft((d) => ({
        ...d,
        file: {
          url: result.secure_url,
          fileId: result.file_id,
          filePath: result.public_id,
          fileName: result.original_filename,
          size: result.bytes,
          mimeType: result.mime_type,
        },
        externalUrl: "",
      }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    }
  }
  function edit(item: Item) {
    setEditing(item.id);
    setDraft(
      Object.fromEntries(
        Object.entries(item).filter(
          ([k]) =>
            k !== "id" && !["createdAt", "updatedAt", "createdBy"].includes(k),
        ),
      ),
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function remove(id: string) {
    try {
      const response = await fetch(endpoint, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Delete failed.");
      setNotice("Record deleted.");
      setPendingDeleteId(undefined);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed.");
    }
  }
  const liveGroups = groups.filter((x) => x.isActive !== false),
    liveClasses = classes.filter((x) => x.isActive !== false),
    liveSubjects = subjects.filter((x) => x.isActive !== false),
    liveSessions = sessions.filter((x) => x.isActive !== false);
  const publishedCount = items.filter(
    (item) => item.isPublished === true && item.isActive !== false,
  ).length;
  const draftCount = items.filter(
    (item) => item.isPublished !== true && item.isActive !== false,
  ).length;
  const filteredItems = items.filter((item) => {
    const needle = search.trim().toLowerCase();
    const matchesSearch =
      !needle ||
      [item.title, item.description, item.resourceType].some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(needle),
      );
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "published" &&
        item.isPublished === true &&
        item.isActive !== false) ||
      (statusFilter === "draft" &&
        item.isPublished !== true &&
        item.isActive !== false) ||
      (statusFilter === "inactive" && item.isActive === false);
    const matchesGroup =
      kind !== "curriculum" ||
      groupFilter === "all" ||
      item.classGroupId === groupFilter;
    const matchesType =
      typeFilter === "all" || item.resourceType === typeFilter;
    return matchesSearch && matchesStatus && matchesGroup && matchesType;
  });

  return (
    <section className="space-y-5">
      <header className="rounded-2xl bg-[#fffaf6] py-1">
        <p className="m-0 text-xs font-extrabold uppercase tracking-wider text-orange-700">
          Academics · CBSE Resources
        </p>
        <h1 className="m-0 text-3xl font-extrabold tracking-tight text-[#10234f]">
          CBSE {kind === "curriculum" ? "Curriculum" : "Syllabus"} Management
        </h1>
        <p className="mb-0 mt-1 text-sm text-slate-600">
          Add and manage CBSE {kind} documents. Save a draft or publish a record
          immediately.
        </p>
      </header>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
        <SummaryCard
          label={`Total ${kind === "curriculum" ? "Curricula" : "Syllabi"}`}
          value={items.length}
          icon={BookOpen}
          tone="bg-blue-100 text-blue-700"
        />
        <SummaryCard
          label="Published"
          value={publishedCount}
          icon={CheckCircle}
          tone="bg-emerald-100 text-emerald-700"
        />
        <SummaryCard
          label="Drafts"
          value={draftCount}
          icon={FileText}
          tone="bg-amber-100 text-amber-700"
        />
        <SummaryCard
          label={kind === "curriculum" ? "Class Groups" : "Subjects"}
          value={
            kind === "curriculum" ? liveGroups.length : liveSubjects.length
          }
          icon={Stack}
          tone="bg-purple-100 text-purple-700"
        />
        {kind === "syllabus" && (
          <SummaryCard
            label="Classes"
            value={liveClasses.length}
            icon={Stack}
            tone="bg-cyan-100 text-cyan-700"
          />
        )}
        <SummaryCard
          label="Academic Session"
          value={
            sessions.find((session) => session.isCurrent)?.name ||
            sessions[0]?.name ||
            "—"
          }
          icon={FileText}
          tone="bg-sky-100 text-sky-700"
        />
      </div>
      <ToastOnMessage message={error} variant="error" />
      <ToastOnMessage message={notice} variant="success" />
      {(canCreate || (editing && canEdit)) && (
        <form
          onSubmit={save}
          className="grid gap-4 rounded-2xl border border-orange-100 bg-white p-5 shadow-sm md:grid-cols-2"
        >
          <div className="md:col-span-2">
            <h2 className="m-0 text-xl font-extrabold text-[#10234f]">
              {editing ? "Update" : "Add / Update"} CBSE{" "}
              {kind === "curriculum" ? "Curriculum" : "Syllabus"}
            </h2>
            <p className="mb-0 mt-1 text-sm text-slate-600">
              {kind === "curriculum"
                ? "Create or update curriculum documents for a class group and academic session."
                : "Upload and manage subject-wise CBSE syllabus for a class and academic session."}
            </p>
          </div>
          <FieldLabel className="text-sm font-medium">
            Title
            <input
              required
              maxLength={240}
              className={input}
              value={String(draft.title || "")}
              onChange={(e) =>
                setDraft((d) => ({ ...d, title: e.target.value }))
              }
            />
          </FieldLabel>
          <FieldLabel className="text-sm font-medium">
            Academic session
            <Select
              required
              className={input}
              value={String(draft.sessionId || "")}
              onChange={(e) =>
                setDraft((d) => ({ ...d, sessionId: e.target.value }))
              }
            >
              <option value="">Choose session</option>
              {liveSessions.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </Select>
          </FieldLabel>
          {kind === "curriculum" ? (
            <FieldLabel className="text-sm font-medium">
              Class group
              <Select
                required
                className={input}
                value={String(draft.classGroupId || "")}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, classGroupId: e.target.value }))
                }
              >
                <option value="">Choose class group</option>
                {liveGroups.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                  </option>
                ))}
              </Select>
            </FieldLabel>
          ) : (
            <>
              <FieldLabel className="text-sm font-medium">
                Class
                <Select
                  required
                  className={input}
                  value={String(draft.classId || "")}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, classId: e.target.value }))
                  }
                >
                  <option value="">Choose class</option>
                  {liveClasses.map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.name}
                      {x.section ? ` - ${x.section}` : ""}
                    </option>
                  ))}
                </Select>
              </FieldLabel>
              <FieldLabel className="text-sm font-medium">
                Subject
                <Select
                  required
                  className={input}
                  value={String(draft.subjectId || "")}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, subjectId: e.target.value }))
                  }
                >
                  <option value="">Choose subject</option>
                  {liveSubjects.map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.name}
                    </option>
                  ))}
                </Select>
              </FieldLabel>
            </>
          )}
          <FieldLabel className="text-sm font-medium">
            Resource type
            <Select
              className={input}
              value={String(draft.resourceType || kind)}
              onChange={(e) =>
                setDraft((d) => ({ ...d, resourceType: e.target.value }))
              }
            >
              {[
                ["curriculum", "Curriculum"],
                ["syllabus", "Syllabus"],
                ["course-structure", "Course structure"],
                ["scheme-of-assessment", "Scheme of assessment"],
                ["other", "Other"],
              ].map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </Select>
          </FieldLabel>
          <FieldLabel className="text-sm font-medium">
            Description
            <textarea
              rows={3}
              maxLength={5000}
              className={input}
              value={String(draft.description || "")}
              onChange={(e) =>
                setDraft((d) => ({ ...d, description: e.target.value }))
              }
            />
          </FieldLabel>
          <fieldset className="space-y-2 text-sm">
            <legend className="font-medium">Document source</legend>
            <RadioGroup
              aria-label="Document source"
              value={draft.source}
              onValueChange={(source) =>
                setDraft((d) => ({
                  ...d,
                  source: source as typeof d.source,
                  ...(source === "file" ? { externalUrl: "" } : { file: null }),
                }))
              }
              className="flex-row gap-4"
            >
              <FieldLabel>
                <RadioGroupItem value="file" /> Upload document
              </FieldLabel>
              <FieldLabel>
                <RadioGroupItem value="link" /> HTTPS link
              </FieldLabel>
            </RadioGroup>
            {draft.source === "file" ? (
              <>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  className="block text-sm"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void upload(f);
                  }}
                />
                <p className="text-xs text-slate-500">
                  PDF, DOC, or DOCX up to 20 MB.{" "}
                  {draft.file
                    ? `Uploaded: ${(draft.file as FileRef).fileName}`
                    : ""}
                </p>
              </>
            ) : (
              <input
                type="url"
                required
                placeholder="https://..."
                className={input}
                value={String(draft.externalUrl || "")}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, externalUrl: e.target.value }))
                }
              />
            )}
          </fieldset>
          <div className="flex flex-wrap items-end gap-2">
            {(editing ? canEdit : canCreate) && (
              <button
                type="submit"
                value="draft"
                disabled={saving}
                className="rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
              >
                {saving ? "Saving…" : editing ? "Save changes" : "Add draft"}
              </button>
            )}
            {editing && (
              <button
                type="button"
                onClick={reset}
                className="rounded-lg border px-4 py-2.5 text-sm"
              >
                Cancel edit
              </button>
            )}
            {canPublish && (editing ? canEdit : canCreate) && (
              <button
                type="submit"
                value="publish"
                disabled={saving}
                className="rounded-lg bg-green-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
              >
                {saving
                  ? "Saving…"
                  : editing
                    ? "Save & publish"
                    : "Add & publish"}
              </button>
            )}
          </div>
        </form>
      )}
      <section className="overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-orange-100 p-5">
          <div>
            <h2 className="m-0 text-xl font-extrabold text-[#10234f]">
              CBSE {kind === "curriculum" ? "Curriculum" : "Syllabus"} List (
              {items.length})
            </h2>
            <p className="mb-0 mt-1 text-sm text-slate-600">
              View, manage and publish CBSE {kind} documents.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <SearchInput
              className="w-64"
              label="Search CBSE records"
              placeholder="Search by title or description..."
              value={search}
              onChange={setSearch}
              debounceMs={0}
            />
            <Select
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter records by status"
            >
              <option value="all">All Status</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="inactive">Inactive</option>
            </Select>
            {kind === "curriculum" && (
              <Select
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                value={groupFilter}
                onChange={(event) => setGroupFilter(event.target.value)}
                aria-label="Filter by class group"
              >
                <option value="all">All Class Groups</option>
                {liveGroups.map((group) => (
                  <option key={group.id} value={group.id}>
                    {group.name}
                  </option>
                ))}
              </Select>
            )}
            <Select
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
              aria-label="Filter by resource type"
            >
              <option value="all">All Resource Types</option>
              {[
                ["curriculum", "Curriculum"],
                ["syllabus", "Syllabus"],
                ["course-structure", "Course structure"],
                ["scheme-of-assessment", "Scheme of assessment"],
                ["other", "Other"],
              ].map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <Table className="w-full min-w-[900px] text-left text-sm">
            <TableHeader className="bg-orange-50 text-slate-700">
              <TableRow>
                {[
                  "Title",
                  "Session",
                  kind === "curriculum" ? "Class Group" : "Class / Subject",
                  "Type",
                  "Description",
                  "File / Link",
                  "Status",
                  "Actions",
                ].map((x) => (
                  <TableHead key={x} className="px-4 py-3">
                    {x}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} className="p-5">
                    Loading records…
                  </TableCell>
                </TableRow>
              ) : filteredItems.length ? (
                filteredItems.map((item) => (
                  <TableRow key={item.id} className="border-t">
                    <TableCell className="px-4 py-3 font-medium">
                      {String(item.title)}
                    </TableCell>
                    <TableCell className="px-4 py-3">
                      {sessions.find((x) => x.id === item.sessionId)?.name ||
                        "—"}
                    </TableCell>
                    <TableCell className="px-4 py-3">
                      {kind === "curriculum"
                        ? groups.find((x) => x.id === item.classGroupId)?.name
                        : `${classes.find((x) => x.id === item.classId)?.name || "Class"} · ${subjects.find((x) => x.id === item.subjectId)?.name || "Subject"}`}
                    </TableCell>
                    <TableCell className="px-4 py-3">
                      {String(item.resourceType || kind)}
                    </TableCell>
                    <TableCell className="max-w-56 px-4 py-3 text-slate-600">
                      {String(item.description || "—")}
                    </TableCell>
                    <TableCell className="px-4 py-3">
                      {item.file && typeof item.file === "object" ? (
                        <Attachment
                          size="xs"
                          className="max-w-64 border-slate-200 bg-white"
                        >
                          <AttachmentMedia className="bg-orange-50 text-orange-700" />
                          <AttachmentContent>
                            <AttachmentTitle>
                              {String(
                                (item.file as Record<string, unknown>)
                                  .fileName || "Document",
                              )}
                            </AttachmentTitle>
                            <AttachmentDescription>
                              Uploaded document · View file
                            </AttachmentDescription>
                          </AttachmentContent>
                          <AttachmentTrigger
                            render={
                              <a
                                href={String(
                                  (item.file as Record<string, unknown>).url ||
                                    "#",
                                )}
                                target="_blank"
                                rel="noreferrer"
                                aria-label={`View ${String((item.file as Record<string, unknown>).fileName || "document")}`}
                              />
                            }
                          />
                        </Attachment>
                      ) : item.externalUrl ? (
                        <a
                          className="font-semibold text-blue-700 underline"
                          href={String(item.externalUrl)}
                          target="_blank"
                          rel="noreferrer"
                        >
                          View link
                        </a>
                      ) : (
                        "—"
                      )}
                    </TableCell>
                    <TableCell className="px-4 py-3">
                      {item.isActive === false
                        ? "Inactive"
                        : item.isPublished === true
                          ? "Published"
                          : "Draft"}
                    </TableCell>
                    <TableCell className="space-x-2 px-4 py-3">
                      {canEdit && (
                        <button
                          className="text-blue-700"
                          onClick={() => edit(item)}
                        >
                          Edit
                        </button>
                      )}
                      {canPublish &&
                        (item.isPublished === true ? (
                          <button
                            className="text-amber-700"
                            onClick={() => void action(item.id, "unpublish")}
                          >
                            Unpublish
                          </button>
                        ) : (
                          <button
                            className="text-green-700"
                            onClick={() => void action(item.id, "publish")}
                          >
                            Publish
                          </button>
                        ))}
                      {canDelete && (
                        <button
                          className="text-red-700"
                          onClick={() => setPendingDeleteId(item.id)}
                        >
                          Delete
                        </button>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={8} className="p-5 text-slate-500">
                    {search ||
                    statusFilter !== "all" ||
                    groupFilter !== "all" ||
                    typeFilter !== "all"
                      ? "No records match your search or filters."
                      : "No records yet. Add a document above."}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </section>
      <Dialog
        open={Boolean(pendingDeleteId)}
        onClose={() => setPendingDeleteId(undefined)}
        title="Delete CBSE record"
        size="sm"
      >
        <div className="space-y-4 p-5">
          <p>Delete this record? This action cannot be undone.</p>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setPendingDeleteId(undefined)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={() => pendingDeleteId && void remove(pendingDeleteId)}
            >
              Delete
            </Button>
          </div>
        </div>
      </Dialog>
    </section>
  );
}
