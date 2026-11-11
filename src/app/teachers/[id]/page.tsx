import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAcademicsData } from "@/lib/academics-data";
import { pageMetadata } from "@/lib/seo";
import { TeacherDetailView } from "@/features/academics/components/PublicAcademics";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const { teachers } = await getAcademicsData();
  const teacher = teachers.find((item) => item.id === id);
  return pageMetadata(
    teacher?.name || "Teacher Profile",
    teacher
      ? `${teacher.name}, ${teacher.designation || "teacher"} at Satyam International School.`
      : "Teacher profile.",
    `/teachers/${encodeURIComponent(id)}`,
  );
}

export default async function TeacherPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await getAcademicsData();
  const teacher = data.teachers.find((item) => item.id === id);
  if (!teacher) notFound();
  return (
    <main className="mx-auto min-h-[55vh] max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="mb-5 text-sm">
        <Link className="text-brand-action underline" href="/teachers">
          All teachers
        </Link>
      </p>
      <TeacherDetailView
        teacher={teacher}
        teachers={data.teachers}
        subjects={data.subjects}
        classes={data.classes}
        timetables={data.timetables}
      />
    </main>
  );
}
