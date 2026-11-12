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
    <main id="main-content" className="min-h-[70vh] bg-[#fffaf7]">
      <header className="relative mx-auto mt-5 max-w-7xl overflow-hidden rounded-[28px] bg-gradient-to-r from-[#fff7f1] via-white to-orange-50 px-6 py-8 sm:px-9 sm:py-10">
        <div className="relative z-10 max-w-2xl"><p className="mb-2 text-sm font-extrabold uppercase tracking-[.14em] text-orange-700">School Information <span className="text-orange-400">—</span></p><h1 className="m-0 text-4xl font-black tracking-tight text-[#142b50] sm:text-5xl">Academic <span className="text-orange-600">Calendar</span></h1><p className="mt-3 max-w-[650px] text-base leading-7 text-slate-600">Important academic dates, school events, examinations, holidays and other key activities for the academic session.</p></div>
        <svg viewBox="0 0 300 180" aria-hidden="true" className="absolute bottom-0 right-8 hidden h-48 w-72 text-orange-500 sm:block"><circle cx="150" cy="91" r="82" fill="#fff0e6"/><path d="M65 143h173M98 132l14-81h119l14 81H98Z" fill="#fff" stroke="currentColor" strokeWidth="5" strokeLinejoin="round"/><path d="M112 53h119" stroke="currentColor" strokeWidth="7"/><path d="M130 43V32m28 11V32m28 11V32m28 11V32" stroke="#15264a" strokeWidth="6" strokeLinecap="round"/><path d="M120 74h24v19h-24zm37 0h24v19h-24zm37 0h24v19h-24zm-74 30h24v19h-24zm37 0h24v19h-24zm37 0h24v19h-24z" fill="#ffe0ce"/><rect x="153" y="99" width="28" height="25" rx="5" fill="currentColor"/><path d="m159 111 5 5 11-12" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/><path d="m54 122 7-37 14 37m164-2 15-44 14 44" fill="none" stroke="#f4ae00" strokeWidth="5" strokeLinecap="round"/></svg>
      </header>
      <PublicCalendar initialEvents={events} initialSessionId={initialSessionId} initialError={error} />
    </main>
  );
}
