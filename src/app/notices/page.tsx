import type { Metadata } from "next";
import { SchoolNoticeBoard } from "@/components/notices/school-notice-board";
import { getPublicNotices } from "@/lib/school-calendar-data";

export const metadata: Metadata = {
  title: "School Notice Board | Satyam International School",
  description:
    "Official school announcements, circulars and important updates for students, parents and staff of Satyam International School.",
  alternates: { canonical: "/notices" },
};

export const revalidate = 3600;

export default async function NoticesPage() {
  let notices = [] as Awaited<ReturnType<typeof getPublicNotices>>;
  try {
    notices = await getPublicNotices();
  } catch {
    // The board component includes a useful empty state if the data service is unavailable.
  }

  return <SchoolNoticeBoard notices={notices} />;
}
