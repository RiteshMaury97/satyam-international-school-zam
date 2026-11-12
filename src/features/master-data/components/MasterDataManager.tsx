"use client";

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

type Field = {
  key: string;
  label: string;
  type?: "text" | "number" | "date" | "checkbox" | "multiselect";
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
      { key: "startTime", label: "Start time" },
      { key: "endTime", label: "End time" },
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

export function MasterDataManager({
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
  const config = configs.find((item) => item.type === selectedType)!;
  const data = useMasterData(selectedType, false);
  const sectionOptions = useMasterData("sections", false);
  const classOptions = useMasterData("classes", false);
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
                  .map((id) =>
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

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(300px,.65fr)]">
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold">{config.label}</h2>
              <p className="text-sm text-slate-600">
                Manage active options used across the school website.
              </p>
            </div>
            <div className="flex gap-2">
              {canManage && selectedType === "classGroups" && <Button type="button" variant="outline" onClick={() => void seedDefaults()}>Seed school defaults</Button>}
              {canManage && <Button type="button" onClick={startNew}>
                Add {config.label.replace(/s$/, "")}
              </Button>}
            </div>
          </div>
          <SearchInput
            label={`Search ${config.label.toLocaleLowerCase()}`}
            value={search}
            onChange={setSearch}
            placeholder={`Search ${config.label.toLocaleLowerCase()}…`}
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
          {data.error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-800"
            >
              {data.error}
            </p>
          )}
          <DataTable
            rows={filtered}
            columns={columns}
            loading={data.loading}
            emptyTitle={`No ${config.label.toLocaleLowerCase()} found`}
            emptyDescription="Add an item to make it available in connected forms and filters."
            actions={(item) => canManage ? (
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
                  onClick={() => void setActive(item, item.isActive === false)}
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
            ) : null}
          />
        </section>

        <div className="space-y-5">
          {canManage && <form
            onSubmit={(event) => void save(event)}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5"
          >
            <h2 className="text-lg font-bold">
              {editing
                ? `Edit ${config.label.replace(/s$/, "")}`
                : `Add ${config.label.replace(/s$/, "")}`}
            </h2>
            {config.fields.map((field) =>
              field.type === "multiselect" ? (
                <MasterSelect
                  key={field.key}
                  type="sections"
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
                <label
                  key={field.key}
                  className="flex items-center gap-2 text-sm font-medium"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(draft[field.key])}
                    onChange={(event) =>
                      update(field.key, event.target.checked)
                    }
                  />
                  {field.label}
                </label>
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
            {queryError && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 p-3 text-sm text-red-800"
              >
                {queryError}
              </p>
            )}
            <div className="flex gap-2">
              <Button type="submit" loading={saving}>
                {editing ? "Save changes" : "Add item"}
              </Button>
              {editing && (
                <Button type="button" variant="outline" onClick={startNew}>
                  Cancel
                </Button>
              )}
            </div>
          </form>}

          {canManage && <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-lg font-bold">Bulk add preview</h2>
            <p className="text-sm text-slate-600">
              Paste tab/comma-separated values in this tab’s field order, or
              upload an Excel/CSV file with field-name headers.
            </p>
            <textarea
              rows={4}
              value={bulkText}
              onChange={(event) => setBulkText(event.target.value)}
              className="w-full rounded-lg border border-slate-300 p-3 text-sm"
              placeholder="Name, code, order…"
            />
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" onClick={previewPaste}>
                Preview pasted rows
              </Button>
              <label className="btn btn-outline inline-flex cursor-pointer items-center px-3 py-2 text-sm">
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
              </label>
            </div>
            {bulkRows.length > 0 && (
              <>
                <p className="text-sm">
                  {bulkRows.length} rows · {bulkErrors.length} validation errors
                </p>
                {bulkErrors.map((error) => (
                  <p key={error} className="text-xs text-red-700">
                    {error}
                  </p>
                ))}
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
          </section>}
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
          {usageError && (
            <p
              role="alert"
              className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900"
            >
              {usageError}
            </p>
          )}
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
