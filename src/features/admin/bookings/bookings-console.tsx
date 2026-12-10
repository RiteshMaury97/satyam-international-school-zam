"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type BookingRow = Record<string, unknown> & {
  id: string;
  referenceCode?: string;
  status?: string;
  requester?: Record<string, unknown>;
  authority?: Record<string, unknown>;
  slotStart?: { _seconds?: number } | string;
  topic?: string;
  mode?: string;
};
type AuthorityRow = Record<string, unknown> & {
  id: string;
  displayName: string;
  designation: string;
  department?: string;
  email: string;
};
type AdminDirectoryUser = {
  uid: string;
  fullName: string;
  email: string;
  department?: string;
};
type TeacherOption = {
  id: string;
  name: string;
  email: string;
  designation: string;
};
type Tab =
  | "Overview"
  | "All bookings"
  | "Calendar"
  | "Authorities"
  | "Settings";
const weekdays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;
type Weekday = (typeof weekdays)[number];
type AvailabilityWindow = { start: string; end: string };
type WeeklyAvailability = Record<Weekday, AvailabilityWindow[]>;
const defaultWeeklyAvailability = (): WeeklyAvailability =>
  Object.fromEntries(
    weekdays.map((day) => [
      day,
      ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].includes(day)
        ? [{ start: "09:00", end: "15:00" }]
        : [],
    ]),
  ) as WeeklyAvailability;
const normalizeWeeklyAvailability = (value: unknown): WeeklyAvailability => {
  const availability =
    value && typeof value === "object"
      ? (value as Record<string, unknown>)
      : {};
  return Object.fromEntries(
    weekdays.map((day) => [
      day,
      Array.isArray(availability[day])
        ? (availability[day] as AvailabilityWindow[]).filter(
            (window) =>
              window &&
              /^([01]\d|2[0-3]):[0-5]\d$/.test(window.start) &&
              /^([01]\d|2[0-3]):[0-5]\d$/.test(window.end) &&
              window.start < window.end,
          )
        : [],
    ]),
  ) as WeeklyAvailability;
};
const weeklyAvailabilityError = (availability: WeeklyAvailability) => {
  for (const day of weekdays) {
    const windows = [...availability[day]].sort((a, b) =>
      a.start.localeCompare(b.start),
    );
    for (let index = 0; index < windows.length; index += 1) {
      const window = windows[index];
      if (
        !/^([01]\d|2[0-3]):[0-5]\d$/.test(window.start) ||
        !/^([01]\d|2[0-3]):[0-5]\d$/.test(window.end) ||
        window.start >= window.end
      )
        return `${day}: each end time must be later than its start time.`;
      if (index > 0 && windows[index - 1].end > window.start)
        return `${day}: appointment windows cannot overlap.`;
    }
  }
  return "";
};
const dateText = (value: unknown) => {
  const date =
    value && typeof value === "object" && "_seconds" in value
      ? new Date(Number((value as { _seconds: number })._seconds) * 1000)
      : new Date(String(value ?? ""));
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        dateStyle: "medium",
        timeStyle: "short",
      });
};
const text = (value: unknown) => String(value ?? "—");

