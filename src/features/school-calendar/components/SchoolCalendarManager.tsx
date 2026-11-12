"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CaretLeft,
  CaretRight,
  Plus,
  WarningCircle,
} from "@phosphor-icons/react";
import { Button } from "@/components/shared/ui/Button";
import { Dialog } from "@/components/shared/ui/Dialog";
import { FormField } from "@/components/shared/form/FormField";
import { SearchInput } from "@/components/shared/form/SearchInput";
import { FilterBar } from "@/components/shared/form/FilterBar";
import { FilterSelect } from "@/components/shared/form/FilterSelect";
import {
  DataTable,
  type DataTableColumn,
} from "@/components/shared/ui/DataTable/DataTable";
import { StatusBadge } from "@/components/shared/ui/StatusBadge";
import { useToast } from "@/components/shared/ui/Toast/ToastProvider";
import { MasterSelect } from "@/features/master-data/components/MasterSelect";
import {
  useCurrentSession,
  useSessions,
} from "@/features/master-data/hooks/useMasterData";
import {
  CALENDAR_EVENT_TYPE_OPTIONS,
  type CalendarEventType,
} from "@/features/school-calendar/calendar-config";
import {
  CalendarGrid,
  EventBadge,
} from "@/features/school-calendar/components/CalendarGrid";
import {
  isDuplicateCalendarEvent,
  rangesOverlap,
  todayInAsiaKolkata,
  type CalendarEvent,
} from "@/features/school-calendar/calendar-utils";

type Draft = {
  title: string;
  description: string;
  type: CalendarEventType;
  startDate: string;
  endDate: string;
  singleDay: boolean;
  isAllDay: boolean;
  startTime: string;
  endTime: string;
  sessionId: string;
  classIds: string[];
  isPublished: boolean;
  isActive: boolean;
};
const blankDraft = (date: string, sessionId: string): Draft => ({
  title: "",
  description: "",
  type: "event",
  startDate: date,
  endDate: date,
  singleDay: true,
  isAllDay: true,
  startTime: "",
  endTime: "",
  sessionId,
  classIds: [],
  isPublished: false,
  isActive: true,
});
const statusOptions = [
  { value: "published", label: "Published" },
  { value: "draft", label: "Draft" },
  { value: "inactive", label: "Inactive" },
];
const dateLabel = (date: string) => {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
};

