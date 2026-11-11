import type { Metadata } from "next";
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
    <main className="mx-auto min-h-[55vh] max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs font-bold uppercase tracking-widest text-orange-700">
        Academics
      </p>
      <h1 className="mt-2 text-3xl font-bold text-[#111b46] sm:text-4xl">
        Class Timetable
      </h1>
      <p className="mb-8 mt-3 max-w-2xl text-slate-600">
        Weekly periods by class, subject and teacher. Select a teacher to view
        their profile and schedule.
      </p>
      <WeeklyTimetableView
        classes={data.classes}
        timetables={data.timetables}
        subjects={data.subjects}
        teachers={data.teachers}
      />
    </main>
  );
}