export function BookingsConsole({
  permissions,
}: {
  permissions: readonly string[];
}) {
  const canView = permissions.includes("bookings.view");
  const canRespond = permissions.includes("bookings.respond");
  const canCancel = permissions.includes("bookings.cancel");

  const canExport = permissions.includes("bookings.export");
  const canHosts = permissions.includes("bookingHosts.view");
  const canManageHosts = permissions.includes("bookingHosts.manage");
  const canSettings = permissions.includes("bookingSettings.view");
  const canManageSettings = permissions.includes("bookingSettings.manage");
  const [tab, setTab] = useState<Tab>(
    canView ? "Overview" : canHosts ? "Authorities" : "Settings",
  );
  const [rows, setRows] = useState<BookingRow[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [selected, setSelected] = useState<BookingRow | null>(null);
  const [logs, setLogs] = useState<Record<string, unknown>[]>([]);
  const [authorities, setAuthorities] = useState<AuthorityRow[]>([]);
  const [authoritySearch, setAuthoritySearch] = useState("");
  const [authorityDepartmentFilter, setAuthorityDepartmentFilter] =
    useState("all");
  const [masterDepartments, setMasterDepartments] = useState<string[]>([]);
  const [teachers, setTeachers] = useState<TeacherOption[]>([]);
  const [newAuthorityDepartment, setNewAuthorityDepartment] = useState("");
  const [newAuthorityTeacherId, setNewAuthorityTeacherId] = useState("");
  const [newAuthorityName, setNewAuthorityName] = useState("");
  const [newAuthorityDesignation, setNewAuthorityDesignation] = useState("");
  const [newAuthorityEmail, setNewAuthorityEmail] = useState("");
  const [settings, setSettings] = useState<Record<string, unknown>>({});
  const [newWeeklyAvailability, setNewWeeklyAvailability] =
    useState<WeeklyAvailability>(defaultWeeklyAvailability);
  const [newBlackoutDates, setNewBlackoutDates] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [error, setError] = useState("");
  const [actionReason, setActionReason] = useState("");
  const [purgeArmed, setPurgeArmed] = useState(false);
  useEffect(() => {
    void fetch("/api/master-data?type=departments", { cache: "no-store" })
      .then(async (response) => {
        const data = (await response.json()) as {
          items?: Array<{ name: string }>;
        };
        if (response.ok)
          setMasterDepartments((data.items ?? []).map((item) => item.name));
      })
      .catch(() => setMasterDepartments([]));
  }, []);
  const loadBookings = useCallback(async () => {
    if (!canView) return;
    const query = new URLSearchParams({ search, status });
    const response = await fetch(`/api/admin/bookings?${query}`, {
      cache: "no-store",
    });
    const data = (await response.json()) as {
      bookings?: BookingRow[];
      counts?: Record<string, number>;
      error?: string;
    };
    if (!response.ok)
      throw new Error(data.error || "Bookings could not be loaded.");
    setRows(data.bookings ?? []);
    setCounts(data.counts ?? {});
  }, [canView, search, status]);
  const loadAuthorities = useCallback(async () => {
    if (!canHosts && !canManageHosts) return;
    const response = await fetch("/api/admin/bookings/authorities", {
      cache: "no-store",
    });
    const data = (await response.json()) as {
      authorities?: AuthorityRow[];
      teachers?: TeacherOption[];
      error?: string;
    };
    if (!response.ok)
      throw new Error(data.error || "Authorities could not be loaded.");
    setAuthorities(data.authorities ?? []);
    setTeachers(data.teachers ?? []);
  }, [canHosts, canManageHosts]);
  const loadSettings = useCallback(async () => {
    if (!canSettings && !canManageSettings) return;
    const response = await fetch("/api/admin/bookings/settings", {
      cache: "no-store",
    });
    const data = (await response.json()) as Record<string, unknown> & {
      error?: string;
    };
    if (!response.ok)
      throw new Error(data.error || "Settings could not be loaded.");
    setSettings(data);
  }, [canSettings, canManageSettings]);
  useEffect(() => {
    void Promise.all([loadBookings(), loadAuthorities(), loadSettings()]).catch(
      (reason: unknown) =>
        setError(
          reason instanceof Error
            ? reason.message
            : "The booking module could not load.",
        ),
    );
  }, [loadBookings, loadAuthorities, loadSettings]);
  const byAuthority = useMemo(
    () =>
      rows.reduce<Record<string, number>>((values, row) => {
        const name = text(
          (row.authority as Record<string, unknown> | undefined)?.name,
        );
        values[name] = (values[name] ?? 0) + 1;
        return values;
      }, {}),
    [rows],
  );
  const byTopic = useMemo(
    () =>
      rows.reduce<Record<string, number>>((values, row) => {
        const topic = text(row.topic);
        values[topic] = (values[topic] ?? 0) + 1;
        return values;
      }, {}),
    [rows],
  );

  async function action(row: BookingRow, actionName: string, reason?: string) {
    const response = await fetch(
      `/api/admin/bookings/${encodeURIComponent(row.id)}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: actionName,
          ...(reason ? { reason } : {}),
        }),
      },
    );
    const result = (await response.json()) as { error?: string };
    if (!response.ok)
      throw new Error(result.error || "The action could not be completed.");
    await loadBookings();
  }
  async function open(row: BookingRow) {
    setSelected(row);
    const response = await fetch(
      `/api/admin/bookings/${encodeURIComponent(row.id)}/emails`,
      { cache: "no-store" },
    );
    const data = (await response.json()) as {
      logs?: Record<string, unknown>[];
    };
    setLogs(response.ok ? (data.logs ?? []) : []);
  }
  async function saveSettings() {
    const payload = {
      autoConfirm: Boolean(settings.autoConfirm),
      cancelCutoffHours: Number(settings.cancelCutoffHours),
      reminderHours: Number(settings.reminderHours),
      officeCopyEnabled: Boolean(settings.officeCopyEnabled),
      officeEmail: String(settings.officeEmail ?? ""),
      whatToBring: String(settings.whatToBring ?? ""),
      topics: Array.isArray(settings.topics) ? settings.topics : [],
      blackoutDates: Array.isArray(settings.blackoutDates)
        ? settings.blackoutDates
        : [],
      retentionDays: Number(settings.retentionDays),
    };
    const response = await fetch("/api/admin/bookings/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await response.json()) as { error?: string };
    if (!response.ok)
      throw new Error(data.error || "Settings could not be saved.");
    setError("Settings saved.");
  }
  async function purgeBookings() {
    const response = await fetch("/api/admin/bookings/purge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ confirm: true }),
    });
    const data = (await response.json()) as {
      error?: string;
      deleted?: number;
    };
    if (!response.ok)
      throw new Error(data.error || "Eligible bookings could not be purged.");
    setError(
      `Purged ${data.deleted ?? 0} eligible bookings and their email logs.`,
    );
    setPurgeArmed(false);
    await loadBookings();
  }
  async function addAuthority(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const availabilityError = weeklyAvailabilityError(newWeeklyAvailability);
    if (availabilityError) {
      setError(availabilityError);
      return;
    }
    setError("");
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "");
    const id = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const body = {
      id,
      displayName: name,
      designation: String(form.get("designation") ?? ""),
      department: String(form.get("department") ?? "").trim(),
      email: String(form.get("email") ?? ""),
      linkedTeacherId: String(form.get("linkedTeacherId") ?? ""),
      linkedUserUid: "",
      linkedUserEmail: String(form.get("email") ?? "")
        .trim()
        .toLowerCase(),
      topics: String(form.get("topics") ?? "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      isActive: true,
      publicVisible: true,
      slotMinutes: 30,
      bufferMinutes: 10,
      maxPerDay: 8,
      minLeadHours: 24,
      maxAdvanceDays: 30,
      weeklyAvailability: newWeeklyAvailability,
      blackoutDates: newBlackoutDates,
      sortOrder: 100,
    };
    const response = await fetch("/api/admin/bookings/authorities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await response.json()) as { error?: string };
    if (!response.ok)
      throw new Error(data.error || "Authority could not be created.");
    await loadAuthorities();
    event.currentTarget.reset();
    setNewWeeklyAvailability(defaultWeeklyAvailability());
    setNewBlackoutDates([]);
    setNewAuthorityDepartment("");
    setNewAuthorityTeacherId("");
    setNewAuthorityName("");
    setNewAuthorityDesignation("");
    setNewAuthorityEmail("");
  }
  async function updateAuthority(
    person: AuthorityRow,
    changes: Record<string, unknown> = {},
  ) {
    const body = {
      id: person.id,
      displayName: person.displayName,
      designation: person.designation,
      department: String(person.department ?? ""),
      email: String(person.email ?? ""),
      linkedUserUid: String(person.linkedUserUid ?? ""),
      linkedUserEmail: String(person.linkedUserEmail ?? ""),
      linkedTeacherId: String(person.linkedTeacherId ?? ""),
      topics: Array.isArray(person.topics) ? person.topics : [],
      isActive: Boolean(person.isActive),
      publicVisible: Boolean(person.publicVisible),
      slotMinutes: Number(person.slotMinutes ?? 30),
      bufferMinutes: Number(person.bufferMinutes ?? 0),
      maxPerDay: Number(person.maxPerDay ?? 8),
      minLeadHours: Number(person.minLeadHours ?? 24),
      maxAdvanceDays: Number(person.maxAdvanceDays ?? 30),
      weeklyAvailability: person.weeklyAvailability ?? {},
      blackoutDates: person.blackoutDates ?? [],
      sortOrder: Number(person.sortOrder ?? 100),
      ...changes,
    };
    const response = await fetch("/api/admin/bookings/authorities", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const result = (await response.json()) as { error?: string };
    if (!response.ok)
      throw new Error(result.error || "Authority could not be updated.");
    await loadAuthorities();
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-orange-700">
              School operations
            </p>
            <h1 className="mt-1 text-3xl font-bold">Appointment bookings</h1>
            <p className="mt-1 text-sm text-slate-600">
              Review and manage meetings requested through the school website.
            </p>
          </div>
          {canExport && (
            <button
              type="button"
              onClick={() => {
                window.location.href = "/api/admin/bookings/export";
              }}
              className="rounded-xl bg-[#252b4e] px-4 py-2.5 text-sm font-semibold text-white focus-visible:ring-2 focus-visible:ring-orange-500"
            >
              Export CSV
            </button>
          )}
        </header>
        {error && (
          <p
            role="status"
            className="mt-4 rounded-xl bg-orange-50 p-3 text-sm text-orange-900"
          >
            {error}
          </p>
        )}
        <nav
          aria-label="Booking sections"
          className="mt-6 flex gap-2 overflow-x-auto border-b border-slate-200 pb-2"
        >
          {[
            ...(canView
              ? (["Overview", "All bookings", "Calendar"] as const)
              : []),
            ...(canHosts || canManageHosts ? (["Authorities"] as const) : []),
            ...(canSettings || canManageSettings
              ? (["Settings"] as const)
              : []),
          ].map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => setTab(name)}
              aria-current={tab === name ? "page" : undefined}
              className={`shrink-0 rounded-xl px-4 py-2 text-sm font-semibold focus-visible:ring-2 focus-visible:ring-orange-500 ${tab === name ? "bg-[#252b4e] text-white" : "bg-white text-slate-700"}`}
            >
              {name}
            </button>
          ))}
        </nav>
        {tab === "Overview" && canView && (
          <section className="mt-5">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[
                ["Visible bookings", counts.total],
                ["Pending approval", counts.pending],
                ["Upcoming", counts.upcoming],
                ["Cancelled", counts.cancelled],
              ].map(([label, value]) => (
                <article
                  key={String(label)}
                  className="rounded-2xl border border-slate-200 bg-white p-4"
                >
                  <p className="text-sm text-slate-600">{label}</p>
                  <p className="mt-2 text-3xl font-bold">{value}</p>
                </article>
              ))}
            </div>
            <div className="mt-5 grid gap-4 lg:grid-cols-2">
              <Summary title="Bookings by authority" values={byAuthority} />
              <Summary title="Bookings by topic" values={byTopic} />
            </div>
          </section>
        )}
        {(tab === "All bookings" || tab === "Calendar") && canView && (
          <section className="mt-5">
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                aria-label="Reason for decline or cancellation"
                value={actionReason}
                onChange={(event) => setActionReason(event.target.value)}
                placeholder="Reason required for decline or cancellation"
                className="min-h-11 min-w-0 rounded-xl border border-slate-300 px-3"
              />
              <input
                aria-label="Search bookings"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name, reference, email or topic"
                className="min-h-11 min-w-0 flex-1 rounded-xl border border-slate-300 px-3 focus-visible:ring-2 focus-visible:ring-orange-500"
              />
              <select
                aria-label="Filter by status"
                value={status}
                onChange={(event) => setStatus(event.target.value)}
                className="min-h-11 rounded-xl border border-slate-300 bg-white px-3"
              >
                <option value="all">All statuses</option>
                {[
                  "pending",
                  "confirmed",
                  "rescheduled",
                  "declined",
                  "cancelled",
                  "completed",
                  "no_show",
                ].map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </div>
            {tab === "All bookings" ? (
              <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead className="bg-slate-100">
                    <tr>
                      {[
                        "Reference",
                        "Requester",
                        "Authority",
                        "Topic",
                        "When",
                        "Status",
                        "Actions",
                      ].map((item) => (
                        <th key={item} className="px-3 py-3">
                          {item}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row.id} className="border-t border-slate-100">
                        <td className="px-3 py-3">
                          <button
                            onClick={() => void open(row)}
                            className="font-semibold text-orange-800 underline underline-offset-2"
                          >
                            {text(row.referenceCode)}
                          </button>
                        </td>
                        <td className="px-3 py-3">
                          {text(row.requester?.name)}
                          <br />
                          <span className="text-xs text-slate-500">
                            {text(row.requester?.email)}
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          {text(row.authority?.name)}
                        </td>
                        <td className="px-3 py-3">{text(row.topic)}</td>
                        <td className="px-3 py-3">{dateText(row.slotStart)}</td>
                        <td className="px-3 py-3">{text(row.status)}</td>
                        <td className="px-3 py-3">
                          <div className="flex flex-wrap gap-1">
                            {canRespond && row.status === "pending" && (
                              <ActionButton
                                label="Confirm"
                                run={() => action(row, "confirm")}
                                onError={setError}
                              />
                            )}
                            {canRespond && row.status === "pending" && (
                              <ActionButton
                                label="Decline"
                                run={() => action(row, "decline", actionReason)}
                                disabled={!actionReason.trim()}
                                onError={setError}
                              />
                            )}
                            {canRespond &&
                              ["confirmed", "rescheduled"].includes(
                                String(row.status),
                              ) && (
                                <ActionButton
                                  label="Complete"
                                  run={() => action(row, "complete")}
                                  onError={setError}
                                />
                              )}
                            {canCancel &&
                              ["pending", "confirmed", "rescheduled"].includes(
                                String(row.status),
                              ) && (
                                <ActionButton
                                  label="Cancel"
                                  run={() =>
                                    action(row, "cancel", actionReason)
                                  }
                                  disabled={!actionReason.trim()}
                                  onError={setError}
                                />
                              )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {rows.length === 0 && (
                  <p className="p-6 text-sm text-slate-600">
                    No bookings match these filters.
                  </p>
                )}
              </div>
            ) : (
              <CalendarWeek rows={rows} onOpen={(row) => void open(row)} />
            )}
          </section>
        )}
        {tab === "Authorities" && (canHosts || canManageHosts) && (
          <section className="mt-5 space-y-4">
            {canManageHosts && (
              <form
                onSubmit={(event) =>
                  void addAuthority(event).catch((reason: unknown) =>
                    setError(
                      reason instanceof Error
                        ? reason.message
                        : "Could not add authority.",
                    ),
                  )
                }
                className="space-y-3 rounded-2xl border border-orange-200 bg-white p-4 sm:p-5"
              >
                <h2 className="font-bold">Add authority</h2>
                {masterDepartments.length === 0 && (
                  <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
                    Add an active department in Master Data before creating an
                    appointment host.
                  </p>
                )}
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <label className="block text-sm font-semibold">
                    Department
                    <select
                      name="department"
                      required
                      value={newAuthorityDepartment}
                      onChange={(event) => {
                        setNewAuthorityDepartment(event.target.value);
                        setNewAuthorityTeacherId("");
                        setNewAuthorityName("");
                        setNewAuthorityDesignation("");
                        setNewAuthorityEmail("");
                      }}
                      className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3"
                    >
                      <option value="" disabled>
                        Choose a department
                      </option>
                      {masterDepartments.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </label>
                  {newAuthorityDepartment.trim().toLowerCase() ===
                    "class teacher" && (
                    <label className="block text-sm font-semibold">
                      Teacher
                      <select
                        name="linkedTeacherId"
                        required
                        value={newAuthorityTeacherId}
                        onChange={(event) => {
                          const teacher = teachers.find(
                            (item) => item.id === event.target.value,
                          );
                          setNewAuthorityTeacherId(event.target.value);
                          setNewAuthorityName(teacher?.name ?? "");
                          setNewAuthorityDesignation(
                            teacher?.designation ?? "Class Teacher",
                          );
                          setNewAuthorityEmail(teacher?.email ?? "");
                        }}
                        className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3"
                      >
                        <option value="">Choose a teacher</option>
                        {teachers.map((teacher) => (
                          <option key={teacher.id} value={teacher.id}>
                            {teacher.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  {newAuthorityDepartment.trim().toLowerCase() !==
                    "class teacher" && (
                    <input type="hidden" name="linkedTeacherId" value="" />
                  )}
                  <label className="block text-sm font-semibold">
                    Name
                    <input
                      name="name"
                      required
                      value={newAuthorityName}
                      onChange={(event) =>
                        setNewAuthorityName(event.target.value)
                      }
                      className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3"
                    />
                  </label>
                  <label className="block text-sm font-semibold">
                    Designation
                    <input
                      name="designation"
                      required
                      value={newAuthorityDesignation}
                      onChange={(event) =>
                        setNewAuthorityDesignation(event.target.value)
                      }
                      className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3"
                    />
                  </label>
                  <label className="block text-sm font-semibold">
                    Email (booking contact and account link)
                    <input
                      name="email"
                      type="email"
                      value={newAuthorityEmail}
                      onChange={(event) =>
                        setNewAuthorityEmail(event.target.value)
                      }
                      className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3"
                    />
                  </label>
                  <Field label="Topics (comma separated)" name="topics" />
                </div>
                <AvailabilityFields
                  weeklyAvailability={newWeeklyAvailability}
                  onWeeklyAvailabilityChange={setNewWeeklyAvailability}
                  blackoutDates={newBlackoutDates}
                  onBlackoutDatesChange={setNewBlackoutDates}
                />
                <div className="flex justify-end">
                  <button className="min-h-11 rounded-xl bg-[#c44700] px-6 font-semibold text-white hover:bg-[#a93d00]">
                    Add authority
                  </button>
                </div>
              </form>
            )}
            <div className="rounded-2xl border border-orange-200 bg-white p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-bold">
                  Booking authorities ({authorities.length})
                </h2>
                <div className="grid w-full gap-2 sm:grid-cols-[minmax(0,1fr)_12rem] sm:w-auto">
                  <input
                    aria-label="Search authorities"
                    placeholder="Search by name or topic"
                    value={authoritySearch}
                    onChange={(event) => setAuthoritySearch(event.target.value)}
                    className="min-h-10 min-w-0 rounded-lg border border-slate-300 px-3 text-sm"
                  />
                  <select
                    aria-label="Filter authorities by department"
                    value={authorityDepartmentFilter}
                    onChange={(event) =>
                      setAuthorityDepartmentFilter(event.target.value)
                    }
                    className="min-h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"
                  >
                    <option value="all">All departments</option>
                    {masterDepartments.map((department) => (
                      <option key={department} value={department}>
                        {department}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                {authorities
                  .filter((person) => {
                    const query = authoritySearch.trim().toLowerCase();
                    const topics = Array.isArray(person.topics)
                      ? (person.topics as string[]).join(" ")
                      : "";
                    const matchesSearch =
                      !query ||
                      `${person.displayName} ${person.designation} ${person.department ?? ""} ${topics}`
                        .toLowerCase()
                        .includes(query);
                    const matchesDepartment =
                      authorityDepartmentFilter === "all" ||
                      person.department === authorityDepartmentFilter;
                    return matchesSearch && matchesDepartment;
                  })
                  .map((person) => (
                    <article
                      key={person.id}
                      className="flex min-w-0 flex-col justify-between gap-3 rounded-xl border border-orange-100 p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <strong className="block truncate text-sm">
                            {person.displayName}
                          </strong>
                          <small className="block text-slate-500">
                            {person.designation}
                          </small>
                          <small className="block break-words text-slate-500">
                            {Array.isArray(person.topics)
                              ? (person.topics as string[]).join(" · ")
                              : ""}
                          </small>
                        </div>
                        <span
                          className={`shrink-0 text-xs font-semibold ${person.isActive ? "text-emerald-700" : "text-slate-500"}`}
                        >
                          {person.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {canManageHosts && (
                          <>
                            <AuthorityEditor
                              person={person}
                              departments={masterDepartments}
                              teachers={teachers}
                              onSave={async (changes) => {
                                await updateAuthority(person, changes);
                                await loadAuthorities();
                              }}
                            />
                            <button
                              type="button"
                              onClick={() =>
                                void updateAuthority(person, {
                                  isActive: !Boolean(person.isActive),
                                })
                                  .then(loadAuthorities)
                                  .catch((reason: unknown) =>
                                    setError(
                                      reason instanceof Error
                                        ? reason.message
                                        : "Authority update failed.",
                                    ),
                                  )
                              }
                              className="min-h-8 rounded-lg border border-slate-300 px-2 text-xs font-semibold hover:bg-slate-50"
                            >
                              {person.isActive ? "Deactivate" : "Activate"}
                            </button>
                          </>
                        )}
                      </div>
                    </article>
                  ))}
              </div>
              {authorities.length === 0 && (
                <p className="mt-4 text-sm text-slate-500">
                  No booking authorities have been added yet.
                </p>
              )}
            </div>
          </section>
        )}
        {tab === "Settings" && (canSettings || canManageSettings) && (
          <section className="mt-5 max-w-3xl rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-xl font-bold">Booking settings</h2>
            {canManageSettings ? (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Check
                  label="Auto-confirm requests"
                  value={Boolean(settings.autoConfirm)}
                  set={(value) =>
                    setSettings({ ...settings, autoConfirm: value })
                  }
                />
                <Check
                  label="Copy the school office"
                  value={Boolean(settings.officeCopyEnabled)}
                  set={(value) =>
                    setSettings({ ...settings, officeCopyEnabled: value })
                  }
                />
                <SettingField
                  label="Office email"
                  value={text(settings.officeEmail)}
                  onChange={(value) =>
                    setSettings({ ...settings, officeEmail: value })
                  }
                />
                <SettingField
                  label="Topics (comma separated)"
                  value={
                    Array.isArray(settings.topics)
                      ? (settings.topics as string[]).join(", ")
                      : ""
                  }
                  onChange={(value) =>
                    setSettings({
                      ...settings,
                      topics: value
                        .split(",")
                        .map((item) => item.trim())
                        .filter(Boolean),
                    })
                  }
                />
                <SettingField
                  label="School blackout dates (comma separated, YYYY-MM-DD)"
                  value={
                    Array.isArray(settings.blackoutDates)
                      ? (settings.blackoutDates as string[]).join(", ")
                      : ""
                  }
                  onChange={(value) =>
                    setSettings({
                      ...settings,
                      blackoutDates: value
                        .split(",")
                        .map((item) => item.trim())
                        .filter(Boolean),
                    })
                  }
                />
                <SettingField
                  label="Cancellation/reschedule cutoff (hours)"
                  value={text(settings.cancelCutoffHours)}
                  onChange={(value) =>
                    setSettings({
                      ...settings,
                      cancelCutoffHours: Number(value),
                    })
                  }
                />
                <SettingField
                  label="Reminder lead time (hours)"
                  value={text(settings.reminderHours)}
                  onChange={(value) =>
                    setSettings({ ...settings, reminderHours: Number(value) })
                  }
                />
                <SettingField
                  label="Retention days (0 disables purge)"
                  value={text(settings.retentionDays)}
                  onChange={(value) =>
                    setSettings({ ...settings, retentionDays: Number(value) })
                  }
                />
                <label className="text-sm font-semibold sm:col-span-2">
                  What to bring
                  <textarea
                    value={text(settings.whatToBring)}
                    onChange={(event) =>
                      setSettings({
                        ...settings,
                        whatToBring: event.target.value,
                      })
                    }
                    className="mt-1 min-h-20 w-full rounded-xl border border-slate-300 p-3"
                  />
                </label>
                <button
                  onClick={() =>
                    void saveSettings().catch((reason: unknown) =>
                      setError(
                        reason instanceof Error
                          ? reason.message
                          : "Settings could not be saved.",
                      ),
                    )
                  }
                  className="min-h-11 rounded-xl bg-[#e36005] px-4 font-semibold text-white"
                >
                  Save settings
                </button>
                {canManageSettings && Number(settings.retentionDays) > 0 && (
                  <div className="sm:col-span-2 rounded-xl border border-amber-300 bg-amber-50 p-4">
                    <label className="flex items-start gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={purgeArmed}
                        onChange={(event) =>
                          setPurgeArmed(event.target.checked)
                        }
                        className="mt-1"
                      />
                      <span>
                        Confirm purge of completed and cancelled bookings older
                        than {String(settings.retentionDays)} days, including
                        delivery logs.
                      </span>
                    </label>
                    <button
                      type="button"
                      disabled={!purgeArmed}
                      onClick={() =>
                        void purgeBookings().catch((reason: unknown) =>
                          setError(
                            reason instanceof Error
                              ? reason.message
                              : "Purge failed.",
                          ),
                        )
                      }
                      className="mt-3 min-h-10 rounded-lg bg-red-700 px-3 font-semibold text-white disabled:opacity-50"
                    >
                      Purge eligible booking data
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                {Object.entries(settings)
                  .filter(([key]) => key !== "timezone")
                  .map(([key, value]) => (
                    <div key={key}>
                      <dt className="font-semibold">{key}</dt>
                      <dd>
                        {Array.isArray(value)
                          ? value.join(", ")
                          : String(value)}
                      </dd>
                    </div>
                  ))}
              </dl>
            )}
          </section>
        )}
        {selected && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-detail-title"
            className="fixed inset-0 z-50 flex justify-end bg-black/40"
            onClick={() => setSelected(null)}
          >
            <section
              className="h-full w-full max-w-2xl overflow-y-auto bg-white p-5 shadow-2xl sm:p-7"
              onClick={(event) => event.stopPropagation()}
            >
              <button
                className="float-right rounded-lg px-3 py-2 focus-visible:ring-2 focus-visible:ring-orange-500"
                onClick={() => setSelected(null)}
              >
                Close
              </button>
              <h2 id="booking-detail-title" className="text-xl font-bold">
                Booking {text(selected.referenceCode)}
              </h2>
              <dl className="mt-5 grid gap-3 sm:grid-cols-2">
                {Object.entries(selected.requester ?? {}).map(
                  ([key, value]) => (
                    <div key={key}>
                      <dt className="text-xs font-bold uppercase text-slate-500">
                        {key}
                      </dt>
                      <dd className="mt-1 break-words">{text(value)}</dd>
                    </div>
                  ),
                )}
                {[
                  ["Purpose", selected.purpose],
                  ...(selected.purpose === "Other"
                    ? [
                        [
                          "Other purpose details",
                          selected.purposeDetails,
                        ] as const,
                      ]
                    : []),
                  ["Department", selected.topic],
                  ["Preferred staff", selected.preferredStaff],
                  ["Flexible appointment", selected.flexible ? "Yes" : "No"],
                  ["Additional information", selected.additionalInfo],
                  ["Message", selected.message],
                  ["Mode", selected.mode],
                  ["Status", selected.status],
                  ["Authority", selected.authority?.name],
                  ["When (IST)", dateText(selected.slotStart)],
                  ["Consent", JSON.stringify(selected.privacyConsent)],
                  ["Assigned owner", JSON.stringify(selected.assignedToUid)],
                ].map(([label, value]) => (
                  <div key={String(label)}>
                    <dt className="text-xs font-bold uppercase text-slate-500">
                      {text(label)}
                    </dt>
                    <dd className="mt-1 break-words">{text(value)}</dd>
                  </div>
                ))}
              </dl>
              <h3 className="mt-6 font-bold">Status history</h3>
              <ul className="mt-2 space-y-2">
                {(Array.isArray(selected.statusHistory)
                  ? selected.statusHistory
                  : []
                ).map((event, index) => (
                  <li
                    key={index}
                    className="rounded-xl bg-slate-50 p-3 text-sm"
                  >
                    {JSON.stringify(event)}
                  </li>
                ))}
              </ul>
              <h3 className="mt-6 font-bold">Internal notes</h3>
              <ul className="mt-2 space-y-2">
                {(Array.isArray(selected.internalNotes)
                  ? selected.internalNotes
                  : []
                ).map((note, index) => (
                  <li
                    key={index}
                    className="rounded-xl bg-slate-50 p-3 text-sm"
                  >
                    {JSON.stringify(note)}
                  </li>
                ))}
              </ul>
              {canRespond && (
                <AddNote
                  bookingId={selected.id}
                  onDone={async () => {
                    await loadBookings();
                  }}
                />
              )}
              <h3 className="mt-6 font-bold">Email delivery log</h3>
              <ul className="mt-2 space-y-2">
                {logs.map((log) => (
                  <li
                    key={String(log.id)}
                    className="rounded-xl bg-slate-50 p-3 text-sm"
                  >
                    {text(log.kind)} · {text(log.recipient)} ·{" "}
                    {text(log.status)} · {text(log.attempts)} attempt(s){" "}
                    {log.lastError ? `· ${text(log.lastError)}` : ""}
                  </li>
                ))}
              </ul>
              {canRespond && (
                <button
                  onClick={() =>
                    void action(selected, "resend").catch((reason: unknown) =>
                      setError(
                        reason instanceof Error
                          ? reason.message
                          : "Resend failed.",
                      ),
                    )
                  }
                  className="mt-4 min-h-10 rounded-xl border px-4 text-sm font-semibold"
                >
                  Resend notification
                </button>
              )}
            </section>
          </div>
        )}
      </div>
    </main>
  );
}

function Summary({
  title,
  values,
}: {
  title: string;
  values: Record<string, number>;
}) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4">
      <h2 className="font-bold">{title}</h2>
      <ul className="mt-2 space-y-2">
        {Object.entries(values)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 8)
          .map(([label, count]) => (
            <li key={label} className="flex justify-between gap-3 text-sm">
              <span>{label}</span>
              <strong>{count}</strong>
            </li>
          ))}
      </ul>
    </article>
  );
}
function CalendarWeek({
  rows,
  onOpen,
}: {
  rows: BookingRow[];
  onOpen: (row: BookingRow) => void;
}) {
  const today = () =>
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  const [weekStart, setWeekStart] = useState(() => {
    const date = new Date(`${today()}T00:00:00Z`);
    const mondayOffset = (date.getUTCDay() + 6) % 7;
    date.setUTCDate(date.getUTCDate() - mondayOffset);
    return date.toISOString().slice(0, 10);
  });
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(`${weekStart}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + index);
    const key = date.toISOString().slice(0, 10);
    const label = new Date(`${key}T12:00:00+05:30`).toLocaleDateString(
      "en-IN",
      {
        timeZone: "Asia/Kolkata",
        weekday: "short",
        day: "numeric",
        month: "short",
      },
    );
    const appointments = rows
      .filter((row) => {
        const value =
          row.slotStart &&
          typeof row.slotStart === "object" &&
          "_seconds" in row.slotStart
            ? new Date(Number(row.slotStart._seconds) * 1000)
            : new Date(String(row.slotStart ?? ""));
        return (
          !Number.isNaN(value.getTime()) &&
          new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Kolkata",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
          }).format(value) === key
        );
      })
      .sort((a, b) => {
        const timestamp = (row: BookingRow) =>
          row.slotStart &&
          typeof row.slotStart === "object" &&
          "_seconds" in row.slotStart
            ? Number(row.slotStart._seconds) * 1000
            : new Date(String(row.slotStart ?? "")).getTime();
        return timestamp(a) - timestamp(b);
      });
    return { key, label, appointments };
  });
  function shiftWeek(amount: number) {
    const date = new Date(`${weekStart}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + amount * 7);
    setWeekStart(date.toISOString().slice(0, 10));
  }
  return (
    <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4">
      <div className="mb-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => shiftWeek(-1)}
          className="rounded-lg border px-3 py-2 text-sm font-semibold"
        >
          Previous week
        </button>
        <h2 className="text-sm font-bold">Week of {weekStart} (IST)</h2>
        <button
          type="button"
          onClick={() => shiftWeek(1)}
          className="rounded-lg border px-3 py-2 text-sm font-semibold"
        >
          Next week
        </button>
      </div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-7">
        {days.map((day) => (
          <section
            key={day.key}
            aria-label={day.label}
            className="min-h-36 rounded-xl border border-slate-200 bg-slate-50 p-3"
          >
            <h3 className="font-bold">{day.label}</h3>
            {day.appointments.length ? (
              <ul className="mt-2 space-y-2">
                {day.appointments.map((row) => (
                  <li key={row.id}>
                    <button
                      type="button"
                      onClick={() => onOpen(row)}
                      className="w-full rounded-lg border border-slate-200 bg-white p-2 text-left text-xs hover:border-orange-400 focus-visible:ring-2 focus-visible:ring-orange-500"
                    >
                      <span className="font-bold">
                        {dateText(row.slotStart)}
                      </span>
                      <br />
                      {text(row.requester?.name)}
                      <br />
                      <span className="text-slate-600">
                        {text(row.authority?.name)} ? {text(row.status)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-xs text-slate-500">No appointments</p>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
function ActionButton({
  label,
  run,
  disabled = false,
  onError,
}: {
  label: string;
  run: () => Promise<void>;
  disabled?: boolean;
  onError: (message: string) => void;
}) {
  return (
    <button
      disabled={disabled}
      onClick={() =>
        void run().catch((reason: unknown) =>
          onError(reason instanceof Error ? reason.message : "Action failed."),
        )
      }
      className="rounded-lg border border-slate-300 px-2 py-1 text-xs font-semibold hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-orange-500 disabled:opacity-50"
    >
      {label}
    </button>
  );
}
function Field({
  label,
  name,
  type = "text",
}: {
  label: string;
  name: string;
  type?: string;
}) {
  return (
    <label className="block text-sm font-semibold">
      {label}
      <input
        name={name}
        type={type}
        required
        className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 px-2"
      />
    </label>
  );
}
function SettingField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block text-sm font-semibold">
      {label}
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 px-2"
      />
    </label>
  );
}
function Check({
  label,
  value,
  set,
}: {
  label: string;
  value: boolean;
  set: (value: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-2 text-sm font-semibold">
      <input
        type="checkbox"
        checked={value}
        onChange={(event) => set(event.target.checked)}
        className="size-4 accent-orange-600"
      />
      {label}
    </label>
  );
}
function AvailabilityFields({
  weeklyAvailability,
  onWeeklyAvailabilityChange,
  blackoutDates,
  onBlackoutDatesChange,
  modalLayout = false,
}: {
  weeklyAvailability: WeeklyAvailability;
  onWeeklyAvailabilityChange: (value: WeeklyAvailability) => void;
  blackoutDates: string[];
  onBlackoutDatesChange: (value: string[]) => void;
  modalLayout?: boolean;
}) {
  const [dateToAdd, setDateToAdd] = useState("");
  function updateWindow(
    day: Weekday,
    index: number,
    field: keyof AvailabilityWindow,
    value: string,
  ) {
    onWeeklyAvailabilityChange({
      ...weeklyAvailability,
      [day]: weeklyAvailability[day].map((window, windowIndex) =>
        windowIndex === index ? { ...window, [field]: value } : window,
      ),
    });
  }
  function addWindow(day: Weekday) {
    const windows = weeklyAvailability[day];
    if (windows.length >= 12 || windows.at(-1)?.end === "23:59") return;
    const lastEnd = windows.at(-1)?.end ?? "09:00";
    const [hours, minutes] = lastEnd.split(":").map(Number);
    const startMinutes = hours * 60 + minutes;
    const endMinutes = Math.min(startMinutes + 60, 23 * 60 + 59);
    const start = `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
    const end = `${String(Math.floor(endMinutes / 60)).padStart(2, "0")}:${String(endMinutes % 60).padStart(2, "0")}`;
    onWeeklyAvailabilityChange({
      ...weeklyAvailability,
      [day]: [...windows, { start, end }],
    });
  }
  if (modalLayout) {
    return (
      <section className="min-w-0 space-y-3 lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <div className="border-b border-orange-200 pb-2">
          <h3 className="m-0 text-lg font-bold">Weekly availability</h3>
          <p className="mb-0 mt-1 text-sm text-slate-600">
            Start and end times are in India Standard Time.
          </p>
        </div>
        <div className="divide-y divide-orange-100">
          {weekdays.map((day) => (
            <section
              key={day}
              className="py-2"
              aria-label={`${day} availability`}
            >
              <div className="grid gap-2 sm:grid-cols-[7rem_minmax(0,1fr)] sm:items-center">
                <h4 className="m-0 text-sm font-bold">{day}</h4>
                <div className="space-y-2">
                  {weeklyAvailability[day].length === 0 ? (
                    <p className="m-0 text-xs text-slate-500">Unavailable</p>
                  ) : (
                    weeklyAvailability[day].map((window, index) => (
                      <div
                        key={`${day}-${index}`}
                        className="grid grid-cols-2 items-center gap-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto_auto]"
                      >
                        <label
                          className="sr-only"
                          htmlFor={`${day}-${index}-start`}
                        >
                          Start time
                        </label>
                        <input
                          id={`${day}-${index}-start`}
                          aria-label={`${day} start time`}
                          type="time"
                          required
                          value={window.start}
                          onChange={(event) =>
                            updateWindow(
                              day,
                              index,
                              "start",
                              event.target.value,
                            )
                          }
                          className="min-h-11 w-full min-w-0 rounded-xl border border-slate-300 px-3"
                        />
                        <label
                          className="sr-only"
                          htmlFor={`${day}-${index}-end`}
                        >
                          End time
                        </label>
                        <input
                          id={`${day}-${index}-end`}
                          aria-label={`${day} end time`}
                          type="time"
                          required
                          value={window.end}
                          onChange={(event) =>
                            updateWindow(day, index, "end", event.target.value)
                          }
                          className="min-h-11 w-full min-w-0 rounded-xl border border-slate-300 px-3"
                        />
                        <button
                          type="button"
                          aria-label={`Remove ${day} time window ${index + 1}`}
                          onClick={() =>
                            onWeeklyAvailabilityChange({
                              ...weeklyAvailability,
                              [day]: weeklyAvailability[day].filter(
                                (_, windowIndex) => windowIndex !== index,
                              ),
                            })
                          }
                          className="col-span-2 min-h-11 rounded-xl border border-slate-300 px-3 text-sm font-semibold xl:col-span-1"
                        >
                          Remove
                        </button>
                      </div>
                    ))
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => addWindow(day)}
                  disabled={
                    weeklyAvailability[day].length >= 12 ||
                    weeklyAvailability[day].at(-1)?.end === "23:59"
                  }
                  className="min-h-10 justify-self-start rounded-xl border border-orange-300 px-3 text-sm font-semibold text-orange-800 hover:bg-orange-50 disabled:cursor-not-allowed disabled:opacity-50 sm:col-start-2 xl:justify-self-end"
                >
                  Add time
                </button>
              </div>
            </section>
          ))}
        </div>
        <section className="border-t border-orange-200 pt-3">
          <h4 className="m-0 text-sm font-bold">Blocked dates</h4>
          <label className="mt-2 block text-xs font-semibold">
            Add a date when this host is unavailable
            <input
              type="date"
              value={dateToAdd}
              onChange={(event) => setDateToAdd(event.target.value)}
              className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3"
            />
          </label>
          <button
            type="button"
            disabled={!dateToAdd || blackoutDates.includes(dateToAdd)}
            onClick={() => {
              onBlackoutDatesChange([...blackoutDates, dateToAdd].sort());
              setDateToAdd("");
            }}
            className="mt-2 min-h-10 rounded-xl border border-orange-300 px-3 text-sm font-semibold text-orange-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Add blocked date
          </button>
          {blackoutDates.length > 0 && (
            <ul className="mb-0 mt-3 flex flex-wrap gap-2 p-0">
              {blackoutDates.map((date) => (
                <li
                  key={date}
                  className="flex list-none items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-semibold"
                >
                  <time dateTime={date}>{date}</time>
                  <button
                    type="button"
                    aria-label={`Remove blocked date ${date}`}
                    onClick={() =>
                      onBlackoutDatesChange(
                        blackoutDates.filter((item) => item !== date),
                      )
                    }
                    className="text-slate-600 hover:text-red-700"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </section>
    );
  }
  return (
    <section className="rounded-xl border border-orange-200 p-3 sm:col-span-2">
      <h3 className="m-0 text-sm font-bold">
        Weekly availability and blocked dates{" "}
        <span className="font-normal text-slate-500">India Standard Time</span>
      </h3>
      <div className="mt-3 space-y-4">
        <p className="m-0 text-xs text-slate-600">
          Add one or more appointment windows for each weekday.
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {weekdays.map((day) => (
            <section
              key={day}
              className="min-w-0 rounded-lg border border-orange-200 p-2"
              aria-label={`${day} availability`}
            >
              <div className="grid grid-cols-[4rem_minmax(0,1fr)_auto] items-center gap-2">
                <h4 className="m-0 text-xs font-bold">{day}</h4>
                {weeklyAvailability[day].length === 0 ? (
                  <p className="m-0 text-xs text-slate-500">Unavailable</p>
                ) : (
                  <div className="min-w-0 space-y-1.5">
                    {weeklyAvailability[day].map((window, index) => (
                      <div
                        key={`${day}-${index}`}
                        className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-center gap-1.5"
                      >
                        <input
                          aria-label={`${day} start time`}
                          type="time"
                          required
                          value={window.start}
                          onChange={(event) =>
                            updateWindow(
                              day,
                              index,
                              "start",
                              event.target.value,
                            )
                          }
                          className="min-h-9 w-full min-w-0 rounded-lg border border-slate-300 px-2 text-xs"
                        />
                        <input
                          aria-label={`${day} end time`}
                          type="time"
                          required
                          value={window.end}
                          onChange={(event) =>
                            updateWindow(day, index, "end", event.target.value)
                          }
                          className="min-h-9 w-full min-w-0 rounded-lg border border-slate-300 px-2 text-xs"
                        />
                        <button
                          type="button"
                          aria-label={`Remove ${day} time window ${index + 1}`}
                          onClick={() =>
                            onWeeklyAvailabilityChange({
                              ...weeklyAvailability,
                              [day]: weeklyAvailability[day].filter(
                                (_, windowIndex) => windowIndex !== index,
                              ),
                            })
                          }
                          className="min-h-9 rounded-lg border border-slate-300 px-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => addWindow(day)}
                  disabled={
                    weeklyAvailability[day].length >= 12 ||
                    weeklyAvailability[day].at(-1)?.end === "23:59"
                  }
                  className="min-h-9 rounded-lg border border-orange-300 px-2 text-xs font-semibold text-orange-800 hover:bg-orange-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Add time
                </button>
              </div>
            </section>
          ))}
        </div>
        <section className="rounded-lg border border-orange-200 p-3 sm:max-w-xl">
          <h4 className="m-0 text-sm font-bold">Blocked dates</h4>
          <p className="mb-2 mt-1 text-xs text-slate-600">
            Use the calendar to block holidays or one-off unavailable dates.
          </p>
          <div className="flex flex-wrap items-end gap-2">
            <label className="text-xs font-semibold">
              Choose date
              <input
                type="date"
                value={dateToAdd}
                onChange={(event) => setDateToAdd(event.target.value)}
                className="mt-1 min-h-9 rounded-lg border border-slate-300 px-2"
              />
            </label>
            <button
              type="button"
              disabled={!dateToAdd || blackoutDates.includes(dateToAdd)}
              onClick={() => {
                onBlackoutDatesChange(
                  [...blackoutDates, dateToAdd].sort((a, b) =>
                    a.localeCompare(b),
                  ),
                );
                setDateToAdd("");
              }}
              className="min-h-9 rounded-lg bg-[#e36005] px-3 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              Add date
            </button>
          </div>
          {blackoutDates.length > 0 && (
            <ul className="mb-0 mt-3 flex flex-wrap gap-2 p-0">
              {blackoutDates.map((date) => (
                <li
                  key={date}
                  className="flex list-none items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-semibold"
                >
                  <time dateTime={date}>{date}</time>
                  <button
                    type="button"
                    aria-label={`Remove blocked date ${date}`}
                    onClick={() =>
                      onBlackoutDatesChange(
                        blackoutDates.filter((item) => item !== date),
                      )
                    }
                    className="font-bold text-slate-600 hover:text-red-700"
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </section>
  );
}
function AuthorityEditor({
  person,
  departments,
  teachers,
  onSave,
}: {
  person: AuthorityRow;
  departments: string[];
  teachers: TeacherOption[];
  onSave: (changes: Record<string, unknown>) => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [directoryUsers, setDirectoryUsers] = useState<AdminDirectoryUser[]>(
    [],
  );
  const [directorySearch, setDirectorySearch] = useState("");
  const [linkedEmail, setLinkedEmail] = useState(
    String(person.linkedUserEmail || person.email || ""),
  );
  const [linkedUid, setLinkedUid] = useState(
    String(person.linkedUserUid ?? ""),
  );
  const [linkedTeacherId, setLinkedTeacherId] = useState(
    String(person.linkedTeacherId ?? ""),
  );
  const [department, setDepartment] = useState(String(person.department ?? ""));
  const [weeklyAvailability, setWeeklyAvailability] = useState(() =>
    normalizeWeeklyAvailability(person.weeklyAvailability),
  );
  const [blackoutDates, setBlackoutDates] = useState<string[]>(() =>
    Array.isArray(person.blackoutDates)
      ? (person.blackoutDates as string[])
      : [],
  );
  useEffect(() => {
    setWeeklyAvailability(
      normalizeWeeklyAvailability(person.weeklyAvailability),
    );
    setBlackoutDates(
      Array.isArray(person.blackoutDates)
        ? (person.blackoutDates as string[])
        : [],
    );
  }, [person.weeklyAvailability, person.blackoutDates]);
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    void fetch(
      "/api/admin/users?page=1&pageSize=100&sort=fullName&direction=asc",
      { cache: "no-store" },
    )
      .then(async (response) => {
        const data = (await response.json()) as {
          users?: AdminDirectoryUser[];
        };
        if (response.ok && !cancelled) setDirectoryUsers(data.users ?? []);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) setOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open, busy]);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const availabilityError = weeklyAvailabilityError(weeklyAvailability);
    if (availabilityError) {
      setError(availabilityError);
      setBusy(false);
      return;
    }
    const form = new FormData(event.currentTarget);
    const changes = {
      email: linkedEmail.trim().toLowerCase(),
      linkedUserUid: linkedUid,
      linkedUserEmail: linkedEmail.trim().toLowerCase(),
      linkedTeacherId,
      department: department.trim(),
      topics: String(form.get("topics") ?? "")
        .split(",")
        .map((value) => value.trim())
        .filter(Boolean),
      slotMinutes: Number(form.get("slotMinutes")),
      bufferMinutes: Number(form.get("bufferMinutes")),
      maxPerDay: Number(form.get("maxPerDay")),
      minLeadHours: Number(form.get("minLeadHours")),
      maxAdvanceDays: Number(form.get("maxAdvanceDays")),
      weeklyAvailability,
      blackoutDates,
    };
    try {
      await onSave(changes);
      setOpen(false);
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Authority could not be saved.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-lg border px-2 py-1 text-xs font-semibold"
      >
        Edit
      </button>
      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-3 sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !busy) setOpen(false);
          }}
        >
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby={`edit-authority-title-${person.id}`}
            onSubmit={(event) => void submit(event)}
            className="grid max-h-[94dvh] w-full max-w-[96rem] grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden rounded-3xl border border-orange-200 bg-white text-sm text-[#142456] shadow-2xl"
          >
            <header className="flex items-center justify-between gap-4 border-b border-orange-100 px-5 py-4">
              <h2
                id={`edit-authority-title-${person.id}`}
                className="m-0 text-lg font-bold"
              >
                Edit {person.displayName}
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                disabled={busy}
                aria-label="Close edit authority dialog"
                className="rounded-lg border px-3 py-1.5 font-semibold disabled:opacity-50"
              >
                Close
              </button>
            </header>
            <div className="grid gap-x-8 gap-y-6 overflow-y-auto p-5 lg:grid-cols-[minmax(20rem,0.8fr)_minmax(0,1.2fr)] lg:p-8">
              <section className="space-y-4">
                <h3 className="m-0 text-lg font-bold">Details</h3>
                <label className="text-xs font-semibold">
                  Email
                  <input
                    name="email"
                    value={linkedEmail}
                    onChange={(event) => {
                      const nextEmail = event.target.value;
                      setLinkedEmail(nextEmail);
                      const selectedUser = directoryUsers.find(
                        (user) => user.uid === linkedUid,
                      );
                      if (
                        selectedUser &&
                        selectedUser.email.toLowerCase() !==
                          nextEmail.trim().toLowerCase()
                      ) {
                        setLinkedUid("");
                      }
                    }}
                    type="email"
                    required
                    className="mt-1 min-h-10 w-full rounded-lg border px-2"
                  />
                </label>
                <section className="space-y-2">
                  <h4 className="m-0 text-xs font-semibold">Booking account</h4>
                  {department.trim().toLowerCase() === "class teacher" && (
                    <label className="block text-xs font-semibold">
                      Teacher directory record
                      <select
                        name="linkedTeacherId"
                        required
                        value={linkedTeacherId}
                        onChange={(event) => {
                          const teacher = teachers.find(
                            (item) => item.id === event.target.value,
                          );
                          setLinkedTeacherId(event.target.value);
                          if (teacher?.email) setLinkedEmail(teacher.email);
                        }}
                        className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3"
                      >
                        <option value="">Choose a teacher</option>
                        {teachers.map((teacher) => (
                          <option key={teacher.id} value={teacher.id}>
                            {teacher.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  <label className="block text-xs font-semibold">
                    Find an administrator
                    <input
                      value={directorySearch}
                      onChange={(event) =>
                        setDirectorySearch(event.target.value)
                      }
                      placeholder="Search by name or email"
                      className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3"
                    />
                  </label>
                  <label className="block text-xs font-semibold">
                    Select user
                    <select
                      value={linkedUid}
                      onChange={(event) => {
                        const user = directoryUsers.find(
                          (item) => item.uid === event.target.value,
                        );
                        setLinkedUid(event.target.value);
                        if (user?.email) setLinkedEmail(user.email);
                        setDepartment(user?.department ?? "");
                      }}
                      className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3"
                    >
                      <option value="">No user selected</option>
                      {directoryUsers
                        .filter((user) =>
                          `${user.fullName} ${user.email}`
                            .toLowerCase()
                            .includes(directorySearch.toLowerCase()),
                        )
                        .map((user) => (
                          <option key={user.uid} value={user.uid}>
                            {user.fullName || user.email} · {user.email}
                          </option>
                        ))}
                    </select>
                  </label>
                  <label className="block text-xs font-semibold">
                    Department
                    <select
                      value={department}
                      onChange={(event) => {
                        setDepartment(event.target.value);
                        if (
                          event.target.value.trim().toLowerCase() !==
                          "class teacher"
                        )
                          setLinkedTeacherId("");
                      }}
                      required
                      className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3"
                    >
                      <option value="" disabled>
                        Choose a department
                      </option>
                      {departments.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </label>
                  <p className="m-0 text-xs font-normal text-slate-500">
                    Select an admin account above, or enter its Gmail address in
                    Email. The same address is used for booking messages and
                    account linking.
                  </p>
                </section>
                <label className="block text-xs font-semibold">
                  Topics (comma separated)
                  <textarea
                    name="topics"
                    defaultValue={
                      Array.isArray(person.topics)
                        ? (person.topics as string[]).join(", ")
                        : ""
                    }
                    className="mt-1 min-h-24 w-full rounded-xl border border-slate-300 p-3"
                  />
                </label>
              </section>
              <section className="space-y-3 lg:col-start-1">
                <h3 className="m-0 text-lg font-bold">Booking rules</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  {(
                    [
                      ["Slot minutes", "slotMinutes", 30],
                      ["Buffer minutes", "bufferMinutes", 0],
                      ["Maximum per day", "maxPerDay", 8],
                      ["Minimum lead hours", "minLeadHours", 24],
                      ["Maximum advance days", "maxAdvanceDays", 30],
                    ] as const
                  ).map(([label, name, fallback]) => (
                    <label key={name} className="text-xs font-semibold">
                      {label}
                      <input
                        name={name}
                        type="number"
                        defaultValue={Number(person[name] ?? fallback)}
                        className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3"
                      />
                    </label>
                  ))}
                </div>
              </section>
              <AvailabilityFields
                weeklyAvailability={weeklyAvailability}
                onWeeklyAvailabilityChange={setWeeklyAvailability}
                blackoutDates={blackoutDates}
                onBlackoutDatesChange={setBlackoutDates}
                modalLayout
              />
              {error && (
                <p role="alert" className="text-red-700 lg:col-span-2">
                  {error}
                </p>
              )}
            </div>
            <footer className="flex justify-end gap-2 border-t border-orange-100 px-5 py-4">
              <button
                type="button"
                onClick={() => setOpen(false)}
                disabled={busy}
                className="min-h-10 rounded-lg border px-4 font-semibold disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                disabled={busy}
                className="min-h-10 rounded-lg bg-orange-700 px-4 font-semibold text-white disabled:opacity-50"
              >
                {busy ? "Saving…" : "Save changes"}
              </button>
            </footer>
          </form>
        </div>
      )}
    </>
  );
}
function AddNote({
  bookingId,
  onDone,
}: {
  bookingId: string;
  onDone: () => Promise<void>;
}) {
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void fetch(`/api/admin/bookings/${encodeURIComponent(bookingId)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "note", note }),
        })
          .then(async (response) => {
            const data = (await response.json()) as { error?: string };
            if (!response.ok)
              throw new Error(data.error || "Note could not be added.");
            setNote("");
            return onDone();
          })
          .catch((reason: unknown) =>
            setError(
              reason instanceof Error
                ? reason.message
                : "Note could not be added.",
            ),
          );
      }}
      className="mt-4 space-y-2"
    >
      <label className="block text-sm font-semibold">
        Add internal note
        <textarea
          value={note}
          onChange={(event) => setNote(event.target.value)}
          className="mt-1 min-h-16 w-full rounded-lg border border-slate-300 p-2"
        />
      </label>
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      <button
        disabled={!note.trim()}
        className="rounded-lg bg-slate-800 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
      >
        Add note
      </button>
    </form>
  );
}
