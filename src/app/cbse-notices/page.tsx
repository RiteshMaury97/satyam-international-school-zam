import type { Metadata } from "next";
import { CbseNoticeBoard } from "@/components/cbse/cbse-notice-board";
import { getPublicCbseNoticePage } from "@/lib/cbse-notice-data";

export const metadata: Metadata = {
  title: "CBSE Notice Board | Satyam International School",
  description:
    "Official CBSE notices and circulars collected for the Satyam International School community.",
  alternates: { canonical: "/cbse-notices" },
};

export const revalidate = 300;

export default async function CbseNoticeBoardPage() {
  let notices: Awaited<ReturnType<typeof getPublicCbseNoticePage>> = {
    notices: [],
    nextCursor: null,
  };
  try {
    notices = await getPublicCbseNoticePage(undefined, 24);
  } catch {
    // Render the empty state if Firebase is temporarily unavailable.
  }

  return (
    <main id="main-content" className="min-h-[70vh] bg-background-primary">
      <CbseNoticeBoard
        initialNotices={notices.notices}
        initialCursor={notices.nextCursor}
      />
    </main>
  );
}
