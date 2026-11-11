export const CALENDAR_EVENT_TYPES = [
  "holiday",
  "event",
  "exam",
  "vacation",
  "meeting",
  "other",
] as const;
export type CalendarEventType = (typeof CALENDAR_EVENT_TYPES)[number];

export const CALENDAR_EVENT_TYPE_CONFIG: Record<
  CalendarEventType,
  { label: string; color: string; icon: "calendar" | "school" | "celebrate" | "exam" | "vacation" | "meeting" }
> = {
  holiday: { label: "Holiday", color: "red", icon: "celebrate" },
  event: { label: "Event", color: "blue", icon: "calendar" },
  exam: { label: "Exam", color: "amber", icon: "exam" },
  vacation: { label: "Vacation", color: "green", icon: "vacation" },
  meeting: { label: "Meeting", color: "purple", icon: "meeting" },
  other: { label: "Other", color: "slate", icon: "school" },
};

export const CALENDAR_EVENT_TYPE_OPTIONS = CALENDAR_EVENT_TYPES.map((type) => ({
  value: type,
  label: CALENDAR_EVENT_TYPE_CONFIG[type].label,
}));
