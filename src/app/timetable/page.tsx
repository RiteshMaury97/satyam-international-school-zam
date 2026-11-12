import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { getAcademicsData } from "@/lib/academics-data";
import { WeeklyTimetableView } from "@/features/academics/components/PublicAcademics";

export function generateMetadata(): Metadata {
  return pageMetadata(
    "Class Timetable",
    "View weekly class timetables, subjects, periods and teachers.",
    "/timetable",
  );
}

export default async function TimetablePage() {
  const data = await getAcademicsData();
  return (
    <main className="mx-auto min-h-[55vh] max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-sm font-semibold text-[#142456]"><Link href="/" aria-label="Home" className="text-xl text-orange-600">⌂</Link><span className="text-slate-400">/</span><span>Academics</span><span className="text-slate-400">/</span><span className="text-orange-700">Class Timetable</span></nav>
      <header className="relative mb-6 overflow-hidden rounded-[28px] bg-gradient-to-r from-[#fff8f4] via-white to-orange-50 px-6 py-7 sm:px-9 sm:py-8">
        <div aria-hidden="true" className="absolute -right-12 -top-20 h-64 w-96 rounded-full bg-orange-100/60" />
        <div className="relative max-w-2xl">
          <p className="flex items-center gap-3 text-xs font-extrabold uppercase tracking-[.18em] text-orange-700"><span className="h-0.5 w-9 bg-orange-600" />Academics</p>
          <h1 className="mt-2 text-4xl font-black tracking-tight text-[#111b46] sm:text-5xl">Class <span className="text-orange-600">Timetable</span></h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">Weekly periods by class, subject and teacher. Select a class to view its detailed timetable, teacher allocation and schedule.</p>
        </div>
        <svg viewBox="0 0 300 180" aria-hidden="true" className="absolute bottom-1 right-8 hidden h-44 w-72 text-orange-500 sm:block"><circle cx="150" cy="91" r="82" fill="#fff0e6"/><path d="M65 143h173M98 132l14-81h119l14 81H98Z" fill="#fff" stroke="currentColor" strokeWidth="5" strokeLinejoin="round"/><path d="M112 53h119" stroke="currentColor" strokeWidth="7"/><path d="M130 43V32m28 11V32m28 11V32m28 11V32" stroke="#15264a" strokeWidth="6" strokeLinecap="round"/><path d="M120 74h24v19h-24zm37 0h24v19h-24zm37 0h24v19h-24zm-74 30h24v19h-24zm37 0h24v19h-24zm37 0h24v19h-24z" fill="#ffe0ce"/><rect x="153" y="99" width="28" height="25" rx="5" fill="currentColor"/><path d="m159 111 5 5 11-12" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/><path d="m54 122 7-37 14 37m164-2 15-44 14 44" fill="none" stroke="#f4ae00" strokeWidth="5" strokeLinecap="round"/></svg>
      </header>
      <WeeklyTimetableView
        classes={data.classes}
        timetables={data.timetables}
        subjects={data.subjects}
        teachers={data.teachers}
      />
    </main>
  );
}
