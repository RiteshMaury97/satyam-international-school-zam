import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { getAcademicsData } from "@/lib/academics-data";
import { TeacherDirectoryView } from "@/features/academics/components/PublicAcademics";

export function generateMetadata(): Metadata {
  return pageMetadata(
    "Our Teachers",
    "Meet the teachers and educators at Satyam International School.",
    "/teachers",
  );
}

export default async function TeachersPage() {
  const data = await getAcademicsData();
  return (
    <main className="mx-auto min-h-[55vh] max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="relative overflow-hidden rounded-[28px] bg-gradient-to-r from-[#fff8f3] via-white to-orange-50 px-6 py-8 sm:px-9 sm:py-9">
        <div className="absolute -right-8 -top-24 h-64 w-96 rounded-full bg-orange-100/70" aria-hidden="true" />
        <div className="relative max-w-3xl">
          <p className="flex items-center gap-3 text-sm font-extrabold uppercase tracking-widest text-orange-700"><span className="h-0.5 w-10 bg-orange-600" />Our People</p>
          <h1 className="mt-2 text-4xl font-black tracking-tight text-[#111b46] sm:text-5xl">Meet Our <span className="text-orange-600">Teachers</span></h1>
          <p className="mt-2 text-base leading-7 text-slate-600">Get to know our dedicated teaching team, their qualifications, subjects and experience.</p>
        </div>
      </header>
      <TeacherDirectoryView teachers={data.teachers} subjects={data.subjects} />
    </main>
  );
}
