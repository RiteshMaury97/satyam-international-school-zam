import "server-only";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import type { BookingAuthorityAvailability } from "./engine";
import { getPublicCalendarEvents } from "@/lib/school-calendar-data";

export type BookingAuthority = BookingAuthorityAvailability & {
  displayName: string;
  designation: string;
  email: string;
  photoUrl?: string;
  topics: string[];
  publicVisible: boolean;
  sortOrder: number;
  linkedUserUid?: string;
  linkedTeacherId?: string;
  leadershipSlug?: string;
};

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
  const doc = await getFirebaseAdminFirestore()
    .collection("bookingAuthorities")
    .doc(id)
    .get();
  return doc.exists
    ? ({ id: doc.id, ...doc.data() } as BookingAuthority)
    : null;
}

export async function getBookingBlackoutDates(
  settings: BookingSettings,
): Promise<string[]> {
  const dates = new Set(settings.blackoutDates);
  const events = await getPublicCalendarEvents();
  for (const event of events) {
    if (event.type !== "holiday" && event.type !== "vacation") continue;
    const end = event.endDate || event.startDate;
    for (
      let timestamp = Date.parse(`${event.startDate}T00:00:00Z`);
      timestamp <= Date.parse(`${end}T00:00:00Z`);
      timestamp += 86400000
    )
      dates.add(new Date(timestamp).toISOString().slice(0, 10));
  }
  return [...dates];
}
