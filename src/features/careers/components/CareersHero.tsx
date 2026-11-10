import Link from "next/link";

export function CareersHero() {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#111a42] via-[#24386d] to-[#e65b09] px-6 py-16 text-white sm:px-12 lg:py-20">
      <p className="text-sm font-bold uppercase tracking-[.2em] text-orange-200">
        Satyam International School · Careers
      </p>
      <h1 className="mt-4 max-w-3xl text-4xl font-black tracking-tight sm:text-6xl">
        Build Your Future With Us
      </h1>
      <p className="mt-5 max-w-3xl text-base leading-7 text-white/85 sm:text-lg">
        Join an inspiring educational community dedicated to excellence,
        innovation and the holistic development of students.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <a
          href="#opportunities"
          className="rounded-xl bg-white px-5 py-3 font-bold text-[#142456]"
        >
          Explore Opportunities
        </a>
        <Link
          href="/careers/apply"
          className="rounded-xl border border-white/60 px-5 py-3 font-bold text-white"
        >
          Apply Now
        </Link>
      </div>
    </section>
  );
}
