"use client";
import { ToastOnMessage } from "@/components/shared/ui/Toast/ToastProvider";

import { Checkbox } from "@/components/shared/ui/Checkbox";
import { FieldLabel } from "@/components/shared/form/Field";
import { useMemo, useState } from "react";
import { Button } from "@/components/shared/ui/Button";
import { Dialog } from "@/components/shared/ui/Dialog";
import {
  DataTable,
  type DataTableColumn,
} from "@/components/shared/ui/DataTable/DataTable";
import { SearchInput } from "@/components/shared/form/SearchInput";
import { FormField } from "@/components/shared/form/FormField";
import { StatusBadge } from "@/components/shared/ui/StatusBadge";
import {
  useMasterData,
  refreshMasterData,
} from "@/features/master-data/hooks/useMasterData";
import { useToast } from "@/components/shared/ui/Toast/ToastProvider";
import { MasterSelect } from "@/features/master-data/components/MasterSelect";
import type { MasterItem, MasterType } from "@/lib/services/masterDataService";
import { readSpreadsheetRows } from "@/lib/spreadsheet";
import { RolesManager } from "@/features/roles/components/RolesManager";
import {
  Books,
  Stack,
  Plus,
  UploadSimple,
  ArrowClockwise,
} from "@phosphor-icons/react/dist/ssr";

type Field = {
  key: string;
  label: string;
  type?: "text" | "number" | "date" | "time" | "checkbox" | "multiselect";
  optionsType?: MasterType;
  required?: boolean;
};
type Config = {
  type: MasterType;
  label: string;
  fields: Field[];
  searchable?: string[];
};

const configs: Config[] = [
  {
    type: "classGroups",
    label: "Class groups",
    fields: [
      { key: "name", label: "Class group", required: true },
      {
        key: "classIds",
        label: "Classes in group",
        type: "multiselect",
        optionsType: "classes",
        required: true,
      },
      { key: "order", label: "Display order", type: "number" },
      { key: "isActive", label: "Active", type: "checkbox" },
    ],
  },
  {
    type: "streams",
    label: "Streams",
    fields: [
      { key: "name", label: "Stream", required: true },
      { key: "order", label: "Display order", type: "number" },
      { key: "isActive", label: "Active", type: "checkbox" },
    ],
  },
  {
    type: "classes",
    label: "Classes",
    fields: [
      { key: "name", label: "Class name", required: true },
      { key: "sectionIds", label: "Sections available", type: "multiselect" },
      { key: "order", label: "Display order", type: "number" },
      { key: "isActive", label: "Active", type: "checkbox" },
    ],
  },
  {
    type: "sections",
    label: "Sections",
    fields: [
      { key: "name", label: "Section name", required: true },
      { key: "order", label: "Display order", type: "number" },
      { key: "isActive", label: "Active", type: "checkbox" },
    ],
  },
  {
    type: "sessions",
    label: "Sessions",
    fields: [
      { key: "name", label: "Academic session", required: true },
      { key: "startDate", label: "Start date", type: "date" },
      { key: "endDate", label: "End date", type: "date" },
      { key: "isCurrent", label: "Current session", type: "checkbox" },
      { key: "order", label: "Display order", type: "number" },
      { key: "isActive", label: "Active", type: "checkbox" },
    ],
  },
  {
    type: "subjects",
    label: "Subjects",
    fields: [
      { key: "name", label: "Subject name", required: true },
      { key: "code", label: "Subject code", required: true },
      { key: "order", label: "Display order", type: "number" },
      { key: "isActive", label: "Active", type: "checkbox" },
    ],
  },
  {
    type: "designations",
    label: "Designations",
    fields: [
      { key: "name", label: "Designation", required: true },
      { key: "order", label: "Display order", type: "number" },
      { key: "isActive", label: "Active", type: "checkbox" },
    ],
  },
  {
    type: "departments",
    label: "Departments",
    fields: [
      { key: "name", label: "Department", required: true },
      { key: "order", label: "Display order", type: "number" },
      { key: "isActive", label: "Active", type: "checkbox" },
    ],
  },
  {
    type: "examTypes",
    label: "Exam types",
    fields: [
      { key: "name", label: "Exam type", required: true },
      { key: "order", label: "Display order", type: "number" },
      { key: "isActive", label: "Active", type: "checkbox" },
    ],
  },
  {
    type: "weekdays",
    label: "Weekdays",
    fields: [
      { key: "name", label: "Weekday", required: true },
      { key: "code", label: "Short code", required: true },
      { key: "order", label: "Display order", type: "number" },
      { key: "isActive", label: "Active", type: "checkbox" },
    ],
  },
  {
    type: "periodSlots",
    label: "Period slots",
    fields: [
      { key: "name", label: "Slot name", required: true },
      {
        key: "periodNo",
        label: "Period number",
        type: "number",
        required: true,
      },
      { key: "startTime", label: "Start time", type: "time", required: true },
      { key: "endTime", label: "End time", type: "time", required: true },
      { key: "order", label: "Display order", type: "number" },
      { key: "isActive", label: "Active", type: "checkbox" },
    ],
  },
];

