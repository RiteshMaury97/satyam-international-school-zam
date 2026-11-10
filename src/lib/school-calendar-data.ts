import "server-only";
import { unstable_cache } from "next/cache";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";

export type SchoolCalendarItem = {
  id: string;
  title: string;
  date: string;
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
  session?: string;
  pinned?: boolean;
};

function value(data: Record<string, unknown>, key: string): string {
  return typeof data[key] === "string" ? (data[key] as string).trim() : "";
}

export const getPublicCalendarEvents = unstable_cache(
  async (): Promise<SchoolCalendarItem[]> => {
    const snapshot = await getFirebaseAdminFirestore()
      .collection("calendarEvents")
      .where("published", "==", true)
      .get();
    return snapshot.docs
      .map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          title: value(data, "title"),
          date: value(data, "date"),
          type: value(data, "type") || "Event",
          description: value(data, "description"),
          academicYear: value(data, "academicYear"),
        };
      })
      .filter((event) => event.title && event.date)
      .sort((a, b) => a.date.localeCompare(b.date));
  },
  ["school-calendar-events"],
  { revalidate: 3600, tags: ["school-calendar"] },
);

export const getPublicNotices = unstable_cache(
  async (): Promise<SchoolCalendarItem[]> => {
    const snapshot = await getFirebaseAdminFirestore()
      .collection("notices")
      .where("published", "==", true)
      .get();
    return snapshot.docs
      .map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          title: value(data, "title"),
          date: value(data, "date"),
          type: "Notice",
          description: value(data, "summary"),
          summary: value(data, "summary"),
          body: value(data, "body"),
          documentUrl: value(data, "documentUrl"),
          documentName: value(data, "documentName"),
          category: value(data, "category"),
          archived: data.archived === true,
          className: value(data, "className"),
          session: value(data, "session"),
          pinned: data.pinned === true,
          academicYear: "",
        };
      })
      .filter((notice) => {
        const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
        return notice.title && notice.archived !== true && (!notice.date || notice.date <= today);
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  },
  ["school-public-notices"],
  { revalidate: 3600, tags: ["school-calendar"] },
);
