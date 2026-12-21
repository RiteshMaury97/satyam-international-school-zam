import { Download, Eye, FileText } from "lucide-react";
import { Select } from "@/components/shared/ui/Select";
import { FieldLabel } from "@/components/shared/form/Field";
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
    <li className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-orange-200 hover:shadow-md">
      <span
        aria-hidden="true"
        className="grid size-12 shrink-0 place-items-center rounded-xl bg-orange-50 text-2xl text-orange-600"
      >
        <FileText size={24} aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold uppercase tracking-wide text-orange-700">
          {scope} · {String(item.resourceType || "document")}
        </p>
        <h3 className="mt-1 text-lg font-extrabold text-[#142456]">
          {String(item.title || "Document")}
        </h3>
        {item.description ? (
          <p className="mt-1 text-sm leading-6 text-slate-600">
            {String(item.description)}
          </p>
        ) : null}
      </div>
      <div className="flex flex-wrap gap-2">
        <a
          className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-orange-300 px-4 text-sm font-bold text-[#142456] hover:bg-orange-50"
          href={href}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Eye size={16} aria-hidden="true" /> Preview
        </a>
        <a
          className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-orange-600 px-4 text-sm font-bold text-white hover:bg-orange-700"
          href={href}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Download size={16} aria-hidden="true" /> View / Download
        </a>
      </div>
    </li>
  );
}

