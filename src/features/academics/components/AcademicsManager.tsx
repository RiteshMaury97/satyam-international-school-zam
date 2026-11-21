"use client";
import { ToastOnMessage } from "@/components/shared/ui/Toast/ToastProvider";

import { Select } from "@/components/shared/ui/Select";
import { Checkbox } from "@/components/shared/ui/Checkbox";
import {
  MultipleSelector,
  type Option,
} from "@/components/shared/ui/MultipleSelector";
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
import { useCallback, useEffect, useMemo, useState } from "react";
import * as XLSX from "xlsx";
import {
  BookOpen,
  CheckCircle,
  UsersThree,
  UserMinus,
} from "@phosphor-icons/react/dist/ssr";
import { Button } from "@/components/shared/ui/Button";
import { EmptyState } from "@/components/shared/ui/EmptyState";
import { Skeleton } from "@/components/shared/ui/Skeleton";
import { FileUpload } from "@/components/shared/form/FileUpload";
import type {
  SchoolClass,
  Subject,
  Teacher,
} from "@/features/academics/schema";
import { TimetableManager } from "@/features/academics/components/TimetableManager";
import { readSpreadsheetRows } from "@/lib/spreadsheet";

type Section = "teachers" | "classes" | "timetables";
type TeacherDraft = Omit<Teacher, "id" | "createdAt">;
const emptyTeacher: TeacherDraft = {
  name: "",
  photoUrl: "",
  photoFileId: "",
  designation: "",
  qualification: "",
  experience: "",
  email: "",
  phone: "",
  subjectIds: [],
  bio: "",
  joiningDate: "",
  isActive: true,
};
const inputClass =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm";

