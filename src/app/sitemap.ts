import type { MetadataRoute } from "next";
import { getGalleryAlbums } from "@/lib/gallery-data";
import { STATIC_PUBLIC_ROUTES } from "@/lib/site-map-sections";
import { getPublicCbseNoticePage } from "@/lib/cbse-notice-data";
import { getAcademicsData } from "@/lib/academics-data";

const siteUrl = "https://sischool.in";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let albumRoutes: string[] = [];
  let cbseNoticeRoutes: string[] = [];
  let teacherRoutes: string[] = [];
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
    cbseNoticeRoutes = notices.notices.map((notice) => `/cbse-notices/${encodeURIComponent(notice.id)}`);
  } catch {
    cbseNoticeRoutes = [];
  }
  try {
    const academics = await getAcademicsData();
    teacherRoutes = academics.teachers.map((teacher) => `/teachers/${encodeURIComponent(teacher.id)}`);
  } catch {
    teacherRoutes = [];
  }
  const uniqueRoutes = [...new Set([...STATIC_PUBLIC_ROUTES, ...albumRoutes, ...cbseNoticeRoutes, ...teacherRoutes])];
  return uniqueRoutes.map((route) => ({
    url: `${siteUrl}${route}`,
    changeFrequency: route === "/" ? ("weekly" as const) : ("monthly" as const),
    priority: route === "/" ? 1 : route.startsWith("/contact/") ? 0.6 : 0.7,
  }));
}
