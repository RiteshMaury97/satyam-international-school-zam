import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { getAcademicsData } from "@/lib/academics-data";
import { ExamTimetableView } from "@/features/academics/components/PublicAcademics";

export function generateMetadata(): Metadata {
  return pageMetadata(
    "Exam Timetable",
    "Find half-yearly, annual, and pre-board exam dates and subject schedules by class.",
    "/exam-timetable",
  );
}

export default async function ExamTimetablePage() {
  const data = await getAcademicsData();
  return (
    <main className="mx-auto min-h-[55vh] max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs font-bold uppercase tracking-widest text-orange-700">
        Academics
      </p>
      <h1 className="mt-2 text-3xl font-bold text-[#111b46] sm:text-4xl">
        Exam Timetable
      </h1>
      <p className="mb-8 mt-3 max-w-2xl text-slate-600">
        Review half-yearly, annual, and pre-board exam schedules. Each schedule
        lists the date, time and subject.
      </p>
      <ExamTimetableView
        exams={data.examTimetables}
        classes={data.classes}
        subjects={data.subjects}
      />
    </main>
  );
}
