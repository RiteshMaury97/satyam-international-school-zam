"use client";
import { ToastOnMessage } from "@/components/shared/ui/Toast/ToastProvider";

import { Select } from "@/components/shared/ui/Select";
import { Checkbox } from "@/components/shared/ui/Checkbox";
import { FieldLabel } from "@/components/shared/form/Field";
import { SearchInput } from "@/components/shared/form/SearchInput";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowSquareOut,
  BookOpen,
  CalendarBlank,
  CaretDown,
  CaretRight,
  Eye,
  FileText,
  GraduationCap,
  House,
  Info,
  Stack,
} from "@phosphor-icons/react/dist/ssr";
import type { ModelPaperFilters } from "@/lib/services/cbseModelPapers";
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
  AttachmentTrigger,
} from "@/components/ui/attachment";

type Master = { id: string; name: string; isCurrent?: boolean };
type Paper = Record<string, unknown> & {
  id: string;
  title: string;
  sessionName: string;
  className: string;
  subjectName: string;
  paperType: string;
  hasMarkingScheme?: boolean;
};
type Filters = Pick<
  ModelPaperFilters,
  "sessionId" | "classId" | "subjectId" | "paperType" | "difficulty" | "search"
> & { hasMarkingScheme?: boolean };
const types = [
  "Official Sample Paper",
  "Model Paper",
  "Previous Year",
  "Practice Set",
];
const difficulties = ["Easy", "Medium", "Hard"];