export async function PublicCbseDocuments({
  kind,
  searchParams,
}: {
  kind: "curriculum" | "syllabus";
  searchParams: Promise<{ session?: string; class?: string; section?: string }>;
}) {
  const query = await searchParams;
  const data = await getPublicCbseCurriculum(query.session);
  const allRecords = (
    kind === "curriculum" ? data.curricula : data.syllabi
  ) as RecordItem[];
  const classes = data.classes as RecordItem[];
  const groups = data.classGroups as RecordItem[];
  const subjects = data.subjects as RecordItem[];
  const selectedClassId =
    kind === "syllabus"
      ? query.class ||
        String(
          classes.find((item) => /class\s*ix/i.test(String(item.name)))?.id ||
            classes[0]?.id ||
            "all",
        )
      : "all";
  const selectedClass = classes.find((item) => item.id === selectedClassId);
  const selectedSection = query.section || "all";
  const sections = [
    ...new Set(
      classes.map((item) => String(item.section || "")).filter(Boolean),
    ),
  ].sort();
  const records =
    kind === "syllabus"
      ? allRecords.filter((item) => {
          const recordClass = classes.find(
            (schoolClass) => schoolClass.id === item.classId,
          );
          return (
            (selectedSection === "all" ||
              recordClass?.section === selectedSection) &&
            (!selectedClass || item.classId === selectedClass.id)
          );
        })
      : allRecords;
  const levelClasses = [
    { label: "Primary", range: /nursery|lkg|ukg|class\s+[1-5]/i },
    { label: "Middle", range: /class\s+[6-8]/i },
    { label: "Secondary", range: /class\s+(9|10)/i },
    { label: "Senior Secondary", range: /class\s+(11|12)/i },
  ].map((level) => ({
    ...level,
    schoolClass: classes.find((item) => level.range.test(String(item.name))),
  }));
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
    <main id="main-content" className="min-h-[70vh] bg-[#fffaf7]">
      <header className="relative overflow-hidden bg-[#142456] px-5 py-8 text-white sm:px-8 sm:py-9">
        <div className="relative z-10 mx-auto max-w-7xl">
          <SiteBreadcrumb
            className="mb-6 text-orange-200 [&_a]:!text-orange-300 [&_a:hover]:!text-orange-100 [&_[aria-current=page]]:!text-white"
            items={[
              { label: "Home", href: "/" },
              { label: "School Info", href: "/school-info/academic-calendar" },
              { label: title },
            ]}
          />
          <p className="text-sm font-extrabold uppercase tracking-[.14em] text-orange-500">
            School Information
          </p>
          <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">
            {kind === "curriculum" ? (
              <>
                CBSE <span className="text-orange-500">Curriculum</span>
              </>
            ) : (
              title
            )}
          </h1>
          <p className="mt-3 max-w-2xl text-white/75">
            Published documents and resources arranged by academic session as
            per CBSE guidelines.
          </p>
        </div>
        <div
          aria-hidden="true"
          className="absolute -right-10 -top-24 size-72 rounded-full bg-white/5"
        />
        <div
          aria-hidden="true"
          className="absolute bottom-0 right-24 hidden h-36 w-24 rotate-3 rounded-t-2xl border-4 border-white/70 bg-white/95 p-2 text-center text-sm font-black leading-tight text-[#142456] lg:grid lg:place-items-center"
        >
          CBSE
          <br />
          Curriculum
        </div>
      </header>
      <div className="mx-auto max-w-7xl space-y-6 px-5 py-6 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <form
            method="get"
            className="flex flex-wrap items-center gap-3 rounded-2xl border border-orange-100 bg-white p-4 shadow-sm"
          >
            <FieldLabel
              htmlFor="session"
              className="text-sm font-semibold text-[#142456]"
            >
              Academic session
            </FieldLabel>
            <Select
              id="session"
              name="session"
              defaultValue={String(data.selectedSessionId || "")}
              className="rounded-xl border border-slate-200 bg-white px-4 py-3"
            >
              {(data.sessions as RecordItem[]).map((session) => (
                <option key={session.id} value={session.id}>
                  {String(session.name)}
                </option>
              ))}
            </Select>
            {kind === "syllabus" && (
              <>
                <FieldLabel
                  htmlFor="class"
                  className="text-sm font-semibold text-[#142456]"
                >
                  Class
                </FieldLabel>
                <Select
                  id="class"
                  name="class"
                  defaultValue={selectedClassId}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-3"
                >
                  {classes.map((item) => (
                    <option key={item.id} value={item.id}>
                      {String(item.name)}
                      {item.section ? ` - ${String(item.section)}` : ""}
                    </option>
                  ))}
                </Select>
                <FieldLabel
                  htmlFor="section"
                  className="text-sm font-semibold text-[#142456]"
                >
                  Section
                </FieldLabel>
                <Select
                  id="section"
                  name="section"
                  defaultValue={selectedSection}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-3"
                >
                  <option value="all">All Sections</option>
                  {sections.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </Select>
              </>
            )}
            <button className="rounded-xl bg-orange-600 px-5 py-3 text-sm font-bold text-white hover:bg-orange-700">
              Show
            </button>
          </form>
          <div className="flex flex-wrap gap-4 text-sm font-semibold">
            <Link
              href={otherPath}
              className="text-orange-800 underline decoration-orange-300 underline-offset-4"
            >
              {otherLabel}
            </Link>
            <Link
              href="/school-info/cbse-links"
              className="text-orange-800 underline decoration-orange-300 underline-offset-4"
            >
              Other CBSE resources
            </Link>
          </div>
        </div>
        {kind === "syllabus" && (
          <nav
            aria-label="Class group"
            className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
          >
            {levelClasses.map(({ label, range, schoolClass }) => {
              const active = Boolean(
                selectedClass && range.test(String(selectedClass.name)),
              );
              const queryString = new URLSearchParams({
                session: data.selectedSessionId,
                ...(schoolClass ? { class: schoolClass.id } : {}),
              });
              return (
                <Link
                  key={label}
                  href={`/school-info/cbse-syllabus?${queryString}`}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-16 items-center gap-3 rounded-2xl border px-4 py-3 font-bold shadow-sm transition ${active ? "border-orange-600 bg-orange-600 text-white" : "border-orange-100 bg-white text-[#142456] hover:border-orange-300"}`}
                >
                  <span
                    className={`text-2xl ${active ? "text-white" : "text-orange-600"}`}
                  >
                    ♧
                  </span>
                  <span>
                    {label}
                    <small className="block text-xs font-medium opacity-80">
                      {label === "Primary"
                        ? "Nursery – Class V"
                        : label === "Middle"
                          ? "Classes VI – VIII"
                          : label === "Secondary"
                            ? "Classes IX – X"
                            : "Classes XI – XII"}
                    </small>
                  </span>
                </Link>
              );
            })}
          </nav>
        )}
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(300px,.8fr)]">
          <section className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5 flex items-start gap-3">
              <span className="text-3xl text-orange-600">▱</span>
              <div>
                <h2 className="text-2xl font-extrabold text-[#142456]">
                  {kind === "syllabus"
                    ? `${String(selectedClass?.name || "Class")} – Syllabus (${String((data.sessions as RecordItem[]).find((session) => session.id === data.selectedSessionId)?.name || "Selected Session")})`
                    : `Curriculum Documents (${String((data.sessions as RecordItem[]).find((session) => session.id === data.selectedSessionId)?.name || "Selected Session")})`}
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  {kind === "syllabus"
                    ? `Subject wise syllabus for ${String(selectedClass?.name || "the selected class")} as followed by Satyam International School (SIS).`
                    : "Subject wise curriculum, syllabi and academic resources as per CBSE."}
                </p>
              </div>
            </div>
            {records.length ? (
              <ul className="m-0 grid list-none gap-2 p-0">
                {records.map((item) => (
                  <DocumentCard key={item.id} item={item} scope={scope(item)} />
                ))}
              </ul>
            ) : (
              <p className="rounded-xl border border-orange-100 bg-orange-50 p-5 text-slate-600">
                No published {kind} documents for this session.
              </p>
            )}
          </section>
          <aside className="space-y-4">
            <section className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
              <h2 className="flex items-center gap-3 text-xl font-extrabold text-[#142456]">
                <span className="text-2xl text-orange-600">♧</span>
                {kind === "syllabus"
                  ? "About SIS Syllabus"
                  : "About CBSE Curriculum"}
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-700">
                {kind === "syllabus"
                  ? "The SIS Syllabus is a class-wise and subject-wise academic plan prepared by Satyam International School in alignment with the CBSE curriculum and learning outcomes."
                  : "The curriculum followed at Satyam International School is as per the guidelines of the Central Board of Secondary Education (CBSE), New Delhi."}
              </p>
              {kind === "curriculum" && (
                <a
                  className="mt-4 inline-flex font-bold text-orange-700 underline underline-offset-4"
                  href="https://www.cbse.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Visit CBSE Official Website ↗
                </a>
              )}
            </section>
            <section className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
              <h2 className="flex items-center gap-3 text-xl font-extrabold text-[#142456]">
                <span className="text-2xl text-orange-600">▤</span>Quick
                Resources
              </h2>
              <div className="mt-3 divide-y divide-orange-100">
                {[
                  ["▤", "CBSE Curriculum", "/school-info/cbse-curriculum"],
                  ["▦", "Academic Calendar", "/school-info/academic-calendar"],
                  ["▤", "Examination Scheme", "/exam-timetable"],
                  ["▤", "Assessment Guidelines", "/school-info/cbse-links"],
                ].map(([icon, label, href]) => (
                  <Link
                    key={label}
                    href={href}
                    className="flex items-center gap-3 py-3 font-semibold text-[#142456] hover:text-orange-700"
                  >
                    <span className="text-xl text-orange-600">{icon}</span>
                    <span className="flex-1">{label}</span>
                    <span className="text-xl text-orange-600">›</span>
                  </Link>
                ))}
              </div>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}
