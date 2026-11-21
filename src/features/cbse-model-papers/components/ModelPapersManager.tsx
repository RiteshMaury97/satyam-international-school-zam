"use client";

import { Select } from "@/components/shared/ui/Select";
import { Checkbox } from "@/components/shared/ui/Checkbox";
import { FieldLabel } from "@/components/shared/form/Field";
import { SearchInput } from "@/components/shared/form/SearchInput";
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
import {
  BookOpen,
  CheckCircle,
  FileText,
  GraduationCap,
  Stack,
  Lightbulb,
} from "@phosphor-icons/react/dist/ssr";
import { formatSchoolDate } from "@/lib/format/date";
import type {
  CbseModelPaperInput,
  ModelPaperFile,
} from "@/features/cbse-model-papers/schema";
import {
  PAPER_DIFFICULTIES,
  PAPER_TYPES,
} from "@/features/cbse-model-papers/schema";
import { FileOrLinkInput } from "./FileOrLinkInput";
import { ModelPaperBulkUpload } from "./ModelPaperBulkUpload";
import { Button } from "@/components/shared/ui/Button";
import { Dialog } from "@/components/shared/ui/Dialog";

type Master = { id: string; name: string; code?: string; isActive?: boolean };
type Paper = Record<string, unknown> & {
  id: string;
  title: string;
  sessionName: string;
  className: string;
  subjectName: string;
  paperType: string;
  isPublished: boolean;
};
type Draft = Omit<CbseModelPaperInput, "questionPaper" | "markingScheme"> & {
  questionPaper: ModelPaperFile | null;
  markingScheme: ModelPaperFile | null;
  tagsText: string;
};
const empty: Draft = {
  title: "",
  sessionId: "",
  classId: "",
  streamId: null,
  subjectId: "",
  paperType: "Official Sample Paper",
  examTypeId: null,
  maxMarks: 80,
  durationMinutes: 180,
  difficulty: "Medium",
  description: "",
  tags: [],
  tagsText: "",
  questionPaper: null,
  markingScheme: null,
  solutionVideoUrl: "",
  isPublished: false,
};
const input =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm";

function ModelPaperMetric({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: number | string;
  icon: typeof FileText;
  tone: string;
}) {
  return (
    <article className="flex min-h-[78px] items-center gap-3 rounded-2xl border border-[#eee5df] bg-white p-4 shadow-sm">
      <span
        className={`grid size-11 shrink-0 place-items-center rounded-xl ${tone}`}
      >
        <Icon size={24} weight="duotone" aria-hidden="true" />
      </span>
      <div>
        <p className="m-0 text-xs font-semibold text-slate-600">{label}</p>
        <p className="mb-0 mt-1 text-xl font-black leading-none text-[#10234f]">
          {value}
        </p>
      </div>
    </article>
  );
}

