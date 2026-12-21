"use client";

import {
  CalendarDays as CalendarBlank,
  Presentation as ChalkboardTeacher,
  ClipboardList as ClipboardText,
  PartyPopper as Confetti,
  Leaf,
  UsersRound as UsersThree,
} from "lucide-react";
import {
  rangeBarSegments,
  monthMatrix,
  type CalendarEvent,
} from "@/features/school-calendar/calendar-utils";
import { CALENDAR_EVENT_TYPE_CONFIG } from "@/features/school-calendar/calendar-config";

const icons = {
  calendar: CalendarBlank,
  school: ChalkboardTeacher,
  celebrate: Confetti,
  exam: ClipboardText,
  vacation: Leaf,
  meeting: UsersThree,
};

const tone: Record<string, string> = {
  red: "border-red-300 bg-red-100 text-red-950",
  blue: "border-blue-300 bg-blue-100 text-blue-950",
  amber: "border-amber-300 bg-amber-100 text-amber-950",
  green: "border-green-300 bg-green-100 text-green-950",
  purple: "border-purple-300 bg-purple-100 text-purple-950",
  slate: "border-slate-300 bg-slate-100 text-slate-950",
};

export function EventBadge({
  type,
  compact = false,
}: {
  type: CalendarEvent["type"];
  compact?: boolean;
}) {
  const config = CALENDAR_EVENT_TYPE_CONFIG[type];
  const Icon = icons[config.icon];
  return (
    <span
      className={`inline-flex min-w-0 items-center gap-1 rounded-md border px-1.5 py-0.5 font-medium ${tone[config.color]} ${compact ? "text-[10px]" : "text-xs"}`}
    >
      <Icon size={compact ? 12 : 14} aria-hidden="true" />
      <span className="truncate">{config.label}</span>
    </span>
  );
}

export function EventLegend() {
  return (
    <div aria-label="Event types" className="flex flex-wrap gap-2">
      {Object.keys(CALENDAR_EVENT_TYPE_CONFIG).map((key) => (
        <EventBadge key={key} type={key as CalendarEvent["type"]} />
      ))}
    </div>
  );
}

export function CalendarGrid({
  year,
  monthIndex,
  events,
  today,
  selectedDate,
  focusedDate,
  onSelectDate,
  onKeyNavigate,
}: {
  year: number;
  monthIndex: number;
  events: CalendarEvent[];
  today?: string;
  selectedDate?: string;
  focusedDate?: string;
  onSelectDate?: (date: string) => void;
  onKeyNavigate?: (date: string, key: string) => void;
}) {
  const weeks = monthMatrix(year, monthIndex);
  const monthPrefix = `${year}-${String(monthIndex + 1).padStart(2, "0")}`;
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="grid grid-cols-7 border-b bg-slate-50 text-center text-xs font-semibold text-slate-600">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <div key={day} className="p-2">
            {day}
          </div>
        ))}
      </div>
      {weeks.map((week, weekIndex) => {
        const weekEvents = events.filter(
          (event) => event.startDate <= week[6] && event.endDate >= week[0],
        );
        const used: Array<Array<[number, number]>> = [];
        const bars = weekEvents.flatMap((event) => {
          const segment = rangeBarSegments(event.startDate, event.endDate, [
            week,
          ])[0];
          if (!segment) return [];
          let lane = used.findIndex((ranges) =>
            ranges.every(
              ([start, end]) =>
                segment.endColumn < start || segment.startColumn > end,
            ),
          );
          if (lane < 0) lane = used.length;
          used[lane] ||= [];
          used[lane].push([segment.startColumn, segment.endColumn]);
          return [{ event, ...segment, lane }];
        });
        return (
          <div key={weekIndex} className="border-b last:border-b-0">
            <div className="grid grid-cols-7">
              {week.map((date, column) => {
                const insideMonth = date.startsWith(monthPrefix);
                const dayEvents = events.filter(
                  (event) => event.startDate <= date && event.endDate >= date,
                );
                const dateNum = Number(date.slice(-2));
                return (
                  <button
                    key={date}
                    data-calendar-date={date}
                    type="button"
                    tabIndex={
                      focusedDate ? (focusedDate === date ? 0 : -1) : undefined
                    }
                    onKeyDown={(event) => {
                      if (!onKeyNavigate) return;
                      if (
                        ![
                          "ArrowLeft",
                          "ArrowRight",
                          "ArrowUp",
                          "ArrowDown",
                        ].includes(event.key)
                      )
                        return;
                      event.preventDefault();
                      onKeyNavigate?.(date, event.key);
                    }}
                    onClick={() => onSelectDate?.(date)}
                    disabled={!onSelectDate}
                    aria-label={`${date}, ${dayEvents.length} events`}
                    aria-pressed={selectedDate === date}
                    className={`min-h-12 border-r p-2 text-left text-sm last:border-r-0 ${column === 0 || column === 6 ? "bg-slate-50/70" : ""} ${insideMonth ? "text-slate-900" : "text-slate-300"} ${today === date ? "font-bold text-blue-800 ring-2 ring-inset ring-blue-500" : ""} ${selectedDate === date ? "bg-blue-50" : ""} ${onSelectDate ? "hover:bg-orange-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-600" : "cursor-default"}`}
                  >
                    <span>{dateNum}</span>
                  </button>
                );
              })}
            </div>
            {bars.length > 0 && (
              <div
                className="grid grid-cols-7 gap-x-0.5 gap-y-1 px-0.5 pb-1"
                style={{
                  gridTemplateRows: `repeat(${Math.max(...bars.map((bar) => bar.lane)) + 1}, minmax(20px, auto))`,
                }}
              >
                {bars.map(({ event, startColumn, endColumn, lane }) => (
                  <div
                    key={`${event.id}-${weekIndex}`}
                    style={{
                      gridColumn: `${startColumn + 1} / ${endColumn + 2}`,
                      gridRow: lane + 1,
                    }}
                    title={event.title}
                    className="min-w-0"
                  >
                    <span
                      className={`block truncate rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${tone[CALENDAR_EVENT_TYPE_CONFIG[event.type].color]}`}
                    >
                      {event.title}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
