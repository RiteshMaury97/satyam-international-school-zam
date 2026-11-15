import type { MetadataRoute } from "next";
import { getGalleryAlbums } from "@/lib/gallery-data";
import { STATIC_PUBLIC_ROUTES } from "@/lib/site-map-sections";
import { getPublicCbseNoticePage } from "@/lib/cbse-notice-data";
import { getAcademicsData } from "@/lib/academics-data";
import { listPublishedJobs } from "@/features/careers/services/jobs";
import { listModelPapers } from "@/lib/services/cbseModelPapers";

const siteUrl = "https://sischool.in";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let albumRoutes: string[] = [];
  let cbseNoticeRoutes: string[] = [];
  let teacherRoutes: string[] = [];
  let careerRoutes: string[] = [];
  let modelPaperRoutes: string[] = [];
  try {
    const albums = await getGalleryAlbums();
    albumRoutes = albums.map(
      (album) => `/sis-memories/${encodeURIComponent(album.id)}`,
    );
  } catch {
    albumRoutes = [];
  }
  try {
    const notices = await getPublicCbseNoticePage(undefined, 50);
    cbseNoticeRoutes = notices.notices.map(
      (notice) => `/cbse-notices/${encodeURIComponent(notice.id)}`,
    );
  } catch {
    cbseNoticeRoutes = [];
  }
  try {
    const academics = await getAcademicsData();
    teacherRoutes = academics.teachers.map(
      (teacher) => `/teachers/${encodeURIComponent(teacher.id)}`,
    );
  } catch {
    teacherRoutes = [];
  }
  try {
    const jobs = await listPublishedJobs();
    careerRoutes = jobs.map(
      (job) => `/careers/${encodeURIComponent(job.slug)}`,
    );
  } catch {
    careerRoutes = [];
  }
  try {
    const papers = await listModelPapers({
      status: "published",
      pageSize: 100,
    });
    modelPaperRoutes = papers.items.map(
      (paper) => `/student/model-papers/${encodeURIComponent(paper.id)}`,
    );
  } catch {
    modelPaperRoutes = [];
  }
  const uniqueRoutes = [
    ...new Set([
      ...STATIC_PUBLIC_ROUTES,
      ...albumRoutes,
      ...cbseNoticeRoutes,
      ...teacherRoutes,
      ...careerRoutes,
      ...modelPaperRoutes,
    ]),
  ].filter((route) => route !== "/careers/apply");
  return uniqueRoutes.map((route) => ({
    url: `${siteUrl}${route}`,
    changeFrequency: route === "/" ? ("weekly" as const) : ("monthly" as const),
    priority: route === "/" ? 1 : route.startsWith("/contact/") ? 0.6 : 0.7,
  }));
}
