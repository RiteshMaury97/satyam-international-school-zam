import "server-only";

import { unstable_cache } from "next/cache";
import { NAVIGATION_PROMOTIONS } from "@/config/navigation";
import { listPublishedJobs } from "@/features/careers/services/jobs";
import { listModelPapers } from "@/lib/services/cbseModelPapers";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { getGalleryAlbums } from "@/lib/gallery-data";
import { getPublicNotices } from "@/lib/school-calendar-data";
import type { NavigationPromotionData } from "../types";

function safeImageUrl(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export const getNavigationPromotionData = unstable_cache(
  async (): Promise<NavigationPromotionData> => {
    const [
      sessionResult,
      galleryResult,
      papersResult,
      noticeResult,
      jobsResult,
    ] = await Promise.allSettled([
      Promise.resolve().then(() =>
        getFirebaseAdminFirestore()
          .collection("sessions")
          .where("isCurrent", "==", true)
          .limit(1)
          .get(),
      ),
      getGalleryAlbums(),
      listModelPapers({ status: "published", pageSize: 1 }),
      getPublicNotices(),
      listPublishedJobs(),
    ]);

    const session =
      sessionResult.status === "fulfilled"
        ? String(sessionResult.value.docs[0]?.get("name") ?? "").trim() || null
        : null;
    const album =
      galleryResult.status === "fulfilled" ? galleryResult.value[0] : null;
    const modelPapers =
      papersResult.status === "fulfilled" ? papersResult.value.items : [];
    const notice =
      noticeResult.status === "fulfilled" ? noticeResult.value[0] : null;
    const jobs = jobsResult.status === "fulfilled" ? jobsResult.value : [];

    return {
      currentSession: session,
      admissionsOpen: NAVIGATION_PROMOTIONS.admissionsOpen,
      campus: album
        ? {
            title: album.title,
            imageUrl: safeImageUrl(album.cover?.secureUrl),
          }
        : null,
      hasPublishedModelPapers: modelPapers.length > 0,
      latestNotice: notice
        ? { title: notice.title, date: notice.date, href: "/notices" }
        : null,
      careersEnabled: NAVIGATION_PROMOTIONS.careersEnabled,
      hasOpenCareers: jobs.length > 0,
    };
  },
  ["public-navigation-promotions-v1"],
  {
    revalidate: 900,
    tags: ["school-gallery", "school-calendar", "cbse-model-papers"],
  },
);