export function SchoolCalendarManager({
  canCreate = true,
  canEdit = true,
  canDelete = true,
  canPublish = true,
}: {
  canCreate?: boolean;
  canEdit?: boolean;
  canDelete?: boolean;
  canPublish?: boolean;
}) {
  const { toast } = useToast();
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [sessionFilter, setSessionFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [monthFilter, setMonthFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);
  const [editingId, setEditingId] = useState("");
  const [draft, setDraft] = useState<Draft>(
    blankDraft(todayInAsiaKolkata(), ""),
  );
  const [saving, setSaving] = useState(false);
  const [previewMonth, setPreviewMonth] = useState(() => {
    const today = todayInAsiaKolkata();
    return today.slice(0, 7);
  });
  const [previewSelectedDate, setPreviewSelectedDate] = useState("");
  const sessions = useSessions();
  const currentSession = useCurrentSession();

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/school-calendar", {
        cache: "no-store",
      });
      const body = await response.json();
      if (!response.ok)
        throw new Error(body.error || "School calendar could not be loaded.");
      setEvents(body.items || []);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "School calendar could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  useEffect(() => {
    if (!draft.sessionId && (currentSession.item || sessions.items[0]))
      setDraft((value) => ({
        ...value,
        sessionId: (currentSession.item || sessions.items[0]).id,
      }));
  }, [currentSession.item, sessions.items, draft.sessionId]);

  const filteredEvents = useMemo(
    () =>
      events.filter((event) => {
        const matchesQuery =
          !query ||
          `${event.title} ${event.description} ${event.type} ${event.sessionName}`
            .toLowerCase()
            .includes(query.toLowerCase());
        const matchesSession =
          sessionFilter === "all" || event.sessionId === sessionFilter;
        const matchesType = typeFilter === "all" || event.type === typeFilter;
        const matchesMonth =
          monthFilter === "all" || event.startDate.slice(0, 7) === monthFilter;
        const matchesStatus =
          statusFilter === "all" ||
          (statusFilter === "published"
            ? event.isPublished && event.isActive
            : statusFilter === "draft"
              ? !event.isPublished && event.isActive
              : !event.isActive);
        return (
          matchesQuery &&
          matchesSession &&
          matchesType &&
          matchesMonth &&
          matchesStatus
        );
      }),
    [events, query, sessionFilter, typeFilter, monthFilter, statusFilter],
  );

  const previewEvents = events.filter(
    (event) =>
      event.sessionId ===
        (sessionFilter === "all"
          ? currentSession.item?.id || ""
          : sessionFilter) && event.isActive,
  );
  const [year, month] = previewMonth.split("-").map(Number);
  const monthChoices = [
    ...new Set(events.map((event) => event.startDate.slice(0, 7))),
  ].sort();
  const holidayOptions = useMemo(
    () => events.filter((event) => event.type === "holiday" && event.isActive),
    [events],
  );

  function openNew(date = todayInAsiaKolkata()) {
    if (!canCreate) return;
    setEditingId("");
    setDraft({
      ...blankDraft(
        date,
        currentSession.item?.id || sessions.items[0]?.id || "",
      ),
      endDate: date,
    });
    setDialogOpen(true);
  }
  function openEdit(event: CalendarEvent) {
    if (!canEdit) return;
    setEditingId(event.id);
    setDraft({
      title: event.title,
      description: event.description,
      type: event.type,
      startDate: event.startDate,
      endDate: event.endDate,
      singleDay: event.startDate === event.endDate,
      isAllDay: event.isAllDay,
      startTime: event.startTime,
      endTime: event.endTime,
      sessionId: event.sessionId,
      classIds: event.classIds,
      isPublished: event.isPublished,
      isActive: event.isActive,
    });
    setDialogOpen(true);
  }
  function updateDraft<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((old) => ({
      ...old,
      [key]: value,
      ...(key === "startDate" && old.singleDay
        ? { endDate: value as string }
        : {}),
    }));
  }

  const duplicate = events.some(
    (event) =>
      event.id !== editingId &&
      isDuplicateCalendarEvent(
        {
          ...draft,
          endDate: draft.singleDay ? draft.startDate : draft.endDate,
        },
        [event],
      ),
  );
  const overlappingHoliday =
    !editingId &&
    holidayOptions.some(
      (event) =>
        event.sessionId === draft.sessionId &&
        rangesOverlap(
          draft.startDate,
          draft.singleDay ? draft.startDate : draft.endDate,
          event.startDate,
          event.endDate,
        ),
    );

  async function saveEvent(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (editingId ? !canEdit : !canCreate) return;
    if (duplicate) {
      toast(
        "An event with this title and date range already exists in this session.",
        "error",
      );
      return;
    }
    setSaving(true);
    try {
      const { singleDay, ...eventFields } = draft;
      eventFields.isPublished = canPublish
        ? draft.isPublished
        : Boolean(editingId && draft.isPublished);
      const response = await fetch("/api/admin/school-calendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...eventFields,
          endDate: singleDay ? draft.startDate : draft.endDate,
          id: editingId || undefined,
        }),
      });
      const body = await response.json();
      if (!response.ok)
        throw new Error(body.error || "Calendar event could not be saved.");
      toast(
        editingId ? "Calendar event updated." : "Calendar event created.",
        "success",
      );
      setDialogOpen(false);
      await load();
    } catch (cause) {
      toast(
        cause instanceof Error
          ? cause.message
          : "Calendar event could not be saved.",
        "error",
      );
    } finally {
      setSaving(false);
    }
  }

  async function runBulk(action: "delete" | "publish" | "unpublish") {
    if (action === "delete" ? !canDelete : !canPublish) return;
    if (!selectedIds.length) return;
    const response = await fetch("/api/admin/school-calendar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, ids: selectedIds }),
    });
    const body = await response.json();
    if (!response.ok) {
      toast(body.error || "Calendar action failed.", "error");
      return;
    }
    toast(
      `Selected events ${action === "delete" ? "deleted" : `${action}ed`}.`,
      "success",
    );
    setSelectedIds([]);
    await load();
  }

  async function toggleEvent(
    event: CalendarEvent,
    patch: Partial<CalendarEvent>,
  ) {
    if (Object.hasOwn(patch, "isPublished") ? !canPublish : !canEdit) return;
    const response = await fetch("/api/admin/school-calendar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: event.id,
        title: event.title,
        description: event.description,
        type: event.type,
        startDate: event.startDate,
        endDate: event.endDate,
        isAllDay: event.isAllDay,
        startTime: event.startTime,
        endTime: event.endTime,
        sessionId: event.sessionId,
        classIds: event.classIds,
        isPublished: patch.isPublished ?? event.isPublished,
        isActive: patch.isActive ?? event.isActive,
      }),
    });
    const body = await response.json();
    if (!response.ok)
      toast(body.error || "Calendar event could not be updated.", "error");
    else {
      toast("Calendar event updated.", "success");
      await load();
    }
  }

  const columns: DataTableColumn<CalendarEvent>[] = [
    {
      key: "select",
      label: "Select",
      render: (event) => (
        <input
          aria-label={`Select ${event.title}`}
          type="checkbox"
          checked={selectedIds.includes(event.id)}
          onChange={(e) =>
            setSelectedIds((ids) =>
              e.target.checked
                ? [...ids, event.id]
                : ids.filter((id) => id !== event.id),
            )
          }
        />
      ),
    },
    {
      key: "title",
      label: "Event",
      render: (event) => (
        <div>
          <p className="font-semibold">{event.title}</p>
          <EventBadge type={event.type} compact />
        </div>
      ),
    },
    {
      key: "date",
      label: "Date",
      render: (event) => (
        <span>
          {dateLabel(event.startDate)}
          {event.endDate !== event.startDate
            ? ` – ${dateLabel(event.endDate)}`
            : ""}
        </span>
      ),
    },
    {
      key: "session",
      label: "Session",
      render: (event) => (
        <span>
          {event.sessionName || "Legacy / unassigned"}
          {event.legacySessionText && (
            <small className="block text-slate-500">
              {event.legacySessionText}
            </small>
          )}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (event) => (
        <StatusBadge
          tone={
            !event.isActive
              ? "inactive"
              : event.isPublished
                ? "success"
                : "warning"
          }
        >
          {!event.isActive
            ? "Inactive"
            : event.isPublished
              ? "Published"
              : "Draft"}
        </StatusBadge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">School Calendar</h2>
          <p className="mt-1 text-sm text-slate-600">
            Manage school events and holidays. Published, active events appear
            on the public calendar.
          </p>
        </div>
        {canCreate && (
          <Button type="button" onClick={() => openNew()}>
            <Plus size={18} className="mr-1 inline" />
            Add event
          </Button>
        )}
      </header>
      {error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-800"
        >
          {error}
        </p>
      )}

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(320px,.75fr)]">
        <div className="space-y-3">
          <h3 className="font-semibold">Events and holidays</h3>
          <SearchInput
            label="Search calendar events"
            value={query}
            onChange={setQuery}
            placeholder="Search title, description, session..."
          />
          <FilterBar className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <FilterSelect
              label="Session"
              value={sessionFilter}
              onChange={setSessionFilter}
              options={sessions.items.map((s) => ({
                value: s.id,
                label: s.name,
              }))}
            />
            <FilterSelect
              label="Type"
              value={typeFilter}
              onChange={setTypeFilter}
              options={CALENDAR_EVENT_TYPE_OPTIONS}
            />
            <FilterSelect
              label="Month"
              value={monthFilter}
              onChange={setMonthFilter}
              options={monthChoices.map((value) => ({
                value,
                label: new Date(`${value}-01T00:00:00Z`).toLocaleDateString(
                  "en",
                  { month: "long", year: "numeric", timeZone: "UTC" },
                ),
              }))}
            />
            <FilterSelect
              label="Status"
              value={statusFilter}
              onChange={setStatusFilter}
              options={statusOptions}
            />
          </FilterBar>
          {selectedIds.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 rounded-lg bg-blue-50 p-3 text-sm">
              <span className="mr-2">{selectedIds.length} selected</span>
              {canPublish && (
                <Button
                  size="sm"
                  type="button"
                  onClick={() => void runBulk("publish")}
                >
                  Publish
                </Button>
              )}
              {canPublish && (
                <Button
                  size="sm"
                  variant="outline"
                  type="button"
                  onClick={() => void runBulk("unpublish")}
                >
                  Unpublish
                </Button>
              )}
              {canDelete && (
                <Button
                  size="sm"
                  variant="outline"
                  type="button"
                  onClick={() => setConfirmBulkDelete(true)}
                >
                  Delete
                </Button>
              )}
            </div>
          )}
          <DataTable
            rows={filteredEvents}
            columns={columns}
            loading={loading}
            emptyTitle="No calendar events"
            emptyDescription="Add an event or change the filters."
            actions={(event) => (
              <div className="flex flex-wrap gap-2">
                {canEdit && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => openEdit(event)}
                  >
                    Edit
                  </Button>
                )}
                {canPublish && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      void toggleEvent(event, {
                        isPublished: !event.isPublished,
                      })
                    }
                  >
                    {event.isPublished ? "Unpublish" : "Publish"}
                  </Button>
                )}
                {canEdit && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      void toggleEvent(event, { isActive: !event.isActive })
                    }
                  >
                    {event.isActive ? "Deactivate" : "Activate"}
                  </Button>
                )}
              </div>
            )}
          />
        </div>

        <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-semibold">Month preview</h3>
            <div className="flex gap-1">
              <Button
                type="button"
                size="sm"
                variant="outline"
                aria-label="Previous month"
                onClick={() =>
                  setPreviewMonth((value) => {
                    const [y, m] = value.split("-").map(Number);
                    const d = new Date(Date.UTC(y, m - 2, 1));
                    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
                  })
                }
              >
                <CaretLeft size={16} />
              </Button>
              <input
                aria-label="Preview month"
                type="month"
                value={previewMonth}
                onChange={(e) => setPreviewMonth(e.target.value)}
                className="rounded-lg border px-2 text-sm"
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                aria-label="Next month"
                onClick={() =>
                  setPreviewMonth((value) => {
                    const [y, m] = value.split("-").map(Number);
                    const d = new Date(Date.UTC(y, m, 1));
                    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
                  })
                }
              >
                <CaretRight size={16} />
              </Button>
            </div>
          </div>
          <CalendarGrid
            year={year}
            monthIndex={month - 1}
            events={previewEvents}
            today={todayInAsiaKolkata()}
            selectedDate={previewSelectedDate}
            onSelectDate={(date) => {
              setPreviewSelectedDate(date);
              if (canCreate) openNew(date);
            }}
          />
          <p className="text-xs text-slate-500">
            Select a date to add an event. Preview shows the selected session’s
            active events.
          </p>
        </section>
      </section>

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title={editingId ? "Edit calendar event" : "Add calendar event"}
        size="lg"
      >
        <form
          onSubmit={saveEvent}
          className="max-h-[calc(94vh-5rem)] space-y-4 overflow-y-auto p-5"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Title" htmlFor="event-title" required>
              <input
                id="event-title"
                maxLength={200}
                required
                value={draft.title}
                onChange={(e) => updateDraft("title", e.target.value)}
                className="mt-1 w-full rounded-lg border px-3 py-2"
              />
            </FormField>
            <FormField label="Type" htmlFor="event-type" required>
              <select
                id="event-type"
                value={draft.type}
                onChange={(e) =>
                  updateDraft("type", e.target.value as CalendarEventType)
                }
                className="mt-1 w-full rounded-lg border px-3 py-2"
              >
                {CALENDAR_EVENT_TYPE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Start date" htmlFor="event-start" required>
              <input
                id="event-start"
                type="date"
                required
                value={draft.startDate}
                onChange={(e) => updateDraft("startDate", e.target.value)}
                className="mt-1 w-full rounded-lg border px-3 py-2"
              />
            </FormField>
            <label className="flex items-center gap-2 self-end pb-3 text-sm">
              <input
                type="checkbox"
                checked={draft.singleDay}
                onChange={(e) => updateDraft("singleDay", e.target.checked)}
              />
              Single day event
            </label>
            {!draft.singleDay && (
              <FormField label="End date" htmlFor="event-end" required>
                <input
                  id="event-end"
                  type="date"
                  min={draft.startDate}
                  required
                  value={draft.endDate}
                  onChange={(e) => updateDraft("endDate", e.target.value)}
                  className="mt-1 w-full rounded-lg border px-3 py-2"
                />
              </FormField>
            )}
            <MasterSelect
              type="sessions"
              label="Session"
              value={draft.sessionId}
              required
              onChange={(value) =>
                updateDraft(
                  "sessionId",
                  Array.isArray(value) ? value[0] || "" : value,
                )
              }
            />
            <div className="sm:col-span-2">
              <MasterSelect
                type="classes"
                label="Applicable classes (empty means whole school)"
                value={draft.classIds}
                multiple
                onChange={(value) =>
                  updateDraft(
                    "classIds",
                    Array.isArray(value) ? value : [value],
                  )
                }
              />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={draft.isAllDay}
                onChange={(e) => updateDraft("isAllDay", e.target.checked)}
              />
              All-day event
            </label>
            {!draft.isAllDay && (
              <div className="grid grid-cols-2 gap-3">
                <FormField
                  label="Start time"
                  htmlFor="event-start-time"
                  required
                >
                  <input
                    id="event-start-time"
                    type="time"
                    required
                    value={draft.startTime}
                    onChange={(e) => updateDraft("startTime", e.target.value)}
                    className="mt-1 w-full rounded-lg border px-3 py-2"
                  />
                </FormField>
                <FormField label="End time" htmlFor="event-end-time" required>
                  <input
                    id="event-end-time"
                    type="time"
                    required
                    value={draft.endTime}
                    onChange={(e) => updateDraft("endTime", e.target.value)}
                    className="mt-1 w-full rounded-lg border px-3 py-2"
                  />
                </FormField>
              </div>
            )}
            <label className="flex items-center gap-2 text-sm">
              {canPublish && (
                <input
                  type="checkbox"
                  checked={draft.isPublished}
                  onChange={(e) => updateDraft("isPublished", e.target.checked)}
                />
              )}
              {canPublish ? "Published" : "Publication state unchanged"}
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={draft.isActive}
                onChange={(e) => updateDraft("isActive", e.target.checked)}
              />
              Active
            </label>
            <FormField
              label="Description"
              htmlFor="event-description"
              className="sm:col-span-2"
            >
              <textarea
                id="event-description"
                rows={4}
                maxLength={2000}
                value={draft.description}
                onChange={(e) => updateDraft("description", e.target.value)}
                className="mt-1 w-full rounded-lg border px-3 py-2"
              />
            </FormField>
          </div>
          {duplicate && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-800"
            >
              This event duplicates another event in the same session.
            </p>
          )}
          {overlappingHoliday && (
            <p
              role="status"
              className="flex items-center gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-900"
            >
              <WarningCircle size={18} />
              This event overlaps an existing holiday.
            </p>
          )}
          <div className="flex justify-end gap-2 border-t pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDialogOpen(false)}
            >
              Cancel
            </Button>
            {(editingId ? canEdit : canCreate) && (
              <Button type="submit" loading={saving} disabled={duplicate}>
                {editingId ? "Save changes" : "Create event"}
              </Button>
            )}
          </div>
        </form>
      </Dialog>
      <Dialog
        open={confirmBulkDelete}
        onClose={() => setConfirmBulkDelete(false)}
        title="Delete calendar events"
        size="sm"
      >
        <div className="space-y-4 p-5">
          <p>
            Delete {selectedIds.length} selected event(s)? This action cannot be
            undone.
          </p>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmBulkDelete(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={!canDelete}
              onClick={() => {
                setConfirmBulkDelete(false);
                void runBulk("delete");
              }}
            >
              Delete
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
