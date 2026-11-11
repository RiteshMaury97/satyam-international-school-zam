import {
  CalendarBlank,
  ChalkboardTeacher,
  Confetti,
  Exam,
  Leaf,
  UsersThree,
  type Icon,
} from "@phosphor-icons/react";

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
  { label: string; color: string; icon: Icon }
> = {
  holiday: { label: "Holiday", color: "red", icon: Confetti },
  event: { label: "Event", color: "blue", icon: CalendarBlank },
  exam: { label: "Exam", color: "amber", icon: Exam },
  vacation: { label: "Vacation", color: "green", icon: Leaf },
  meeting: { label: "Meeting", color: "purple", icon: UsersThree },
  other: { label: "Other", color: "slate", icon: ChalkboardTeacher },
};

export const CALENDAR_EVENT_TYPE_OPTIONS = CALENDAR_EVENT_TYPES.map((type) => ({
  value: type,
  label: CALENDAR_EVENT_TYPE_CONFIG[type].label,
}));
