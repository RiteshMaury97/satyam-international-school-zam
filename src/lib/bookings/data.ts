import "server-only";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import type { BookingAuthorityAvailability } from "./engine";
import { getPublicCalendarEvents } from "@/lib/school-calendar-data";
import { listMasterData } from "@/lib/services/masterDataService";

export type BookingAuthority = BookingAuthorityAvailability & {
  displayName: string;
  designation: string;
  department?: string;
  email: string;
  photoUrl?: string;
  topics: string[];
  publicVisible: boolean;
  sortOrder: number;
  linkedUserUid?: string;
  linkedUserEmail?: string;
  linkedTeacherId?: string;
  leadershipSlug?: string;
};

export async function afterSchoolAvailability(
  authority: BookingAuthority,
): Promise<BookingAuthority> {
  if (authority.department?.trim().toLocaleLowerCase() !== "class teacher")
    return authority;
  const periods = await listMasterData("periodSlots", false);
  const schoolEnd = periods.reduce((latest, period) => {
    const endTime = String(period.endTime ?? "");
    return /^([01]\d|2[0-3]):[0-5]\d$/.test(endTime) && endTime > latest
      ? endTime
      : latest;
  }, "");
  if (!schoolEnd) return { ...authority, weeklyAvailability: {} };
  return {
    ...authority,
    weeklyAvailability: Object.fromEntries(
      Object.entries(authority.weeklyAvailability).map(([day, windows]) => [
        day,
        windows.flatMap((window) => {
          const start = window.start < schoolEnd ? schoolEnd : window.start;
          return start < window.end ? [{ ...window, start }] : [];
        }),
      ]),
    ),
  };
}

export type BookingSettings = {
  timezone: "Asia/Kolkata";
  autoConfirm: boolean;
  cancelCutoffHours: number;
  reminderHours: number;
  officeCopyEnabled: boolean;
  officeEmail: string;
  whatToBring: string;
  topics: string[];
  blackoutDates: string[];
  retentionDays: number;
};

export const defaultBookingSettings: BookingSettings = {
  timezone: "Asia/Kolkata",
  autoConfirm: false,
  cancelCutoffHours: 24,
  reminderHours: 24,
  officeCopyEnabled: false,
  officeEmail: process.env.NOTIFY_EMAIL ?? "",
  whatToBring:
    "Please bring any relevant documents or questions for your meeting.",
  topics: [
    "Campus visit",
    "Admission counselling",
    "Parent-teacher meeting",
    "Student wellbeing",
    "General enquiry",
  ],
  blackoutDates: [],
  retentionDays: 0,
};

export async function getBookingSettings(): Promise<BookingSettings> {
  const snapshot = await getFirebaseAdminFirestore()
    .collection("bookingSettings")
    .doc("main")
    .get();
  const data = snapshot.data() ?? {};
  return {
    ...defaultBookingSettings,
    ...data,
    timezone: "Asia/Kolkata",
  } as BookingSettings;
}

export async function getBookingAuthorities(
  publicOnly = false,
): Promise<BookingAuthority[]> {
  let query: FirebaseFirestore.Query =
    getFirebaseAdminFirestore().collection("bookingAuthorities");
  if (publicOnly)
    query = query
      .where("isActive", "==", true)
      .where("publicVisible", "==", true);
  const snapshot = await query.get();
  return snapshot.docs
    .map((doc) => ({ id: doc.id, ...doc.data() }) as BookingAuthority)
    .sort(
      (a, b) =>
        a.sortOrder - b.sortOrder || a.displayName.localeCompare(b.displayName),
    );
}

export async function getBookingAuthority(
  id: string,
): Promise<BookingAuthority | null> {
  const db = getFirebaseAdminFirestore();
  const doc = await db
    .collection("bookingAuthorities")
    .doc(id)
    .get();
  if (!doc.exists) return null;
  const authority = { id: doc.id, ...doc.data() } as BookingAuthority;
  if (authority.linkedTeacherId) {
    const teacher = await db.collection("teachers").doc(authority.linkedTeacherId).get();
    if (!teacher.exists || teacher.get("isActive") === false) authority.isActive = false;
    if (teacher.exists) {
      authority.displayName = String(teacher.get("name") ?? authority.displayName);
      authority.designation = String(teacher.get("designation") || authority.designation);
    }
  }
  return authority;
}

export async function getBookingBlackoutDates(
  settings: BookingSettings,
): Promise<string[]> {
  const dates = new Set(settings.blackoutDates);
  const events = await getPublicCalendarEvents();
  for (const event of events) {
    if (event.type !== "holiday" && event.type !== "vacation") continue;
    for (const date of calendarEventDates(event.startDate, event.endDate))
      dates.add(date);
  }
  return [...dates];
}

export async function getBookingHolidayForDate(date: string) {
  const events = await getPublicCalendarEvents();
  return (
    events.find(
      (event) =>
        (event.type === "holiday" || event.type === "vacation") &&
        date >= event.startDate &&
        date <= (event.endDate || event.startDate),
    ) ?? null
  );
}

function calendarEventDates(startDate: string, endDate: string): string[] {
  const start = Date.parse(`${startDate}T00:00:00Z`);
  const end = Date.parse(`${endDate || startDate}T00:00:00Z`);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start)
    return [];
  const dates: string[] = [];
  for (let timestamp = start; timestamp <= end; timestamp += 86400000)
    dates.push(new Date(timestamp).toISOString().slice(0, 10));
  return dates;
}
