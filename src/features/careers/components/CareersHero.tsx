import Link from "next/link";

export function CareersHero() {
  return (
    <section className="relative isolate grid min-h-[340px] overflow-hidden rounded-[28px] border border-orange-100 bg-[#fffaf7] lg:grid-cols-[.9fr_1.1fr]">
      <div className="relative z-10 flex flex-col justify-center px-7 py-10 sm:px-10 lg:py-12">
        <p className="text-xs font-extrabold uppercase tracking-[.18em] text-orange-700">Satyam International School</p>
        <h1 className="mt-3 max-w-xl text-4xl font-black leading-[1.04] tracking-tight text-[#142456] sm:text-5xl">Build Your Career <span className="text-orange-600">With Us</span></h1>
        <p className="mt-4 max-w-xl text-sm leading-6 text-[#26345d] sm:text-base">Be a part of a dynamic educational community dedicated to academic excellence, innovation and the holistic development of every student.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href="#opportunities" className="rounded-full bg-orange-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-orange-700">View Open Positions <span aria-hidden="true">→</span></a>
          <a href="#why-us" className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-[#142456] shadow-sm transition hover:border-orange-300">About Working With Us</a>
        </div>
      </div>
      <div className="relative min-h-[230px] overflow-hidden lg:min-h-full">
        <div className="absolute inset-0 bg-gradient-to-r from-[#fffaf7] via-transparent to-transparent lg:z-10 lg:w-24" />
        <div role="img" aria-label="Satyam International School campus" className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('/img/schoolbuilding/satyam-school-building.jpeg')" }} />
      </div>
    </section>
  );
}
