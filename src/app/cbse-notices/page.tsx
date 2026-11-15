import type { Metadata } from "next";
import { CbseNoticeBoard } from "@/components/cbse/cbse-notice-board";
import { getPublicCbseNoticePage } from "@/lib/cbse-notice-data";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("CBSE Notice Board", "Official CBSE notices and circulars collected for the Satyam International School community.", "/cbse-notices");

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
    <main id="main-content" className="min-h-[70vh] bg-[#fffaf7]">
      <CbseNoticeBoard
        initialNotices={notices.notices}
        initialCursor={notices.nextCursor}
      />
    </main>
  );
}
