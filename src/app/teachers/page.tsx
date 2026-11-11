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
    <main className="mx-auto min-h-[55vh] max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs font-bold uppercase tracking-widest text-orange-700">
        Our people
      </p>
      <h1 className="mt-2 text-3xl font-bold text-[#111b46] sm:text-4xl">
        Meet Our Teachers
      </h1>
      <p className="mb-8 mt-3 max-w-2xl text-slate-600">
        Get to know our teaching team and the subjects they teach.
      </p>
      <TeacherDirectoryView teachers={data.teachers} subjects={data.subjects} />
    </main>
  );
}