export function AcademicsManager({
  initialSection,
  initialTimetableSection,
  permissions = [],
  superadmin = false,
}: {
  initialSection?: Section;
  initialTimetableSection?: "weekly" | "exam";
  permissions?: readonly string[];
  superadmin?: boolean;
}) {
  const has = (resource: string, action: string) =>
    superadmin || permissions.includes(`academics.${resource}.${action}`);
  const visibleSections = (
    ["teachers", "classes", "timetables"] as const
  ).filter((item) => has(item, "view"));
  const [section, setSection] = useState<Section>(
    initialSection || visibleSections[0] || "teachers",
  );
  const canCreateTeacher = has("teachers", "create");
  const canEditTeacher = has("teachers", "edit");
  const canDeleteTeacher = has("teachers", "delete");
  const canCreateClass = has("classes", "create");
  const canEditClass = has("classes", "edit");
  const canDeleteClass = has("classes", "delete");
  const canWriteTimetables =
    has("timetables", "create") || has("timetables", "edit");
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [draft, setDraft] = useState<TeacherDraft>(emptyTeacher);
  const [editingTeacher, setEditingTeacher] = useState("");
  const [classDraft, setClassDraft] = useState({
    name: "",
    section: "",
    order: 0,
  });
  const [editingRef, setEditingRef] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [importRows, setImportRows] = useState<
    Array<{ row: number; values: Record<string, string>; errors: string[] }>
  >([]);
  const [importing, setImporting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      if (section === "teachers") {
        const response = await fetch(
          "/api/admin/academics?entity=teacherData",
          { cache: "no-store" },
        );
        const data = await response.json();
        if (!response.ok)
          throw new Error(data.error || "Could not load teachers.");
        setTeachers(data.items);
        setSubjects(data.subjects);
      } else if (section === "classes") {
        const response = await fetch("/api/admin/academics?entity=classes", {
          cache: "no-store",
        });
        const data = await response.json();
        if (!response.ok)
          throw new Error(data.error || "Could not load classes.");
        setClasses(data.items);
      }
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not load records.",
      );
    } finally {
      setLoading(false);
    }
  }, [section]);
  useEffect(() => {
    if (section !== "timetables") void load();
  }, [load, section]);

  const orderedTeachers = useMemo(
    () => [...teachers].sort((a, b) => a.name.localeCompare(b.name)),
    [teachers],
  );

  async function saveRecord(entity: string, data: unknown, id?: string) {
    const resource =
      entity === "teachers"
        ? "teachers"
        : entity === "classes"
          ? "classes"
          : "timetables";
    if (!has(resource, id ? "edit" : "create")) return false;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/admin/academics", {
        method: id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(id ? { entity, id, data } : { entity, data }),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Could not save the record.");
      setNotice(id ? "Changes saved." : "Record added.");
      await load();
      return true;
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not save the record.",
      );
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function removeRecord(entity: string, id: string) {
    if (!has(entity === "teachers" ? "teachers" : "classes", "delete")) return;
    setError("");
    setNotice("");
    try {
      const response = await fetch(
        `/api/admin/academics?entity=${entity}&id=${encodeURIComponent(id)}`,
        { method: "DELETE" },
      );
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Could not delete the record.");
      setNotice("Record deleted.");
      await load();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not delete the record.",
      );
    }
  }

  function startTeacher(teacher?: Teacher) {
    if (teacher ? !canEditTeacher : !canCreateTeacher) return;
    setError("");
    setNotice("");
    setEditingTeacher(teacher?.id || "");
    setDraft(
      teacher
        ? {
            name: teacher.name,
            photoUrl: teacher.photoUrl || "",
            photoFileId: teacher.photoFileId || "",
            designation: teacher.designation || "",
            qualification: teacher.qualification || "",
            experience: teacher.experience || "",
            email: teacher.email || "",
            phone: teacher.phone || "",
            subjectIds: teacher.subjectIds || [],
            bio: teacher.bio || "",
            joiningDate: teacher.joiningDate || "",
            isActive: teacher.isActive !== false,
          }
        : { ...emptyTeacher },
    );
  }

  async function saveTeacher(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const saved = await saveRecord(
      "teachers",
      draft,
      editingTeacher || undefined,
    );
    if (saved) {
      setDraft({ ...emptyTeacher });
      setEditingTeacher("");
    }
  }

  function downloadTemplate() {
    const worksheet = XLSX.utils.aoa_to_sheet([
      [
        "name",
        "email",
        "phone",
        "designation",
        "qualification",
        "experience",
        "subjects",
      ],
      [
        "Example Teacher",
        "teacher@example.com",
        "9876543210",
        "TGT",
        "B.Ed.",
        "5 years",
        "English, ENG",
      ],
    ]);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Teachers");
    XLSX.writeFile(workbook, "teacher-import-template.xlsx");
  }

  async function previewImport(file: File) {
    setError("");
    setNotice("");
    setImportRows([]);
    try {
      const values = await readSpreadsheetRows(file);
      const rows = values.map((row, index) => {
        const normalized = Object.fromEntries(
          Object.entries(row).map(([key, value]) => [
            key.trim().toLowerCase(),
            String(value ?? "").trim(),
          ]),
        );
        const errors: string[] = [];
        if (!normalized.name) errors.push("Name is required.");
        if (
          normalized.email &&
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized.email)
        )
          errors.push("Email is invalid.");
        const email = (normalized.email || "").toLowerCase();
        const phone = (normalized.phone || "").replace(/\D/g, "");
        if (
          email &&
          teachers.some(
            (teacher) => (teacher.email || "").toLowerCase() === email,
          )
        )
          errors.push("Email already exists.");
        if (
          phone &&
          teachers.some(
            (teacher) => (teacher.phone || "").replace(/\D/g, "") === phone,
          )
        )
          errors.push("Phone already exists.");
        return { row: index + 2, values: normalized, errors };
      });
      const seenEmails = new Set<string>();
      const seenPhones = new Set<string>();
      rows.forEach((row) => {
        const email = (row.values.email || "").toLowerCase();
        const phone = (row.values.phone || "").replace(/\D/g, "");
        if (email && seenEmails.has(email))
          row.errors.push("Duplicate email in this file.");
        if (phone && seenPhones.has(phone))
          row.errors.push("Duplicate phone in this file.");
        if (email) seenEmails.add(email);
        if (phone) seenPhones.add(phone);
      });
      setImportRows(rows);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Could not read that spreadsheet.",
      );
    }
  }

  async function submitImport() {
    const validRows = importRows.filter((row) => !row.errors.length);
    if (!validRows.length) {
      setError("There are no valid rows to import.");
      return;
    }
    setImporting(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/admin/academics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entity: "teachers",
          action: "import",
          data: validRows.map(({ values }) => ({
            ...emptyTeacher,
            ...values,
            subjectNames: String(values.subjects || "")
              .split(/[,;]/)
              .map((subject) => subject.trim())
              .filter(Boolean),
            isActive: true,
          })),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Import failed.");
      setNotice(
        `${result.saved} teacher${result.saved === 1 ? "" : "s"} imported; ${result.skipped.length} duplicate row${result.skipped.length === 1 ? "" : "s"} skipped.`,
      );
      setImportRows([]);
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Import failed.");
    } finally {
      setImporting(false);
    }
  }

  async function saveReference(
    entity: "classes",
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    const data = classDraft;
    if (await saveRecord(entity, data, editingRef || undefined)) {
      setEditingRef("");
      setClassDraft({ name: "", section: "", order: 0 });
    }
  }

  const tabClass = (active: boolean) =>
    `rounded-lg px-4 py-2 text-sm font-semibold ${active ? "bg-[#ed6a08] text-white" : "bg-slate-100 text-slate-700 hover:bg-orange-50"}`;
  return (
    <section className="space-y-6">
      {!initialSection && (
        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="Academic management sections"
        >
          {visibleSections.map((item) => (
            <button
              key={item}
              role="tab"
              aria-selected={section === item}
              className={tabClass(section === item)}
              onClick={() => {
                setSection(item);
                setError("");
              }}
            >
              {item === "timetables"
                ? "Timetables"
                : item[0].toUpperCase() + item.slice(1)}
            </button>
          ))}
        </div>
      )}
      <ToastOnMessage message={error} variant="error" />
      <ToastOnMessage message={notice} variant="success" />
      {section === "teachers" && (
        <div className="space-y-5">
          <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#fffaf6] py-1">
            <div>
              <p className="m-0 text-xs font-extrabold uppercase tracking-wider text-orange-700">
                Academics · Teacher Directory
              </p>
              <h1 className="m-0 text-3xl font-extrabold tracking-tight text-[#10234f]">
                Teacher Management
              </h1>
              <p className="mb-0 mt-1 text-sm text-slate-600">
                Manage teacher profiles, subject assignments and public
                directory details.
              </p>
            </div>
            {canCreateTeacher && (
              <Button type="button" onClick={() => startTeacher()}>
                Add teacher
              </Button>
            )}
          </header>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryMetric
              label="Total Teachers"
              value={teachers.length}
              icon={UsersThree}
              tone="bg-blue-100 text-blue-700"
            />
            <SummaryMetric
              label="Subjects"
              value={subjects.length}
              icon={BookOpen}
              tone="bg-amber-100 text-amber-700"
            />
            <SummaryMetric
              label="Active Teachers"
              value={teachers.filter((teacher) => teacher.isActive).length}
              icon={CheckCircle}
              tone="bg-emerald-100 text-emerald-700"
            />
            <SummaryMetric
              label="Inactive Teachers"
              value={teachers.filter((teacher) => !teacher.isActive).length}
              icon={UserMinus}
              tone="bg-red-100 text-red-700"
            />
          </div>
          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(320px,0.7fr)]">
            <div className="space-y-5">
              <section
                id="teacher-directory"
                className="rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold">Teacher directory</h2>
                    <p className="mt-1 text-sm text-slate-600">
                      Manage teacher profiles and their subject links.
                    </p>
                  </div>
                </div>
                <div className="mt-4 overflow-x-auto">
                  {loading ? (
                    <Skeleton className="h-24 w-full" />
                  ) : orderedTeachers.length ? (
                    <Table className="w-full min-w-[760px] text-left text-sm">
                      <TableHeader>
                        <TableRow className="border-b text-xs uppercase text-slate-500">
                          <TableHead className="p-3">Teacher</TableHead>
                          <TableHead className="p-3">Subjects</TableHead>
                          <TableHead className="p-3">Status</TableHead>
                          <TableHead className="p-3">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {orderedTeachers.map((teacher) => (
                          <TableRow
                            key={teacher.id}
                            className="border-b last:border-0"
                          >
                            <TableCell className="p-3">
                              <strong>{teacher.name}</strong>
                              <span className="block text-xs text-slate-500">
                                {teacher.designation} ·{" "}
                                {teacher.email || teacher.phone}
                              </span>
                            </TableCell>
                            <TableCell className="p-3">
                              {(teacher.subjectIds || [])
                                .map(
                                  (id) =>
                                    subjects.find(
                                      (subject) => subject.id === id,
                                    )?.name || "Unknown subject",
                                )
                                .join(", ") || "—"}
                            </TableCell>
                            <TableCell className="p-3">
                              {teacher.isActive ? "Active" : "Inactive"}
                            </TableCell>
                            <TableCell className="p-3">
                              <div className="flex gap-2">
                                {canEditTeacher && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    type="button"
                                    onClick={() => startTeacher(teacher)}
                                  >
                                    Edit
                                  </Button>
                                )}
                                {canEditTeacher && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    type="button"
                                    onClick={() =>
                                      void saveRecord(
                                        "teachers",
                                        {
                                          ...teacher,
                                          isActive: !teacher.isActive,
                                        },
                                        teacher.id,
                                      )
                                    }
                                  >
                                    {teacher.isActive
                                      ? "Deactivate"
                                      : "Activate"}
                                  </Button>
                                )}
                                {canDeleteTeacher && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    type="button"
                                    onClick={() =>
                                      void removeRecord("teachers", teacher.id)
                                    }
                                  >
                                    Delete
                                  </Button>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  ) : (
                    <EmptyState
                      title="No teachers yet"
                      description="Add a teacher or import a spreadsheet to get started."
                    />
                  )}
                </div>
              </section>
              {canCreateTeacher && (
                <section className="rounded-2xl border border-slate-200 bg-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="font-bold">Import from spreadsheet</h2>
                      <p className="mt-1 text-sm text-slate-600">
                        Review row errors before saving. Subject values can be
                        names or codes, separated by commas.
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      type="button"
                      onClick={downloadTemplate}
                    >
                      Download template
                    </Button>
                  </div>
                  <input
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    className="mt-4 block w-full text-sm"
                    aria-label="Choose teacher spreadsheet"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) void previewImport(file);
                    }}
                  />
                  {importRows.length > 0 && (
                    <>
                      <div className="mt-4 max-h-72 overflow-auto rounded-lg border">
                        <Table className="w-full min-w-[650px] text-left text-xs">
                          <TableHeader>
                            <TableRow className="bg-slate-50">
                              <TableHead className="p-2">Row</TableHead>
                              <TableHead className="p-2">Name</TableHead>
                              <TableHead className="p-2">Email</TableHead>
                              <TableHead className="p-2">Subjects</TableHead>
                              <TableHead className="p-2">Validation</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {importRows.map((row) => (
                              <TableRow key={row.row} className="border-t">
                                <TableCell className="p-2">{row.row}</TableCell>
                                <TableCell className="p-2">
                                  {row.values.name}
                                </TableCell>
                                <TableCell className="p-2">
                                  {row.values.email}
                                </TableCell>
                                <TableCell className="p-2">
                                  {row.values.subjects}
                                </TableCell>
                                <TableCell
                                  className={`p-2 ${row.errors.length ? "text-red-700" : "text-green-700"}`}
                                >
                                  {row.errors.join(" ") || "Ready"}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                      <Button
                        type="button"
                        loading={importing}
                        disabled={importRows.every(
                          (row) => row.errors.length > 0,
                        )}
                        className="mt-3"
                        onClick={() => void submitImport()}
                      >
                        Import valid rows
                      </Button>
                    </>
                  )}
                </section>
              )}
            </div>
            {(canCreateTeacher || (editingTeacher && canEditTeacher)) && (
              <form
                onSubmit={(event) => void saveTeacher(event)}
                className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div>
                  <h2 className="text-lg font-bold">
                    {editingTeacher ? "Edit teacher" : "New teacher"}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Teacher details are referenced by ID in timetables.
                  </p>
                </div>
                <FieldLabel className="block text-sm font-semibold">
                  Name *
                  <input
                    required
                    maxLength={120}
                    className={inputClass}
                    value={draft.name}
                    onChange={(event) =>
                      setDraft({ ...draft, name: event.target.value })
                    }
                  />
                </FieldLabel>
                <FieldLabel className="block text-sm font-semibold">
                  Designation
                  <input
                    className={inputClass}
                    value={draft.designation}
                    onChange={(event) =>
                      setDraft({ ...draft, designation: event.target.value })
                    }
                  />
                </FieldLabel>
                <div className="grid gap-3 sm:grid-cols-2">
                  <FieldLabel className="block text-sm font-semibold">
                    Email
                    <input
                      type="email"
                      className={inputClass}
                      value={draft.email}
                      onChange={(event) =>
                        setDraft({ ...draft, email: event.target.value })
                      }
                    />
                  </FieldLabel>
                  <FieldLabel className="block text-sm font-semibold">
                    Phone
                    <input
                      className={inputClass}
                      value={draft.phone}
                      onChange={(event) =>
                        setDraft({ ...draft, phone: event.target.value })
                      }
                    />
                  </FieldLabel>
                </div>
                <div className="block text-sm font-semibold">
                  <FieldLabel htmlFor="teacher-subjects">
                    Subjects taught
                  </FieldLabel>
                  <MultipleSelector
                    value={subjects
                      .filter((subject) =>
                        draft.subjectIds.includes(subject.id),
                      )
                      .map(
                        (subject): Option => ({
                          label: `${subject.name} (${subject.code})`,
                          value: subject.id,
                        }),
                      )}
                    defaultOptions={subjects.map(
                      (subject): Option => ({
                        label: `${subject.name} (${subject.code})`,
                        value: subject.id,
                      }),
                    )}
                    onChange={(selected) =>
                      setDraft({
                        ...draft,
                        subjectIds: selected.map((option) => option.value),
                      })
                    }
                    placeholder="Select subjects..."
                    className="mt-1 bg-white"
                    inputProps={{
                      id: "teacher-subjects",
                      "aria-label": "Subjects taught",
                    }}
                    emptyIndicator={
                      <p className="py-2 text-center text-sm text-text-muted">
                        No matching subjects.
                      </p>
                    }
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <FieldLabel className="block text-sm font-semibold">
                    Qualification
                    <input
                      className={inputClass}
                      value={draft.qualification}
                      onChange={(event) =>
                        setDraft({
                          ...draft,
                          qualification: event.target.value,
                        })
                      }
                    />
                  </FieldLabel>
                  <FieldLabel className="block text-sm font-semibold">
                    Experience
                    <input
                      className={inputClass}
                      value={draft.experience}
                      onChange={(event) =>
                        setDraft({ ...draft, experience: event.target.value })
                      }
                      placeholder="e.g. 5 years"
                    />
                  </FieldLabel>
                </div>
                <FieldLabel className="block text-sm font-semibold">
                  Joining date
                  <DatePicker
                    type="date"
                    className={inputClass}
                    value={draft.joiningDate}
                    onChange={(event) =>
                      setDraft({ ...draft, joiningDate: event.target.value })
                    }
                  />
                </FieldLabel>
                <FieldLabel className="block text-sm font-semibold">
                  Biography
                  <textarea
                    rows={3}
                    className={inputClass}
                    value={draft.bio}
                    onChange={(event) =>
                      setDraft({ ...draft, bio: event.target.value })
                    }
                  />
                </FieldLabel>
                <div>
                  <span className="text-sm font-semibold">Teacher photo</span>
                  <FileUpload
                    folder="sis-school/teachers"
                    accept="image/jpeg,image/png,image/webp"
                    maxBytes={5 * 1024 * 1024}
                    compact
                    onUploaded={(asset) =>
                      setDraft((current) => ({
                        ...current,
                        photoUrl: asset.secure_url,
                        photoFileId: asset.file_id || "",
                      }))
                    }
                  />
                  {draft.photoUrl && (
                    <p className="mt-1 break-all text-xs text-slate-500">
                      Current photo: {draft.photoUrl}
                    </p>
                  )}
                </div>
                <FieldLabel className="flex items-center gap-2 text-sm">
                  <Checkbox
                    checked={draft.isActive}
                    onChange={(event) =>
                      setDraft({ ...draft, isActive: event.target.checked })
                    }
                  />
                  Active on public teacher directory
                </FieldLabel>
                <div className="flex gap-2">
                  <Button loading={saving} type="submit">
                    {editingTeacher ? "Save teacher" : "Add teacher"}
                  </Button>
                  {editingTeacher && (
                    <Button
                      variant="outline"
                      type="button"
                      onClick={() => startTeacher()}
                    >
                      Cancel
                    </Button>
                  )}
                </div>
              </form>
            )}
          </div>
        </div>
      )}
      {section === "classes" && (
        <div className="space-y-5">
          <header className="rounded-2xl bg-[#fffaf6] py-1">
            <p className="m-0 text-xs font-extrabold uppercase tracking-wider text-orange-700">
              Academics · Class Directory
            </p>
            <h1 className="m-0 text-3xl font-extrabold tracking-tight text-[#10234f]">
              Class Management
            </h1>
            <p className="mb-0 mt-1 text-sm text-slate-600">
              Manage classes, sections and class details.
            </p>
          </header>
          <div className="grid gap-3 sm:grid-cols-2">
            <SummaryMetric
              label="Total Classes"
              value={classes.length}
              icon={BookOpen}
              tone="bg-blue-100 text-blue-700"
            />
            <SummaryMetric
              label="Total Sections"
              value={classes.reduce(
                (total, schoolClass) =>
                  total +
                  schoolClass.section.split(",").filter((item) => item.trim())
                    .length,
                0,
              )}
              icon={UsersThree}
              tone="bg-amber-100 text-amber-700"
            />
          </div>
          <ReferenceManager
            title="Classes"
            rows={classes}
            editingId={editingRef}
            setEditingId={setEditingRef}
            draft={classDraft}
            setDraft={setClassDraft}
            onSave={(event) => void saveReference("classes", event)}
            onDelete={(id) => void removeRecord("classes", id)}
            saving={saving}
            canCreate={canCreateClass}
            canEdit={canEditClass}
            canDelete={canDeleteClass}
          />
        </div>
      )}
      {section === "timetables" && (
        <TimetableManager
          initialSection={initialTimetableSection}
          canWrite={canWriteTimetables}
        />
      )}
    </section>
  );
}

