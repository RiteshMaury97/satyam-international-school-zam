import type { Metadata } from "next";
import { getPublicCalendarEvents } from "@/lib/school-calendar-data";
import { listMasterData } from "@/lib/services/masterDataService";
import { PublicCalendar } from "@/features/school-calendar/components/PublicCalendar";

export const metadata: Metadata = {
  title: "Academic Calendar & Holidays | Satyam International School",
  description:
    "Academic events, school dates, and holidays at Satyam International School.",
  alternates: { canonical: "/school-info/academic-calendar" },
};
export const revalidate = 3600;

export default async function AcademicCalendarPage() {
  let events = [] as Awaited<ReturnType<typeof getPublicCalendarEvents>>;
  let initialSessionId = "";
  let error = "";
  try {
    const [calendarEvents, sessions] = await Promise.all([
      getPublicCalendarEvents(),
      listMasterData("sessions", false),
    ]);
    events = calendarEvents;
    initialSessionId = sessions.find((session) => session.isCurrent)?.id || "";
  } catch (cause) {
    console.error("Public academic calendar could not be loaded:", cause);
    error = "Calendar events could not be loaded.";
  }
  return (
    <main id="main-content" className="min-h-[70vh] bg-background-primary">
      <header className="bg-brand-deep px-5 py-14 text-white sm:px-[max(1.25rem,calc((100vw-1180px)/2))] sm:py-16">
        <p className="mb-3 text-xs font-bold uppercase tracking-[.14em] text-brand-accent">
          School Information
        </p>
        <h1 className="m-0 text-[clamp(2.6rem,6vw,4.5rem)] font-semibold tracking-[-.055em]">
          Academic Calendar
        </h1>
        <p className="mt-4 max-w-[680px] text-base leading-7 text-white/75">
          Important academic dates, school events, and holidays.
        </p>
      </header>
      <PublicCalendar initialEvents={events} initialSessionId={initialSessionId} initialError={error} />
    </main>
  );
}
