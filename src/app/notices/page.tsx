import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BellRinging } from "@phosphor-icons/react/dist/ssr";

export const metadata: Metadata = {
  title: "School Notice Board | Satyam International School",
  description:
    "Read official announcements and updates from Satyam International School, Lodipur, Zamania.",
  alternates: { canonical: "/notices" },
};

export default function NoticesPage() {
  return (
    <main id="main-content" className="min-h-[70vh] bg-background-primary">
      <div className="bg-brand-deep px-5 py-14 text-white sm:px-[max(1.25rem,calc((100vw-1180px)/2))] sm:py-16">
        <p className="mb-3 text-xs font-bold uppercase tracking-[.14em] text-brand-accent">
          Satyam International School
        </p>
        <h1 className="m-0 text-[clamp(2.6rem,6vw,4.5rem)] font-semibold tracking-[-.055em]">
          School Notice Board
        </h1>
        <p className="mt-4 max-w-[680px] text-base leading-7 text-white/75">
          Your place for school announcements, academic updates, examination
          schedules, holidays and upcoming events.
        </p>
      </div>
      <section
        className="mx-auto mb-24 mt-16 w-[calc(100%-2.5rem)] max-w-[760px] border border-border-default bg-white px-8 py-12 text-center"
        aria-labelledby="notices-empty-title"
      >
        <span className="mx-auto mb-4 grid size-[54px] place-items-center bg-status-info-bg text-brand-french">
          <BellRinging size={28} />
        </span>
        <h2
          id="notices-empty-title"
          className="m-0 text-xl font-bold text-brand-deep"
        >
          No notices have been published yet
        </h2>
        <p className="mx-auto mb-5 mt-3 max-w-[480px] text-sm leading-7 text-text-secondary">
          When the school shares an announcement, it will be listed here for
          families and students.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-bold text-brand-french"
        >
          <ArrowLeft size={17} /> Back to home
        </Link>
      </section>
    </main>
  );
}
