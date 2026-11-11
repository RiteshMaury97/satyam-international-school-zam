import Link from "next/link";
import { PaperViewCounter } from "./PaperViewCounter";

type Paper = Record<string, unknown> & { id: string; title: string };
export function ModelPaperDetail({
  paper,
  related,
}: {
  paper: Paper;
  related: Paper[];
}) {
  const paperUrl = `/api/cbse-model-papers/${paper.id}/file?asset=questionPaper`;
  const markingUrl = `/api/cbse-model-papers/${paper.id}/file?asset=markingScheme`;
  return (
    <main
      id="main-content"
      className="min-h-screen bg-slate-50 px-5 py-8 sm:px-8"
    >
      <PaperViewCounter paperId={paper.id} />
      <div className="mx-auto max-w-6xl space-y-7">
        <Link
          href="/student/model-papers"
          className="font-semibold text-blue-800 underline"
        >
          ← All model papers
        </Link>
        <header className="rounded-2xl bg-[#142456] p-6 text-white sm:p-8">
          <p className="text-sm font-semibold text-orange-300">
            {String(paper.sessionName)} · {String(paper.className)} ·{" "}
            {String(paper.subjectName)}
          </p>
          <h1 className="mt-2 text-3xl font-bold">{paper.title}</h1>
          <p className="mt-3 text-white/80">
            {String(paper.paperType)} · {String(paper.maxMarks)} marks ·{" "}
            {String(paper.durationMinutes)} minutes · {String(paper.difficulty)}
          </p>
          {paper.description ? (
            <p className="mt-3 max-w-3xl">{String(paper.description)}</p>
          ) : null}
        </header>
        <section
          aria-label="Question paper"
          className="space-y-3 rounded-2xl border bg-white p-4"
        >
          <div className="flex flex-wrap justify-between gap-3">
            <h2 className="text-xl font-bold text-[#142456]">Question Paper</h2>
            <a
              href={`${paperUrl}&mode=download`}
              className="rounded-lg bg-[#142456] px-4 py-2 text-sm font-semibold text-white"
            >
              Download Paper
            </a>
          </div>
          <iframe
            title={`${paper.title} question paper`}
            src={paperUrl}
            className="h-[70vh] w-full rounded-lg border"
          />
          {paper.solutionVideoUrl ? (
            <a
              href={String(paper.solutionVideoUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-800 underline"
            >
              Solution video
            </a>
          ) : null}
        </section>
        {paper.hasMarkingScheme ? (
          <section
            aria-label="Marking scheme"
            className="space-y-3 rounded-2xl border bg-white p-4"
          >
            <div className="flex flex-wrap justify-between gap-3">
              <h2 className="text-xl font-bold text-[#142456]">
                Marking Scheme
              </h2>
              <a
                href={`${markingUrl}&mode=download`}
                className="rounded-lg border px-4 py-2 text-sm font-semibold"
              >
                Download Marking Scheme
              </a>
            </div>
            <iframe
              title={`${paper.title} marking scheme`}
              src={markingUrl}
              className="h-[70vh] w-full rounded-lg border"
            />
          </section>
        ) : null}
        {related.length ? (
          <section>
            <h2 className="mb-3 text-xl font-bold text-[#142456]">
              Related papers
            </h2>
            <ul className="grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <li key={item.id} className="rounded-xl border bg-white p-4">
                  <p className="font-semibold">{item.title}</p>
                  <Link
                    href={`/student/model-papers/${item.id}`}
                    className="mt-2 inline-block text-blue-800 underline"
                  >
                    Open paper
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </main>
  );
}
