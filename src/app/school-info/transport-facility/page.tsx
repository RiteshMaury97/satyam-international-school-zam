import {
  Bus,
  ChevronRight as CaretRight,
  House,
  Info,
  MapPin,
  PhoneCall,
  ShieldCheck,
  Signpost,
  UsersRound as UsersThree,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";

const routes = [
  "CHAUDHARY MOHALLAH",
  "CHANDPUR",
  "GUNHOUSE",
  "POST OFFICE",
  "SONAR TOLI",
  "DURGA CHOK",
  "SAIYYADVADA",
  "KANUNGO MUHALLAH",
  "ANSARI MUHALLAH",
  "ZAMANIA BAZAR",
  "GORWA",
  "KASAI MUHALLAH",
  "ZAMANIA TAHSIL",
  "ZAMANIA THANA",
  "PANDEY MODE",
  "RAJPUR POKHRA",
  "ZAMANIA BSNL TOWER",
  "BUDDHIPUR",
  "JUNEDPUR",
  "DURAHIYA",
  "HARPUR",
  "NAI BASTI",
  "KALANPUR",
  "KHIZIRPUR/MATHARE",
  "TAJPUR",
  "SONHARIYA",
  "BETABAR",
  "PHOOLI",
  "HARBALLAMPUR",
  "LATHIYA",
  "DARAULI",
  "BADESR",
  "ZAMANIA NAHAR",
  "RAILWAY CLOSING",
  "MADANPURA",
  "GADHI",
  "BARUN MOD",
  "CHAKKA BADH",
  "RAILWAY STATION",
  "LOHADI SADHID",
  "BHAIDPUR",
  "KASERA",
  "UMARGANJ/NARIYAWN",
  "LAHUWAR",
  "KISHNIPUR",
  "DHANAUTA",
  "BHADURPUR",
  "JOGIYAMAR",
  "DAUDHI/RASOOLPUR",
  "BAGHARI",
  "DHARAMMARPUR",
  "SARAYMURAD ALI",
  "KOTIYA",
  "PACHOKHAR",
  "HETIMPUR",
  "SARUJHA",
  "ADARSH ITI",
  "BUDHADIH",
  "RAMPUR",
  "PARMESHWARPUR",
  "PHUPHUWAON - RAMPUR",
  "TIYARI",
  "GARUWA -MAKSUDPUR",
  "DIGARI",
  "BHAGIRATHPUR",
  "KHADAICHA",
  "DHANUTA",
];

export const metadata: Metadata = pageMetadata(
  "School Transport Facility",
  "Ask Satyam International School about school transport availability and current bus pickup routes in Zamania.",
  "/school-info/transport-facility",
);

export default function TransportFacilityPage() {
  return (
    <main
      id="main-content"
      className="min-h-[70vh] bg-[#fffaf6] text-brand-deep"
    >
      <header className="relative isolate overflow-hidden bg-[#10234f] text-white">
        <div className="absolute inset-y-0 right-0 z-0 w-full md:w-[62%]">
          <Image
            src="/img/schoolbuilding/satyam-school-building.jpeg"
            alt="Satyam International School campus"
            fill
            priority
            sizes="(max-width: 768px) 100vw, 62vw"
            className="object-cover object-center opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#10234f] via-[#10234f]/85 to-[#10234f]/20 md:from-[#10234f] md:via-[#10234f]/45 md:to-transparent" />
        </div>
        <div className="relative z-10 mx-auto max-w-7xl px-5 pb-12 pt-7 sm:px-8 sm:pb-14 lg:px-10">
          <nav
            aria-label="Breadcrumb"
            className="mb-7 flex items-center gap-2 text-sm text-white/80"
          >
            <Link
              href="/"
              className="inline-flex items-center gap-2 transition hover:text-white"
            >
              <House size={17} aria-hidden="true" />
              Home
            </Link>
            <CaretRight size={14} aria-hidden="true" />
            <span>School Information</span>
            <CaretRight size={14} aria-hidden="true" />
            <span className="font-semibold text-white" aria-current="page">
              Transport Facility
            </span>
          </nav>
          <div className="max-w-2xl">
            <p className="mb-2 text-xs font-bold uppercase tracking-[.16em] text-orange-400">
              School Information <span aria-hidden="true">—</span>
            </p>
            <h1 className="m-0 text-[clamp(2.7rem,6vw,4.5rem)] font-bold leading-[1.04] tracking-[-.05em]">
              Transport <span className="text-orange-400">Facility</span>
            </h1>
            <p className="mb-0 mt-4 max-w-xl text-base leading-7 text-white/85 sm:text-lg">
              Explore the areas covered by Satyam International School
              transport. Contact the school office to confirm pickup points and
              availability.
            </p>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10 lg:px-10">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-start">
          <section aria-labelledby="routes-heading">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-orange-100 text-orange-700">
                  <Bus size={30} aria-hidden="true" />
                </span>
                <div>
                  <h2
                    id="routes-heading"
                    className="m-0 text-2xl font-bold tracking-tight sm:text-3xl"
                  >
                    Bus Routes and Pickup Areas
                  </h2>
                  <p className="mb-0 mt-1 text-sm text-text-secondary sm:text-base">
                    Route locations served by Satyam International School.
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-2 rounded-full bg-orange-100 px-4 py-2.5 text-sm font-bold text-orange-800">
                <MapPin size={18} aria-hidden="true" />
                {routes.length} Route Stops Listed
              </span>
            </div>

            <ol className="m-0 grid list-none gap-2.5 p-0 sm:grid-cols-2 xl:grid-cols-3">
              {routes.map((route, index) => (
                <li key={route}>
                  <div className="group flex min-h-[54px] items-center gap-3 rounded-2xl border border-[#eee2da] bg-white px-3.5 py-2.5 shadow-[0_2px_5px_rgba(18,35,79,.05)] transition hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-md">
                    <span className="grid h-8 min-w-12 place-items-center rounded-lg bg-orange-100 px-2 text-sm font-extrabold tabular-nums text-orange-800">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1 text-sm font-bold leading-5 text-brand-deep">
                      {route}
                    </span>
                    <CaretRight
                      size={18}
                      className="shrink-0 text-orange-600 transition group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <aside className="rounded-3xl border border-[#eadfd8] bg-white p-6 shadow-[0_6px_24px_rgba(18,35,79,.07)] sm:p-7 lg:sticky lg:top-6">
            <p className="m-0 text-xs font-extrabold uppercase tracking-[.13em] text-orange-700">
              Contact the School
            </p>
            <h2 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight text-brand-deep">
              Ask about transport for your area
            </h2>
            <p className="mt-3 text-sm leading-6 text-text-secondary">
              Share your locality with the office team to check the nearest
              pickup point, route, and seat availability.
            </p>
            <div className="mt-6 grid gap-3">
              <a
                href="tel:+919125884343"
                className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-xl bg-orange-600 px-4 font-bold text-white transition hover:bg-orange-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700"
              >
                <PhoneCall size={20} aria-hidden="true" />
                Call +91 91258 84343
              </a>
              <Link
                href="/contact/contact-us"
                className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-xl border border-[#d9d9df] px-4 text-center font-bold text-brand-deep transition hover:bg-orange-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700"
              >
                <MapPin size={20} aria-hidden="true" />
                Contact and school location
              </Link>
            </div>
            <p className="mb-0 mt-5 border-t border-[#eee5df] pt-4 text-sm leading-6 text-text-secondary">
              Office hours: Monday to Saturday, 9:00 AM to 2:00 PM.
            </p>
          </aside>
        </div>

        <section
          aria-label="Transport benefits"
          className="mt-10 grid gap-5 border-y border-[#eadfd8] py-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0"
        >
          {[
            {
              icon: ShieldCheck,
              title: "Plan with Confidence",
              text: "Confirm current service details with the school.",
            },
            {
              icon: Signpost,
              title: "Local Route Stops",
              text: "Browse the listed communities and pickup areas.",
            },
            {
              icon: Bus,
              title: "Pickup Information",
              text: "Ask about timings and the nearest pickup point.",
            },
            {
              icon: UsersThree,
              title: "Office Support",
              text: "Contact the school team about route availability.",
            },
          ].map(({ icon: Icon, title, text }, index) => (
            <div
              key={title}
              className={`flex items-start gap-3 ${index > 0 ? "lg:border-l lg:border-[#eadfd8] lg:pl-5" : ""} ${index < 3 ? "lg:pr-5" : ""}`}
            >
              <Icon
                size={32}
                className="mt-0.5 shrink-0 text-orange-600"
                aria-hidden="true"
              />
              <div>
                <h3 className="m-0 text-base font-extrabold text-brand-deep">
                  {title}
                </h3>
                <p className="mb-0 mt-1 text-sm leading-5 text-text-secondary">
                  {text}
                </p>
              </div>
            </div>
          ))}
        </section>

        <div className="mt-6 flex items-start gap-3 rounded-2xl bg-orange-100/80 px-4 py-4 text-sm leading-6 text-brand-deep sm:items-center sm:px-5">
          <Info
            size={22}
            className="mt-0.5 shrink-0 text-orange-700 sm:mt-0"
            aria-hidden="true"
          />
          <p className="m-0">
            <strong className="mr-2">Important Note:</strong>
            Routes, pickup points, and timings may change based on school
            requirements. Contact the school office for the latest information.
          </p>
        </div>
      </div>
    </main>
  );
}