function SummaryMetric({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: number;
  icon: typeof UsersThree;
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

function ReferenceManager({
  title,
  rows,
  editingId,
  setEditingId,
  draft,
  setDraft,
  onSave,
  onDelete,
  saving,
  canCreate,
  canEdit,
  canDelete,
}: {
  title: string;
  rows: SchoolClass[];
  editingId: string;
  setEditingId: (id: string) => void;
  draft: { name: string; section?: string; order?: number };
  setDraft: (value: never) => void;
  onSave: (event: React.FormEvent<HTMLFormElement>) => void;
  onDelete: (id: string) => void;
  saving: boolean;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
}) {
  const values = draft as { name: string; section?: string; order?: number };
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.6fr)]">
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-bold">{title}</h2>
        <div className="mt-3 overflow-x-auto">
          <Table className="w-full text-left text-sm">
            <TableHeader>
              <TableRow className="border-b text-xs uppercase text-slate-500">
                <TableHead className="p-3">Name</TableHead>
                <TableHead className="p-3">Section / order</TableHead>
                <TableHead className="p-3">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id} className="border-b last:border-0">
                  <TableCell className="p-3">{row.name}</TableCell>
                  <TableCell className="p-3">
                    {`${row.section || "—"} / ${row.order}`}
                  </TableCell>
                  <TableCell className="p-3">
                    <div className="flex gap-2">
                      {canEdit && (
                        <Button
                          size="sm"
                          variant="outline"
                          type="button"
                          onClick={() => {
                            setEditingId(row.id);
                            setDraft({
                              name: row.name,
                              section: row.section,
                              order: row.order,
                            } as never);
                          }}
                        >
                          Edit
                        </Button>
                      )}
                      {canDelete && (
                        <Button
                          size="sm"
                          variant="outline"
                          type="button"
                          onClick={() => onDelete(row.id)}
                        >
                          Delete
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {!rows.length && (
            <EmptyState
              title={`No ${title.toLowerCase()} yet`}
              description="Add a record to make it available in the timetable builder."
            />
          )}
        </div>
      </section>
      {(canCreate || (editingId && canEdit)) && (
        <form
          onSubmit={onSave}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5"
        >
          <h2 className="text-lg font-bold">
            {editingId
              ? `Edit ${title.slice(0, -1).toLowerCase()}`
              : `Add ${title.slice(0, -1).toLowerCase()}`}
          </h2>
          <FieldLabel className="block text-sm font-semibold">
            Name *
            <input
              required
              className={inputClass}
              value={values.name}
              onChange={(event) =>
                setDraft({ ...values, name: event.target.value } as never)
              }
            />
          </FieldLabel>
          <FieldLabel className="block text-sm font-semibold">
            Section
            <input
              className={inputClass}
              value={values.section || ""}
              onChange={(event) =>
                setDraft({ ...values, section: event.target.value } as never)
              }
            />
          </FieldLabel>
          <FieldLabel className="block text-sm font-semibold">
            Display order
            <input
              type="number"
              min="0"
              className={inputClass}
              value={values.order || 0}
              onChange={(event) =>
                setDraft({
                  ...values,
                  order: Number(event.target.value),
                } as never)
              }
            />
          </FieldLabel>
          <div className="flex gap-2">
            {(editingId ? canEdit : canCreate) && (
              <Button type="submit" loading={saving}>
                {editingId ? "Save" : "Add"}
              </Button>
            )}
            {editingId && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setEditingId("");
                  setDraft({ name: "", section: "", order: 0 } as never);
                }}
              >
                Cancel
              </Button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