export function ModelPapersManager({
  canCreate = true,
  canEdit = true,
  canDelete = true,
  canPublish = true,
}: {
  canCreate?: boolean;
  canEdit?: boolean;
  canDelete?: boolean;
  canPublish?: boolean;
}) {
  const [masters, setMasters] = useState<{
    sessions: Master[];
    classes: Master[];
    subjects: Master[];
    streams: Master[];
  }>({ sessions: [], classes: [], subjects: [], streams: [] });
  const [items, setItems] = useState<Paper[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>(empty);
  const [editing, setEditing] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [pendingDelete, setPendingDelete] = useState<Paper>();
  const [notice, setNotice] = useState("");
  const [filters, setFilters] = useState({
    sessionId: "",
    classId: "",
    subjectId: "",
    paperType: "",
    status: "",
    search: "",
  });
  const [showBulk, setShowBulk] = useState(false);

  const load = useCallback(
    async (cursor?: string) => {
      setLoading(true);
      setError("");
      try {
        const query = new URLSearchParams({
          pageSize: "20",
          ...Object.fromEntries(
            Object.entries(filters).filter(([, value]) => value),
          ),
        });
        if (cursor) query.set("cursor", cursor);
        const response = await fetch(`/api/admin/cbse-model-papers?${query}`, {
          cache: "no-store",
        });
        const data = await response.json();
        if (!response.ok)
          throw new Error(data.error || "Could not load model papers.");
        setItems((old) => (cursor ? [...old, ...data.items] : data.items));
        setNextCursor(data.nextCursor);
      } catch (cause) {
        setError(
          cause instanceof Error
            ? cause.message
            : "Could not load model papers.",
        );
      } finally {
        setLoading(false);
      }
    },
    [filters],
  );

  useEffect(() => {
    void Promise.all([
      fetch("/api/admin/master-data?type=sessions", { cache: "no-store" }).then(
        (r) => r.json(),
      ),
      fetch("/api/admin/master-data?type=classes", { cache: "no-store" }).then(
        (r) => r.json(),
      ),
      fetch("/api/admin/master-data?type=subjects", { cache: "no-store" }).then(
        (r) => r.json(),
      ),
      fetch("/api/admin/master-data?type=streams", { cache: "no-store" }).then(
        (r) => r.json(),
      ),
    ])
      .then(([sessions, classes, subjects, streams]) => {
        setMasters({
          sessions: sessions.items,
          classes: classes.items,
          subjects: subjects.items,
          streams: streams.items,
        });
        setDraft((old) => ({
          ...old,
          sessionId:
            old.sessionId ||
            sessions.items.find(
              (x: Master & { isCurrent?: boolean }) => x.isCurrent,
            )?.id ||
            sessions.items[0]?.id ||
            "",
          classId: old.classId || classes.items[0]?.id || "",
          subjectId: old.subjectId || subjects.items[0]?.id || "",
        }));
      })
      .catch(() => setError("Master data could not be loaded."));
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  const activeClasses = masters.classes.filter((x) => x.isActive !== false);
  const activeStreams = masters.streams.filter((x) => x.isActive !== false);
  const currentClass = activeClasses.find((x) => x.id === draft.classId);
  const senior = /^class\s+(11|12)$/i.test(currentClass?.name || "");
  const titleFor = (
    sessionId: string,
    classId: string,
    subjectId: string,
    paperType: string,
  ) =>
    `CBSE ${activeClasses.find((x) => x.id === classId)?.name || "Class"} ${masters.subjects.find((x) => x.id === subjectId)?.name || "Subject"} ${paperType} ${masters.sessions.find((x) => x.id === sessionId)?.name || ""}`.trim();
  const generatedTitle = titleFor(
    draft.sessionId,
    draft.classId,
    draft.subjectId,
    draft.paperType,
  );
  const duplicateWarning = items.some(
    (paper) =>
      paper.id !== editing &&
      paper.sessionId === draft.sessionId &&
      paper.classId === draft.classId &&
      paper.subjectId === draft.subjectId &&
      paper.paperType === draft.paperType,
  );
  const updateTitleForMaster = (
    key: "sessionId" | "classId" | "subjectId",
    value: string,
  ) =>
    setDraft((old) => {
      const next = { ...old, [key]: value };
      const currentTitle = titleFor(
        old.sessionId,
        old.classId,
        old.subjectId,
        old.paperType,
      );
      return {
        ...next,
        title:
          !old.title || old.title === currentTitle
            ? titleFor(
                next.sessionId,
                next.classId,
                next.subjectId,
                next.paperType,
              )
            : old.title,
      };
    });

  function beginEdit(paper: Paper) {
    if (!canEdit) return;
    setEditing(paper.id);
    setDraft({
      title: paper.title,
      sessionId: String(paper.sessionId),
      classId: String(paper.classId),
      streamId: paper.streamId ? String(paper.streamId) : null,
      subjectId: String(paper.subjectId),
      paperType: paper.paperType as CbseModelPaperInput["paperType"],
      examTypeId: paper.examTypeId ? String(paper.examTypeId) : null,
      maxMarks: Number(paper.maxMarks),
      durationMinutes: Number(paper.durationMinutes),
      difficulty: paper.difficulty as CbseModelPaperInput["difficulty"],
      description: String(paper.description || ""),
      tags: Array.isArray(paper.tags) ? (paper.tags as string[]) : [],
      tagsText: Array.isArray(paper.tags)
        ? (paper.tags as string[]).join(", ")
        : "",
      questionPaper: paper.questionPaper as ModelPaperFile,
      markingScheme: paper.markingScheme as ModelPaperFile | null,
      solutionVideoUrl: String(paper.solutionVideoUrl || ""),
      isPublished: paper.isPublished,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function beginDuplicate(paper: Paper) {
    if (!canCreate) return;
    beginEdit(paper);
    setEditing("");
    setDraft((old) => ({
      ...old,
      title: `Copy of ${paper.title}`.slice(0, 240),
      paperType: (PAPER_TYPES.find((type) => type !== paper.paperType) ||
        old.paperType) as CbseModelPaperInput["paperType"],
      isPublished: false,
    }));
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (editing ? !canEdit : !canCreate) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const data = {
        ...draft,
        isPublished: canPublish
          ? draft.isPublished
          : Boolean(editing && draft.isPublished),
        title: draft.title || generatedTitle,
        tags: draft.tagsText
          .split(/[,;]/)
          .map((x) => x.trim())
          .filter(Boolean),
        streamId: senior ? draft.streamId : null,
        questionPaper: draft.questionPaper,
        markingScheme:
          draft.markingScheme?.sourceType === "link" &&
          !draft.markingScheme.url.trim()
            ? null
            : draft.markingScheme,
      };
      if (!data.questionPaper) throw new Error("Question paper is required.");
      const response = await fetch(
        editing
          ? `/api/admin/cbse-model-papers/${editing}`
          : "/api/admin/cbse-model-papers",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(editing ? { data } : { data }),
        },
      );
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Could not save the paper.");
      setNotice(editing ? "Paper updated." : "Paper added.");
      setEditing("");
      setDraft({
        ...empty,
        sessionId:
          masters.sessions.find(
            (x) => (x as Master & { isCurrent?: boolean }).isCurrent,
          )?.id ||
          masters.sessions[0]?.id ||
          "",
        classId: activeClasses[0]?.id || "",
        subjectId: masters.subjects[0]?.id || "",
      });
      await load();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not save the paper.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(paper: Paper) {
    if (!canPublish) return;
    const action = paper.isPublished ? "unpublish" : "publish";
    const response = await fetch(`/api/admin/cbse-model-papers/${paper.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const data = await response.json();
    if (!response.ok)
      setError(data.error || "Could not change publication status.");
    else {
      setNotice(paper.isPublished ? "Paper unpublished." : "Paper published.");
      await load();
    }
  }

  async function remove(paper: Paper) {
    if (!canDelete) return;
    const response = await fetch(`/api/admin/cbse-model-papers/${paper.id}`, {
      method: "DELETE",
    });
    const data = await response.json();
    if (!response.ok) setError(data.error || "Could not delete the paper.");
    else {
      setNotice("Paper and uploaded files deleted.");
      setPendingDelete(undefined);
      await load();
    }
  }

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#fffaf6] py-1">
        <div>
          <p className="m-0 text-xs font-extrabold uppercase tracking-wider text-orange-700">
            Academics · Examination Resources
          </p>
          <h1 className="m-0 text-3xl font-extrabold tracking-tight text-[#10234f]">
            CBSE Model Papers
          </h1>
          <p className="mb-0 mt-1 text-sm text-slate-600">
            Manage sample and practice papers with optional marking schemes.
          </p>
        </div>
        {canCreate && (
          <button
            type="button"
            onClick={() => setShowBulk((value) => !value)}
            className="rounded-lg border border-orange-300 px-4 py-2 text-sm font-semibold text-orange-800"
          >
            {showBulk ? "Close bulk upload" : "Bulk upload"}
          </button>
        )}
      </header>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
        <ModelPaperMetric
          label="Papers Loaded"
          value={`${items.length}${nextCursor ? "+" : ""}`}
          icon={FileText}
          tone="bg-blue-100 text-blue-700"
        />
        <ModelPaperMetric
          label="Published"
          value={items.filter((paper) => paper.isPublished).length}
          icon={CheckCircle}
          tone="bg-emerald-100 text-emerald-700"
        />
        <ModelPaperMetric
          label="Drafts"
          value={items.filter((paper) => !paper.isPublished).length}
          icon={BookOpen}
          tone="bg-amber-100 text-amber-700"
        />
        <ModelPaperMetric
          label="Subjects"
          value={
            masters.subjects.filter((item) => item.isActive !== false).length
          }
          icon={Stack}
          tone="bg-purple-100 text-purple-700"
        />
        <ModelPaperMetric
          label="Classes"
          value={activeClasses.length}
          icon={GraduationCap}
          tone="bg-cyan-100 text-cyan-700"
        />
        <ModelPaperMetric
          label="Academic Session"
          value={
            masters.sessions.find(
              (session) =>
                (session as Master & { isCurrent?: boolean }).isCurrent,
            )?.name ||
            masters.sessions[0]?.name ||
            "—"
          }
          icon={FileText}
          tone="bg-sky-100 text-sky-700"
        />
      </div>
      {error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-800"
        >
          {error}
        </p>
      )}
      {notice && (
        <p
          role="status"
          className="rounded-lg bg-green-50 p-3 text-sm text-green-800"
        >
          {notice}
        </p>
      )}
      {canCreate && showBulk && (
        <ModelPaperBulkUpload
          onDone={(message) => {
            setNotice(message);
            setShowBulk(false);
            void load();
          }}
        />
      )}
      {duplicateWarning && (
        <p
          role="status"
          className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900"
        >
          A paper with this session, class, subject, and type is already listed.
          Check for an existing record before saving.
        </p>
      )}
      <div
        className={`grid items-start gap-5 ${canCreate || (editing && canEdit) ? "xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.7fr)]" : ""}`}
      >
        {(canCreate || (editing && canEdit)) && (
          <form
            onSubmit={save}
            className="grid gap-4 rounded-2xl border border-orange-100 bg-white p-5 shadow-sm md:grid-cols-2"
          >
            <div className="md:col-span-2">
              <h2 className="m-0 text-xl font-extrabold text-[#10234f]">
                {editing ? "Update" : "Add / Update"} CBSE Model Paper
              </h2>
              <p className="mb-0 mt-1 text-sm text-slate-600">
                Upload and manage sample papers, practice papers, and optional
                marking schemes.
              </p>
            </div>
            <FieldLabel className="text-sm font-semibold">
              Academic session
              <Select
                required
                className={input}
                value={draft.sessionId}
                onChange={(e) =>
                  updateTitleForMaster("sessionId", e.target.value)
                }
              >
                <option value="">Choose session</option>
                {masters.sessions
                  .filter((x) => x.isActive !== false)
                  .map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.name}
                    </option>
                  ))}
              </Select>
            </FieldLabel>
            <FieldLabel className="text-sm font-semibold">
              Class
              <Select
                required
                className={input}
                value={draft.classId}
                onChange={(e) => {
                  updateTitleForMaster("classId", e.target.value);
                  setDraft((old) => ({ ...old, streamId: null }));
                }}
              >
                <option value="">Choose class</option>
                {activeClasses.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                  </option>
                ))}
              </Select>
            </FieldLabel>
            {senior && (
              <FieldLabel className="text-sm font-semibold">
                Stream (optional)
                <Select
                  className={input}
                  value={draft.streamId || ""}
                  onChange={(e) =>
                    setDraft((old) => ({
                      ...old,
                      streamId: e.target.value || null,
                    }))
                  }
                >
                  <option value="">No stream</option>
                  {activeStreams.map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.name}
                    </option>
                  ))}
                </Select>
              </FieldLabel>
            )}
            <FieldLabel className="text-sm font-semibold">
              Subject
              <Select
                required
                className={input}
                value={draft.subjectId}
                onChange={(e) =>
                  updateTitleForMaster("subjectId", e.target.value)
                }
              >
                <option value="">Choose subject</option>
                {masters.subjects
                  .filter((x) => x.isActive !== false)
                  .map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.name}
                      {x.code ? ` (${x.code})` : ""}
                    </option>
                  ))}
              </Select>
            </FieldLabel>
            <FieldLabel className="text-sm font-semibold">
              Paper type
              <Select
                className={input}
                value={draft.paperType}
                onChange={(e) =>
                  setDraft((old) => {
                    const paperType = e.target
                      .value as CbseModelPaperInput["paperType"];
                    const oldGenerated = titleFor(
                      old.sessionId,
                      old.classId,
                      old.subjectId,
                      old.paperType,
                    );
                    return {
                      ...old,
                      paperType,
                      title:
                        !old.title || old.title === oldGenerated
                          ? titleFor(
                              old.sessionId,
                              old.classId,
                              old.subjectId,
                              paperType,
                            )
                          : old.title,
                    };
                  })
                }
              >
                {PAPER_TYPES.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </Select>
            </FieldLabel>
            <FieldLabel className="text-sm font-semibold">
              Difficulty
              <Select
                className={input}
                value={draft.difficulty}
                onChange={(e) =>
                  setDraft((old) => ({
                    ...old,
                    difficulty: e.target
                      .value as CbseModelPaperInput["difficulty"],
                  }))
                }
              >
                {PAPER_DIFFICULTIES.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </Select>
            </FieldLabel>
            <FieldLabel className="text-sm font-semibold">
              Description
              <textarea
                rows={3}
                maxLength={5000}
                className={input}
                value={draft.description}
                onChange={(e) =>
                  setDraft((old) => ({ ...old, description: e.target.value }))
                }
              />
            </FieldLabel>
            <FieldLabel className="text-sm font-semibold">
              Tags (comma separated)
              <input
                className={input}
                value={draft.tagsText}
                onChange={(e) =>
                  setDraft((old) => ({ ...old, tagsText: e.target.value }))
                }
              />
            </FieldLabel>
            <FieldLabel className="text-sm font-semibold">
              Solution video URL (optional)
              <input
                type="url"
                className={input}
                value={draft.solutionVideoUrl}
                onChange={(e) =>
                  setDraft((old) => ({
                    ...old,
                    solutionVideoUrl: e.target.value,
                  }))
                }
              />
            </FieldLabel>
            <FileOrLinkInput
              label="Question Paper"
              required
              value={draft.questionPaper}
              sessionId={draft.sessionId}
              classId={draft.classId}
              subjectId={draft.subjectId}
              onChange={(value) =>
                setDraft((old) => ({ ...old, questionPaper: value }))
              }
            />
            <FileOrLinkInput
              label="Marking Scheme"
              value={draft.markingScheme}
              sessionId={draft.sessionId}
              classId={draft.classId}
              subjectId={draft.subjectId}
              onChange={(value) =>
                setDraft((old) => ({ ...old, markingScheme: value }))
              }
            />
            {canPublish && (
              <FieldLabel className="flex items-center gap-2 text-sm font-semibold">
                <Checkbox
                  checked={draft.isPublished}
                  onChange={(e) =>
                    setDraft((old) => ({
                      ...old,
                      isPublished: e.target.checked,
                    }))
                  }
                />
                Publish immediately
              </FieldLabel>
            )}
            <div className="flex items-end gap-2">
              {(editing ? canEdit : canCreate) && (
                <button
                  disabled={saving}
                  className="rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white"
                >
                  {saving ? "Saving…" : editing ? "Save paper" : "Add paper"}
                </button>
              )}
              {editing && (
                <button
                  type="button"
                  className="rounded-lg border px-4 py-2.5 text-sm"
                  onClick={() => {
                    setEditing("");
                    setDraft({ ...empty });
                  }}
                >
                  Cancel edit
                </button>
              )}
            </div>
          </form>
        )}
        <aside className="space-y-4">
          <section className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#10234f]">
              <Lightbulb
                size={24}
                className="text-orange-600"
                aria-hidden="true"
              />
              Guidelines
            </h2>
            <ul className="mt-3 space-y-2 pl-5 text-sm text-slate-700">
              <li>Upload CBSE sample or practice papers.</li>
              <li>Use clear file names for each class and subject.</li>
              <li>Question papers must be PDF files under 15 MB.</li>
              <li>Add a marking scheme when available.</li>
              <li>Review details before publishing.</li>
            </ul>
          </section>
          <section className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
            <h2 className="mb-3 text-lg font-extrabold text-[#10234f]">
              Quick Actions
            </h2>
            {canCreate && (
              <button
                type="button"
                onClick={() => setShowBulk((value) => !value)}
                className="w-full rounded-lg border border-orange-300 px-4 py-2.5 text-left text-sm font-semibold text-orange-800 hover:bg-orange-50"
              >
                {showBulk ? "Close bulk upload" : "Bulk upload papers"}
              </button>
            )}
            <a
              href="/student/model-papers"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 block rounded-lg border border-orange-300 px-4 py-2.5 text-sm font-semibold text-orange-800 hover:bg-orange-50"
            >
              View model papers on website
            </a>
          </section>
        </aside>
      </div>
      <section className="space-y-3 overflow-hidden rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="m-0 text-xl font-extrabold text-[#10234f]">
              CBSE Model Papers ({items.length}
              {nextCursor ? "+" : ""})
            </h2>
            <p className="mb-0 mt-1 text-sm text-slate-600">
              View, manage and publish sample and practice papers.
            </p>
          </div>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-6">
          <SearchInput
            label="Search titles"
            placeholder="Search by title, subject or tags..."
            className="sm:col-span-2"
            value={filters.search}
            onChange={(search) => setFilters((x) => ({ ...x, search }))}
            debounceMs={0}
          />
          {(["sessionId", "classId", "subjectId"] as const).map((key) => {
            const rows =
              key === "sessionId"
                ? masters.sessions
                : key === "classId"
                  ? masters.classes
                  : masters.subjects;
            return (
              <Select
                key={key}
                aria-label={`Filter by ${key}`}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2"
                value={filters[key]}
                onChange={(e) =>
                  setFilters((x) => ({ ...x, [key]: e.target.value }))
                }
              >
                <option value="">All {key.replace("Id", "s")}</option>
                {rows.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                  </option>
                ))}
              </Select>
            );
          })}
          <Select
            aria-label="Filter by paper type"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2"
            value={filters.paperType}
            onChange={(e) =>
              setFilters((x) => ({ ...x, paperType: e.target.value }))
            }
          >
            <option value="">All types</option>
            {PAPER_TYPES.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </Select>
          <Select
            aria-label="Filter by publication status"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2"
            value={filters.status}
            onChange={(e) =>
              setFilters((x) => ({ ...x, status: e.target.value }))
            }
          >
            <option value="">All statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </Select>
        </div>
        <div className="overflow-x-auto">
          <Table className="w-full min-w-[1100px] text-left text-sm">
            <TableHeader className="bg-orange-50 text-slate-700">
              <TableRow>
                {[
                  "Title",
                  "Session",
                  "Class",
                  "Subject",
                  "Type",
                  "Marking Scheme",
                  "Status",
                  "Updated",
                  "Actions",
                ].map((x) => (
                  <TableHead key={x} className="px-3 py-2">
                    {x}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((paper) => (
                <TableRow key={paper.id} className="border-t border-orange-100">
                  <TableCell className="px-3 py-3 font-semibold">
                    {paper.title}
                  </TableCell>
                  <TableCell className="px-3 py-3">
                    {paper.sessionName}
                  </TableCell>
                  <TableCell className="px-3 py-3">{paper.className}</TableCell>
                  <TableCell className="px-3 py-3">
                    {paper.subjectName}
                  </TableCell>
                  <TableCell className="px-3 py-3">{paper.paperType}</TableCell>
                  <TableCell className="px-3 py-3">
                    {paper.hasMarkingScheme ? (
                      <span className="font-semibold text-emerald-700">
                        ✓ Available
                      </span>
                    ) : (
                      "—"
                    )}
                  </TableCell>
                  <TableCell className="px-3 py-3">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${paper.isPublished ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-700"}`}
                    >
                      {paper.isPublished ? "Published" : "Draft"}
                    </span>
                  </TableCell>
                  <TableCell className="px-3 py-3">
                    {paper.updatedAt
                      ? formatSchoolDate(String(paper.updatedAt))
                      : "—"}
                  </TableCell>
                  <TableCell className="space-x-2 px-3 py-3">
                    {paper.isPublished && (
                      <a
                        href={`/student/model-papers/${paper.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-800 underline"
                      >
                        View
                      </a>
                    )}
                    {canEdit && (
                      <button
                        className="text-blue-800 underline"
                        onClick={() => beginEdit(paper)}
                      >
                        Edit
                      </button>
                    )}
                    {canCreate && (
                      <button
                        className="text-blue-800 underline"
                        onClick={() => beginDuplicate(paper)}
                      >
                        Duplicate
                      </button>
                    )}
                    {canPublish && (
                      <button
                        className="text-green-800 underline"
                        onClick={() => void togglePublish(paper)}
                      >
                        {paper.isPublished ? "Unpublish" : "Publish"}
                      </button>
                    )}
                    {canDelete && (
                      <button
                        className="text-red-700 underline"
                        onClick={() => setPendingDelete(paper)}
                      >
                        Delete
                      </button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {!items.length && !loading && (
            <p className="p-5 text-slate-600">No papers found.</p>
          )}
        </div>
        {loading && <p role="status">Loading papers…</p>}
        {nextCursor && (
          <button
            onClick={() => void load(nextCursor)}
            className="rounded-lg border px-4 py-2 text-sm font-semibold"
          >
            Load more
          </button>
        )}
      </section>
      <Dialog
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(undefined)}
        title="Delete model paper"
        size="sm"
      >
        <div className="space-y-4 p-5">
          <p>
            Delete “{pendingDelete?.title}” and its uploaded PDFs? This action
            cannot be undone.
          </p>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setPendingDelete(undefined)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={!canDelete}
              onClick={() => pendingDelete && void remove(pendingDelete)}
            >
              Delete
            </Button>
          </div>
        </div>
      </Dialog>
    </section>
  );
}
