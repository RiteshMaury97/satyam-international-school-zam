"use client";

import { FieldLabel } from "@/components/shared/form/Field";
import { ToastOnMessage } from "@/components/shared/ui/Toast/ToastProvider";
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
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as XLSX from "xlsx";
import { Button } from "@/components/shared/ui/Button";
import { Dialog } from "@/components/shared/ui/Dialog";
import { FilterBar } from "@/components/shared/form/FilterBar";
import { FilterSelect } from "@/components/shared/form/FilterSelect";
import { EmptyState } from "@/components/shared/ui/EmptyState";
import { ClassSectionSessionFilter } from "@/features/master-data/components/ClassSectionSessionFilter";
import {
  CALENDAR_EVENT_TYPE_CONFIG,
  CALENDAR_EVENT_TYPE_OPTIONS,
} from "@/features/school-calendar/calendar-config";
import {
  CalendarGrid,
  EventBadge,
  EventLegend,
} from "@/features/school-calendar/components/CalendarGrid";
import {
  dateRange,
  formatDDMMYYYY,
  formatISODate,
  parseISODate,
  todayInAsiaKolkata,
  type CalendarEvent,
} from "@/features/school-calendar/calendar-utils";
import { formatSchoolDate } from "@/lib/format/date";

function displayDate(value: string) {
  const date = parseISODate(value);
  return date
    ? `${date.toLocaleDateString("en-IN", { weekday: "long", timeZone: "UTC" })}, ${formatSchoolDate(date, { timeZone: "UTC" })}`
    : value;
}
function dayName(value: string) {
  return (
    parseISODate(value)?.toLocaleDateString("en-IN", {
      weekday: "long",
      timeZone: "UTC",
    }) || ""
  );
}
function monthName(value: string) {
  const [year, month] = value.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
function durationDays(event: CalendarEvent) {
  return dateRange(event.startDate, event.endDate).length;
}
function daysUntil(date: string, today: string) {
  const start = parseISODate(today);
  const end = parseISODate(date);
  return start && end
    ? Math.max(0, Math.round((end.getTime() - start.getTime()) / 86400000))
    : 0;
}

export function PublicCalendar({
  initialEvents,
  initialSessionId = "",
  initialError = "",
}: {
  initialEvents: CalendarEvent[];
  initialSessionId?: string;
  initialError?: string;
}) {
  const [events] = useState(initialEvents);
  const [filters, setFilters] = useState({
    classId: "all",
    sectionId: "all",
    sessionId: initialSessionId || "all",
    subjectId: "all",
  });
  const [typeFilter, setTypeFilter] = useState("all");
  const [view, setView] = useState<"calendar" | "table">("table");
  const [viewMonth, setViewMonth] = useState(() =>
    todayInAsiaKolkata().slice(0, 7),
  );
  const [focusedDate, setFocusedDate] = useState(todayInAsiaKolkata());
  const [selectedDate, setSelectedDate] = useState("");
  const [error, setError] = useState(initialError);
  const focusAfterKeyboard = useRef(false);
  const today = todayInAsiaKolkata();

  useEffect(() => {
    if (window.matchMedia("(min-width: 768px)").matches) setView("calendar");
  }, []);
  useEffect(() => {
    if (!focusAfterKeyboard.current) return;
    focusAfterKeyboard.current = false;
    requestAnimationFrame(() =>
      document
        .querySelector<HTMLButtonElement>(
          `[data-calendar-date="${focusedDate}"]`,
        )
        ?.focus(),
    );
  }, [focusedDate, viewMonth]);

  const onAcademicFiltersChange = useCallback(
    (next: typeof filters) => setFilters(next),
    [],
  );
  const sessionClassEvents = useMemo(
    () =>
      events.filter(
        (event) =>
          (filters.sessionId === "all" ||
            event.sessionId === filters.sessionId ||
            (!event.sessionId && event.legacy)) &&
          (filters.classId === "all" ||
            event.classIds.length === 0 ||
            event.classIds.includes(filters.classId)),
      ),
    [events, filters],
  );
  const visibleEvents = useMemo(
    () =>
      sessionClassEvents.filter(
        (event) => typeFilter === "all" || event.type === typeFilter,
      ),
    [sessionClassEvents, typeFilter],
  );
  const monthEvents = visibleEvents.filter(
    (event) =>
      event.startDate.slice(0, 7) === viewMonth ||
      (event.startDate < `${viewMonth}-01` &&
        event.endDate >= `${viewMonth}-01`),
  );
  const selectedDayEvents = visibleEvents.filter(
    (event) => event.startDate <= selectedDate && event.endDate >= selectedDate,
  );
  const holidays = sessionClassEvents
    .filter((event) => event.type === "holiday")
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
  const nextEvent = visibleEvents
    .filter((event) => event.endDate >= today)
    .sort((a, b) => a.startDate.localeCompare(b.startDate))[0];
  const monthGroups = useMemo(() => {
    const groups = new Map<string, CalendarEvent[]>();
    for (const event of visibleEvents) {
      const month = event.startDate.slice(0, 7);
      groups.set(month, [...(groups.get(month) || []), event]);
    }
    return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [visibleEvents]);
  const [year, month] = viewMonth.split("-").map(Number);

  function shiftMonth(amount: number) {
    const date = new Date(Date.UTC(year, month - 1 + amount, 1));
    setViewMonth(
      `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`,
    );
  }
  function chooseDate(date: string) {
    setSelectedDate(date);
    setFocusedDate(date);
  }
  function navigateDate(date: string, key: string) {
    const parsed = parseISODate(date);
    if (!parsed) return;
    const amount =
      key === "ArrowLeft"
        ? -1
        : key === "ArrowRight"
          ? 1
          : key === "ArrowUp"
            ? -7
            : 7;
    const next = formatISODate(new Date(parsed.getTime() + amount * 86400000));
    focusAfterKeyboard.current = true;
    setFocusedDate(next);
    if (next.slice(0, 7) !== viewMonth) setViewMonth(next.slice(0, 7));
  }
  function downloadICS() {
    const escape = (value: string) =>
      value
        .replace(/\\/g, "\\\\")
        .replace(/,/g, "\\,")
        .replace(/;/g, "\\;")
        .replace(/\n/g, "\\n");
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Satyam International School//Academic Calendar//EN",
    ];
    for (const event of visibleEvents) {
      lines.push(
        "BEGIN:VEVENT",
        `UID:${event.id}@satyaminternationalschool.edu.in`,
        `DTSTAMP:${new Date()
          .toISOString()
          .replace(/[-:]/g, "")
          .replace(/\.\d{3}/, "")}`,
        `DTSTART;VALUE=DATE:${event.startDate.replace(/-/g, "")}`,
      );
      const nextDay = new Date(
        Date.UTC(
          Number(event.endDate.slice(0, 4)),
          Number(event.endDate.slice(5, 7)) - 1,
          Number(event.endDate.slice(8, 10)) + 1,
        ),
      );
      lines.push(
        `DTEND;VALUE=DATE:${formatISODate(nextDay).replace(/-/g, "")}`,
        `SUMMARY:${escape(event.title)}`,
        `DESCRIPTION:${escape(event.description)}`,
        "END:VEVENT",
      );
    }
    lines.push("END:VCALENDAR");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" }),
    );
    link.download = "school-calendar.ics";
    link.click();
    URL.revokeObjectURL(link.href);
  }
  function downloadHolidayExcel() {
    const rows = holidays.map((event) => ({
      Date: formatDDMMYYYY(event.startDate),
      Day: dayName(event.startDate),
      Name: event.title,
      Duration: durationDays(event),
      "End Date": formatDDMMYYYY(event.endDate),
      Description: event.description,
    }));
    const sheet = XLSX.utils.json_to_sheet(rows);
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, sheet, "Holidays");
    XLSX.writeFile(book, "school-holidays.xlsx");
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <section className="mb-5 grid gap-3 sm:grid-cols-2">
        <article className="flex items-center gap-4 rounded-2xl border border-orange-200 bg-gradient-to-r from-orange-50 to-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Holidays this session
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {holidays.length}
          </p>
        </article>
        <article className="flex items-center gap-4 rounded-2xl border border-orange-200 bg-gradient-to-r from-orange-50 to-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Next holiday or event
          </p>
          {nextEvent ? (
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {nextEvent.title}{" "}
              <span className="font-normal text-slate-600">
                in {daysUntil(nextEvent.startDate, today)} days ·{" "}
                {displayDate(nextEvent.startDate)}
              </span>
            </p>
          ) : (
            <p className="mt-1 text-sm text-slate-600">No upcoming events</p>
          )}
        </article>
      </section>

      <FilterBar className="mb-5 grid gap-3 rounded-2xl border border-orange-100 bg-white p-4 shadow-sm lg:grid-cols-[minmax(0,1fr)_260px]">
        <ClassSectionSessionFilter
          showClass
          showSession
          showSection={false}
          onChange={onAcademicFiltersChange}
          source="public"
        />
        <FilterSelect
          label="Event type"
          value={typeFilter}
          onChange={setTypeFilter}
          options={CALENDAR_EVENT_TYPE_OPTIONS}
        />
      </FilterBar>

      <section
        aria-label="Academic calendar"
        className="space-y-4 rounded-2xl border border-orange-200 bg-white p-4 shadow-sm sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="m-0 flex items-center gap-2 text-xl font-extrabold text-[#142b50]">
              <span className="text-2xl text-orange-600">▦</span>
              {monthName(viewMonth)}
            </p>
            <h2 className="mt-1 text-sm font-medium text-slate-600">
              School events and holidays
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant={view === "calendar" ? "primary" : "outline"}
              size="sm"
              onClick={() => setView("calendar")}
            >
              Calendar
            </Button>
            <Button
              type="button"
              variant={view === "table" ? "primary" : "outline"}
              size="sm"
              onClick={() => setView("table")}
            >
              Table
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={downloadICS}
            >
              Add to calendar (.ics)
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={downloadHolidayExcel}
            >
              Download holidays (Excel)
            </Button>
          </div>
        </div>
        <EventLegend />
        {error ? (
          <>
            <ToastOnMessage
              message={error}
              title="Calendar unavailable"
              description="Calendar events could not be loaded. Try again shortly."
            />
            <div className="min-h-[28rem]" aria-hidden="true" />
          </>
        ) : view === "calendar" ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => shiftMonth(-1)}
                >
                  Previous
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setViewMonth(today.slice(0, 7));
                    setFocusedDate(today);
                  }}
                >
                  Today
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => shiftMonth(1)}
                >
                  Next
                </Button>
              </div>
              <FieldLabel className="flex items-center gap-2 text-sm text-slate-600">
                Month{" "}
                <input
                  aria-label="Choose calendar month"
                  type="month"
                  value={viewMonth}
                  onChange={(event) => setViewMonth(event.target.value)}
                  className="rounded-lg border border-slate-300 px-2 py-1.5"
                />
              </FieldLabel>
            </div>
            <CalendarGrid
              year={year}
              monthIndex={month - 1}
              events={monthEvents}
              today={today}
              selectedDate={selectedDate}
              focusedDate={focusedDate}
              onSelectDate={chooseDate}
              onKeyNavigate={navigateDate}
            />
            {!monthEvents.length && (
              <p className="rounded-lg bg-slate-50 p-4 text-center text-sm text-slate-600">
                No events this month.
              </p>
            )}
          </div>
        ) : monthGroups.length ? (
          <div className="space-y-5">
            {monthGroups.map(([monthKey, items]) => (
              <section key={monthKey} aria-labelledby={`agenda-${monthKey}`}>
                <h3
                  id={`agenda-${monthKey}`}
                  className="mb-2 text-sm font-bold text-slate-800"
                >
                  {monthName(monthKey)}
                </h3>
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <Table className="w-full min-w-[720px] text-left text-sm">
                    <TableHeader className="bg-slate-50 text-xs uppercase text-slate-600">
                      <TableRow>
                        <TableHead className="p-3">Date</TableHead>
                        <TableHead className="p-3">Event</TableHead>
                        <TableHead className="p-3">Type</TableHead>
                        <TableHead className="p-3">Session</TableHead>
                        <TableHead className="p-3">Details</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {items.map((event) => (
                        <TableRow key={event.id} className="border-t">
                          <TableCell className="p-3 align-top">
                            {displayDate(event.startDate)}
                            {event.endDate !== event.startDate && (
                              <span className="block text-xs text-slate-500">
                                through {displayDate(event.endDate)}
                              </span>
                            )}
                          </TableCell>
                          <TableCell className="p-3 align-top font-semibold">
                            {event.title}
                          </TableCell>
                          <TableCell className="p-3 align-top">
                            <EventBadge type={event.type} />
                          </TableCell>
                          <TableCell className="p-3 align-top">
                            {event.sessionName || "—"}
                            {event.legacySessionText && (
                              <span className="block text-xs text-slate-500">
                                {event.legacySessionText}
                              </span>
                            )}
                          </TableCell>
                          <TableCell className="p-3 align-top text-slate-600">
                            {event.description ||
                              (event.isAllDay
                                ? "All day"
                                : `${event.startTime}–${event.endTime}`)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </section>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No calendar events"
            description="There are no published events for the selected session and filters."
          />
        )}
      </section>

      <section className="mt-7 space-y-3" aria-labelledby="holiday-list-title">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="m-0 text-xs font-semibold uppercase tracking-wide text-orange-700">
              Plan ahead
            </p>
            <h2 id="holiday-list-title" className="mt-1 text-xl font-bold">
              Holidays
            </h2>
          </div>
          <span className="text-sm text-slate-600">
            {holidays.length} holidays listed
          </span>
        </div>
        {holidays.length ? (
          <div className="overflow-x-auto rounded-xl border border-orange-100 bg-white">
            <Table className="w-full min-w-[540px] text-left text-sm">
              <TableHeader className="bg-orange-50 text-xs uppercase text-[#142b50]">
                <TableRow>
                  <TableHead className="p-3">Date</TableHead>
                  <TableHead className="p-3">Day</TableHead>
                  <TableHead className="p-3">Holiday</TableHead>
                  <TableHead className="p-3">Duration</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {holidays.map((event) => (
                  <TableRow key={event.id} className="border-t">
                    <TableCell className="p-3">
                      {displayDate(event.startDate)}
                      {event.startDate !== event.endDate && (
                        <span className="block text-xs text-slate-500">
                          to {displayDate(event.endDate)}
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="p-3">
                      {dayName(event.startDate)}
                    </TableCell>
                    <TableCell className="p-3 font-semibold">
                      {event.title}
                    </TableCell>
                    <TableCell className="p-3">
                      {durationDays(event)}{" "}
                      {durationDays(event) === 1 ? "day" : "days"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <EmptyState
            title="No holidays listed"
            description="Published holidays for this session will appear here."
          />
        )}
      </section>

      <section
        className="mt-6 rounded-2xl border border-orange-100 bg-white p-5 shadow-sm"
        aria-labelledby="calendar-notes-title"
      >
        <h2
          id="calendar-notes-title"
          className="flex items-center gap-3 text-xl font-extrabold text-[#142b50]"
        >
          <span className="text-2xl text-orange-600">ⓘ</span>Important Notes
        </h2>
        <ul className="mt-4 grid gap-3 border-t border-orange-100 pt-4 text-sm leading-6 text-slate-700 sm:grid-cols-2">
          <li className="flex gap-2">
            <span className="text-orange-600">●</span>Calendar events are shown
            for the selected academic session and filters.
          </li>
          <li className="flex gap-2">
            <span className="text-orange-600">●</span>Dates may change as school
            requirements evolve.
          </li>
          <li className="flex gap-2">
            <span className="text-orange-600">●</span>Please check this page
            regularly for updates.
          </li>
          <li className="flex gap-2">
            <span className="text-orange-600">●</span>Examination dates and
            detailed schedules may be published separately.
          </li>
        </ul>
      </section>

      <Dialog
        open={Boolean(selectedDate)}
        onClose={() => setSelectedDate("")}
        title={selectedDate ? displayDate(selectedDate) : "Calendar events"}
      >
        <div className="max-h-[65vh] space-y-3 overflow-y-auto p-5">
          {selectedDayEvents.length ? (
            selectedDayEvents.map((event) => (
              <article
                key={event.id}
                className="rounded-xl border border-slate-200 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-bold text-slate-900">{event.title}</h3>
                  <EventBadge type={event.type} />
                </div>
                {event.description && (
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {event.description}
                  </p>
                )}
                <p className="mt-2 text-xs text-slate-500">
                  {event.isAllDay
                    ? "All day"
                    : `${event.startTime}–${event.endTime}`}
                  {event.endDate !== event.startDate
                    ? ` · ${displayDate(event.startDate)} to ${displayDate(event.endDate)}`
                    : ""}
                  {event.legacySessionText
                    ? ` · Legacy session: ${event.legacySessionText}`
                    : event.sessionName
                      ? ` · ${event.sessionName}`
                      : ""}
                </p>
              </article>
            ))
          ) : (
            <p className="text-sm text-slate-600">No events on this day.</p>
          )}
        </div>
      </Dialog>
    </div>
  );
}
