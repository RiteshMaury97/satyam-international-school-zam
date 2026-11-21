import "server-only";
import { unstable_cache } from "next/cache";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { listMasterData } from "@/lib/services/masterDataService";
import {
  normalizeCalendarEvent,
  type CalendarEvent,
} from "@/features/school-calendar/calendar-utils";

export type SchoolCalendarItem = {
  id: string;
  title: string;
  date: string;
  eventDate?: string;
  type: string;
  description: string;
  academicYear: string;
  summary?: string;
  body?: string;
  documentUrl?: string;
  documentName?: string;
  category?: string;
  archived?: boolean;
  className?: string;
  classNames?: string[];
  session?: string;
  pinned?: boolean;
};

export type PublicCalendarEvent = CalendarEvent;

function value(data: Record<string, unknown>, key: string): string {
  return typeof data[key] === "string" ? (data[key] as string).trim() : "";
}

// Preserve a process-local last good result if Firestore has a transient
// connection/DNS failure while Next.js refreshes the shared data cache.
let lastSuccessfulPublicNotices: SchoolCalendarItem[] | null = null;

export const getPublicCalendarEvents = unstable_cache(
  async (): Promise<PublicCalendarEvent[]> => {
    const [snapshot, masterSessions] = await Promise.all([
      getFirebaseAdminFirestore().collection("calendarEvents").get(),
      listMasterData("sessions"),
    ]);
    const sessions = masterSessions.map(({ id, name }) => ({ id, name }));
    return snapshot.docs
      .map((doc) =>
        normalizeCalendarEvent({ ...doc.data(), id: doc.id }, sessions),
      )
      .filter(
        (event) =>
          event.title && event.startDate && event.isPublished && event.isActive,
      )
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
  },
  ["school-calendar-events"],
  { revalidate: 3600, tags: ["school-calendar", "master-data"] },
);

export const getPublicNotices = unstable_cache(
  async (): Promise<SchoolCalendarItem[]> => {
    try {
      const snapshot = await getFirebaseAdminFirestore()
        .collection("notices")
        .where("published", "==", true)
        .get();
      const notices = snapshot.docs
        .map((doc) => {
          const data = doc.data();
          return {
            id: doc.id,
            title: value(data, "title"),
            date: value(data, "date"),
            eventDate: value(data, "eventDate"),
            type: "Notice",
            description: value(data, "summary"),
            summary: value(data, "summary"),
            body: value(data, "body"),
            documentUrl: value(data, "documentUrl"),
            documentName: value(data, "documentName"),
            category: value(data, "category"),
            archived: data.archived === true,
            className: value(data, "className"),
            classNames: Array.isArray(data.classNames)
              ? data.classNames.filter(
                  (item): item is string => typeof item === "string",
                )
              : value(data, "className")
                  .split(",")
                  .map((item) => item.trim())
                  .filter(Boolean),
            session: value(data, "session"),
            pinned: data.pinned === true,
            academicYear: "",
          };
        })
        .filter((notice) => {
          const today = new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Kolkata",
          }).format(new Date());
          return (
            notice.title &&
            notice.archived !== true &&
            (!notice.date || notice.date <= today)
          );
        })
        .sort((a, b) => {
          const today = new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Kolkata",
          }).format(new Date());
          const aUpcoming = Boolean(a.eventDate && a.eventDate >= today);
          const bUpcoming = Boolean(b.eventDate && b.eventDate >= today);
          if (aUpcoming !== bUpcoming) return aUpcoming ? -1 : 1;
          if (aUpcoming && bUpcoming) {
            return (
              a.eventDate!.localeCompare(b.eventDate!) ||
              b.date.localeCompare(a.date)
            );
          }
          if (a.eventDate && b.eventDate) {
            return (
              b.eventDate.localeCompare(a.eventDate) ||
              b.date.localeCompare(a.date)
            );
          }
          if (a.eventDate !== b.eventDate) return a.eventDate ? -1 : 1;
          return b.date.localeCompare(a.date);
        });
      lastSuccessfulPublicNotices = notices;
      return notices;
    } catch (error) {
      const details =
        error instanceof Error ? error.message : "Unknown Firestore error";
      console.warn(
        `Public notices refresh failed; serving last successful data when available. ${details}`,
      );
      return lastSuccessfulPublicNotices ?? [];
    }
  },
  // Bump the key so cached entries created by the old uncaught loader cannot
  // trigger its failed revalidation callback after this fix is deployed.
  ["school-public-notices-v2"],
  { revalidate: 300, tags: ["school-calendar"] },
);
