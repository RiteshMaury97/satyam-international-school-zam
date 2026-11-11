import type { Metadata } from "next";
import { CalendarBlank } from "@phosphor-icons/react/dist/ssr";
import { getPublicCalendarEvents } from "@/lib/school-calendar-data";

export const metadata: Metadata = {
  title: "Academic Calendar & Holidays | Satyam International School",
  description:
    "Academic events, school dates, and holidays at Satyam International School.",
  alternates: { canonical: "/school-info/academic-calendar" },
};
export const revalidate = 3600;

function formatDate(value: string) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      });
}

function formatRange(start: string, end: string) {
  return start === end ? formatDate(start) : `${formatDate(start)} – ${formatDate(end)}`;
}

export default async function AcademicCalendarPage() {
  let events = [] as Awaited<ReturnType<typeof getPublicCalendarEvents>>;
  try {
    events = await getPublicCalendarEvents();
  } catch {
    /* leave the published calendar empty if the data service is unavailable */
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
      <section
        className="mx-auto mb-24 mt-12 w-[calc(100%-2.5rem)] max-w-5xl"
        aria-label="Published academic calendar"
      >
        {events.length ? (
          <div className="space-y-3">
            {events.map((event) => (
              <article
                key={event.id}
                className="grid gap-3 rounded-2xl border border-border-default bg-white p-5 shadow-sm sm:grid-cols-[190px_1fr] sm:items-center"
              >
                <div className="flex items-center gap-2 font-semibold text-brand-action">
                  <CalendarBlank size={20} />
                  {formatRange(event.startDate, event.endDate)}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="m-0 text-lg font-bold text-brand-deep">
                      {event.title}
                    </h2>
                    <span className="rounded-full bg-background-secondary px-3 py-1 text-xs font-semibold text-text-secondary">
                      {event.type}
                    </span>
                    {event.sessionName && (
                      <span className="text-xs text-text-muted">
                        {event.legacySessionText ? `${event.sessionName}: ${event.legacySessionText}` : event.sessionName}
                      </span>
                    )}
                  </div>
                  {event.description && (
                    <p className="mb-0 mt-2 text-sm leading-6 text-text-secondary">
                      {event.description}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-border-default bg-white px-8 py-12 text-center">
            <CalendarBlank className="mx-auto text-brand-action" size={34} />
            <h2 className="mt-4 text-xl font-bold text-brand-deep">
              Calendar updates are coming soon
            </h2>
            <p className="mt-2 text-sm leading-7 text-text-secondary">
              The school calendar and holidays will be published here.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
