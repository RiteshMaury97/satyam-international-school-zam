"use client";

import { Select } from "@/components/shared/ui/Select";
import { Checkbox } from "@/components/shared/ui/Checkbox";
import { FieldLabel } from "@/components/shared/form/Field";
import { DatePicker } from "@/components/shared/ui/DatePicker/DatePicker";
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
import { useEffect, useMemo, useState } from "react";
import {
  CalendarDots,
  CheckCircle,
  GraduationCap,
  Stack,
  UsersThree,
} from "@phosphor-icons/react/dist/ssr";
import { formatSchoolDate } from "@/lib/format/date";
import { Button } from "@/components/shared/ui/Button";
import { EmptyState } from "@/components/shared/ui/EmptyState";
import { Skeleton } from "@/components/shared/ui/Skeleton";
import {
  schoolDays,
  type ExamTimetable,
  type Period,
  type SchoolClass,
  type Subject,
  type Teacher,
  type WeeklyTimetable,
} from "@/features/academics/schema";

const days = [...schoolDays];
const controlClass =
  "w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm";
const labels: Record<string, string> = {
  Mon: "Monday",
  Tue: "Tuesday",
  Wed: "Wednesday",
  Thu: "Thursday",
  Fri: "Friday",
  Sat: "Saturday",
};
const blankPeriod = (periodNo: number): Period => ({
  periodNo,
  startTime: "",
  endTime: "",
  subjectId: "",
  teacherId: "",
});