const initialValue: Record<string, unknown> = {
  name: "",
  code: "",
  startDate: "",
  endDate: "",
  isCurrent: false,
  isActive: true,
  order: 0,
  sectionIds: [],
  classIds: [],
  periodNo: 1,
  startTime: "",
  endTime: "",
};

function CatalogMasterDataManager({
  initialType,
  canManage = true,
}: {
  initialType?: MasterType;
  canManage?: boolean;
}) {
  const [selectedType, setSelectedType] = useState<MasterType>(
    initialType ?? "classes",
  );
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<MasterItem | null>(null);
  const [draft, setDraft] = useState<Record<string, unknown>>(initialValue);
  const [saving, setSaving] = useState(false);
  const [queryError, setQueryError] = useState("");
  const [dialogItem, setDialogItem] = useState<MasterItem | null>(null);
  const [usageError, setUsageError] = useState("");
  const [bulkRows, setBulkRows] = useState<Record<string, unknown>[]>([]);
  const [bulkErrors, setBulkErrors] = useState<string[]>([]);
  const [bulkText, setBulkText] = useState("");
  const isClassGroups = selectedType === "classGroups";
  const isStreams = selectedType === "streams";
  const isClasses = selectedType === "classes";
  const isSections = selectedType === "sections";
  const isSessions = selectedType === "sessions";
  const isSubjects = selectedType === "subjects";
  const isExamTypes = selectedType === "examTypes";
  const isDesignations = selectedType === "designations";
  const isDepartments = selectedType === "departments";
  const isWeekdays = selectedType === "weekdays";
  const isPeriodSlots = selectedType === "periodSlots";
  const isFocusedLayout =
    isClassGroups ||
    isStreams ||
    isClasses ||
    isSections ||
    isSessions ||
    isSubjects ||
    isExamTypes ||
    isDesignations ||
    isDepartments ||
    isWeekdays ||
    isPeriodSlots;
  const config = configs.find((item) => item.type === selectedType)!;
  const data = useMasterData(selectedType, false);
  const sectionOptions = useMasterData("sections", false);
  const classOptions = useMasterData("classes", false);
  const subjectOptions = useMasterData("subjects", false);
  const sessionOptions = useMasterData("sessions", false);
  const { toast } = useToast();
  const filtered = useMemo(
    () =>
      data.items.filter((item) =>
        config.fields.some((field) =>
          String(item[field.key] ?? "")
            .toLocaleLowerCase()
            .includes(search.toLocaleLowerCase()),
        ),
      ),
    [config, data.items, search],
  );
  const columns: DataTableColumn<MasterItem>[] = [
    ...config.fields
      .filter((field) => field.type !== "checkbox")
      .map((field) => ({
        key: field.key,
        label: field.label,
        render: (item: MasterItem) =>
          field.key === "sectionIds" || field.key === "classIds"
            ? Array.isArray(item[field.key])
              ? (item[field.key] as string[])
                  .map(
                    (id) =>
                      (field.key === "sectionIds"
                        ? sectionOptions.items
                        : classOptions.items
                      ).find((option) => option.id === id)?.name || id,
                  )
                  .join(", ") || "—"
              : "—"
            : String(item[field.key] ?? "—"),
      })),
    ...(selectedType === "sessions"
      ? [
          {
            key: "current",
            label: "Current",
            render: (item: MasterItem) =>
              item.isCurrent ? (
                <StatusBadge tone="success">Current</StatusBadge>
              ) : (
                "—"
              ),
          },
        ]
      : []),
    {
      key: "status",
      label: "Status",
      render: (item) => (
        <StatusBadge tone={item.isActive === false ? "inactive" : "active"}>
          {item.isActive === false ? "Inactive" : "Active"}
        </StatusBadge>
      ),
    },
  ];

  function startNew() {
    if (!canManage) return;
    setEditing(null);
    setDraft({ ...initialValue });
    setQueryError("");
  }
  function startEdit(item: MasterItem) {
    if (!canManage) return;
    setEditing(item);
    setDraft({ ...initialValue, ...item });
    setQueryError("");
  }
  function update(key: string, value: unknown) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!canManage) return;
    setSaving(true);
    setQueryError("");
    try {
      const response = await fetch("/api/admin/master-data", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          editing
            ? { type: selectedType, id: editing.id, data: draft }
            : { type: selectedType, data: draft },
        ),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Could not save this item.");
      toast(editing ? "Master data updated." : "Master data added.");
      startNew();
      await refreshMasterData(selectedType);
    } catch (error) {
      setQueryError(
        error instanceof Error ? error.message : "Could not save this item.",
      );
      toast("Could not save this item.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function remove(item: MasterItem, deactivate = false) {
    if (!canManage) return;
    try {
      const response = deactivate
        ? await fetch("/api/admin/master-data", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              type: selectedType,
              id: item.id,
              data: { ...item, isActive: false },
            }),
          })
        : await fetch("/api/admin/master-data", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ type: selectedType, id: item.id }),
          });
      const result = await response.json();
      if (!response.ok) {
        if (
          response.status === 409 &&
          /deactivate it instead/i.test(result.error || "")
        ) {
          setUsageError(result.error);
          toast("This item is still in use. Deactivate it instead.", "info");
        } else toast(result.error || "Could not remove this item.", "error");
        return;
      }
      toast(deactivate ? "Item deactivated." : "Item deleted.");
      setDialogItem(null);
      setUsageError("");
      await refreshMasterData(selectedType);
    } catch (error) {
      toast(
        error instanceof Error ? error.message : "Could not remove this item.",
        "error",
      );
    }
  }

  async function setActive(item: MasterItem, active: boolean) {
    if (!canManage) return;
    try {
      const response = await fetch("/api/admin/master-data", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: selectedType,
          id: item.id,
          data: {
            ...item,
            isActive: active,
            ...(selectedType === "sessions" &&
            active &&
            !data.items.some((candidate) => candidate.isCurrent)
              ? { isCurrent: true }
              : {}),
          },
        }),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Could not update status.");
      toast(active ? "Item activated." : "Item deactivated.");
      await refreshMasterData(selectedType);
    } catch (error) {
      toast(
        error instanceof Error ? error.message : "Could not update status.",
        "error",
      );
    }
  }

  function previewPaste() {
    const lines = bulkText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    const rows = lines.map((line) => {
      const values = line.split(/[\t,]/).map((value) => value.trim());
      return Object.fromEntries(
        config.fields
          .filter((field) => field.type !== "checkbox")
          .map((field, index) => [
            field.key,
            field.type === "number"
              ? Number(values[index])
              : field.type === "multiselect"
                ? (values[index] || "")
                    .split(/[;,|]/)
                    .map((id) => id.trim())
                    .filter(Boolean)
                : values[index] || "",
          ]),
      );
    });
    setBulkRows(rows);
    setBulkErrors(validateRows(rows, 1));
  }

  function validateRows(rows: Record<string, unknown>[], firstRow: number) {
    return rows.flatMap((row, index) =>
      config.fields.flatMap((field) => {
        const value = row[field.key];
        if (
          field.required &&
          (value === undefined ||
            value === null ||
            value === "" ||
            (Array.isArray(value) && !value.length))
        )
          return [`Row ${index + firstRow}: ${field.label} is required.`];
        if (
          field.type === "number" &&
          value !== undefined &&
          value !== "" &&
          !Number.isFinite(Number(value))
        )
          return [`Row ${index + firstRow}: ${field.label} must be a number.`];
        return [];
      }),
    );
  }

  async function readSheet(file: File) {
    try {
      const rows = (await readSpreadsheetRows(file)).map((row) => {
        const normalized = Object.fromEntries(
          Object.entries(row).map(([key, value]) => [
            key
              .trim()
              .replace(/\s+/g, "")
              .replace(/^[A-Z]/, (letter) => letter.toLocaleLowerCase()),
            value,
          ]),
        );
        for (const field of config.fields) {
          if (field.type === "number" && normalized[field.key] !== "")
            normalized[field.key] = Number(normalized[field.key]);
          const raw = normalized[field.key];
          if (field.type === "checkbox")
            normalized[field.key] =
              raw === true ||
              ["true", "yes", "1"].includes(
                String(raw).trim().toLocaleLowerCase(),
              );
          if (field.type === "multiselect" && typeof raw === "string")
            normalized[field.key] = raw
              .split(/[;,|]/)
              .map((id: string) => id.trim())
              .filter(Boolean);
        }
        return normalized;
      });
      setBulkRows(rows);
      setBulkErrors(validateRows(rows, 2));
    } catch (error) {
      toast(
        error instanceof Error ? error.message : "Could not read spreadsheet.",
        "error",
      );
    }
  }

  async function submitBulk() {
    if (!canManage) return;
    if (!bulkRows.length || bulkErrors.length) return;
    const items = bulkRows.map((row) => ({
      ...initialValue,
      ...row,
      isActive: true,
    }));
    const response = await fetch("/api/admin/master-data", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: selectedType, action: "bulk", items }),
    });
    const result = await response.json();
    if (!response.ok) {
      toast(result.error || "Bulk add failed.", "error");
      return;
    }
    const failedRows = (result.results || []).flatMap(
      (item: { ok: boolean; error?: string; name: string }, index: number) =>
        item.ok
          ? []
          : [
              `Row ${index + 1} (${item.name}): ${item.error || "Could not add item."}`,
            ],
    );
    const failed = failedRows.length;
    toast(
      `${items.length - failed} added${failed ? `, ${failed} need correction` : ""}.`,
      failed ? "info" : "success",
    );
    if (!failed) {
      setBulkRows([]);
      setBulkText("");
    }
    setBulkErrors(failedRows);
    await refreshMasterData(selectedType);
  }

  async function seedDefaults() {
    if (!canManage) return;
    const response = await fetch("/api/admin/master-data", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: selectedType, action: "seed-defaults" }),
    });
    const result = await response.json();
    if (!response.ok) {
      toast(result.error || "Could not seed master data defaults.", "error");
      return;
    }
    toast("Master data defaults checked and seeded where needed.");
    await refreshMasterData(selectedType);
  }

  return (
    <div className="space-y-5">
      {!initialType && (
        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="Master data types"
        >
          {configs
            .filter((item) => item.type !== "weekdays")
            .map((item) => (
              <button
                key={item.type}
                type="button"
                role="tab"
                aria-selected={selectedType === item.type}
                onClick={() => {
                  setSelectedType(item.type);
                  startNew();
                }}
                className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 ${selectedType === item.type ? "bg-orange-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-orange-50 hover:text-orange-700"}`}
              >
                {item.label}
              </button>
            ))}
          <div
            className="ml-1 border-l border-slate-200 pl-2"
            aria-label="Additional master data"
          >
            {([["weekdays", "Weekdays"]] as const).map(([type, label]) => (
              <button
                key={type}
                type="button"
                role="tab"
                aria-selected={selectedType === type}
                onClick={() => {
                  setSelectedType(type);
                  startNew();
                }}
                className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 ${selectedType === type ? "bg-orange-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-orange-50 hover:text-orange-700"}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {(isExamTypes ||
        isDesignations ||
        isDepartments ||
        isWeekdays ||
        isPeriodSlots) && (
        <header className="flex items-start gap-4 py-1">
          <span className="mt-1 h-14 w-1.5 rounded-full bg-orange-600" />
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#111b3b]">
              {isPeriodSlots
                ? "Period Slots Management"
                : isWeekdays
                  ? "Weekdays Management"
                  : isDesignations
                    ? "Designations Management"
                    : isDepartments
                      ? "Departments Management"
                      : "Exam Types Management"}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {isPeriodSlots
                ? "Create, edit and manage period slots (e.g., Period 1, Period 2, Break, etc.) with their time and order for timetables."
                : isWeekdays
                  ? "Create, edit and manage weekdays (Monday to Sunday) used for timetables, class routines and other academic modules."
                  : isDesignations
                    ? "Create, edit and manage staff designations (e.g., Principal, Vice-Principal, Teacher, Coordinator, etc.) used across the school website and HR modules."
                    : isDepartments
                      ? "Manage departments used to organize appointment hosts and public booking choices."
                      : "Create, edit and manage exam types (Half-Yearly, Annual, Unit Test, Pre-board, etc.) used across the academic modules."}
            </p>
          </div>
        </header>
      )}

      {(isExamTypes ||
        isDesignations ||
        isDepartments ||
        isWeekdays ||
        isPeriodSlots) && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            [
              isPeriodSlots
                ? "Total Period Slots"
                : isWeekdays
                  ? "Total Weekdays"
                  : isDesignations
                    ? "Total Designations"
                    : isDepartments
                      ? "Total Departments"
                      : "Total Exam Types",
              data.items.length,
              "border-orange-200 bg-orange-50/60",
              "text-orange-700",
            ],
            [
              "Active",
              data.items.filter((item) => item.isActive !== false).length,
              "border-emerald-200 bg-emerald-50/60",
              "text-emerald-700",
            ],
            [
              "Inactive",
              data.items.filter((item) => item.isActive === false).length,
              "border-amber-200 bg-amber-50/60",
              "text-amber-700",
            ],
            [
              "Next Display Order",
              Math.max(
                0,
                ...data.items.map((item) => Number(item.order) || 0),
              ) + 1,
              "border-purple-200 bg-purple-50/60",
              "text-purple-700",
            ],
          ].map(([label, value, tone, color]) => (
            <div
              key={String(label)}
              className={`rounded-xl border p-4 ${tone}`}
            >
              <p className="text-xs font-semibold text-slate-600">{label}</p>
              <p className={`mt-1 text-2xl font-extrabold ${color}`}>{value}</p>
            </div>
          ))}
        </div>
      )}
      {isClassGroups && (
        <div className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-4">
          {(
            [
              ["Total Class Groups", data.items.length, Stack],
              ["Total Classes", classOptions.items.length, Books],
              ["Total Subjects", subjectOptions.items.length, Books],
              [
                "Academic Session",
                sessionOptions.items.find((item) => item.isCurrent)?.name ||
                  "Not set",
                Books,
              ],
            ] as [string, string | number, typeof Books][]
          ).map(([label, value, Icon], index) => (
            <div
              key={label}
              className="flex items-center gap-3 border-r border-slate-100 px-3 last:border-0"
            >
              <span
                className={`grid h-12 w-12 place-items-center rounded-xl ${index === 0 ? "bg-purple-50 text-purple-700" : index === 1 ? "bg-sky-50 text-sky-700" : index === 2 ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700"}`}
              >
                <Icon size={25} weight="bold" />
              </span>
              <div>
                <p className="text-xs font-semibold text-slate-600">{label}</p>
                <p className="text-xl font-extrabold text-[#171a3a]">{value}</p>
              </div>
            </div>
          ))}
        </div>
      )}
      <div
        className={`grid items-start gap-4 ${isFocusedLayout ? "xl:grid-cols-[minmax(0,1.85fr)_minmax(360px,1fr)]" : "xl:grid-cols-[minmax(0,1fr)_minmax(300px,.65fr)]"}`}
      >
        <section
          className={`space-y-4 rounded-2xl border bg-white p-5 ${isFocusedLayout ? "border-orange-200 shadow-sm" : "border-slate-200"}`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-3">
                {isFocusedLayout && (
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-orange-50 text-orange-600">
                    <Stack size={27} weight="bold" />
                  </span>
                )}
                <div>
                  <h2 className="text-lg font-bold">
                    {isPeriodSlots
                      ? "Period Slots Directory"
                      : isWeekdays
                        ? "Weekdays Directory"
                        : isDesignations
                          ? "Designations Directory"
                          : isDepartments
                            ? "Departments Directory"
                            : isExamTypes
                              ? "Exam Types Directory"
                              : isSubjects
                                ? "Subjects Directory"
                                : isSessions
                                  ? "Academic Sessions Directory"
                                  : isSections
                                    ? "Sections Directory"
                                    : isStreams
                                      ? "Streams Management"
                                      : isClasses
                                        ? "Classes Directory"
                                        : isClassGroups
                                          ? "Class Groups"
                                          : config.label}
                  </h2>
                  <p className="text-sm text-slate-600">
                    {isPeriodSlots
                      ? "List of all period slots with time, order and status."
                      : isWeekdays
                        ? "List of all weekdays with short code, display order and status."
                        : isDesignations
                          ? "List of all designations with display order and status."
                          : isDepartments
                            ? "List of departments with display order and status."
                            : isExamTypes
                              ? "List of all exam types with display order and status."
                              : isSubjects
                                ? "Manage all subjects used in the school curriculum."
                                : isSessions
                                  ? "Manage all academic sessions, their duration, status and current session flag."
                                  : isSections
                                    ? "Create, edit and manage sections used to organize classes across the school."
                                    : isStreams
                                      ? "Create, edit and manage academic streams (e.g., Science, Commerce, Humanities) used in higher classes."
                                      : isClasses
                                        ? "Manage all classes, set available sections, display order and status."
                                        : isClassGroups
                                          ? "Manage class group categories (e.g., Primary, Middle, Secondary) used across the school website."
                                          : "Manage active options used across the school website."}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              {canManage && selectedType === "classGroups" && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void seedDefaults()}
                >
                  <ArrowClockwise size={17} className="mr-2" />
                  Seed School Defaults
                </Button>
              )}
              {canManage && isStreams && (
                <Button type="button" onClick={startNew}>
                  <Plus size={18} className="mr-2" />
                  Add Stream
                </Button>
              )}
              {canManage && isClasses && (
                <Button type="button" onClick={startNew}>
                  <Plus size={18} className="mr-2" />
                  Add Class
                </Button>
              )}
              {canManage && isSections && (
                <Button type="button" onClick={startNew}>
                  <Plus size={18} className="mr-2" />
                  Add Section
                </Button>
              )}
              {canManage && isSessions && (
                <Button type="button" onClick={startNew}>
                  <Plus size={18} className="mr-2" />
                  Add Session
                </Button>
              )}
              {canManage && isSubjects && (
                <Button type="button" onClick={startNew}>
                  <Plus size={18} className="mr-2" />
                  Add Subject
                </Button>
              )}
              {canManage && isExamTypes && (
                <Button type="button" onClick={startNew}>
                  <Plus size={18} className="mr-2" />
                  Add Exam Type
                </Button>
              )}
              {canManage && isDesignations && (
                <Button type="button" onClick={startNew}>
                  <Plus size={18} className="mr-2" />
                  Add Designation
                </Button>
              )}
              {canManage && isDepartments && (
                <Button type="button" onClick={startNew}>
                  <Plus size={18} className="mr-2" />
                  Add Department
                </Button>
              )}
              {canManage && isWeekdays && (
                <Button type="button" onClick={startNew}>
                  <Plus size={18} className="mr-2" />
                  Add Weekday
                </Button>
              )}
              {canManage && isPeriodSlots && (
                <Button type="button" onClick={startNew}>
                  <Plus size={18} className="mr-2" />
                  Add Period Slot
                </Button>
              )}
              {canManage &&
                !isStreams &&
                !isClasses &&
                !isSections &&
                !isSessions &&
                !isSubjects &&
                !isExamTypes &&
                !isDesignations &&
                !isDepartments &&
                !isWeekdays &&
                !isPeriodSlots && (
                  <Button type="button" onClick={startNew}>
                    <Plus size={18} className="mr-2" />
                    Add {config.label.replace(/s$/, "")}
                  </Button>
                )}
            </div>
          </div>
          <SearchInput
            label={`Search ${config.label.toLocaleLowerCase()}`}
            value={search}
            onChange={setSearch}
            placeholder={
              isPeriodSlots
                ? "Search period slots…"
                : isWeekdays
                  ? "Search weekdays…"
                  : isDesignations
                    ? "Search designations…"
                    : isDepartments
                      ? "Search departments…"
                      : isExamTypes
                        ? "Search exam types…"
                        : isSubjects
                          ? "Search subjects (e.g., Mathematics, Science)…"
                          : isSessions
                            ? "Search sessions (e.g., 2026-2027)…"
                            : isClasses
                              ? "Search classes (e.g., Class 1, Nursery)…"
                              : `Search ${config.label.toLocaleLowerCase()}…`
            }
          />
          {selectedType === "classGroups" && data.warning && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950"
            >
              <span>{data.warning}</span>
              <Button
                type="button"
                variant="outline"
                onClick={() => void data.refresh()}
              >
                Re-run seed
              </Button>
            </div>
          )}
          {selectedType === "classGroups" && data.seedReport && (
            <p
              role="status"
              className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-950"
            >
              {data.seedReport}
            </p>
          )}
          <ToastOnMessage message={data.error} variant="error" />
          <DataTable
            rows={filtered}
            columns={columns}
            loading={data.loading}
            emptyTitle={`No ${config.label.toLocaleLowerCase()} found`}
            emptyDescription="Add an item to make it available in connected forms and filters."
            actions={(item) =>
              canManage ? (
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => startEdit(item)}
                  >
                    Edit
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      void setActive(item, item.isActive === false)
                    }
                  >
                    {" "}
                    {item.isActive === false ? "Activate" : "Deactivate"}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setDialogItem(item);
                      setUsageError("");
                    }}
                  >
                    Delete
                  </Button>
                </div>
              ) : null
            }
          />
        </section>

        <div className="space-y-4">
          {canManage && (
            <form
              onSubmit={(event) => void save(event)}
              className={`space-y-4 rounded-2xl border bg-white p-5 ${isFocusedLayout ? "border-orange-200 shadow-sm" : "border-slate-200"}`}
            >
              <h2 className="text-lg font-bold">
                {isPeriodSlots
                  ? editing
                    ? "Edit Period Slot"
                    : "Add New Period Slot"
                  : isWeekdays
                    ? editing
                      ? "Edit Weekday"
                      : "Add New Weekday"
                    : isDepartments
                      ? editing
                        ? "Edit Department"
                        : "Add New Department"
                      : isDesignations
                        ? editing
                          ? "Edit Designation"
                          : "Add New Designation"
                        : isExamTypes
                          ? editing
                            ? "Edit Exam Type"
                            : "Add Exam Type"
                          : isSubjects
                            ? editing
                              ? "Edit Subject"
                              : "Add New Subject"
                            : isSessions
                              ? editing
                                ? "Edit Academic Session"
                                : "Add New Academic Session"
                              : isSections
                                ? editing
                                  ? "Edit Section"
                                  : "Add New Section"
                                : isClasses
                                  ? editing
                                    ? "Edit Class"
                                    : "Add New Class"
                                  : isStreams
                                    ? editing
                                      ? "Edit Stream"
                                      : "Add New Stream"
                                    : editing
                                      ? `Edit ${config.label.replace(/s$/, "")}`
                                      : `Add ${config.label.replace(/s$/, "")}`}
              </h2>
              {config.fields.map((field) =>
                field.type === "multiselect" ? (
                  <MasterSelect
                    key={field.key}
                    type={field.optionsType || "sections"}
                    label={field.label}
                    value={
                      Array.isArray(draft[field.key])
                        ? (draft[field.key] as string[])
                        : []
                    }
                    multiple
                    onChange={(value) => update(field.key, value)}
                  />
                ) : field.type === "checkbox" ? (
                  <FieldLabel
                    key={field.key}
                    className="flex items-center gap-2 text-sm font-medium"
                  >
                    <Checkbox
                      checked={Boolean(draft[field.key])}
                      onChange={(event) =>
                        update(field.key, event.target.checked)
                      }
                    />
                    {field.label}
                  </FieldLabel>
                ) : (
                  <FormField
                    key={field.key}
                    htmlFor={`master-${selectedType}-${field.key}`}
                    label={field.label}
                    required={field.required}
                  >
                    <input
                      required={field.required}
                      type={field.type || "text"}
                      id={`master-${selectedType}-${field.key}`}
                      min={field.type === "number" ? 0 : undefined}
                      value={String(draft[field.key] ?? "")}
                      onChange={(event) =>
                        update(
                          field.key,
                          field.type === "number"
                            ? Number(event.target.value)
                            : event.target.value,
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-normal"
                    />
                  </FormField>
                ),
              )}
              <ToastOnMessage message={queryError} variant="error" />
              <div className="flex gap-2">
                <Button type="submit" loading={saving}>
                  {isPeriodSlots
                    ? editing
                      ? "Save Changes"
                      : "Add Period Slot"
                    : isWeekdays
                      ? editing
                        ? "Save Changes"
                        : "Add Weekday"
                      : isDepartments
                        ? editing
                          ? "Save Changes"
                          : "Add Department"
                        : isDesignations
                          ? editing
                            ? "Save Changes"
                            : "Add Designation"
                          : isExamTypes
                            ? editing
                              ? "Save Changes"
                              : "Add Exam Type"
                            : isSubjects
                              ? editing
                                ? "Save Changes"
                                : "Add Subject"
                              : isSessions
                                ? editing
                                  ? "Save Changes"
                                  : "Add Session"
                                : isSections
                                  ? editing
                                    ? "Save Changes"
                                    : "Add Section"
                                  : isClasses
                                    ? editing
                                      ? "Save Changes"
                                      : "Add Class"
                                    : isStreams
                                      ? editing
                                        ? "Save Changes"
                                        : "Add Stream"
                                      : editing
                                        ? "Save changes"
                                        : "Add item"}
                </Button>
                {editing && (
                  <Button type="button" variant="outline" onClick={startNew}>
                    Cancel
                  </Button>
                )}
              </div>
            </form>
          )}

          {canManage && (
            <section
              className={`space-y-3 rounded-2xl border bg-white p-5 ${isFocusedLayout ? "border-orange-200 shadow-sm" : "border-slate-200"}`}
            >
              <div className="flex items-center gap-3">
                {isFocusedLayout && (
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-orange-50 text-orange-600">
                    <UploadSimple size={24} weight="bold" />
                  </span>
                )}
                <div>
                  <h2 className="text-lg font-bold">
                    {isPeriodSlots
                      ? "Bulk Add Period Slots"
                      : isWeekdays
                        ? "Bulk Add Weekdays"
                        : isDesignations
                          ? "Bulk Add Designations"
                          : isDepartments
                            ? "Bulk Add Departments"
                            : isExamTypes
                              ? "Bulk Add Exam Types"
                              : isSubjects
                                ? "Bulk Add Subjects"
                                : isSessions
                                  ? "Bulk Add Sessions"
                                  : isSections
                                    ? "Bulk Add Sections"
                                    : isClasses
                                      ? "Bulk Add Classes"
                                      : isStreams
                                        ? "Bulk Add Streams"
                                        : isClassGroups
                                          ? "Bulk Add / Update Class Groups"
                                          : "Bulk add preview"}
                  </h2>
                  {isFocusedLayout && (
                    <p className="text-xs text-slate-600">
                      {isPeriodSlots
                        ? "Add multiple period slots at once using a list or Excel/CSV file."
                        : isWeekdays
                          ? "Add multiple weekdays at once using a list or Excel/CSV file."
                          : isDesignations
                            ? "Add multiple designations at once using a list or Excel/CSV file."
                            : isDepartments
                              ? "Add multiple departments at once using a list or Excel/CSV file."
                              : isExamTypes
                                ? "Add multiple exam types at once using a list or Excel/CSV file."
                                : isSubjects
                                  ? "Add multiple subjects at once using paste data or an Excel/CSV file."
                                  : isSessions
                                    ? "Add multiple academic sessions at once using paste data or an Excel/CSV file."
                                    : isSections
                                      ? "Add multiple sections at once using paste data or an Excel/CSV file."
                                      : isClasses
                                        ? "Add multiple classes at once using paste data or an Excel/CSV file."
                                        : isStreams
                                          ? "Add multiple streams at once using paste data or an Excel/CSV file."
                                          : "Upload an Excel/CSV file or paste data to add multiple class groups."}
                    </p>
                  )}
                </div>
              </div>
              <p className="text-sm text-slate-600">
                Paste tab/comma-separated values in this tab’s field order, or
                upload an Excel/CSV file with field-name headers.
              </p>
              <textarea
                rows={4}
                value={bulkText}
                onChange={(event) => setBulkText(event.target.value)}
                className="w-full rounded-lg border border-slate-300 p-3 text-sm"
                placeholder={
                  isPeriodSlots
                    ? "Slot name, period number, start time, end time, display order (one per line)\ne.g. Period 1, 1, 08:00, 08:45, 1"
                    : isWeekdays
                      ? "Weekday, short code, display order (one per line)\ne.g. Monday, Mon, 1"
                      : isDesignations
                        ? "Designation, display order (one per line)\ne.g. Teacher, 5"
                        : isExamTypes
                          ? "Exam type, display order (one per line)\ne.g. Quarterly, 5"
                          : isSubjects
                            ? "Subject Name, Subject Code, Display Order"
                            : isSessions
                              ? "Session, Start Date, End Date, Display Order"
                              : isClasses
                                ? "Class Name, Sections, Display Order"
                                : isStreams
                                  ? "Stream Name, Display Order"
                                  : isSections
                                    ? "Section Name, Display Order"
                                    : "Name, code, order…"
                }
              />
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" onClick={previewPaste}>
                  Preview pasted rows
                </Button>
                <FieldLabel className="btn btn-outline inline-flex cursor-pointer items-center px-3 py-2 text-sm">
                  Upload Excel / CSV
                  <input
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    className="sr-only"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) void readSheet(file);
                    }}
                  />
                </FieldLabel>
              </div>
              {bulkRows.length > 0 && (
                <>
                  <p className="text-sm">
                    {bulkRows.length} rows · {bulkErrors.length} validation
                    errors
                  </p>
                  <ToastOnMessage
                    message={bulkErrors.join(" · ")}
                    title="Fix spreadsheet errors"
                    description="Correct the listed validation issues in the uploaded file, then upload it again."
                  />
                  <div className="max-h-48 overflow-auto rounded-lg border p-2 text-xs">
                    {bulkRows.slice(0, 20).map((row, index) => (
                      <p key={index}>
                        {index + 1}. {JSON.stringify(row)}
                      </p>
                    ))}
                  </div>
                  <Button
                    type="button"
                    disabled={bulkErrors.length > 0}
                    onClick={() => void submitBulk()}
                  >
                    Import valid rows
                  </Button>
                </>
              )}
            </section>
          )}
        </div>
      </div>

      <Dialog
        open={Boolean(dialogItem)}
        onClose={() => {
          setDialogItem(null);
          setUsageError("");
        }}
        title="Delete master data item"
      >
        <div className="space-y-4 p-5">
          <p className="text-sm text-slate-700">
            Delete <strong>{dialogItem?.name}</strong>? This cannot be undone.
          </p>
          <ToastOnMessage message={usageError} variant="error" />
          <div className="flex flex-wrap gap-2">
            {usageError ? (
              <Button
                type="button"
                onClick={() => dialogItem && void remove(dialogItem, true)}
              >
                Deactivate instead
              </Button>
            ) : (
              <Button
                type="button"
                variant="outline"
                onClick={() => dialogItem && void remove(dialogItem)}
              >
                Confirm delete
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setDialogItem(null);
                setUsageError("");
              }}
            >
              Cancel
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}

export function MasterDataManager({
  initialType,
  canManage = true,
}: {
  initialType?: MasterType | "roles";
  canManage?: boolean;
}) {
  if (initialType === "roles") return <RolesManager canManage={canManage} />;
  return (
    <CatalogMasterDataManager initialType={initialType} canManage={canManage} />
  );
}