export function ModelPaperBrowser({
  initialFilters,
}: {
  initialFilters: Filters;
}) {
  const router = useRouter();
  const [filters, setFilters] = useState<Filters>(initialFilters);
  const [masters, setMasters] = useState<{
    sessions: Master[];
    classes: Master[];
    subjects: Master[];
  }>({ sessions: [], classes: [], subjects: [] });
  const [papers, setPapers] = useState<Paper[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [grid, setGrid] = useState(true);

  useEffect(() => {
    void fetch("/api/cbse-model-papers/filters")
      .then((r) => r.json())
      .then(setMasters)
      .catch(() => setError("Academic filters could not be loaded."));
  }, []);
  useEffect(() => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(filters))
      if (value) params.set(key, String(value));
    router.replace(`/student/model-papers${params.size ? `?${params}` : ""}`, {
      scroll: false,
    });
    const controller = new AbortController();
    setLoading(true);
    setError("");
    const query = new URLSearchParams({
      ...Object.fromEntries(
        Object.entries(filters)
          .filter(([, v]) => Boolean(v))
          .map(([k, v]) => [k, String(v)]),
      ),
      pageSize: "20",
    });
    void fetch(`/api/cbse-model-papers?${query}`, { signal: controller.signal })
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || "Papers could not be loaded.");
        return d;
      })
      .then((d) => {
        setPapers(d.items);
        setCursor(d.nextCursor);
      })
      .catch((e: unknown) => {
        if (!controller.signal.aborted)
          setError(
            e instanceof Error ? e.message : "Papers could not be loaded.",
          );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [filters, router]);

  async function loadMore() {
    if (!cursor) return;
    const query = new URLSearchParams({ cursor, pageSize: "20" });
    for (const [key, value] of Object.entries(filters))
      if (value) query.set(key, String(value));
    const response = await fetch(`/api/cbse-model-papers?${query}`);
    const data = await response.json();
    if (response.ok) {
      setPapers((old) => [...old, ...data.items]);
      setCursor(data.nextCursor);
    }
  }

  const grouped = useMemo(() => {
    const result = new Map<string, Map<string, Paper[]>>();
    for (const paper of papers) {
      const session = paper.sessionName || "Session";
      const subject = paper.subjectName || "Subject";
      if (!result.has(session)) result.set(session, new Map());
      const subjects = result.get(session)!;
      if (!subjects.has(subject)) subjects.set(subject, []);
      subjects.get(subject)!.push(paper);
    }
    return [...result.entries()];
  }, [papers]);

  function change(key: keyof Filters, value: string | boolean) {
    setFilters((old) => ({ ...old, [key]: value || undefined }));
  }

  return (
    <main
      id="main-content"
      className="min-h-screen bg-[#fffaf6] text-[#10234f]"
    >
      <header className="relative isolate overflow-hidden bg-[#10234f] text-white">
        <div
          className="absolute inset-y-0 right-0 z-0 hidden w-[58%] md:block"
          aria-hidden="true"
        >
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_60%_50%,rgba(64,93,155,.5),transparent_68%)]" />
          <div className="absolute bottom-[-3rem] right-[8%] h-64 w-[75%] rotate-[-4deg] rounded-[3rem] border border-white/10 bg-white/[.04]" />
          <div className="absolute bottom-7 right-[12%] flex items-end gap-3">
            <div className="mb-1 h-10 w-40 rounded-lg border-b-8 border-orange-500 bg-[#fff4e9] shadow-xl" />
            <div className="mb-2 h-14 w-48 rounded-lg border-b-8 border-[#e55208] bg-white shadow-xl" />
            <div className="relative flex h-56 w-40 flex-col items-center justify-center rounded-t-2xl border-[5px] border-[#fff8f1] bg-white px-4 text-center text-[#10234f] shadow-2xl">
              <span className="mb-3 grid size-12 place-items-center rounded-full border-2 border-orange-500 text-orange-600">
                <GraduationCap size={28} weight="duotone" aria-hidden="true" />
              </span>
              <span className="text-xs font-bold uppercase tracking-wide text-orange-600">
                CBSE
              </span>
              <span className="mt-1 text-lg font-extrabold leading-tight">
                Model Paper
              </span>
              <span className="mt-4 block h-1.5 w-full rounded bg-orange-100" />
              <span className="mt-2 block h-1.5 w-4/5 rounded bg-orange-100" />
            </div>
            <div className="mb-1 h-40 w-3 rounded-full bg-gradient-to-b from-orange-400 to-orange-700" />
          </div>
        </div>
        <div className="relative z-10 mx-auto max-w-7xl px-5 pb-9 pt-6 sm:px-8 sm:pb-10 lg:px-10">
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex items-center gap-2 text-sm text-white/80"
          >
            <Link
              href="/"
              className="inline-flex items-center gap-2 hover:text-white"
            >
              <House size={17} weight="fill" aria-hidden="true" />
              Home
            </Link>
            <CaretRight size={14} aria-hidden="true" />
            <span>Student Resources</span>
            <CaretRight size={14} aria-hidden="true" />
            <span className="font-semibold text-white" aria-current="page">
              CBSE Model Papers
            </span>
          </nav>
          <div className="max-w-2xl">
            <p className="mb-2 text-xs font-extrabold uppercase tracking-[.15em] text-orange-400">
              Student Resources <span aria-hidden="true">—</span>
            </p>
            <h1 className="m-0 text-[clamp(2.5rem,5.7vw,4rem)] font-extrabold leading-[1.04] tracking-[-.05em]">
              CBSE <span className="text-orange-400">Model Papers</span>
            </h1>
            <p className="mb-0 mt-3 max-w-xl text-base leading-7 text-white/80">
              Browse question papers and marking schemes by session, class, and
              subject.
            </p>
          </div>
        </div>
      </header>
      <div className="mx-auto grid max-w-7xl gap-5 px-5 py-6 sm:px-8 lg:grid-cols-[minmax(0,1fr)_19rem] lg:px-10">
        <div className="min-w-0 space-y-5">
          <section
            aria-label="Filter papers"
            className="grid gap-3 rounded-3xl border border-[#efddd2] bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            <FieldLabel className="text-sm font-semibold">
              Session
              <Select
                className="mt-1 w-full rounded-xl border border-[#e4dcd7] bg-white p-2.5 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                value={filters.sessionId || ""}
                onChange={(e) => change("sessionId", e.target.value)}
              >
                <option value="">All sessions</option>
                {masters.sessions.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                  </option>
                ))}
              </Select>
            </FieldLabel>
            <FieldLabel className="text-sm font-semibold">
              Class
              <Select
                className="mt-1 w-full rounded-xl border border-[#e4dcd7] bg-white p-2.5 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                value={filters.classId || ""}
                onChange={(e) => change("classId", e.target.value)}
              >
                <option value="">All classes</option>
                {masters.classes.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                  </option>
                ))}
              </Select>
            </FieldLabel>
            <FieldLabel className="text-sm font-semibold">
              Subject
              <Select
                className="mt-1 w-full rounded-xl border border-[#e4dcd7] bg-white p-2.5 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                value={filters.subjectId || ""}
                onChange={(e) => change("subjectId", e.target.value)}
              >
                <option value="">All subjects</option>
                {masters.subjects.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                  </option>
                ))}
              </Select>
            </FieldLabel>
            <FieldLabel className="text-sm font-semibold">
              Paper type
              <Select
                className="mt-1 w-full rounded-xl border border-[#e4dcd7] bg-white p-2.5 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                value={filters.paperType || ""}
                onChange={(e) => change("paperType", e.target.value)}
              >
                <option value="">All types</option>
                {types.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </Select>
            </FieldLabel>
            <FieldLabel className="text-sm font-semibold">
              Difficulty
              <Select
                className="mt-1 w-full rounded-xl border border-[#e4dcd7] bg-white p-2.5 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                value={filters.difficulty || ""}
                onChange={(e) => change("difficulty", e.target.value)}
              >
                <option value="">Any difficulty</option>
                {difficulties.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </Select>
            </FieldLabel>
            <FieldLabel className="flex items-center gap-2 pt-6 text-sm font-semibold">
              <Checkbox
                checked={Boolean(filters.hasMarkingScheme)}
                onChange={(e) => change("hasMarkingScheme", e.target.checked)}
              />
              Has marking scheme
            </FieldLabel>
            <SearchInput
              className="sm:col-span-2"
              label="Search paper titles"
              placeholder="Search paper titles..."
              value={filters.search || ""}
              onChange={(value) => change("search", value)}
              debounceMs={0}
            />
            <div className="flex items-end justify-end">
              <button
                type="button"
                className="mr-2 rounded-xl border border-orange-300 px-3 py-2 text-sm font-semibold text-orange-800 transition hover:bg-orange-50"
                onClick={() => setFilters({})}
              >
                Reset
              </button>
              <button
                type="button"
                className="rounded-xl border border-[#e4dcd7] px-3 py-2 text-sm font-semibold text-[#10234f] transition hover:bg-orange-50"
                onClick={() => setGrid((v) => !v)}
              >
                {grid ? "List view" : "Grid view"}
              </button>
            </div>
          </section>
          <ToastOnMessage message={error} variant="error" />
          {loading && (
            <p
              role="status"
              className="rounded-2xl border border-[#efddd2] bg-white p-6"
            >
              Loading papers…
            </p>
          )}
          {!loading && !papers.length && !error && (
            <p className="rounded-2xl border border-[#efddd2] bg-white p-8 text-center text-slate-600">
              No published papers match these filters.
            </p>
          )}
          {!loading &&
            grouped.map(([session, subjects]) => (
              <section key={session} className="space-y-5">
                <h2 className="text-2xl font-extrabold text-[#10234f]">
                  Model Papers{" "}
                  <span className="text-orange-600">({session})</span>
                </h2>
                {[...subjects.entries()].map(([subject, rows]) => (
                  <div key={subject}>
                    <h3 className="mb-3 text-lg font-semibold text-slate-700">
                      {subject}
                    </h3>
                    <ul
                      className={`grid list-none gap-4 p-0 ${grid ? "sm:grid-cols-2 xl:grid-cols-3" : "grid-cols-1"}`}
                    >
                      {rows.map((paper) => (
                        <li
                          key={paper.id}
                          className="rounded-2xl border border-[#eee3dd] bg-white p-5 shadow-sm transition hover:border-orange-300 hover:shadow-md"
                        >
                          <p className="text-xs font-bold uppercase tracking-wide text-orange-700">
                            {paper.className} · {paper.paperType}
                          </p>
                          <h4 className="mt-2 text-lg font-extrabold text-[#10234f]">
                            {paper.title}
                          </h4>
                          <p className="mt-2 text-sm text-slate-600">
                            {String(paper.maxMarks)} marks ·{" "}
                            {String(paper.durationMinutes)} minutes ·{" "}
                            {String(paper.difficulty)}
                          </p>
                          <div className="mt-4 flex flex-wrap gap-2">
                            <Link
                              className="rounded-lg border border-orange-300 px-3 py-2 text-sm font-bold text-orange-800 transition hover:bg-orange-50"
                              href={`/student/model-papers/${paper.id}`}
                            >
                              <span className="inline-flex items-center gap-1.5">
                                <Eye
                                  size={16}
                                  weight="bold"
                                  aria-hidden="true"
                                />
                                View
                              </span>
                            </Link>
                            <Attachment
                              size="sm"
                              className="min-w-52 flex-1 border-orange-200 bg-white"
                            >
                              <AttachmentMedia className="bg-orange-50 text-orange-700">
                                <FileText size={17} aria-hidden="true" />
                              </AttachmentMedia>
                              <AttachmentContent>
                                <AttachmentTitle>{paper.title}</AttachmentTitle>
                                <AttachmentDescription>
                                  Question paper · PDF download
                                </AttachmentDescription>
                              </AttachmentContent>
                              <AttachmentTrigger
                                render={
                                  <a
                                    href={`/api/cbse-model-papers/${paper.id}/file?asset=questionPaper&mode=download`}
                                    aria-label={`Download question paper: ${paper.title}`}
                                  />
                                }
                              />
                            </Attachment>
                            {paper.hasMarkingScheme && (
                              <Attachment
                                size="sm"
                                className="min-w-52 flex-1 border-slate-200 bg-white"
                              >
                                <AttachmentMedia className="bg-slate-100 text-slate-700">
                                  <FileText size={17} aria-hidden="true" />
                                </AttachmentMedia>
                                <AttachmentContent>
                                  <AttachmentTitle>
                                    Marking scheme
                                  </AttachmentTitle>
                                  <AttachmentDescription>
                                    PDF download
                                  </AttachmentDescription>
                                </AttachmentContent>
                                <AttachmentTrigger
                                  render={
                                    <a
                                      href={`/api/cbse-model-papers/${paper.id}/file?asset=markingScheme&mode=download`}
                                      aria-label={`Download marking scheme for ${paper.title}`}
                                    />
                                  }
                                />
                              </Attachment>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </section>
            ))}
          {cursor && (
            <div className="text-center">
              <button
                disabled={loading}
                onClick={() => void loadMore()}
                className="rounded-xl border border-orange-400 bg-white px-5 py-2.5 font-bold text-orange-800 transition hover:bg-orange-50"
              >
                <span className="inline-flex items-center gap-2">
                  <ArrowDown size={18} aria-hidden="true" />
                  Load more papers
                </span>
              </button>
            </div>
          )}
        </div>
        <aside className="space-y-4">
          <section className="rounded-3xl border border-[#efddd2] bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-3">
              <Info
                size={27}
                weight="duotone"
                className="text-orange-600"
                aria-hidden="true"
              />
              <h2 className="m-0 text-lg font-extrabold">
                About CBSE Model Papers
              </h2>
            </div>
            <p className="mb-0 mt-4 text-sm leading-6 text-slate-600">
              Model papers help students understand exam patterns, question
              types, and marking schemes as they prepare for assessments.
            </p>
            <a
              href="https://www.cbse.gov.in/"
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-orange-400 px-3 text-sm font-bold text-orange-800 transition hover:bg-orange-50"
            >
              Visit CBSE Official Website{" "}
              <ArrowSquareOut size={17} aria-hidden="true" />
            </a>
          </section>
          <section className="rounded-3xl border border-[#efddd2] bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-3 flex items-center gap-3">
              <Stack
                size={27}
                weight="duotone"
                className="text-orange-600"
                aria-hidden="true"
              />
              <h2 className="m-0 text-lg font-extrabold">Useful Resources</h2>
            </div>
            <ul className="m-0 list-none p-0">
              {[
                {
                  href: "/school-info/cbse-curriculum",
                  label: "CBSE Curriculum",
                  icon: CalendarBlank,
                },
                {
                  href: "/school-info/cbse-syllabus",
                  label: "SIS Syllabus",
                  icon: BookOpen,
                },
                {
                  href: "/exam-timetable",
                  label: "Examination Timetable",
                  icon: FileText,
                },
              ].map(({ href, label, icon: Icon }) => (
                <li
                  key={href}
                  className="border-b border-[#eee5df] last:border-0"
                >
                  <Link
                    href={href}
                    className="flex min-h-12 items-center gap-3 py-2 text-sm font-semibold text-[#10234f] transition hover:text-orange-700"
                  >
                    <Icon
                      size={21}
                      weight="duotone"
                      className="shrink-0 text-orange-600"
                      aria-hidden="true"
                    />
                    <span className="flex-1">{label}</span>
                    <CaretRight
                      size={17}
                      weight="bold"
                      className="text-orange-600"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </main>
  );
}
