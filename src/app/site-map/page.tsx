import type { Metadata } from "next";
import { getGalleryAlbums } from "@/lib/gallery-data";
import { getPublicCbseNoticePage } from "@/lib/cbse-notice-data";
import { getAcademicsData } from "@/lib/academics-data";
import { listPublishedJobs } from "@/features/careers/services/jobs";
import { listModelPapers } from "@/lib/services/cbseModelPapers";
import type { CbseModelPaper } from "@/features/cbse-model-papers/schema";
import { SITE_MAP_SECTIONS } from "@/lib/site-map-sections";
import SiteMapDirectory from "./site-map-directory";

export const metadata: Metadata = {
  title: "Sitemap | Satyam International School",
  description:
    "Browse the pages and resources on the Satyam International School website.",
  alternates: { canonical: "/site-map" },
};

export default async function SitemapPage() {
  const [albumsResult, noticesResult, academicsResult, jobsResult, papersResult] =
    await Promise.allSettled([
      getGalleryAlbums(),
      getPublicCbseNoticePage(undefined, 100),
      getAcademicsData(),
      listPublishedJobs(),
      listModelPapers({ status: "published", pageSize: 100 }),
    ]);
  const albums = albumsResult.status === "fulfilled" ? albumsResult.value : [];
  const dynamicLinks = [
    ...albums.map((album) => ({
      label: album.title,
      href: `/sis-memories/${encodeURIComponent(album.id)}`,
      description: `Browse photos from ${album.title}.`,
    })),
    ...(noticesResult.status === "fulfilled" ? noticesResult.value.notices : []).map((notice) => ({
      label: notice.title,
      href: `/cbse-notices/${encodeURIComponent(notice.id)}`,
      description: "Read this published CBSE notice.",
    })),
    ...(academicsResult.status === "fulfilled" ? academicsResult.value.teachers : []).map((teacher) => ({
      label: teacher.name || "Teacher profile",
      href: `/teachers/${encodeURIComponent(teacher.id)}`,
      description: `View the profile of ${teacher.name || "this teacher"}.`,
    })),
    ...(jobsResult.status === "fulfilled" ? jobsResult.value : []).map((job) => ({
      label: job.title,
      href: `/careers/${encodeURIComponent(job.slug)}`,
      description: `View the ${job.title} position and application details.`,
    })),
    ...((papersResult.status === "fulfilled" ? papersResult.value.items : []) as CbseModelPaper[]).map((paper) => ({
      label: paper.title,
      href: `/student/model-papers/${encodeURIComponent(paper.id)}`,
      description: `Open the published model paper: ${paper.title}.`,
    })),
  ];

  const sections = [
    ...SITE_MAP_SECTIONS,
    ...(dynamicLinks.length
      ? [{
          title: "Published Resources and Profiles",
          description: "Published pages for school notices, resources, staff and open roles.",
          icon: "file",
          links: dynamicLinks,
        }]
      : []),
  ];

  return <SiteMapDirectory sections={sections} />;
}
