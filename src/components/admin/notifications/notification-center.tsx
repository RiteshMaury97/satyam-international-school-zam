"use client";
import { ToastOnMessage } from "@/components/shared/ui/Toast/ToastProvider";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/shared/ui/Select";
import { Checkbox } from "@/components/shared/ui/Checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/shared/ui/RadioGroup";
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
import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { NOTIFICATION_TYPES } from "@/lib/notifications/registry";
import { Can } from "@/components/admin/can";
import { formatSchoolDate, formatSchoolDateTime } from "@/lib/format/date";

type Item = {
  id: string;
  type: string;
  title: string;
  body: string;
  href: string;
  severity: string;
  readAt: string | null;
  archivedAt: string | null;
  createdAt?: string | { _seconds?: number } | null;
};

type BroadcastItem = {
  id: string;
  title: string;
  message: string;
  category: string;
  recipientCount: number;
  status: string;
  sentAt?: string | { _seconds?: number } | null;
};

function createdDate(value: Item["createdAt"]) {
  const date =
    typeof value === "string"
      ? new Date(value)
      : value && typeof value._seconds === "number"
        ? new Date(value._seconds * 1000)
        : null;
  return date && !Number.isNaN(date.getTime()) ? formatSchoolDate(date) : "—";
}

function formatBroadcastDate(value: BroadcastItem["sentAt"]) {
  const date =
    typeof value === "string"
      ? new Date(value)
      : value && typeof value._seconds === "number"
        ? new Date(value._seconds * 1000)
        : null;
  return date && !Number.isNaN(date.getTime())
    ? formatSchoolDateTime(date)
    : "—";
}

function notificationCategory(type: string) {
  const prefix = type.split(".")[0];
  const categories: Record<string, string> = {
    admission: "Admissions",
    enquiry: "Enquiry",
    complaint: "Complaints",
    work_item: "Work / Tasks",
    privacy: "Privacy / DPD",
    career: "Careers",
    booking: "Appointments",
    cbse: "Academics",
    academic: "Academics",
    staff: "HR",
    timetable: "Timetable",
    school: "General",
    calendar: "Events",
    social: "Content",
    role: "Security",
    user: "Security",
    auth: "Security",
    session: "Security",
    settings: "System",
    system: "System",
    upload: "System",
    broadcast: "Announcements",
  };
  return categories[prefix] || "General";
}

const notificationDescriptions: Record<string, string> = {
  "admission.submitted":
    "Sent when a new admission enquiry is submitted through the website or portal.",
  "admission.status_changed":
    "Sent when an admission application status is updated.",
  "enquiry.submitted":
    "Sent when a new contact enquiry is received from the website.",
  "complaint.parent_submitted": "Sent when a parent submits a new complaint.",
  "complaint.student_submitted": "Sent when a student submits a new complaint.",
  "complaint.assigned":
    "Sent when a complaint is assigned to a staff member for action.",
  "work_item.assigned": "Sent when a work item or task is assigned to a user.",
  "complaint.escalated":
    "Sent when a complaint is escalated to a higher authority.",
  "complaint.resolved":
    "Sent when a complaint is marked as resolved or closed.",
  "complaint.unattended":
    "Reminds staff when a complaint has been waiting for attention.",
  "career.application_submitted":
    "Sent when a new job or career application is submitted.",
  "booking.requested":
    "Sent when a visitor requests an appointment with a school authority.",
  "booking.status_changed":
    "Sent when an appointment is confirmed, declined, rescheduled, cancelled or completed.",
  "booking.assigned": "Sent when an appointment is assigned to a meeting host.",
  "booking.cancelled_by_requester":
    "Sent when a requester cancels an appointment.",
  "booking.reminder": "Sent before an upcoming appointment.",
  "school.notice_published":
    "Sent when a new notice, circular, or event is published.",
};

const categoryForPreference = (type: string) => {
  const category = notificationCategory(type);
  return category === "Enquiry" ? "Enquiries" : category;
};

