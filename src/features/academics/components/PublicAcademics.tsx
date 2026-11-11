"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type {
  ExamTimetable,
  SchoolClass,
  Subject,
  Teacher,
  WeeklyTimetable,
} from "@/features/academics/schema";
import { getMediaUrl } from "@/lib/media-url";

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
  teachers: Teacher[];
}) {
  const [selectedClass, setSelectedClass] = useState("all");
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  if (!classes.length)
    return <EmptyAcademic title="Timetables will be available soon." />;
  const visibleClasses =
    selectedClass === "all"
      ? classes
      : classes.filter((item) => item.id === selectedClass);
  return (
    <div className="space-y-8">
      <label className="mb-1 block max-w-sm text-sm font-semibold">
        View class
        <select
          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5"
          value={selectedClass}
          onChange={(event) => setSelectedClass(event.target.value)}
        >
          <option value="all">All classes</option>
          {classes.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
              {item.section ? ` - ${item.section}` : ""}
            </option>
          ))}
        </select>
      </label>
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
              <table className="w-full min-w-[850px] border-collapse text-left text-sm">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="sticky left-0 min-w-28 border p-3">
                      Period
                    </th>
                    {days.map((day) => (
                      <th key={day} className="min-w-36 border p-3">
                        {dayLabels[day]}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {periods.map((periodNo) => (
                    <tr key={periodNo}>
                      <th className="sticky left-0 border bg-slate-50 p-3 text-left">
                        Period {periodNo}
                      </th>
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
                          <td key={day} className="border p-3 align-top">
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
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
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
  const [examType, setExamType] = useState<"half-yearly" | "annual" | "pre-board">(
    "half-yearly",
  );
  const [classId, setClassId] = useState("all");
  const visible = exams.filter(
    (exam) =>
      exam.examType === examType &&
      (classId === "all" || exam.classId === classId),
  );
  return (
    <div className="space-y-5">
      <div
        className="flex flex-wrap items-center gap-2"
        role="tablist"
        aria-label="Exam type"
      >
        {(["half-yearly", "annual", "pre-board"] as const).map((kind) => (
          <button
            key={kind}
            role="tab"
            aria-selected={examType === kind}
            onClick={() => setExamType(kind)}
            className={`rounded-lg px-4 py-2 font-semibold ${examType === kind ? "bg-[#ed6a08] text-white" : "bg-white text-slate-700"}`}
          >
            {kind === "annual" ? "Annual" : kind === "pre-board" ? "Pre-board" : "Half-Yearly"}
          </button>
        ))}
        <label className="ml-auto text-sm font-semibold">
          Class
          <select
            className="ml-2 rounded-lg border border-slate-300 bg-white px-3 py-2"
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
          </select>
        </label>
      </div>
      {visible.length ? (
        visible.map((exam) => (
          <section key={exam.id} className={cardClass}>
            <h2 className="mb-3 text-xl font-bold">
              {classes.find((item) => item.id === exam.classId)?.name ||
                "Class"}
              {classes.find((item) => item.id === exam.classId)?.section
                ? ` · ${classes.find((item) => item.id === exam.classId)?.section}`
                : ""}
              <span className="ml-2 text-sm font-medium text-slate-500">
                {exam.academicYear}
              </span>
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="p-3">Date</th>
                    <th className="p-3">Day</th>
                    <th className="p-3">Time</th>
                    <th className="p-3">Subject</th>
                  </tr>
                </thead>
                <tbody>
                  {[...exam.entries]
                    .sort((a, b) => a.date.localeCompare(b.date))
                    .map((entry, index) => (
                      <tr key={`${entry.date}-${index}`} className="border-t">
                        <td className="p-3">{entry.date}</td>
                        <td className="p-3">{entry.day}</td>
                        <td className="p-3">
                          {entry.startTime}–{entry.endTime}
                        </td>
                        <td className="p-3 font-semibold">
                          {subjects.find((item) => item.id === entry.subjectId)
                            ?.name || "Subject"}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </section>
        ))
      ) : (
        <EmptyAcademic title="No exam timetables have been published for this selection." />
      )}
    </div>
  );
}

export function TeacherDirectoryView({
  teachers,
  subjects,
}: {
  teachers: Teacher[];
  subjects: Subject[];
}) {
  if (!teachers.length)
    return <EmptyAcademic title="Teacher profiles will be added soon." />;
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {teachers.map((teacher) => (
        <Link
          key={teacher.id}
          href={`/teachers/${teacher.id}`}
          className={`${cardClass} group block transition hover:-translate-y-0.5 hover:shadow-md`}
        >
          <div className="relative mb-4 aspect-[4/3] overflow-hidden rounded-xl bg-slate-100">
            {teacher.photoUrl ? (
              <Image
                src={getMediaUrl({ url: teacher.photoUrl })}
                alt={`Photo of ${teacher.name}`}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                unoptimized
                className="object-cover"
              />
            ) : (
              <div className="grid h-full place-items-center text-5xl font-bold text-slate-300">
                {teacher.name.slice(0, 1)}
              </div>
            )}
          </div>
          <h2 className="text-lg font-bold group-hover:text-orange-700">
            {teacher.name}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {teacher.designation || "Teacher"}
          </p>
          <p className="mt-3 text-sm text-slate-700">
            {(teacher.subjectIds || [])
              .map((id) => subjects.find((subject) => subject.id === id)?.name)
              .filter(Boolean)
              .join(", ") || "Subject details coming soon"}
          </p>
        </Link>
      ))}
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
  teacher: Teacher;
  teachers: Teacher[];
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
  return (
    <div className="grid gap-7 lg:grid-cols-[300px_1fr]">
      <aside className={`${cardClass} h-fit`}>
        <div className="relative mb-4 aspect-[4/5] overflow-hidden rounded-xl bg-slate-100">
          {teacher.photoUrl ? (
            <Image
              src={getMediaUrl({ url: teacher.photoUrl })}
              alt={`Photo of ${teacher.name}`}
              fill
              sizes="300px"
              unoptimized
              className="object-cover"
            />
          ) : (
            <div className="grid h-full place-items-center text-6xl font-bold text-slate-300">
              {teacher.name.slice(0, 1)}
            </div>
          )}
        </div>
        <h1 className="text-2xl font-bold">{teacher.name}</h1>
        <p className="mt-1 text-slate-600">{teacher.designation}</p>
        <dl className="mt-5 space-y-3 text-sm">
          <Info label="Qualification" value={teacher.qualification} />
          <Info label="Experience" value={teacher.experience} />
          <Info label="Email" value={teacher.email} />
          <Info label="Phone" value={teacher.phone} />
        </dl>
        {subjectsTaught.length > 0 && (
          <div className="mt-5">
            <h2 className="font-semibold">Subjects taught</h2>
            <p className="mt-1 text-sm text-slate-600">
              {subjectsTaught.map((subject) => subject.name).join(", ")}
            </p>
          </div>
        )}
      </aside>
      <div className="space-y-7">
        <section className={cardClass}>
          <h2 className="text-xl font-bold">About {teacher.name}</h2>
          <p className="mt-3 whitespace-pre-wrap leading-7 text-slate-700">
            {teacher.bio || "Teacher profile information will be updated soon."}
          </p>
        </section>
        <section className={cardClass}>
          <h2 className="mb-4 text-xl font-bold">Weekly timetable</h2>
          {weekly.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="p-3">Day</th>
                    <th className="p-3">Class</th>
                    <th className="p-3">Period</th>
                    <th className="p-3">Time</th>
                    <th className="p-3">Subject</th>
                  </tr>
                </thead>
                <tbody>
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
                      <tr
                        key={`${day}-${period.periodNo}-${index}`}
                        className="border-t"
                      >
                        <td className="p-3">{dayLabels[day]}</td>
                        <td className="p-3">
                          {schoolClass?.name}
                          {schoolClass?.section
                            ? ` · ${schoolClass.section}`
                            : ""}
                        </td>
                        <td className="p-3">{period.periodNo}</td>
                        <td className="p-3">
                          {period.startTime}–{period.endTime}
                        </td>
                        <td className="p-3">
                          {subjects.find((item) => item.id === period.subjectId)
                            ?.name || "Subject"}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-slate-600">
              No weekly periods are currently listed.
            </p>
          )}
        </section>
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
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return value ? (
    <div>
      <dt className="font-semibold text-slate-800">{label}</dt>
      <dd className="mt-0.5 text-slate-600">
        {label === "Email" ? (
          <a className="underline" href={`mailto:${value}`}>
            {value}
          </a>
        ) : label === "Phone" ? (
          <a className="underline" href={`tel:${value}`}>
            {value}
          </a>
        ) : (
          value
        )}
      </dd>
    </div>
  ) : null;
}
function EmptyAcademic({ title }: { title: string }) {
  return (
    <div className={`${cardClass} py-12 text-center text-slate-600`}>
      {title}
    </div>
  );
}
