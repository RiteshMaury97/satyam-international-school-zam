"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { ModelPaperFilters } from "@/lib/services/cbseModelPapers";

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
    <main id="main-content" className="min-h-screen bg-slate-50">
      <header className="bg-[#142456] px-5 py-10 text-white sm:px-8">
        <div className="mx-auto max-w-6xl">
          <p className="text-xs font-bold uppercase tracking-widest text-orange-300">
            Student resources
          </p>
          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
            CBSE Model Papers
          </h1>
          <p className="mt-2 text-white/75">
            Browse question papers and marking schemes by session, class, and
            subject.
          </p>
        </div>
      </header>
      <div className="mx-auto max-w-6xl space-y-6 px-5 py-8 sm:px-8">
        <section
          aria-label="Filter papers"
          className="grid gap-3 rounded-2xl border bg-white p-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <label className="text-sm font-semibold">
            Session
            <select
              className="mt-1 w-full rounded-lg border p-2"
              value={filters.sessionId || ""}
              onChange={(e) => change("sessionId", e.target.value)}
            >
              <option value="">All sessions</option>
              {masters.sessions.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold">
            Class
            <select
              className="mt-1 w-full rounded-lg border p-2"
              value={filters.classId || ""}
              onChange={(e) => change("classId", e.target.value)}
            >
              <option value="">All classes</option>
              {masters.classes.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold">
            Subject
            <select
              className="mt-1 w-full rounded-lg border p-2"
              value={filters.subjectId || ""}
              onChange={(e) => change("subjectId", e.target.value)}
            >
              <option value="">All subjects</option>
              {masters.subjects.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold">
            Paper type
            <select
              className="mt-1 w-full rounded-lg border p-2"
              value={filters.paperType || ""}
              onChange={(e) => change("paperType", e.target.value)}
            >
              <option value="">All types</option>
              {types.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold">
            Difficulty
            <select
              className="mt-1 w-full rounded-lg border p-2"
              value={filters.difficulty || ""}
              onChange={(e) => change("difficulty", e.target.value)}
            >
              <option value="">Any difficulty</option>
              {difficulties.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 pt-6 text-sm font-semibold">
            <input
              type="checkbox"
              checked={Boolean(filters.hasMarkingScheme)}
              onChange={(e) => change("hasMarkingScheme", e.target.checked)}
            />
            Has marking scheme
          </label>
          <label className="text-sm font-semibold sm:col-span-2">
            Search
            <input
              className="mt-1 w-full rounded-lg border p-2"
              value={filters.search || ""}
              onChange={(e) => change("search", e.target.value)}
              placeholder="Search paper titles"
            />
          </label>
          <div className="flex items-end justify-end">
            <button
              type="button"
              className="rounded-lg border px-3 py-2 text-sm font-semibold"
              onClick={() => setGrid((v) => !v)}
            >
              {grid ? "List view" : "Grid view"}
            </button>
          </div>
        </section>
        {error && (
          <p role="alert" className="rounded-lg bg-red-50 p-4 text-red-800">
            {error}
          </p>
        )}
        {loading && (
          <p role="status" className="rounded-lg bg-white p-6">
            Loading papers…
          </p>
        )}
        {!loading && !papers.length && !error && (
          <p className="rounded-lg border bg-white p-8 text-center text-slate-600">
            No published papers match these filters.
          </p>
        )}
        {!loading &&
          grouped.map(([session, subjects]) => (
            <section key={session} className="space-y-5">
              <h2 className="text-2xl font-bold text-[#142456]">{session}</h2>
              {[...subjects.entries()].map(([subject, rows]) => (
                <div key={subject}>
                  <h3 className="mb-3 text-lg font-semibold text-slate-700">
                    {subject}
                  </h3>
                  <ul
                    className={`grid list-none gap-4 p-0 ${grid ? "sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-1"}`}
                  >
                    {rows.map((paper) => (
                      <li
                        key={paper.id}
                        className="rounded-2xl border bg-white p-5 shadow-sm"
                      >
                        <p className="text-xs font-bold uppercase tracking-wide text-orange-700">
                          {paper.className} · {paper.paperType}
                        </p>
                        <h4 className="mt-2 text-lg font-bold text-[#142456]">
                          {paper.title}
                        </h4>
                        <p className="mt-2 text-sm text-slate-600">
                          {String(paper.maxMarks)} marks ·{" "}
                          {String(paper.durationMinutes)} minutes ·{" "}
                          {String(paper.difficulty)}
                        </p>
                        <div className="mt-4 flex flex-wrap gap-2">
                          <Link
                            className="rounded-lg bg-[#142456] px-3 py-2 text-sm font-semibold text-white"
                            href={`/student/model-papers/${paper.id}`}
                          >
                            View
                          </Link>
                          <a
                            className="rounded-lg border px-3 py-2 text-sm font-semibold"
                            href={`/api/cbse-model-papers/${paper.id}/file?asset=questionPaper&mode=download`}
                          >
                            Download Paper
                          </a>
                          {paper.hasMarkingScheme && (
                            <a
                              className="rounded-lg border px-3 py-2 text-sm font-semibold"
                              href={`/api/cbse-model-papers/${paper.id}/file?asset=markingScheme&mode=download`}
                            >
                              Marking Scheme
                            </a>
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
              className="rounded-lg border bg-white px-5 py-2.5 font-semibold"
            >
              Load more
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
