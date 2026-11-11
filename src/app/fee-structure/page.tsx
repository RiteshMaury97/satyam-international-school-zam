import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarBlank, Clock } from "@phosphor-icons/react/dist/ssr";

export const metadata: Metadata = {
  title: "Fee Structure by Academic Session | Satyam International School",
  description:
    "View Satyam International School fee schedules arranged by academic session. Session-wise details are coming soon.",
  alternates: { canonical: "/fee-structure" },
};

export default function FeeStructurePage() {
  return (
    <main id="main-content" className="min-h-[70vh] bg-background-primary">
      <header className="bg-brand-deep px-5 py-14 text-white sm:px-[max(1.25rem,calc((100vw-1180px)/2))] sm:py-16">
        <p className="mb-3 text-xs font-bold uppercase tracking-[.14em] text-brand-accent">
          School Information
        </p>
        <h1 className="m-0 text-[clamp(2.6rem,6vw,4.5rem)] font-semibold tracking-[-.055em]">
          Fee Structure
        </h1>
        <p className="mt-4 max-w-[680px] text-base leading-7 text-white/75">
          Fee schedules will be arranged here by academic session.
        </p>
      </header>

      <section
        aria-labelledby="session-fees-title"
        className="mx-auto w-[calc(100%-2.5rem)] max-w-5xl py-12 sm:py-16"
      >
        <div className="rounded-3xl border border-border-default bg-white p-6 shadow-sm sm:p-10">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-orange-100 text-orange-700">
              <CalendarBlank size={30} weight="duotone" aria-hidden="true" />
            </span>
            <div>
              <p className="m-0 text-xs font-bold uppercase tracking-[.14em] text-brand-action">
                Academic sessions
              </p>
              <h2
                id="session-fees-title"
                className="mt-2 text-2xl font-bold text-brand-deep sm:text-3xl"
              >
                Session-wise fee details are coming soon
              </h2>
              <p className="mt-3 max-w-3xl text-base leading-7 text-text-secondary">
                Approved fee schedules have not been published yet. Once
                available, each academic session will have its own class-wise
                fee information here. Please contact the school office for
                current fee details.
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <a
                  href="tel:+919125884343"
                  className="inline-flex min-h-12 items-center justify-center rounded-xl bg-brand-action px-5 font-semibold text-white transition hover:brightness-95"
                >
                  Call +91 91258 84343
                </a>
                <Link
                  href="/fee-payment"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border-default px-5 font-semibold text-brand-deep transition hover:bg-background-secondary"
                >
                  Fee payment information
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
              </div>
              <p className="mb-0 mt-5 flex items-center gap-2 text-xs leading-5 text-text-muted">
                <Clock size={16} aria-hidden="true" />
                Office hours: Monday to Saturday, 9:00 AM to 2:00 PM.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
