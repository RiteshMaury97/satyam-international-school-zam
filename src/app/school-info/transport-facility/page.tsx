import type { Metadata } from "next";
import Link from "next/link";
import { Bus, MapPin, PhoneCall } from "@phosphor-icons/react/dist/ssr";

export const metadata: Metadata = {
  title: "School Transport Facility | Satyam International School",
  description:
    "Ask Satyam International School about school transport availability and current bus pickup routes in Zamania.",
  alternates: { canonical: "/school-info/transport-facility" },
};

export default function TransportFacilityPage() {
  return (
    <main id="main-content" className="min-h-[70vh] bg-background-primary">
      <header className="bg-brand-deep px-5 py-14 text-white sm:px-[max(1.25rem,calc((100vw-1180px)/2))] sm:py-16">
        <p className="mb-3 text-xs font-bold uppercase tracking-[.14em] text-brand-accent">
          School Information
        </p>
        <h1 className="m-0 text-[clamp(2.6rem,6vw,4.5rem)] font-semibold tracking-[-.055em]">
          Transport Facility
        </h1>
        <p className="mt-4 max-w-[680px] text-base leading-7 text-white/75">
          Contact the school office to check transport availability and the
          latest pickup route information for your area.
        </p>
      </header>

      <section className="mx-auto grid w-[calc(100%-2.5rem)] max-w-5xl gap-8 py-12 sm:py-16 lg:grid-cols-[.9fr_1.1fr] lg:gap-12">
        <div className="flex flex-col justify-center">
          <span className="mb-5 grid size-14 place-items-center rounded-2xl bg-orange-100 text-orange-700">
            <Bus size={30} weight="duotone" aria-hidden="true" />
          </span>
          <h2 className="m-0 text-2xl font-bold text-brand-deep sm:text-3xl">
            Bus routes and pickup points
          </h2>
          <p className="mt-4 text-base leading-7 text-text-secondary">
            Route stops and service availability can change. Please contact the
            school office for the current route list and to confirm whether
            transport serves your location.
          </p>
          <p className="mt-3 text-sm leading-6 text-text-secondary">
            School transport is listed as a facility. Stop-by-stop route details
            are not currently published on this website.
          </p>
        </div>

        <aside className="rounded-3xl border border-border-default bg-white p-6 shadow-sm sm:p-8">
          <p className="m-0 text-xs font-bold uppercase tracking-[.14em] text-brand-action">
            Contact the school
          </p>
          <h2 className="mt-3 text-xl font-bold text-brand-deep">
            Ask about transport for your area
          </h2>
          <p className="mt-2 text-sm leading-6 text-text-secondary">
            Share your locality with the office team to ask about pickup points
            and route availability.
          </p>
          <div className="mt-6 grid gap-3">
            <a
              href="tel:+919125884343"
              className="inline-flex min-h-12 items-center gap-3 rounded-xl bg-brand-action px-4 font-semibold text-white transition hover:brightness-95"
            >
              <PhoneCall size={20} aria-hidden="true" />
              Call +91 91258 84343
            </a>
            <Link
              href="/contact/contact-us"
              className="inline-flex min-h-12 items-center gap-3 rounded-xl border border-border-default px-4 font-semibold text-brand-deep transition hover:bg-background-secondary"
            >
              <MapPin size={20} aria-hidden="true" />
              Contact and school location
            </Link>
          </div>
          <p className="mb-0 mt-5 text-xs leading-5 text-text-muted">
            Office hours: Monday to Saturday, 9:00 AM to 2:00 PM.
          </p>
        </aside>
      </section>
    </main>
  );
}
