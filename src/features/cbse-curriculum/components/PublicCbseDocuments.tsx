import Link from "next/link";
import { SiteBreadcrumb } from "@/components/shared/layout/Breadcrumb";
import { getPublicCbseCurriculum } from "@/features/cbse-curriculum/server";
import { sanitizeHttpsUrl } from "@/features/cbse-curriculum/validation";

type RecordItem = Record<string, unknown> & { id: string };

function DocumentCard({ item, scope }: { item: RecordItem; scope: string }) {
  const rawHref =
    item.source === "file" && item.file && typeof item.file === "object"
      ? String((item.file as Record<string, unknown>).url || "")
      : String(item.externalUrl || "");
  const href = sanitizeHttpsUrl(rawHref);
  if (!href) return null;
  return (
    <li className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-orange-700">
        {scope} · {String(item.resourceType || "document")}
      </p>
      <h3 className="mt-2 text-lg font-bold text-[#142456]">
        {String(item.title || "Document")}
      </h3>
      {item.description ? (
        <p className="mt-2 text-sm leading-6 text-slate-600">
          {String(item.description)}
        </p>
      ) : null}
      <a
        className="mt-4 inline-flex rounded-lg bg-[#142456] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-900"
        href={href}
        target="_blank"
        rel="noopener noreferrer"
      >
        View document
      </a>
    </li>
  );
}

export async function PublicCbseDocuments({
  kind,
  searchParams,
}: {
  kind: "curriculum" | "syllabus";
  searchParams: Promise<{ session?: string }>;
}) {
  const query = await searchParams;
  const data = await getPublicCbseCurriculum(query.session);
  const records = (
    kind === "curriculum" ? data.curricula : data.syllabi
  ) as RecordItem[];
  const classes = data.classes as RecordItem[];
  const groups = data.classGroups as RecordItem[];
  const subjects = data.subjects as RecordItem[];
  const scope = (item: RecordItem) =>
    kind === "curriculum"
      ? String(
          groups.find((x) => x.id === item.classGroupId)?.name ||
            "CBSE curriculum",
        )
      : `${String(classes.find((x) => x.id === item.classId)?.name || "Class")} · ${String(subjects.find((x) => x.id === item.subjectId)?.name || "Subject")}`;
  const title = kind === "curriculum" ? "CBSE Curriculum" : "SIS Syllabus";
  const otherPath =
    kind === "curriculum"
      ? "/school-info/cbse-syllabus"
      : "/school-info/cbse-curriculum";
  const otherLabel =
    kind === "curriculum" ? "View SIS syllabus" : "View curriculum";

  return (
    <main id="main-content" className="min-h-[70vh] bg-slate-50">
      <header className="bg-[#142456] px-5 py-12 text-white sm:px-8">
        <div className="mx-auto max-w-6xl">
          <SiteBreadcrumb
            className="mb-6 text-white/75 [&_a]:text-white/75 [&_a:hover]:text-white [&_[aria-current=page]]:text-white"
            items={[
              { label: "Home", href: "/" },
              { label: "School Info", href: "/school-info/academic-calendar" },
              { label: title },
            ]}
          />
          <p className="text-xs font-bold uppercase tracking-[.14em] text-orange-300">
            School Information
          </p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">
            {title}
          </h1>
          <p className="mt-3 max-w-2xl text-white/75">
            Published documents arranged by academic session
            {kind === "syllabus" ? " and class" : ""}.
          </p>
        </div>
      </header>
      <div className="mx-auto max-w-6xl space-y-8 px-5 py-10 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <form method="get" className="flex items-center gap-3">
            <label
              htmlFor="session"
              className="text-sm font-semibold text-[#142456]"
            >
              Academic session
            </label>
            <select
              id="session"
              name="session"
              defaultValue={String(data.selectedSessionId || "")}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2"
            >
              {(data.sessions as RecordItem[]).map((session) => (
                <option key={session.id} value={session.id}>
                  {String(session.name)}
                </option>
              ))}
            </select>
            <button className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white">
              Show
            </button>
          </form>
          <div className="flex gap-4 text-sm font-semibold">
            <Link href={otherPath} className="text-blue-800 underline">
              {otherLabel}
            </Link>
            <Link
              href="/school-info/cbse-links"
              className="text-blue-800 underline"
            >
              Other CBSE resources
            </Link>
          </div>
        </div>
        {records.length ? (
          <ul className="grid list-none gap-4 p-0 md:grid-cols-2">
            {records.map((item) => (
              <DocumentCard key={item.id} item={item} scope={scope(item)} />
            ))}
          </ul>
        ) : (
          <p className="rounded-xl border bg-white p-5 text-slate-600">
            No published {kind} documents for this session.
          </p>
        )}
      </div>
    </main>
  );
}