export function NotificationCenter({
  mode = "list",
}: {
  mode?: "list" | "preferences" | "settings" | "broadcast";
}) {
  const [items, setItems] = useState<Item[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [state, setState] = useState("all");
  const [type, setType] = useState("");
  const [prefs, setPrefs] = useState<Record<string, boolean>>({});
  const [settings, setSettings] = useState<
    Record<string, { roles?: Record<string, boolean>; enabled?: boolean }>
  >({});
  const [roles, setRoles] = useState<{ id: string; name: string }[]>([]);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [settingsSearch, setSettingsSearch] = useState("");
  const [settingsCategory, setSettingsCategory] = useState("all");
  const [settingsStatus, setSettingsStatus] = useState("all");
  const [showBulkUpdate, setShowBulkUpdate] = useState(false);
  const [showDisableConfirm, setShowDisableConfirm] = useState(false);
  const [broadcastTitle, setBroadcastTitle] = useState("");
  const [broadcastMessage, setBroadcastMessage] = useState("");
  const [broadcastCategory, setBroadcastCategory] = useState(
    "General Announcement",
  );
  const [broadcasts, setBroadcasts] = useState<BroadcastItem[]>([]);
  const [showAllBroadcasts, setShowAllBroadcasts] = useState(false);
  const load = useCallback(
    async (next = false) => {
      const params = new URLSearchParams({
        state: state === "read" ? "all" : state,
        limit: "50",
      });
      if (type) params.set("type", type);
      if (next && cursor) params.set("cursor", cursor);
      const response = await fetch(`/api/admin/notifications?${params}`);
      if (!response.ok) return;
      const data = await response.json();
      setItems((current) => (next ? [...current, ...data.items] : data.items));
      setCursor(data.nextCursor);
    },
    [state, type, cursor],
  );
  const loadBroadcasts = useCallback(async () => {
    const response = await fetch("/api/admin/notifications/broadcasts");
    if (!response.ok) return;
    const data = await response.json();
    setBroadcasts(data.broadcasts || []);
  }, []);
  useEffect(() => {
    if (mode === "list") {
      setItems([]);
      setCursor(null);
      void load(false);
    }
  }, [mode, state, type]);
  useEffect(() => {
    if (mode === "preferences")
      void fetch("/api/admin/notifications/preferences")
        .then((r) => r.json())
        .then((d) => setPrefs(d.prefs || {}));
    if (mode === "settings")
      void fetch("/api/admin/notifications/settings")
        .then((r) => r.json())
        .then((d) => {
          setSettings(d.settings || {});
          setRoles(d.roles || []);
        });
    if (mode === "broadcast") void loadBroadcasts();
  }, [mode, loadBroadcasts]);
  const act = async (id: string, action: string) => {
    await fetch(`/api/admin/notifications/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    await load(false);
  };
  if (mode === "preferences") {
    const entries = Object.entries(NOTIFICATION_TYPES);
    const optionalEntries = entries.filter(([, item]) => !item.mandatory);
    const enabledCount = entries.filter(
      ([key, item]) => item.mandatory || prefs[key] !== false,
    ).length;
    const mandatoryCount = entries.filter(([, item]) => item.mandatory).length;
    const categories = [
      ...new Set(entries.map(([key]) => categoryForPreference(key))),
    ];
    const filteredEntries = entries.filter(
      ([key, item]) =>
        `${item.trigger} ${key} ${categoryForPreference(key)}`
          .toLowerCase()
          .includes(search.toLowerCase()) &&
        (settingsCategory === "all" ||
          categoryForPreference(key) === settingsCategory),
    );
    const allOptionalEnabled = optionalEntries.every(
      ([key]) => prefs[key] !== false,
    );
    const setOptionalPreferences = (enabled: boolean) => {
      setPrefs((current) => ({
        ...current,
        ...Object.fromEntries(optionalEntries.map(([key]) => [key, enabled])),
      }));
      setMessage("Changes are not saved yet.");
    };
    const savePreferences = async () => {
      setMessage("Saving preferences…");
      const response = await fetch("/api/admin/notifications/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prefs }),
      });
      setMessage(
        response.ok
          ? "Preferences saved."
          : "Could not save preferences. Please try again.",
      );
    };
    return (
      <section className="space-y-5 text-[#111b3b]">
        <header className="flex items-start gap-4 py-1">
          <span className="mt-1 h-14 w-1.5 rounded-full bg-orange-600" />
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">
              Notification Preferences
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Choose which event notifications you receive in your administrator
              account. Mandatory notification types cannot be disabled.
            </p>
          </div>
        </header>

        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {[
            [
              "Total Events",
              entries.length,
              "border-orange-200 bg-orange-50/70",
              "text-orange-700",
            ],
            [
              "Enabled",
              enabledCount,
              "border-emerald-200 bg-emerald-50/70",
              "text-emerald-700",
            ],
            [
              "Disabled",
              entries.length - enabledCount,
              "border-amber-200 bg-amber-50/70",
              "text-amber-700",
            ],
            [
              "Mandatory",
              mandatoryCount,
              "border-violet-200 bg-violet-50/70",
              "text-violet-700",
            ],
          ].map(([label, value, tone, color]) => (
            <div
              key={String(label)}
              className={`rounded-2xl border p-4 ${tone}`}
            >
              <p className="text-sm font-semibold text-slate-600">{label}</p>
              <p className={`mt-1 text-3xl font-extrabold ${color}`}>{value}</p>
            </div>
          ))}
        </div>

        <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(320px,.9fr)]">
          <section className="overflow-hidden rounded-2xl border border-orange-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-orange-100 bg-orange-50/40 p-4">
              <div>
                <h2 className="text-lg font-extrabold">
                  Event Notification Preferences
                </h2>
                <p className="text-sm text-slate-600">
                  Enable or disable notifications for specific events and
                  activities.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <SearchInput
                  label="Search notifications"
                  value={search}
                  onChange={setSearch}
                  placeholder="Search notifications…"
                  debounceMs={0}
                  className="min-w-[220px]"
                />
                <Select
                  aria-label="Filter by category"
                  value={settingsCategory}
                  onChange={(event) => setSettingsCategory(event.target.value)}
                  className="min-h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm"
                >
                  <option value="all">All Categories</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <Table className="w-full min-w-[800px] table-fixed text-left text-sm">
                <TableHeader className="bg-orange-50 text-xs font-bold uppercase text-slate-700">
                  <TableRow>
                    <TableHead className="w-12 px-3 py-3">#</TableHead>
                    <TableHead className="w-[245px] px-3 py-3">
                      Notification Event
                    </TableHead>
                    <TableHead className="w-32 px-3 py-3">Category</TableHead>
                    <TableHead className="px-3 py-3">Description</TableHead>
                    <TableHead className="w-40 px-3 py-3">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-slate-100">
                  {filteredEntries.map(([key, item], index) => {
                    const enabled = item.mandatory || prefs[key] !== false;
                    return (
                      <TableRow
                        key={key}
                        className="odd:bg-white even:bg-slate-50/50 hover:bg-orange-50/40"
                      >
                        <TableCell className="px-3 py-3 font-semibold text-slate-600">
                          {index + 1}.
                        </TableCell>
                        <TableCell className="px-3 py-3">
                          <div className="flex items-center gap-3">
                            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-orange-50 text-base font-bold text-orange-700">
                              {item.trigger.slice(0, 1)}
                            </span>
                            <span className="min-w-0">
                              <strong className="block leading-5">
                                {item.trigger}
                              </strong>
                              <span className="block break-all text-xs text-slate-500">
                                {key}
                              </span>
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="px-3 py-3">
                          <span className="inline-flex rounded-full bg-violet-100 px-3 py-1 text-xs font-bold text-violet-800">
                            {categoryForPreference(key)}
                          </span>
                        </TableCell>
                        <TableCell className="px-3 py-3 text-xs leading-5 text-slate-700">
                          {notificationDescriptions[key] ||
                            `Sent when ${item.trigger.toLowerCase()}.`}
                        </TableCell>
                        <TableCell className="px-3 py-3">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              role="switch"
                              aria-checked={enabled}
                              aria-label={`${enabled ? "Disable" : "Enable"} ${item.trigger}`}
                              disabled={item.mandatory}
                              onClick={() => {
                                setPrefs((current) => ({
                                  ...current,
                                  [key]: !enabled,
                                }));
                                setMessage("Changes are not saved yet.");
                              }}
                              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${enabled ? "bg-green-600" : "bg-slate-300"} disabled:cursor-not-allowed disabled:opacity-80`}
                            >
                              <span
                                className={`inline-block size-5 rounded-full bg-white shadow transition ${enabled ? "translate-x-5" : "translate-x-0.5"}`}
                              />
                            </button>
                            {item.mandatory && (
                              <span className="rounded-full bg-orange-100 px-2 py-1 text-[10px] font-bold text-orange-800">
                                Locked
                              </span>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
              {!filteredEntries.length && (
                <p className="p-10 text-center text-sm text-slate-500">
                  No notification events match your search.
                </p>
              )}
            </div>
            <footer className="border-t border-orange-100 px-4 py-3 text-xs text-slate-600">
              Showing {filteredEntries.length} of {entries.length} notification
              events
            </footer>
          </section>

          <aside className="space-y-4">
            <section className="overflow-hidden rounded-2xl border border-orange-200 bg-white shadow-sm">
              <div className="border-b border-orange-100 bg-orange-50/50 p-4">
                <h2 className="text-lg font-extrabold">
                  Global Notification Settings
                </h2>
                <p className="text-sm text-slate-600">
                  Set the default behaviour across your notification
                  preferences.
                </p>
              </div>
              <div className="space-y-4 p-4">
                <FieldLabel className="flex cursor-pointer items-center justify-between gap-3">
                  <span>
                    <strong className="block text-sm">
                      Enable Optional Notifications
                    </strong>
                    <span className="text-xs text-slate-500">
                      Turn optional event notifications on or off.
                    </span>
                  </span>
                  <Checkbox
                    checked={allOptionalEnabled}
                    onChange={(event) =>
                      setOptionalPreferences(event.target.checked)
                    }
                    className="size-5 accent-green-600"
                  />
                </FieldLabel>
                <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <span>
                    <strong className="block text-sm">
                      Mandatory Notifications
                    </strong>
                    <span className="text-xs text-slate-500">
                      Required notices stay enabled.
                    </span>
                  </span>
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                    Always on
                  </span>
                </div>
              </div>
            </section>

            <section className="overflow-hidden rounded-2xl border border-orange-200 bg-white shadow-sm">
              <div className="border-b border-orange-100 bg-orange-50/50 p-4">
                <h2 className="text-lg font-extrabold">Quick Actions</h2>
                <p className="text-sm text-slate-600">
                  Apply a preference to all optional events.
                </p>
              </div>
              <div className="space-y-2 p-4">
                <button
                  type="button"
                  onClick={() => setOptionalPreferences(true)}
                  className="w-full rounded-xl border border-orange-500 px-4 py-2.5 text-sm font-bold text-orange-700 hover:bg-orange-50"
                >
                  Enable All Notifications
                </button>
                <button
                  type="button"
                  onClick={() => setOptionalPreferences(false)}
                  className="w-full rounded-xl border border-orange-500 px-4 py-2.5 text-sm font-bold text-orange-700 hover:bg-orange-50"
                >
                  Disable All Optional
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPrefs({});
                    setMessage("Default preferences restored. Save to apply.");
                  }}
                  className="w-full rounded-xl border border-orange-500 px-4 py-2.5 text-sm font-bold text-orange-700 hover:bg-orange-50"
                >
                  Reset to Default
                </button>
              </div>
            </section>

            <section className="rounded-2xl border border-orange-200 bg-white p-3 shadow-sm">
              <button
                type="button"
                onClick={() => void savePreferences()}
                className="w-full rounded-xl bg-orange-600 px-4 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-orange-700"
              >
                Save Preferences
              </button>
              <ToastOnMessage message={message} variant="info" />
            </section>
          </aside>
        </div>
      </section>
    );
  }
  if (mode === "settings") {
    const entries = Object.entries(NOTIFICATION_TYPES);
    const isEnabled = (
      key: string,
      item: (typeof NOTIFICATION_TYPES)[keyof typeof NOTIFICATION_TYPES],
    ) =>
      item.mandatory ||
      (settings[key]?.enabled !== false &&
        (!Object.keys(settings[key]?.roles || {}).length ||
          roles.some((role) => settings[key]?.roles?.[role.id] !== false)));
    const enabledCount = entries.filter(([key, item]) =>
      isEnabled(key, item),
    ).length;
    const mandatoryCount = entries.filter(([, item]) => item.mandatory).length;
    const categories = [
      ...new Set(entries.map(([key]) => notificationCategory(key))),
    ];
    const filteredEntries = entries.filter(([key, item]) => {
      const enabled = isEnabled(key, item);
      return (
        `${key} ${item.permission} ${notificationCategory(key)} ${item.trigger}`
          .toLowerCase()
          .includes(settingsSearch.toLowerCase()) &&
        (settingsCategory === "all" ||
          notificationCategory(key) === settingsCategory) &&
        (settingsStatus === "all" ||
          (settingsStatus === "enabled" ? enabled : !enabled))
      );
    });
    const applyBulkUpdate = async (enabled: boolean) => {
      const eligible = filteredEntries.filter(([, item]) => !item.mandatory);
      if (!eligible.length || !roles.length) return;
      const responses = await Promise.all(
        eligible.flatMap(([key]) =>
          roles.map((role) =>
            fetch("/api/admin/notifications/settings", {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ type: key, roleId: role.id, enabled }),
            }),
          ),
        ),
      );
      if (responses.some((response) => !response.ok))
        setMessage("Some settings could not be updated.");
      const response = await fetch("/api/admin/notifications/settings");
      if (response.ok) {
        const data = await response.json();
        setSettings(data.settings || {});
        setRoles(data.roles || []);
      }
      setShowBulkUpdate(false);
      setShowDisableConfirm(false);
    };
    return (
      <section className="space-y-5">
        <header className="flex items-start gap-4 py-1">
          <span className="mt-1 h-14 w-1.5 rounded-full bg-orange-600" />
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#111b3b]">
              Notification Settings
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Configure which user roles can receive each type of notification.
              Mandatory notification types cannot be disabled.
            </p>
          </div>
        </header>
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {[
            [
              "Total Notification Types",
              entries.length,
              "border-orange-200 bg-orange-50/60",
              "text-orange-700",
            ],
            [
              "Enabled Types",
              enabledCount,
              "border-emerald-200 bg-emerald-50/60",
              "text-emerald-700",
            ],
            [
              "Disabled Types",
              entries.length - enabledCount,
              "border-amber-200 bg-amber-50/60",
              "text-amber-700",
            ],
            [
              "Mandatory Types",
              mandatoryCount,
              "border-violet-200 bg-violet-50/60",
              "text-violet-700",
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
        <div className="flex items-start gap-3 rounded-xl border border-orange-300 bg-orange-50/60 p-4">
          <span className="grid size-9 shrink-0 place-items-center rounded-full border border-orange-300 font-bold text-orange-700">
            i
          </span>
          <div>
            <h2 className="font-bold text-[#111b3b]">
              About Notification Settings
            </h2>
            <p className="text-sm text-slate-700">
              Control recipient permissions for each notification type across
              different user roles. Mandatory types cannot be disabled.
            </p>
          </div>
        </div>
        <section className="overflow-hidden rounded-2xl border border-orange-300 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-orange-100 p-4">
            <div>
              <h2 className="text-xl font-extrabold text-[#111b3b]">
                Notification Types &amp; Recipient Permissions
              </h2>
              <p className="text-sm text-slate-600">
                Manage role-wise access for all notification types.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <SearchInput
                label="Search notification types"
                value={settingsSearch}
                onChange={setSettingsSearch}
                placeholder="Search notification types…"
                debounceMs={0}
                className="min-w-[220px]"
              />
              <Select
                aria-label="Category"
                value={settingsCategory}
                onChange={(event) => setSettingsCategory(event.target.value)}
                className="min-h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm"
              >
                <option value="all">Category: All</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </Select>
              <Select
                aria-label="Status"
                value={settingsStatus}
                onChange={(event) => setSettingsStatus(event.target.value)}
                className="min-h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm"
              >
                <option value="all">Status: All</option>
                <option value="enabled">Enabled</option>
                <option value="disabled">Disabled</option>
              </Select>
              <button
                type="button"
                onClick={() => setShowBulkUpdate((current) => !current)}
                className="min-h-10 rounded-xl border border-orange-300 px-4 text-sm font-bold text-orange-700"
              >
                Bulk Update
              </button>
            </div>
          </div>
          {showBulkUpdate && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-orange-100 bg-orange-50/50 p-3 text-sm">
              <span>
                Bulk actions apply to the filtered optional notification types
                across all roles. Mandatory types remain enabled.
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => void applyBulkUpdate(true)}
                  className="rounded-lg bg-orange-600 px-3 py-2 text-xs font-bold text-white"
                >
                  Enable for all roles
                </button>
                <button
                  type="button"
                  onClick={() => setShowDisableConfirm(true)}
                  className="rounded-lg border border-orange-300 px-3 py-2 text-xs font-bold text-orange-700"
                >
                  Disable optional
                </button>
              </div>
              {showDisableConfirm && (
                <div
                  role="alertdialog"
                  aria-modal="true"
                  aria-label="Confirm bulk disable"
                  className="w-full rounded-lg border border-amber-300 bg-amber-50 p-3"
                >
                  <p>
                    Disable the filtered optional notification types for every
                    role?
                  </p>
                  <div className="mt-2 flex gap-2">
                    <button
                      type="button"
                      onClick={() => void applyBulkUpdate(false)}
                      className="rounded-lg bg-orange-600 px-3 py-2 text-xs font-bold text-white"
                    >
                      Confirm disable
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowDisableConfirm(false)}
                      className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
          <div className="overflow-x-auto">
            <Table className="w-full min-w-[1100px] text-left text-xs">
              <TableHeader className="bg-orange-50 text-[#111b3b]">
                <TableRow>
                  <TableHead className="sticky left-0 bg-orange-50 px-2 py-3">
                    #
                  </TableHead>
                  <TableHead className="sticky left-8 bg-orange-50 px-2 py-3">
                    Notification Type
                  </TableHead>
                  <TableHead className="px-2 py-3">
                    Recipient Permission
                  </TableHead>
                  <TableHead className="px-2 py-3">Category</TableHead>
                  {roles.map((role) => (
                    <TableHead
                      key={role.id}
                      className="min-w-20 px-2 py-3 text-center"
                    >
                      {role.name}
                    </TableHead>
                  ))}
                  <TableHead className="px-2 py-3">Status</TableHead>
                  <TableHead className="px-2 py-3">Mandatory</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-slate-100">
                {filteredEntries.map(([key, item], index) => {
                  const enabledForAnyRole = isEnabled(key, item);
                  return (
                    <TableRow key={key} className="hover:bg-orange-50/30">
                      <TableCell className="sticky left-0 bg-white px-2 py-2.5 text-slate-500">
                        {index + 1}.
                      </TableCell>
                      <TableCell className="sticky left-8 bg-white px-2 py-2.5 font-bold text-[#111b3b]">
                        {key}
                      </TableCell>
                      <TableCell className="p-2">{item.permission}</TableCell>
                      <TableCell className="p-2">
                        <span className="rounded-full bg-violet-100 px-2 py-1 text-[10px] font-semibold text-violet-800">
                          {notificationCategory(key)}
                        </span>
                      </TableCell>
                      {roles.map((role) => {
                        const checked =
                          item.mandatory ||
                          settings[key]?.roles?.[role.id] !== false;
                        return (
                          <TableCell key={role.id} className="p-2 text-center">
                            <Checkbox
                              aria-label={`${key} for ${role.name}`}
                              disabled={item.mandatory}
                              checked={checked}
                              onChange={(event) => {
                                const enabled = event.target.checked;
                                setSettings((old) => ({
                                  ...old,
                                  [key]: {
                                    ...old[key],
                                    roles: {
                                      ...old[key]?.roles,
                                      [role.id]: enabled,
                                    },
                                  },
                                }));
                                void fetch(
                                  "/api/admin/notifications/settings",
                                  {
                                    method: "PUT",
                                    headers: {
                                      "Content-Type": "application/json",
                                    },
                                    body: JSON.stringify({
                                      type: key,
                                      roleId: role.id,
                                      enabled,
                                    }),
                                  },
                                ).then((response) => {
                                  if (!response.ok)
                                    setMessage(
                                      `Could not update ${key} for ${role.name}.`,
                                    );
                                });
                              }}
                            />
                          </TableCell>
                        );
                      })}
                      <TableCell className="p-2">
                        <span
                          className={`rounded-full px-2 py-1 font-semibold ${enabledForAnyRole ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-600"}`}
                        >
                          {enabledForAnyRole ? "Enabled" : "Disabled"}
                        </span>
                      </TableCell>
                      <TableCell className="p-2">
                        {item.mandatory ? (
                          <span className="font-semibold text-orange-700">
                            Yes (Mandatory)
                          </span>
                        ) : (
                          "No"
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            {!filteredEntries.length && (
              <div className="p-12 text-center text-sm text-slate-500">
                No notification types match these filters.
              </div>
            )}
          </div>
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-orange-100 px-4 py-3 text-sm text-slate-600">
            <span>
              Showing{" "}
              {filteredEntries.length ? `1–${filteredEntries.length}` : "0"} of{" "}
              {entries.length} notification types
            </span>
            <FieldLabel className="flex items-center gap-2">
              Rows per page:{" "}
              <Select
                defaultValue="25"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2"
              >
                <option>25</option>
                <option>50</option>
                <option>100</option>
              </Select>
            </FieldLabel>
          </footer>
        </section>
        <ToastOnMessage message={message} variant="info" />
      </section>
    );
  }
  if (mode === "broadcast") {
    const sendBroadcast = async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      setMessage("Sending broadcast?");
      const response = await fetch("/api/admin/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: broadcastTitle,
          message: broadcastMessage,
          category: broadcastCategory,
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setMessage(result.error || "Could not send this broadcast.");
        return;
      }
      setBroadcastTitle("");
      setBroadcastMessage("");
      setMessage(
        `Broadcast sent to ${result.recipientCount ?? 0} eligible administrators.`,
      );
      await loadBroadcasts();
    };
    const totalRecipients = broadcasts.reduce(
      (sum, item) => sum + (item.recipientCount || 0),
      0,
    );
    const broadcastStats = [
      [
        "Total Broadcasts",
        broadcasts.length,
        "border-orange-200 bg-orange-50/70",
        "text-orange-700",
      ],
      [
        "Sent",
        broadcasts.filter((item) => item.status === "sent").length,
        "border-emerald-200 bg-emerald-50/70",
        "text-emerald-700",
      ],
      ["Scheduled", 0, "border-amber-200 bg-amber-50/70", "text-amber-700"],
      [
        "Total Recipients",
        totalRecipients.toLocaleString(),
        "border-violet-200 bg-violet-50/70",
        "text-violet-700",
      ],
    ];
    return (
      <section className="space-y-5 text-[#111b3b]">
        <header className="flex items-start gap-4 py-1">
          <span className="mt-1 h-14 w-1.5 rounded-full bg-orange-600" />
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              Broadcast
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Send a general announcement or important update to administrators
              in the school system.
            </p>
          </div>
        </header>
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {broadcastStats.map(([label, value, tone, color]) => (
            <div
              key={String(label)}
              className={`rounded-2xl border p-4 ${tone}`}
            >
              <p className="text-sm font-semibold text-slate-600">{label}</p>
              <p className={`mt-1 text-3xl font-extrabold ${color}`}>{value}</p>
            </div>
          ))}
        </div>
        <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <form
            onSubmit={(event) => void sendBroadcast(event)}
            className="overflow-hidden rounded-2xl border border-orange-200 bg-white shadow-sm"
          >
            <div className="border-b border-orange-100 bg-orange-50/50 p-4">
              <h2 className="text-xl font-extrabold">
                Send Broadcast Announcement
              </h2>
              <p className="text-sm text-slate-600">
                Create an announcement for active administrators with
                notification access.
              </p>
            </div>
            <div className="space-y-4 p-4">
              <div className="grid gap-4 sm:grid-cols-[minmax(0,1.4fr)_minmax(220px,.8fr)]">
                <FieldLabel className="space-y-1.5 text-sm font-bold">
                  Title <span className="text-red-600">*</span>
                  <Input
                    required
                    maxLength={120}
                    value={broadcastTitle}
                    onChange={(event) => setBroadcastTitle(event.target.value)}
                    placeholder="e.g. School Holiday Notice"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-orange-500"
                  />
                </FieldLabel>
                <FieldLabel className="space-y-1.5 text-sm font-bold">
                  Category <span className="text-red-600">*</span>
                  <Select
                    value={broadcastCategory}
                    onChange={(event) =>
                      setBroadcastCategory(event.target.value)
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-normal"
                  >
                    <option>General Announcement</option>
                    <option>Academic</option>
                    <option>Examinations</option>
                    <option>Careers</option>
                    <option>Admissions</option>
                    <option>Notices</option>
                  </Select>
                </FieldLabel>
              </div>
              <FieldLabel className="block space-y-1.5 text-sm font-bold">
                Message <span className="text-red-600">*</span>
                <Textarea
                  required
                  maxLength={2000}
                  rows={6}
                  value={broadcastMessage}
                  onChange={(event) => setBroadcastMessage(event.target.value)}
                  placeholder="Type your announcement here?"
                  className="w-full resize-y rounded-xl border border-slate-300 px-3 py-3 font-normal outline-none focus:border-orange-500"
                />
                <span className="block text-right text-xs font-normal text-slate-500">
                  {broadcastMessage.length} / 2,000
                </span>
              </FieldLabel>
              <div className="rounded-xl border border-slate-200 p-3">
                <p className="mb-2 text-sm font-bold">
                  Audience <span className="text-red-600">*</span>
                </p>
                <div className="flex items-center gap-3 rounded-lg border border-orange-300 bg-orange-50/50 p-3">
                  <span className="grid size-9 place-items-center rounded-full bg-orange-100 font-bold text-orange-700">
                    A
                  </span>
                  <span>
                    <strong className="block text-sm">
                      Active administrators
                    </strong>
                    <span className="text-xs text-slate-600">
                      Users with notification access receive this in-app
                      announcement.
                    </span>
                  </span>
                  <span className="ml-auto rounded-full bg-violet-100 px-3 py-1 text-xs font-bold text-violet-800">
                    All eligible admins
                  </span>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <fieldset className="rounded-xl border border-slate-200 p-3">
                  <legend className="px-1 text-sm font-bold">
                    Delivery Options
                  </legend>
                  <FieldLabel className="flex items-center gap-2 text-sm">
                    <Checkbox checked readOnly className="accent-orange-600" />{" "}
                    In-App Notification
                  </FieldLabel>
                  <p className="mt-1 pl-6 text-xs text-slate-500">
                    Email and push delivery are not configured.
                  </p>
                </fieldset>
                <fieldset className="rounded-xl border border-slate-200 p-3">
                  <legend className="px-1 text-sm font-bold">Schedule</legend>
                  <RadioGroup value="now" readOnly aria-label="Schedule">
                    <FieldLabel className="flex items-center gap-2 text-sm">
                      <RadioGroupItem value="now" /> Send Now
                    </FieldLabel>
                  </RadioGroup>
                  <p className="mt-1 pl-6 text-xs text-slate-500">
                    Scheduled delivery is not configured.
                  </p>
                </fieldset>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setBroadcastTitle("");
                    setBroadcastMessage("");
                    setBroadcastCategory("General Announcement");
                    setMessage("");
                  }}
                  className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
                >
                  Clear
                </button>
                <button
                  type="submit"
                  disabled={
                    !broadcastTitle.trim() ||
                    !broadcastMessage.trim() ||
                    message === "Sending broadcast?"
                  }
                  className="rounded-xl bg-orange-600 px-6 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-orange-700 disabled:opacity-50"
                >
                  Send Broadcast
                </button>
              </div>
              <ToastOnMessage message={message} variant="info" />
            </div>
          </form>

          <section className="overflow-hidden rounded-2xl border border-orange-200 bg-white shadow-sm">
            <div className="flex items-center justify-between gap-3 border-b border-orange-100 bg-orange-50/50 p-4">
              <div>
                <h2 className="text-xl font-extrabold">Recent Broadcasts</h2>
                <p className="text-sm text-slate-600">
                  View announcements sent from this admin console.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAllBroadcasts((current) => !current)}
                className="rounded-xl border border-orange-400 px-4 py-2 text-sm font-bold text-orange-700 hover:bg-orange-50"
              >
                {showAllBroadcasts ? "Show Recent" : "View All"}
              </button>
            </div>
            <div className="overflow-x-auto">
              <Table className="w-full min-w-[560px] text-left text-sm">
                <TableHeader className="bg-orange-50 text-xs font-bold uppercase text-slate-700">
                  <TableRow>
                    <TableHead className="px-3 py-3">#</TableHead>
                    <TableHead className="px-3 py-3">Title</TableHead>
                    <TableHead className="px-3 py-3">Audience</TableHead>
                    <TableHead className="px-3 py-3">Status</TableHead>
                    <TableHead className="px-3 py-3">Sent</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-slate-100">
                  {broadcasts
                    .slice(0, showAllBroadcasts ? broadcasts.length : 8)
                    .map((item, index) => (
                      <TableRow
                        key={item.id}
                        className="align-top hover:bg-orange-50/30"
                      >
                        <TableCell className="px-3 py-3">
                          {index + 1}.
                        </TableCell>
                        <TableCell className="max-w-48 px-3 py-3">
                          <strong className="block">{item.title}</strong>
                          <span className="text-xs text-slate-500">
                            {item.category}
                          </span>
                        </TableCell>
                        <TableCell className="px-3 py-3">
                          <span className="rounded-full bg-violet-100 px-2.5 py-1 text-xs font-semibold text-violet-800">
                            Admins ({item.recipientCount})
                          </span>
                        </TableCell>
                        <TableCell className="px-3 py-3">
                          <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800">
                            Sent
                          </span>
                        </TableCell>
                        <TableCell className="whitespace-nowrap px-3 py-3 text-xs text-slate-600">
                          {formatBroadcastDate(item.sentAt)}
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
              {!broadcasts.length && (
                <div className="p-12 text-center text-sm text-slate-500">
                  No broadcasts have been sent yet.
                </div>
              )}
            </div>
            <footer className="border-t border-orange-100 px-4 py-3 text-sm text-slate-600">
              Showing {broadcasts.length} recent broadcasts
            </footer>
          </section>
        </div>
      </section>
    );
  }
  const visibleItems = items.filter((item) => {
    const matchesSearch = `${item.title} ${item.body} ${item.type}`
      .toLocaleLowerCase()
      .includes(search.toLocaleLowerCase());
    const matchesState =
      state !== "read" || (Boolean(item.readAt) && !item.archivedAt);
    return matchesSearch && matchesState;
  });
  const unreadCount = items.filter(
    (item) => !item.readAt && !item.archivedAt,
  ).length;
  const readCount = items.filter(
    (item) => Boolean(item.readAt) && !item.archivedAt,
  ).length;
  const archivedCount = items.filter((item) => Boolean(item.archivedAt)).length;
  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <span className="mt-1 h-14 w-1.5 rounded-full bg-orange-600" />
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#111b3b]">
              Notifications Management
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Review notifications, alerts and important announcements for your
              administrator account.
            </p>
          </div>
        </div>
        <Can permission="notifications.broadcast">
          <Link
            href="/admin/notifications/broadcast"
            className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-3 text-sm font-bold text-white hover:bg-orange-700"
          >
            ＋ Add Notification
          </Link>
        </Can>
      </header>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          [
            "Total Notifications",
            items.length,
            "border-orange-200 bg-orange-50/60",
            "text-orange-700",
          ],
          [
            "Unread",
            unreadCount,
            "border-emerald-200 bg-emerald-50/60",
            "text-emerald-700",
          ],
          [
            "Read",
            readCount,
            "border-amber-200 bg-amber-50/60",
            "text-amber-700",
          ],
          [
            "Archived",
            archivedCount,
            "border-violet-200 bg-violet-50/60",
            "text-violet-700",
          ],
        ].map(([label, value, tone, color]) => (
          <div key={String(label)} className={`rounded-xl border p-4 ${tone}`}>
            <p className="text-xs font-semibold text-slate-600">{label}</p>
            <p className={`mt-1 text-2xl font-extrabold ${color}`}>{value}</p>
          </div>
        ))}
      </div>
      <div className="rounded-2xl border border-orange-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-[#111b3b]">
              Notifications Directory
            </h2>
            <p className="text-sm text-slate-600">
              View notifications by type and read or archived status.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <SearchInput
              label="Search notifications"
              value={search}
              onChange={setSearch}
              placeholder="Search notifications…"
              debounceMs={0}
              className="min-w-[220px]"
            />
            <Select
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="rounded border p-2"
            >
              <option value="all">All</option>
              <option value="unread">Unread</option>
              <option value="read">Read</option>
              <option value="archived">Archived</option>
            </Select>
            <Select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="rounded border p-2"
            >
              <option value="">Type: All</option>
              {Object.keys(NOTIFICATION_TYPES).map((key) => (
                <option key={key}>{key}</option>
              ))}
            </Select>
            <button
              onClick={() =>
                void fetch("/api/admin/notifications/read-all", {
                  method: "POST",
                }).then(() => load(false))
              }
              className="rounded border px-3 py-2 text-sm"
            >
              Mark all read
            </button>
            <button
              onClick={() =>
                void fetch("/api/admin/notifications/archive-all", {
                  method: "POST",
                }).then(() => load(false))
              }
              className="rounded border px-3 py-2 text-sm"
            >
              Archive all
            </button>
          </div>
        </div>
        <div className="divide-y rounded-xl border border-slate-100">
          {visibleItems.map((item) => (
            <div
              key={item.id}
              className="flex items-start justify-between gap-4 p-4 hover:bg-orange-50/30"
            >
              <Link
                href={item.href || "/admin/notifications"}
                className="min-w-0"
              >
                <strong className="block font-bold text-[#111b3b]">
                  {item.title}
                </strong>
                <span className="text-sm text-slate-600">{item.body}</span>
                <span className="mt-1 block text-xs text-slate-400">
                  {item.type} · {item.severity}
                </span>
                <span className="mt-1 block text-xs text-slate-400">
                  Created {createdDate(item.createdAt)}
                </span>
                <span
                  className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${item.archivedAt ? "bg-slate-100 text-slate-700" : item.readAt ? "bg-blue-50 text-blue-700" : "bg-emerald-100 text-emerald-800"}`}
                >
                  {item.archivedAt
                    ? "Archived"
                    : item.readAt
                      ? "Read"
                      : "Unread"}
                </span>
              </Link>
              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  disabled={Boolean(item.readAt)}
                  onClick={() => void act(item.id, "read")}
                  className="rounded-lg border border-orange-300 px-2.5 py-1.5 text-xs font-semibold text-orange-700 disabled:opacity-40"
                >
                  Read
                </button>
                <button
                  type="button"
                  disabled={Boolean(item.archivedAt)}
                  onClick={() => void act(item.id, "archive")}
                  className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-40"
                >
                  Archive
                </button>
              </div>
            </div>
          ))}
          {!visibleItems.length && (
            <div className="flex min-h-64 flex-col items-center justify-center p-8 text-center">
              <span className="mb-4 grid size-20 place-items-center rounded-full bg-orange-50 text-4xl text-orange-600">
                ♧
              </span>
              <h3 className="text-xl font-extrabold text-[#111b3b]">
                {search
                  ? "No matching notifications"
                  : "No notifications found"}
              </h3>
              <p className="mt-2 max-w-xl text-sm text-slate-600">
                {search
                  ? "Try another search or change the filters."
                  : "New account notifications will appear here when they are generated."}
              </p>
              <Can permission="notifications.broadcast">
                <Link
                  href="/admin/notifications/broadcast"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-3 text-sm font-bold text-white"
                >
                  ＋ Add Notification
                </Link>
              </Can>
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
          <span>Showing {visibleItems.length} notifications</span>
          <div className="flex flex-wrap gap-2">
            {cursor && (
              <button
                onClick={() => void load(true)}
                className="rounded border px-4 py-2 text-sm"
              >
                Load more
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
