import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Trophy } from "@phosphor-icons/react/dist/ssr";

export const metadata: Metadata = {
  title: "School Awards & Recognition | Satyam International School",
  description:
    "School awards, student recognition, and achievements at Satyam International School, Zamania.",
  alternates: { canonical: "/school-info/school-awards" },
};

export default function SchoolAwardsPage() {
  return (
    <main id="main-content" className="min-h-[70vh] bg-background-primary">
      <header className="bg-brand-deep px-5 py-14 text-white sm:px-[max(1.25rem,calc((100vw-1180px)/2))] sm:py-16">
        <p className="mb-3 text-xs font-bold uppercase tracking-[.14em] text-brand-accent">
          School Information
        </p>
        <h1 className="m-0 text-[clamp(2.6rem,6vw,4.5rem)] font-semibold tracking-[-.055em]">
          School Awards
        </h1>
        <p className="mt-4 max-w-[680px] text-base leading-7 text-white/75">
          A place to celebrate the achievements and recognition of our school
          community.
        </p>
      </header>

      <section className="mx-auto w-[calc(100%-2.5rem)] max-w-5xl py-12 sm:py-16">
        <article className="grid overflow-hidden rounded-3xl border border-border-default bg-white shadow-sm md:grid-cols-[1.1fr_.9fr]">
          <div className="relative min-h-64 bg-background-secondary sm:min-h-80">
            <Image
              src="/img/student-recognition-ceremony.jpg"
              alt="Students and teachers gathered for a recognition ceremony"
              fill
              sizes="(max-width: 767px) 100vw, 55vw"
              className="object-cover"
            />
          </div>
          <div className="flex flex-col justify-center p-6 sm:p-9">
            <span className="grid size-12 place-items-center rounded-xl bg-orange-100 text-orange-700">
              <Trophy size={26} weight="duotone" aria-hidden="true" />
            </span>
            <p className="mb-0 mt-5 text-xs font-bold uppercase tracking-[.14em] text-brand-action">
              Recognition at SIS
            </p>
            <h2 className="mt-2 text-2xl font-bold text-brand-deep">
              Recognizing student achievement
            </h2>
            <p className="mb-0 mt-3 text-sm leading-6 text-text-secondary">
              Students and teachers gathered for a recognition ceremony. The
              school will share award names, categories, and years here as
              confirmed details become available.
            </p>
          </div>
        </article>

        <div className="mt-8 rounded-2xl border border-dashed border-border-default bg-white p-6 sm:p-8">
          <h2 className="m-0 text-xl font-bold text-brand-deep">
            Award details
          </h2>
          <p className="mb-0 mt-2 max-w-3xl text-sm leading-6 text-text-secondary">
            Verified award titles, awarding organizations, and achievement
            dates have not yet been published. Contact the school for the latest
            information.
          </p>
          <Link
            href="/contact/contact-us"
            className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-brand-action px-5 font-semibold text-white transition hover:brightness-95"
          >
            Contact the school
          </Link>
        </div>
      </section>
    </main>
  );
}