function TimetableMetric({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: number;
  icon: typeof CalendarDots;
  tone: string;
}) {
  return (
    <article className="flex min-h-[82px] items-center gap-3 rounded-2xl border border-[#eee5df] bg-white p-4 shadow-sm">
      <span
        className={`grid size-11 shrink-0 place-items-center rounded-xl ${tone}`}
      >
        <Icon size={24} weight="duotone" aria-hidden="true" />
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

type AcademicRecords = {
  teachers: Teacher[];
  subjects: Subject[];
  classes: SchoolClass[];
  timetables: WeeklyTimetable[];
  examTimetables: ExamTimetable[];
};
const emptyRecords: AcademicRecords = {
  teachers: [],
  subjects: [],
  classes: [],
  timetables: [],
  examTimetables: [],
};

export function TimetableManager({
  initialSection,
  canWrite = true,
}: {
  initialSection?: "weekly" | "exam";
  canWrite?: boolean;
}) {
  const [records, setRecords] = useState<AcademicRecords>(emptyRecords);
  const [loading, setLoading] = useState(true);
  const [section, setSection] = useState<"weekly" | "exam">(
    initialSection || "weekly",
  );
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function load() {
    setLoading(true);
    try {
      const response = await fetch(
        "/api/admin/academics?entity=timetableData",
        { cache: "no-store" },
      );
      const body = await response.json();
      if (!response.ok)
        throw new Error(body.error || "Could not load timetables.");
      setRecords({
        teachers: body.teachers || [],
        subjects: body.subjects || [],
        classes: body.classes || [],
        timetables: body.timetables || [],
        examTimetables: body.examTimetables || [],
      });
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not load records.",
      );
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    void load();
  }, []);

  async function send(
    body: Record<string, unknown>,
    method = "POST",
    query = "",
  ) {
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/admin/academics${query}`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: method === "DELETE" ? undefined : JSON.stringify(body),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "The timetable could not be saved.");
      setNotice("Changes saved.");
      await load();
      return result;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The request failed.");
      return null;
    }
  }

  return (
    <section className="space-y-5">
      <header className="rounded-2xl bg-[#fffaf6] py-1">
        <p className="m-0 text-xs font-extrabold uppercase tracking-wider text-orange-700">
          Academics · Timetable Management
        </p>
        <h1 className="m-0 text-3xl font-extrabold tracking-tight text-[#10234f]">
          {section === "weekly"
            ? "Class Timetable Management"
            : "Exam Timetable Management"}
        </h1>
        <p className="mb-0 mt-1 text-sm text-slate-600">
          {section === "weekly"
            ? "Manage class schedules, periods and teacher assignments."
            : "Manage examination schedules for each class and academic session."}
        </p>
      </header>
      {section === "weekly" && !loading && (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
          <TimetableMetric
            label="Total Timetables"
            value={records.timetables.length}
            icon={CalendarDots}
            tone="bg-blue-100 text-blue-700"
          />
          <TimetableMetric
            label="Days Scheduled"
            value={
              new Set(
                records.timetables.map((item) => `${item.classId}:${item.day}`),
              ).size
            }
            icon={CheckCircle}
            tone="bg-emerald-100 text-emerald-700"
          />
          <TimetableMetric
            label="Classes"
            value={records.classes.length}
            icon={Stack}
            tone="bg-purple-100 text-purple-700"
          />
          <TimetableMetric
            label="Sections"
            value={records.classes.reduce(
              (total, item) =>
                total +
                (item.section || "")
                  .split(",")
                  .filter((sectionName) => sectionName.trim()).length,
              0,
            )}
            icon={UsersThree}
            tone="bg-cyan-100 text-cyan-700"
          />
          <TimetableMetric
            label="Teachers"
            value={records.teachers.length}
            icon={GraduationCap}
            tone="bg-amber-100 text-amber-700"
          />
          <TimetableMetric
            label="Subjects"
            value={records.subjects.length}
            icon={Stack}
            tone="bg-sky-100 text-sky-700"
          />
        </div>
      )}
      {!initialSection && (
        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="Timetable management sections"
        >
          <button
            className={`rounded-lg px-4 py-2 text-sm font-semibold ${section === "weekly" ? "bg-[#ed6a08] text-white" : "bg-slate-100 text-slate-700"}`}
            role="tab"
            aria-selected={section === "weekly"}
            onClick={() => setSection("weekly")}
          >
            Class timetable
          </button>
          <button
            className={`rounded-lg px-4 py-2 text-sm font-semibold ${section === "exam" ? "bg-[#ed6a08] text-white" : "bg-slate-100 text-slate-700"}`}
            role="tab"
            aria-selected={section === "exam"}
            onClick={() => setSection("exam")}
          >
            Exam timetable
          </button>
        </div>
      )}
      {error && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        >
          {error}
        </p>
      )}
      {notice && (
        <p
          role="status"
          className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800"
        >
          {notice}
        </p>
      )}
      {loading ? (
        <Skeleton className="h-72 w-full" />
      ) : !canWrite ? (
        <ReadOnlyTimetables records={records} section={section} />
      ) : section === "weekly" ? (
        <WeeklyBuilder records={records} send={send} />
      ) : (
        <ExamBuilder records={records} send={send} />
      )}
    </section>
  );
}

function ReadOnlyTimetables({
  records,
  section,
}: {
  records: AcademicRecords;
  section: "weekly" | "exam";
}) {
  if (section === "weekly")
    return (
      <div className="space-y-3">
        {records.timetables.map((timetable) => (
          <article
            key={timetable.id}
            className="rounded-xl border bg-white p-4"
          >
            <h3 className="font-semibold">
              {records.classes.find((item) => item.id === timetable.classId)
                ?.name || timetable.classId}{" "}
              · {labels[timetable.day] || timetable.day}
            </h3>
            <ul className="mt-2 divide-y text-sm">
              {timetable.periods.map((period, index) => (
                <li key={`${period.periodNo}-${index}`} className="py-2">
                  Period {period.periodNo} · {period.startTime}–{period.endTime}{" "}
                  ·{" "}
                  {records.subjects.find((item) => item.id === period.subjectId)
                    ?.name || period.subjectId}{" "}
                  ·{" "}
                  {records.teachers.find((item) => item.id === period.teacherId)
                    ?.name || period.teacherId}
                </li>
              ))}
            </ul>
          </article>
        ))}
        {!records.timetables.length && (
          <EmptyState title="No class timetables" />
        )}
      </div>
    );
  return (
    <div className="space-y-3">
      {records.examTimetables.map((timetable) => (
        <article key={timetable.id} className="rounded-xl border bg-white p-4">
          <h3 className="font-semibold">
            {records.classes.find((item) => item.id === timetable.classId)
              ?.name || timetable.classId}{" "}
            · {timetable.examType} · {timetable.academicYear}
          </h3>
          <ul className="mt-2 divide-y text-sm">
            {timetable.entries.map((entry, index) => (
              <li key={`${entry.date}-${index}`} className="py-2">
                {formatSchoolDate(entry.date)} ·{" "}
                {records.subjects.find((item) => item.id === entry.subjectId)
                  ?.name || entry.subjectId}{" "}
                · {entry.startTime}–{entry.endTime}
              </li>
            ))}
          </ul>
        </article>
      ))}
      {!records.examTimetables.length && (
        <EmptyState title="No exam timetables" />
      )}
    </div>
  );
}

function WeeklyBuilder({
  records,
  send,
}: {
  records: AcademicRecords;
  send: (
    body: Record<string, unknown>,
    method?: string,
    query?: string,
  ) => Promise<Record<string, unknown> | null>;
}) {
  const [classId, setClassId] = useState("");
  const [day, setDay] = useState<(typeof schoolDays)[number]>("Mon");
  const [periods, setPeriods] = useState<Period[]>([]);
  const [copyTargets, setCopyTargets] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (!classId && records.classes[0]) setClassId(records.classes[0].id);
  }, [classId, records.classes]);
  const timetable = records.timetables.find(
    (item) => item.classId === classId && item.day === day,
  );
  const classSchedules = records.timetables.filter(
    (item) => item.classId === classId,
  );
  const maxPeriod = Math.max(
    0,
    ...classSchedules.flatMap((item) =>
      item.periods.map((period) => period.periodNo),
    ),
  );
  useEffect(() => {
    setPeriods(timetable ? timetable.periods : [blankPeriod(1)]);
  }, [classId, day, timetable]);
  const subjectNames = (id: string) =>
    records.subjects.find((subject) => subject.id === id)?.name || "Subject";
  const teacherNames = (id: string) =>
    records.teachers.find((teacher) => teacher.id === id)?.name || "Teacher";

  async function save() {
    if (!classId) return;
    setSaving(true);
    const result = await send({
      entity: "timetables",
      data: { classId, day, periods },
    });
    if (result) setSaving(false);
    else setSaving(false);
  }
  async function copyDay() {
    if (!classId || !copyTargets.length) return;
    await send({
      entity: "timetables",
      action: "copyDay",
      data: { classId, sourceDay: day, targetDays: copyTargets },
    });
    setCopyTargets([]);
  }

  return (
    <div className="space-y-5">
      <section className="grid items-end gap-4 rounded-2xl border border-orange-100 bg-white p-5 shadow-sm sm:grid-cols-[minmax(220px,1fr)_minmax(220px,1fr)]">
        <div className="sm:col-span-2">
          <h2 className="m-0 text-xl font-extrabold text-[#10234f]">
            Select Timetable
          </h2>
          <p className="mb-0 mt-1 text-sm text-slate-600">
            Choose a class and day to review or update its schedule.
          </p>
        </div>
        <FieldLabel className="text-sm font-semibold">
          Class
          <Select
            className={`${controlClass} mt-1`}
            value={classId}
            onChange={(event) => setClassId(event.target.value)}
          >
            <option value="">Select a class</option>
            {records.classes.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
                {item.section ? ` - ${item.section}` : ""}
              </option>
            ))}
          </Select>
        </FieldLabel>
        <FieldLabel className="text-sm font-semibold">
          Day
          <Select
            className={`${controlClass} mt-1`}
            value={day}
            onChange={(event) => setDay(event.target.value as typeof day)}
          >
            {days.map((item) => (
              <option key={item} value={item}>
                {labels[item]}
              </option>
            ))}
          </Select>
        </FieldLabel>
      </section>
      {!records.classes.length ? (
        <EmptyState
          title="Add classes first"
          description="Create classes in the Teachers & reference data section to build a timetable."
        />
      ) : (
        <>
          <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(360px,0.9fr)]">
            <section className="overflow-hidden rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
              <div className="mb-4">
                <h2 className="m-0 text-xl font-extrabold text-[#10234f]">
                  {records.classes.find((item) => item.id === classId)?.name ||
                    "Class"}{" "}
                  · Weekly Timetable
                </h2>
                <p className="mb-0 mt-1 text-sm text-slate-600">
                  Subjects and teachers assigned across the school week.
                </p>
              </div>
              <div className="overflow-x-auto">
                <Table className="w-full min-w-[760px] border-separate border-spacing-0 text-center text-sm">
                  <TableHeader>
                    <TableRow className="bg-orange-50 text-[#10234f]">
                      <TableHead className="rounded-tl-lg p-3">
                        Period
                      </TableHead>
                      {days.map((weekday, index) => (
                        <TableHead
                          key={weekday}
                          className={`p-3 ${index === days.length - 1 ? "rounded-tr-lg" : ""}`}
                        >
                          {labels[weekday]}
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {Array.from(
                      { length: maxPeriod },
                      (_, index) => index + 1,
                    ).map((periodNo) => (
                      <TableRow key={periodNo} className="even:bg-orange-50/40">
                        <TableHead className="border-b border-orange-100 p-3">
                          {periodNo}
                        </TableHead>
                        {days.map((weekday) => {
                          const slot = classSchedules
                            .find((entry) => entry.day === weekday)
                            ?.periods.find(
                              (period) => period.periodNo === periodNo,
                            );
                          const subject = slot
                            ? records.subjects.find(
                                (entry) => entry.id === slot.subjectId,
                              )?.name
                            : "";
                          const teacher = slot
                            ? records.teachers.find(
                                (entry) => entry.id === slot.teacherId,
                              )?.name
                            : "";
                          return (
                            <TableCell
                              key={weekday}
                              className="border-b border-orange-100 p-2"
                            >
                              {slot ? (
                                <span
                                  title={teacher}
                                  className="inline-flex rounded-lg bg-blue-100 px-3 py-2 font-semibold text-blue-900"
                                >
                                  {subject || "Subject"}
                                </span>
                              ) : (
                                <span className="text-slate-300">—</span>
                              )}
                            </TableCell>
                          );
                        })}
                      </TableRow>
                    ))}
                    {!maxPeriod && (
                      <TableRow>
                        <TableCell
                          colSpan={days.length + 1}
                          className="p-6 text-slate-500"
                        >
                          No periods saved for this class yet. Add periods
                          below.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </section>
            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold">
                    Add / Update Periods · {labels[day]}
                  </h2>
                  <p className="text-sm text-slate-600">
                    Choose a subject and teacher for each period. Teacher
                    clashes across classes are blocked.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    setPeriods([
                      ...periods,
                      blankPeriod(
                        Math.max(
                          0,
                          ...periods.map((period) => period.periodNo),
                        ) + 1,
                      ),
                    ])
                  }
                >
                  Add period
                </Button>
              </div>
              <div className="space-y-3">
                {periods.map((period, index) => {
                  const assigned = records.teachers.filter((teacher) =>
                    teacher.subjectIds?.includes(period.subjectId),
                  );
                  const allTeachers = [
                    ...assigned,
                    ...records.teachers.filter(
                      (teacher) =>
                        !assigned.some((match) => match.id === teacher.id),
                    ),
                  ];
                  return (
                    <div
                      key={`${index}-${period.periodNo}`}
                      className="grid gap-2 rounded-xl bg-slate-50 p-3 sm:grid-cols-2"
                    >
                      <FieldLabel className="text-xs font-semibold">
                        Period
                        <input
                          type="number"
                          min="1"
                          max="16"
                          className={`${controlClass} mt-1`}
                          value={period.periodNo}
                          onChange={(event) =>
                            setPeriods(
                              periods.map((item, i) =>
                                i === index
                                  ? {
                                      ...item,
                                      periodNo: Number(event.target.value),
                                    }
                                  : item,
                              ),
                            )
                          }
                        />
                      </FieldLabel>
                      <FieldLabel className="text-xs font-semibold">
                        Start
                        <input
                          type="time"
                          className={`${controlClass} mt-1`}
                          value={period.startTime}
                          onChange={(event) =>
                            setPeriods(
                              periods.map((item, i) =>
                                i === index
                                  ? { ...item, startTime: event.target.value }
                                  : item,
                              ),
                            )
                          }
                        />
                      </FieldLabel>
                      <FieldLabel className="text-xs font-semibold">
                        End
                        <input
                          type="time"
                          className={`${controlClass} mt-1`}
                          value={period.endTime}
                          onChange={(event) =>
                            setPeriods(
                              periods.map((item, i) =>
                                i === index
                                  ? { ...item, endTime: event.target.value }
                                  : item,
                              ),
                            )
                          }
                        />
                      </FieldLabel>
                      <FieldLabel className="text-xs font-semibold">
                        Subject
                        <Select
                          className={`${controlClass} mt-1`}
                          value={period.subjectId}
                          onChange={(event) =>
                            setPeriods(
                              periods.map((item, i) =>
                                i === index
                                  ? {
                                      ...item,
                                      subjectId: event.target.value,
                                      teacherId:
                                        records.teachers.find((teacher) =>
                                          teacher.subjectIds?.includes(
                                            event.target.value,
                                          ),
                                        )?.id || item.teacherId,
                                    }
                                  : item,
                              ),
                            )
                          }
                        >
                          <option value="">Select subject</option>
                          {records.subjects.map((subject) => (
                            <option key={subject.id} value={subject.id}>
                              {subject.name}
                            </option>
                          ))}
                        </Select>
                      </FieldLabel>
                      <FieldLabel className="text-xs font-semibold">
                        Teacher
                        <Select
                          className={`${controlClass} mt-1`}
                          value={period.teacherId}
                          onChange={(event) =>
                            setPeriods(
                              periods.map((item, i) =>
                                i === index
                                  ? { ...item, teacherId: event.target.value }
                                  : item,
                              ),
                            )
                          }
                        >
                          <option value="">Select teacher</option>
                          {allTeachers.map((teacher) => (
                            <option key={teacher.id} value={teacher.id}>
                              {teacher.name}
                              {assigned.some((match) => match.id === teacher.id)
                                ? " · subject teacher"
                                : ""}
                            </option>
                          ))}
                        </Select>
                      </FieldLabel>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="self-end"
                        onClick={() =>
                          setPeriods(periods.filter((_, i) => i !== index))
                        }
                      >
                        Remove
                      </Button>
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 flex flex-wrap items-end gap-3">
                <Button
                  loading={saving}
                  type="button"
                  onClick={() => void save()}
                  disabled={!classId || !periods.length}
                >
                  Save timetable
                </Button>
                {timetable && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      void send(
                        {},
                        "DELETE",
                        `?entity=timetables&id=${encodeURIComponent(timetable.id)}`,
                      )
                    }
                  >
                    Delete day
                  </Button>
                )}
              </div>
            </section>
          </div>
          {timetable && (
            <section className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="mb-3 font-bold">Saved schedule preview</h3>
              <Table className="w-full min-w-[620px] text-left text-sm">
                <TableHeader>
                  <TableRow className="border-b text-xs uppercase text-slate-500">
                    <TableHead className="p-3">Period</TableHead>
                    <TableHead className="p-3">Time</TableHead>
                    <TableHead className="p-3">Subject</TableHead>
                    <TableHead className="p-3">Teacher</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[...timetable.periods]
                    .sort((a, b) => a.periodNo - b.periodNo)
                    .map((period) => (
                      <TableRow
                        key={period.periodNo}
                        className="border-b last:border-0"
                      >
                        <TableCell className="p-3">{period.periodNo}</TableCell>
                        <TableCell className="p-3">
                          {period.startTime}–{period.endTime}
                        </TableCell>
                        <TableCell className="p-3">
                          {subjectNames(period.subjectId)}
                        </TableCell>
                        <TableCell className="p-3">
                          {teacherNames(period.teacherId)}
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </section>
          )}
          <section className="flex flex-wrap items-end gap-3 rounded-2xl border border-slate-200 bg-white p-5">
            <div>
              <h3 className="font-bold">Copy this day</h3>
              <p className="text-sm text-slate-600">
                Copy the current saved schedule to other days for this class.
              </p>
            </div>
            <fieldset className="flex flex-wrap gap-3">
              {days
                .filter((target) => target !== day)
                .map((target) => (
                  <FieldLabel
                    key={target}
                    className="flex items-center gap-1 text-sm"
                  >
                    <Checkbox
                      checked={copyTargets.includes(target)}
                      onChange={(event) =>
                        setCopyTargets(
                          event.target.checked
                            ? [...copyTargets, target]
                            : copyTargets.filter((item) => item !== target),
                        )
                      }
                    />
                    {target}
                  </FieldLabel>
                ))}
            </fieldset>
            <Button
              type="button"
              variant="outline"
              disabled={!timetable || !copyTargets.length}
              onClick={() => void copyDay()}
            >
              Copy schedule
            </Button>
          </section>
        </>
      )}
    </div>
  );
}

function ExamBuilder({
  records,
  send,
}: {
  records: AcademicRecords;
  send: (
    body: Record<string, unknown>,
    method?: string,
    query?: string,
  ) => Promise<Record<string, unknown> | null>;
}) {
  const [editingId, setEditingId] = useState("");
  const [classId, setClassId] = useState("");
  const [examType, setExamType] = useState<
    "half-yearly" | "annual" | "pre-board"
  >("half-yearly");
  const [academicYear, setAcademicYear] = useState("");
  const [entries, setEntries] = useState<
    Array<{
      date: string;
      day: string;
      startTime: string;
      endTime: string;
      subjectId: string;
    }>
  >([]);
  const [duplicateClass, setDuplicateClass] = useState("");
  const exams = records.examTimetables;
  function editExam(exam: ExamTimetable) {
    setEditingId(exam.id);
    setClassId(exam.classId);
    setExamType(exam.examType);
    setAcademicYear(exam.academicYear);
    setEntries(exam.entries.map((entry) => ({ ...entry })));
  }
  function reset() {
    setEditingId("");
    setClassId("");
    setExamType("half-yearly");
    setAcademicYear("");
    setEntries([]);
  }
  function setDate(index: number, date: string) {
    const parsed = date ? new Date(`${date}T00:00:00`) : null;
    const dayNumber = parsed?.getDay();
    const day =
      dayNumber === undefined || dayNumber === null
        ? "Mon"
        : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][dayNumber];
    setEntries(
      entries.map((entry, i) =>
        i === index ? { ...entry, date, day } : entry,
      ),
    );
  }
  async function save() {
    const result = await send(
      editingId
        ? {
            entity: "examTimetables",
            id: editingId,
            data: { examType, classId, academicYear, entries },
          }
        : {
            entity: "examTimetables",
            data: { examType, classId, academicYear, entries },
          },
      editingId ? "PUT" : "POST",
    );
    if (result) reset();
  }
  async function duplicate(exam: ExamTimetable) {
    if (!duplicateClass) return;
    await send({
      entity: "examTimetables",
      action: "duplicate",
      data: { sourceId: exam.id, classId: duplicateClass },
    });
    setDuplicateClass("");
  }
  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)]">
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <div>
          <h2 className="text-lg font-bold">Saved exam timetables</h2>
          <p className="mt-1 text-sm text-slate-600">
            Exam schedules contain dates, subjects, and time only.
          </p>
        </div>
        {exams.length ? (
          exams.map((exam) => (
            <article
              key={exam.id}
              className="rounded-xl border border-slate-200 p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-bold">
                    {exam.examType === "annual"
                      ? "Annual"
                      : exam.examType === "pre-board"
                        ? "Pre-board"
                        : "Half-yearly"}{" "}
                    ·{" "}
                    {records.classes.find((item) => item.id === exam.classId)
                      ?.name || "Class"}
                  </h3>
                  <p className="text-sm text-slate-600">
                    {exam.academicYear} · {exam.entries.length} subjects
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    type="button"
                    onClick={() => editExam(exam)}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    type="button"
                    onClick={() =>
                      void send(
                        {},
                        "DELETE",
                        `?entity=examTimetables&id=${encodeURIComponent(exam.id)}`,
                      )
                    }
                  >
                    Delete
                  </Button>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-end gap-2">
                <FieldLabel className="text-xs font-semibold">
                  Duplicate to class
                  <Select
                    className={`${controlClass} mt-1 min-w-44`}
                    value={duplicateClass}
                    onChange={(event) => setDuplicateClass(event.target.value)}
                  >
                    <option value="">Choose class</option>
                    {records.classes
                      .filter((item) => item.id !== exam.classId)
                      .map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name} {item.section}
                        </option>
                      ))}
                  </Select>
                </FieldLabel>
                <Button
                  size="sm"
                  variant="outline"
                  type="button"
                  disabled={!duplicateClass}
                  onClick={() => void duplicate(exam)}
                >
                  Duplicate
                </Button>
              </div>
            </article>
          ))
        ) : (
          <EmptyState
            title="No exam timetables"
            description="Create half-yearly, annual, or pre-board schedules for each class."
          />
        )}
      </section>
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold">
              {editingId ? "Edit exam timetable" : "Build exam timetable"}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              No teacher field is used for exams.
            </p>
          </div>
          {editingId && (
            <Button size="sm" variant="outline" type="button" onClick={reset}>
              New
            </Button>
          )}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <FieldLabel className="text-sm font-semibold">
            Exam type
            <Select
              className={`${controlClass} mt-1`}
              value={examType}
              onChange={(event) =>
                setExamType(event.target.value as typeof examType)
              }
            >
              <option value="half-yearly">Half-yearly</option>
              <option value="annual">Annual</option>
              <option value="pre-board">Pre-board</option>
            </Select>
          </FieldLabel>
          <FieldLabel className="text-sm font-semibold">
            Session / academic year
            <input
              className={`${controlClass} mt-1`}
              value={academicYear}
              onChange={(event) => setAcademicYear(event.target.value)}
              placeholder="2026-2027"
              list="academic-session-options"
            />
            <datalist id="academic-session-options">
              {[...new Set(exams.map((exam) => exam.academicYear))].map(
                (session) => (
                  <option key={session} value={session} />
                ),
              )}
            </datalist>
            <span className="mt-1 block text-xs font-normal text-slate-500">
              Enter a new session year or choose one already in use.
            </span>
          </FieldLabel>
        </div>
        <FieldLabel className="block text-sm font-semibold">
          Class
          <Select
            className={`${controlClass} mt-1`}
            value={classId}
            onChange={(event) => setClassId(event.target.value)}
          >
            <option value="">Select class</option>
            {records.classes.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} {item.section}
              </option>
            ))}
          </Select>
        </FieldLabel>
        <div className="space-y-3">
          {entries.map((entry, index) => (
            <div
              key={index}
              className="grid gap-2 rounded-lg bg-slate-50 p-3 sm:grid-cols-2"
            >
              <FieldLabel className="text-xs font-semibold">
                Date
                <DatePicker
                  type="date"
                  className={`${controlClass} mt-1`}
                  value={entry.date}
                  onChange={(event) => setDate(index, event.target.value)}
                />
              </FieldLabel>
              <FieldLabel className="text-xs font-semibold">
                Day (from date)
                <input
                  readOnly
                  className={`${controlClass} mt-1`}
                  value={entry.day}
                />
              </FieldLabel>
              <FieldLabel className="text-xs font-semibold">
                Start
                <input
                  type="time"
                  className={`${controlClass} mt-1`}
                  value={entry.startTime}
                  onChange={(event) =>
                    setEntries(
                      entries.map((row, i) =>
                        i === index
                          ? { ...row, startTime: event.target.value }
                          : row,
                      ),
                    )
                  }
                />
              </FieldLabel>
              <FieldLabel className="text-xs font-semibold">
                End
                <input
                  type="time"
                  className={`${controlClass} mt-1`}
                  value={entry.endTime}
                  onChange={(event) =>
                    setEntries(
                      entries.map((row, i) =>
                        i === index
                          ? { ...row, endTime: event.target.value }
                          : row,
                      ),
                    )
                  }
                />
              </FieldLabel>
              <FieldLabel className="text-xs font-semibold sm:col-span-2">
                Subject
                <Select
                  className={`${controlClass} mt-1`}
                  value={entry.subjectId}
                  onChange={(event) =>
                    setEntries(
                      entries.map((row, i) =>
                        i === index
                          ? { ...row, subjectId: event.target.value }
                          : row,
                      ),
                    )
                  }
                >
                  <option value="">Select subject</option>
                  {records.subjects.map((subject) => (
                    <option key={subject.id} value={subject.id}>
                      {subject.name}
                    </option>
                  ))}
                </Select>
              </FieldLabel>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="sm:col-span-2 sm:justify-self-end"
                onClick={() =>
                  setEntries(entries.filter((_, i) => i !== index))
                }
              >
                Remove entry
              </Button>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              setEntries([
                ...entries,
                {
                  date: "",
                  day: "Mon",
                  startTime: "09:00",
                  endTime: "12:00",
                  subjectId: "",
                },
              ])
            }
          >
            Add exam
          </Button>
          <Button
            type="button"
            disabled={!classId || !academicYear || !entries.length}
            onClick={() => void save()}
          >
            {editingId ? "Save exam timetable" : "Create exam timetable"}
          </Button>
        </div>
      </section>
    </div>
  );
}
