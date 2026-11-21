"use client";

import { Select } from "@/components/shared/ui/Select";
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
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import type {
  PublicTeacher,
  ExamTimetable,
  SchoolClass,
  Subject,
  WeeklyTimetable,
} from "@/features/academics/schema";
import { getMediaUrl } from "@/lib/media-url";
import { formatSchoolDate } from "@/lib/format/date";

const dayLabels: Record<string, string> = {
  Mon: "Monday",
  Tue: "Tuesday",
  Wed: "Wednesday",
  Thu: "Thursday",
  Fri: "Friday",
  Sat: "Saturday",
};
const cardClass = "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm";

export function WeeklyTimetableView({
  classes,
  timetables,
  subjects,
  teachers,
}: {
  classes: SchoolClass[];
  timetables: WeeklyTimetable[];
  subjects: Subject[];
  teachers: PublicTeacher[];
}) {
  const [selectedClass, setSelectedClass] = useState("all");
  const [selectedSection, setSelectedSection] = useState("all");
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  if (!classes.length)
    return <EmptyAcademic title="Timetables will be available soon." />;
  const sections = [
    ...new Set(classes.map((item) => item.section).filter(Boolean)),
  ].sort();
  const visibleClasses = classes.filter(
    (item) =>
      (selectedClass === "all" || item.id === selectedClass) &&
      (selectedSection === "all" || item.section === selectedSection),
  );
  return (
    <div className="space-y-6">
      <div className="grid gap-3 rounded-2xl border border-orange-100 bg-white p-4 shadow-sm md:grid-cols-3 xl:grid-cols-[1fr_1fr_1fr_auto]">
        <FieldLabel className="text-xs font-bold text-[#142456]">
          Academic Session
          <Select
            className="mt-1 block w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-semibold"
            defaultValue="2026 – 27"
          >
            <option>2026 – 27</option>
          </Select>
        </FieldLabel>
        <FieldLabel className="text-xs font-bold text-[#142456]">
          View Class
          <Select
            className="mt-1 block w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-semibold"
            value={selectedClass}
            onChange={(event) => setSelectedClass(event.target.value)}
          >
            <option value="all">All Classes</option>
            {classes.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
                {item.section ? ` - ${item.section}` : ""}
              </option>
            ))}
          </Select>
        </FieldLabel>
        <FieldLabel className="text-xs font-bold text-[#142456]">
          Section
          <Select
            className="mt-1 block w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-semibold"
            value={selectedSection}
            onChange={(event) => setSelectedSection(event.target.value)}
          >
            <option value="all">All Sections</option>
            {sections.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
        </FieldLabel>
        <button
          type="button"
          onClick={() => {
            setSelectedClass("all");
            setSelectedSection("all");
          }}
          className="self-end rounded-xl border border-orange-500 px-5 py-3 text-sm font-extrabold text-orange-700 hover:bg-orange-50"
        >
          ⟲ Reset Filters
        </button>
      </div>
      <div className="flex items-center gap-4 rounded-2xl bg-orange-50 px-5 py-4">
        <span
          className="grid size-14 shrink-0 place-items-center rounded-2xl bg-orange-100 text-3xl text-orange-600"
          aria-hidden="true"
        >
          ▦
        </span>
        <div>
          <h2 className="text-xl font-extrabold text-[#142456]">
            Class-wise Timetables
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Select any class below to view its weekly timetable, subject details
            and teacher allocation.
          </p>
        </div>
      </div>
      <div className="space-y-3">
        {visibleClasses.map((schoolClass) => (
          <article
            key={schoolClass.id}
            className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-orange-200 hover:shadow-md"
          >
            <span
              className="grid size-14 shrink-0 place-items-center rounded-2xl bg-orange-50 text-3xl text-orange-600"
              aria-hidden="true"
            >
              ♧
            </span>
            <span className="hidden h-10 w-px bg-orange-300 sm:block" />
            <div className="min-w-0 flex-1">
              <h3 className="text-lg font-extrabold text-[#142456]">
                {schoolClass.name}
                {schoolClass.section ? ` - ${schoolClass.section}` : ""}
              </h3>
              <p className="mt-0.5 text-sm text-slate-600">
                {timetables.some((entry) => entry.classId === schoolClass.id)
                  ? "View the weekly schedule, subjects and teacher allocation."
                  : "The timetable for this class will be published here."}
              </p>
            </div>
            <a
              href={`#class-${schoolClass.id}`}
              className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-orange-700"
            >
              ▦ <span>View Timetable</span>
              <span aria-hidden="true">→</span>
            </a>
          </article>
        ))}
      </div>
      {!visibleClasses.length && (
        <EmptyAcademic title="No classes match these filters." />
      )}
      {visibleClasses.map((schoolClass) => {
        const schedule = timetables.filter(
          (item) => item.classId === schoolClass.id,
        );
        if (!schedule.length)
          return (
            <section
              key={schoolClass.id}
              id={`class-${schoolClass.id}`}
              className={cardClass}
            >
              <h2 className="text-xl font-bold">
                {schoolClass.name}
                {schoolClass.section ? ` · ${schoolClass.section}` : ""}
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                The timetable for this class will be published soon.
              </p>
            </section>
          );
        const periods = [
          ...new Set(
            schedule.flatMap((item) =>
              item.periods.map((period) => period.periodNo),
            ),
          ),
        ].sort((a, b) => a - b);
        return (
          <section
            key={schoolClass.id}
            id={`class-${schoolClass.id}`}
            className={cardClass}
          >
            <h2 className="mb-4 text-xl font-bold">
              {schoolClass.name}
              {schoolClass.section ? ` · ${schoolClass.section}` : ""}
            </h2>
            <div className="overflow-x-auto">
              <Table className="w-full min-w-[850px] border-collapse text-left text-sm">
                <TableHeader>
                  <TableRow className="bg-slate-50">
                    <TableHead className="sticky left-0 min-w-28 border p-3">
                      Period
                    </TableHead>
                    {days.map((day) => (
                      <TableHead key={day} className="min-w-36 border p-3">
                        {dayLabels[day]}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {periods.map((periodNo) => (
                    <TableRow key={periodNo}>
                      <TableHead className="sticky left-0 border bg-slate-50 p-3 text-left">
                        Period {periodNo}
                      </TableHead>
                      {days.map((day) => {
                        const period = schedule
                          .find((item) => item.day === day)
                          ?.periods.find((item) => item.periodNo === periodNo);
                        const subject = subjects.find(
                          (item) => item.id === period?.subjectId,
                        );
                        const teacher = teachers.find(
                          (item) => item.id === period?.teacherId,
                        );
                        return (
                          <TableCell key={day} className="border p-3 align-top">
                            {period ? (
                              <>
                                <span className="block text-xs text-slate-500">
                                  {period.startTime}–{period.endTime}
                                </span>
                                <span className="mt-1 block font-semibold">
                                  {subject?.name || "Subject"}
                                </span>
                                {teacher && (
                                  <Link
                                    className="mt-1 inline-block text-sm text-brand-action underline"
                                    href={`/teachers/${teacher.id}`}
                                  >
                                    {teacher.name}
                                  </Link>
                                )}
                              </>
                            ) : (
                              <span className="text-slate-300">—</span>
                            )}
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </section>
        );
      })}
    </div>
  );
}

export function ExamTimetableView({
  exams,
  classes,
  subjects,
}: {
  exams: ExamTimetable[];
  classes: SchoolClass[];
  subjects: Subject[];
}) {
  const [examType, setExamType] = useState<
    "half-yearly" | "annual" | "pre-board"
  >("half-yearly");
  const [classId, setClassId] = useState("all");
  const academicYears = [
    ...new Set(exams.map((exam) => exam.academicYear).filter(Boolean)),
  ]
    .sort()
    .reverse();
  const [academicYear, setAcademicYear] = useState(academicYears[0] || "all");
  const visible = exams.filter(
    (exam) =>
      exam.examType === examType &&
      (classId === "all" || exam.classId === classId) &&
      (academicYear === "all" || exam.academicYear === academicYear),
  );
  return (
    <div className="space-y-6">
      <div
        className="grid gap-3 md:grid-cols-2 xl:grid-cols-[auto_auto_1fr_1fr] xl:items-end"
        role="tablist"
        aria-label="Exam type"
      >
        {(["half-yearly", "annual", "pre-board"] as const).map((kind) => (
          <button
            key={kind}
            role="tab"
            aria-selected={examType === kind}
            onClick={() => setExamType(kind)}
            className={`min-h-12 rounded-xl border px-5 py-3 font-extrabold transition ${examType === kind ? "border-orange-600 bg-orange-600 text-white shadow-sm" : "border-slate-200 bg-white text-[#142456] hover:border-orange-300 hover:bg-orange-50"}`}
          >
            {kind === "annual"
              ? "♧  Final (Annual)"
              : kind === "pre-board"
                ? "▤  Pre-Board"
                : "▦  Half Yearly"}
          </button>
        ))}
        <FieldLabel className="text-xs font-bold text-[#142456]">
          Class
          <Select
            className="mt-1 block w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold"
            value={classId}
            onChange={(event) => setClassId(event.target.value)}
          >
            <option value="all">All classes</option>
            {classes.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
                {item.section ? ` - ${item.section}` : ""}
              </option>
            ))}
          </Select>
        </FieldLabel>
        <FieldLabel className="text-xs font-bold text-[#142456]">
          Academic Session
          <Select
            className="mt-1 block w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold"
            value={academicYear}
            onChange={(event) => setAcademicYear(event.target.value)}
          >
            <option value="all">All Sessions</option>
            {academicYears.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </Select>
        </FieldLabel>
      </div>
      {visible.length ? (
        visible.map((exam) => (
          <section
            key={exam.id}
            className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm"
          >
            <h2 className="mb-4 flex flex-wrap items-center gap-2 text-xl font-extrabold text-[#142456]">
              {classes.find((item) => item.id === exam.classId)?.name ||
                "Class"}
              {classes.find((item) => item.id === exam.classId)?.section
                ? ` · ${classes.find((item) => item.id === exam.classId)?.section}`
                : ""}
              <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-800">
                {exam.academicYear}
              </span>
            </h2>
            <div className="overflow-x-auto">
              <Table className="w-full min-w-[560px] text-left text-sm">
                <TableHeader>
                  <TableRow className="bg-orange-50 text-[#142456]">
                    <TableHead className="p-3">Date</TableHead>
                    <TableHead className="p-3">Day</TableHead>
                    <TableHead className="p-3">Time</TableHead>
                    <TableHead className="p-3">Subject</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[...exam.entries]
                    .sort((a, b) => a.date.localeCompare(b.date))
                    .map((entry, index) => (
                      <TableRow
                        key={`${entry.date}-${index}`}
                        className="border-t border-orange-100 odd:bg-white even:bg-orange-50/30"
                      >
                        <TableCell className="p-3">
                          {formatSchoolDate(entry.date)}
                        </TableCell>
                        <TableCell className="p-3">{entry.day}</TableCell>
                        <TableCell className="p-3">
                          {entry.startTime}–{entry.endTime}
                        </TableCell>
                        <TableCell className="p-3 font-semibold">
                          {subjects.find((item) => item.id === entry.subjectId)
                            ?.name || "Subject"}
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </div>
          </section>
        ))
      ) : (
        <section className="rounded-2xl border border-orange-300 bg-white px-5 py-10 text-center shadow-sm sm:py-12">
          <div
            className="mx-auto grid size-20 place-items-center rounded-[28px] bg-orange-50 text-5xl text-orange-600"
            aria-hidden="true"
          >
            ▤
          </div>
          <h2 className="mt-4 text-2xl font-extrabold text-[#142456]">
            No Exam Timetable Available
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            No exam timetable has been published for the selected exam type and
            class.
          </p>
          <p className="mx-auto mt-5 max-w-2xl rounded-xl bg-orange-50 px-5 py-4 text-sm font-semibold text-[#142456]">
            <span className="mr-2 text-lg text-orange-600" aria-hidden="true">
              ⓘ
            </span>
            The timetable will be published here once it is released by the
            school.
          </p>
        </section>
      )}
    </div>
  );
}

export function TeacherDirectoryView({
  teachers,
  subjects,
}: {
  teachers: PublicTeacher[];
  subjects: Subject[];
}) {
  const [search, setSearch] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [qualificationFilter, setQualificationFilter] = useState("all");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const filteredTeachers = useMemo(
    () =>
      teachers.filter((teacher) => {
        const teacherSubjects = (teacher.subjectIds || []).map(
          (id) => subjects.find((subject) => subject.id === id)?.name || "",
        );
        const query = search.trim().toLowerCase();
        return (
          (!query ||
            `${teacher.name} ${teacher.designation} ${teacherSubjects.join(" ")}`
              .toLowerCase()
              .includes(query)) &&
          (subjectFilter === "all" ||
            teacher.subjectIds.includes(subjectFilter)) &&
          (qualificationFilter === "all" ||
            (teacher.qualification || "Not specified") ===
              qualificationFilter) &&
          (departmentFilter === "all" ||
            (teacher.designation || "Teacher").split(/[–-]/)[0].trim() ===
              departmentFilter)
        );
      }),
    [
      teachers,
      subjects,
      search,
      subjectFilter,
      qualificationFilter,
      departmentFilter,
    ],
  );
  const qualifications = [
    ...new Set(
      teachers.map((teacher) => teacher.qualification || "Not specified"),
    ),
  ].sort();
  const departments = [
    ...new Set(
      teachers.map((teacher) =>
        (teacher.designation || "Teacher").split(/[–-]/)[0].trim(),
      ),
    ),
  ].sort();
  if (!teachers.length)
    return <EmptyAcademic title="Teacher profiles will be added soon." />;
  return (
    <div className="mt-5">
      <div className="mb-6 grid gap-3 rounded-2xl border border-orange-100 bg-white p-3 shadow-sm md:grid-cols-2 xl:grid-cols-[minmax(240px,1fr)_repeat(3,minmax(155px,auto))_auto]">
        <SearchInput
          className="min-w-0"
          label="Search teachers"
          value={search}
          onChange={setSearch}
          debounceMs={0}
          placeholder="Search teacher by name or subject..."
        />
        <FieldLabel className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-3 text-sm font-semibold text-[#111b46]">
          <span className="text-orange-600" aria-hidden="true">
            ▱
          </span>
          <span className="sr-only">Filter by subject</span>
          <Select
            className="w-full bg-transparent outline-none"
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
          >
            <option value="all">All Subjects</option>
            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.name}
              </option>
            ))}
          </Select>
        </FieldLabel>
        <FieldLabel className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-3 text-sm font-semibold text-[#111b46]">
          <span className="text-orange-600" aria-hidden="true">
            ♧
          </span>
          <span className="sr-only">Filter by qualification</span>
          <Select
            className="w-full bg-transparent outline-none"
            value={qualificationFilter}
            onChange={(e) => setQualificationFilter(e.target.value)}
          >
            <option value="all">All Qualifications</option>
            {qualifications.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </Select>
        </FieldLabel>
        <FieldLabel className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-3 text-sm font-semibold text-[#111b46]">
          <span className="text-orange-600" aria-hidden="true">
            ♧
          </span>
          <span className="sr-only">Filter by department</span>
          <Select
            className="w-full bg-transparent outline-none"
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
          >
            <option value="all">All Departments</option>
            {departments.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </Select>
        </FieldLabel>
        <button
          type="button"
          onClick={() => {
            setSearch("");
            setSubjectFilter("all");
            setQualificationFilter("all");
            setDepartmentFilter("all");
          }}
          className="rounded-xl border border-orange-500 px-4 py-2 text-sm font-bold text-orange-700 transition hover:bg-orange-50"
        >
          ⟲ <span className="ml-1">Reset</span>
        </button>
      </div>
      {filteredTeachers.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredTeachers.map((teacher) => (
            <Link
              key={teacher.id}
              href={`/teachers/${teacher.id}`}
              className="group block overflow-hidden rounded-2xl border border-orange-100 bg-white p-3 shadow-[0_5px_14px_rgba(67,40,24,0.08)] transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="relative mb-2 aspect-[2.35/1] overflow-hidden rounded-xl bg-gradient-to-br from-orange-100 to-slate-100">
                {teacher.photoUrl ? (
                  <Image
                    src={getMediaUrl({ url: teacher.photoUrl })}
                    alt={`Photo of ${teacher.name}`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    unoptimized
                    className="object-cover transition duration-300 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div
                    className="grid h-full place-items-center text-5xl font-bold text-orange-300"
                    aria-label={`No photo available for ${teacher.name}`}
                  >
                    {teacher.name.slice(0, 1).toUpperCase()}
                  </div>
                )}
              </div>
              <h2 className="text-lg font-extrabold leading-6 text-[#111b46] group-hover:text-orange-700">
                {teacher.name}
              </h2>
              <p className="mt-0.5 text-sm font-medium text-slate-600">
                {teacher.designation || "Teacher"}
              </p>
              <div className="mt-3 space-y-1.5 text-sm text-slate-700">
                {teacher.qualification && (
                  <p className="flex gap-2">
                    <span className="text-orange-600" aria-hidden="true">
                      ♧
                    </span>
                    <span>{teacher.qualification}</span>
                  </p>
                )}
                {teacher.experience && (
                  <p className="flex gap-2">
                    <span className="text-orange-600" aria-hidden="true">
                      ♙
                    </span>
                    <span>{teacher.experience} Experience</span>
                  </p>
                )}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {(teacher.subjectIds || [])
                  .map(
                    (id) => subjects.find((subject) => subject.id === id)?.name,
                  )
                  .filter((name): name is string => Boolean(name))
                  .map((name) => (
                    <span
                      key={name}
                      className="rounded-full bg-orange-100/80 px-3 py-1.5 text-xs font-semibold text-orange-800"
                    >
                      {name}
                    </span>
                  ))}
                {!teacher.subjectIds.length && (
                  <span className="text-xs text-slate-500">
                    Subject details coming soon
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyAcademic title="No teachers match these filters." />
      )}
      <p className="mt-5 text-sm font-semibold text-[#111b46]">
        Showing {filteredTeachers.length} of {teachers.length} teachers
      </p>
    </div>
  );
}

export function TeacherDetailView({
  teacher,
  teachers,
  subjects,
  classes,
  timetables,
}: {
  teacher: PublicTeacher;
  teachers: PublicTeacher[];
  subjects: Subject[];
  classes: SchoolClass[];
  timetables: WeeklyTimetable[];
}) {
  const subjectsTaught = (teacher.subjectIds || [])
    .map((id) => subjects.find((subject) => subject.id === id))
    .filter((subject): subject is Subject => Boolean(subject));
  const weekly = timetables.flatMap((timetable) =>
    timetable.periods
      .filter((period) => period.teacherId === teacher.id)
      .map((period) => ({
        day: timetable.day,
        period,
        schoolClass: classes.find((item) => item.id === timetable.classId),
      })),
  );
  const taughtClasses = [
    ...new Set(
      weekly
        .map(({ schoolClass }) => schoolClass?.name)
        .filter((name): name is string => Boolean(name)),
    ),
  ];
  return (
    <div>
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex items-center gap-3 text-sm font-semibold text-[#142456]"
      >
        <Link href="/" aria-label="Home" className="text-xl text-orange-600">
          ⌂
        </Link>
        <span className="text-slate-300">›</span>
        <Link href="/teachers" className="hover:text-orange-700">
          Our Teachers
        </Link>
        <span className="text-slate-300">/</span>
        <span className="text-orange-800">{teacher.name}</span>
      </nav>
      <div className="grid gap-7 lg:grid-cols-[320px_1fr]">
        <aside className="h-fit rounded-2xl border border-orange-200 bg-white p-4 shadow-sm">
          <div className="relative mb-4 aspect-[1/0.78] overflow-hidden rounded-xl bg-gradient-to-br from-orange-100 to-slate-100">
            {teacher.photoUrl ? (
              <Image
                src={getMediaUrl({ url: teacher.photoUrl })}
                alt={`Photo of ${teacher.name}`}
                fill
                sizes="300px"
                unoptimized
                className="object-cover object-top"
              />
            ) : (
              <div className="grid h-full place-items-center text-6xl font-bold text-orange-300">
                {teacher.name.slice(0, 1).toUpperCase()}
              </div>
            )}
          </div>
          <h1 className="text-3xl font-black tracking-tight text-[#101a45]">
            {teacher.name}
          </h1>
          <p className="mt-2 inline-flex rounded-full bg-orange-100 px-3 py-1.5 text-sm font-extrabold text-orange-800">
            {teacher.designation || "Teacher"}
          </p>
          {teacher.qualification && (
            <p className="mt-5 flex items-start gap-3 text-sm text-[#20294a]">
              <span className="text-xl text-orange-600">♧</span>
              {teacher.qualification}
            </p>
          )}
          {teacher.experience && (
            <p className="mt-3 flex items-start gap-3 text-sm text-[#20294a]">
              <span className="text-xl text-orange-600">◷</span>
              {teacher.experience} Experience
            </p>
          )}
          {subjectsTaught.length > 0 && (
            <div className="mt-5">
              <h2 className="font-extrabold text-[#101a45]">
                ▦ Subjects Taught
              </h2>
              <div className="mt-2 flex flex-wrap gap-2">
                {subjectsTaught.map((subject) => (
                  <span
                    key={subject.id}
                    className="rounded-full bg-orange-100 px-3 py-1.5 text-xs font-bold text-orange-800"
                  >
                    {subject.name}
                  </span>
                ))}
              </div>
            </div>
          )}
          {teacher.email && (
            <a
              className="mt-5 flex items-center gap-3 break-all text-sm font-medium text-[#26345d] hover:text-orange-700"
              href={`mailto:${teacher.email}`}
            >
              <span className="text-xl text-orange-600">✉</span>
              {teacher.email}
            </a>
          )}
          {teacher.email && (
            <a
              href={`mailto:${teacher.email}`}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-orange-700 px-4 py-3.5 font-bold text-white"
            >
              <span>✉</span>Contact Teacher
            </a>
          )}
        </aside>
        <div className="min-w-0 space-y-6">
          <section className="rounded-2xl border border-orange-100 bg-white p-4 shadow-sm sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-3xl font-black tracking-tight text-[#101a45]">
                  Weekly <span className="text-orange-600">Timetable</span>
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Class-wise teaching schedule for {teacher.name}.
                </p>
              </div>
              <span className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-[#101a45]">
                Week: Mon – Sat
              </span>
            </div>
            {weekly.length ? (
              <div className="overflow-x-auto rounded-xl border border-orange-100">
                <Table className="w-full min-w-[650px] text-left text-sm">
                  <TableHeader>
                    <TableRow className="bg-orange-50 text-[#101a45]">
                      <TableHead className="p-3">Day</TableHead>
                      <TableHead className="p-3">Class</TableHead>
                      <TableHead className="p-3">Period</TableHead>
                      <TableHead className="p-3">Time</TableHead>
                      <TableHead className="p-3">Subject</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {weekly
                      .sort(
                        (a, b) =>
                          ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(
                            a.day,
                          ) -
                            ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(
                              b.day,
                            ) || a.period.periodNo - b.period.periodNo,
                      )
                      .map(({ day, period, schoolClass }, index) => (
                        <TableRow
                          key={`${day}-${period.periodNo}-${index}`}
                          className="border-t border-orange-100 odd:bg-white even:bg-orange-50/30"
                        >
                          <TableCell className="p-3">
                            {dayLabels[day]}
                          </TableCell>
                          <TableCell className="p-3">
                            {schoolClass?.name}
                            {schoolClass?.section
                              ? ` · ${schoolClass.section}`
                              : ""}
                          </TableCell>
                          <TableCell className="p-3">
                            {period.periodNo}
                          </TableCell>
                          <TableCell className="p-3">
                            {period.startTime}–{period.endTime}
                          </TableCell>
                          <TableCell className="p-3">
                            {subjects.find(
                              (item) => item.id === period.subjectId,
                            )?.name || "Subject"}
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <p className="text-sm text-slate-600">
                No weekly periods are currently listed.
              </p>
            )}
          </section>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              [
                "♧",
                "Classes",
                taughtClasses.join(", ") || "Schedule coming soon",
              ],
              [
                "▤",
                "Subjects",
                subjectsTaught.map((item) => item.name).join(", ") ||
                  "Not listed",
              ],
              ["◷", "Experience", teacher.experience || "Not listed"],
              ["✉", "Contact", teacher.email || "Contact the school office"],
            ].map(([icon, title, detail]) => (
              <article
                key={title}
                className="flex min-w-0 items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-orange-100 text-2xl text-orange-600">
                  {icon}
                </span>
                <div className="min-w-0">
                  <h3 className="font-extrabold text-[#101a45]">{title}</h3>
                  <p className="mt-0.5 line-clamp-2 text-sm text-slate-600">
                    {detail}
                  </p>
                </div>
              </article>
            ))}
          </div>
          <div className="flex flex-wrap gap-3">
            {teachers
              .filter((item) => item.id !== teacher.id)
              .slice(0, 3)
              .map((item) => (
                <Link
                  key={item.id}
                  className="text-sm text-brand-action underline"
                  href={`/teachers/${item.id}`}
                >
                  View {item.name}
                </Link>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function EmptyAcademic({ title }: { title: string }) {
  return (
    <div className={`${cardClass} py-12 text-center text-slate-600`}>
      {title}
    </div>
  );
}
