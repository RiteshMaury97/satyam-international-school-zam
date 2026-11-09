import type { MetadataRoute } from "next";
import { DOCUMENT_PAGE_CONFIG } from "@/lib/document-data";
import { getGalleryAlbums } from "@/lib/gallery-data";
import { schoolPartners } from "@/lib/school-partners";

const siteUrl = "https://sischool.in";
const aboutSlugs = [
  "about-school",
  "directors-desk",
  "general-instruction",
  "principal-desk",
  "student-leadership",
  "special-features",
];
const schoolInfoSlugs = [
  "admission-procedure",
  "academic-system",
  "co-curricular-activities",
  "mode-of-admission",
  "school-uniform",
  "staff-detail",
  ...Object.keys(DOCUMENT_PAGE_CONFIG),
];
const staticRoutes = [
  "/",
  "/online-admission-form",
  "/sis-memories",
  "/mandatory-public-disclosure",
  "/privacy-policy",
  "/contact/contact-us",
  "/contact/enquiry",
  "/contact/parent-complaint-box",
  "/contact/students-complaint-box",
  ...aboutSlugs.map((slug) => `/about/${slug}`),
  "/leadership/founder",
  "/leadership/vice-principal",
  "/leadership/co-ordinator",
  ...schoolPartners
    .filter((partner) => partner.slug !== "satyam-international-school")
    .map((partner) => partner.href),
  ...schoolInfoSlugs.map((slug) => `/school-info/${slug}`),
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let albumRoutes: string[] = [];
  try {
    const albums = await getGalleryAlbums();
    albumRoutes = albums.map(
      (album) => `/sis-memories/${encodeURIComponent(album.id)}`,
    );
  } catch {
    albumRoutes = [];
  }
  const uniqueRoutes = [...new Set([...staticRoutes, ...albumRoutes])];
  return uniqueRoutes.map((route) => ({
    url: `${siteUrl}${route}`,
    changeFrequency: route === "/" ? ("weekly" as const) : ("monthly" as const),
    priority: route === "/" ? 1 : route.startsWith("/contact/") ? 0.6 : 0.7,
  }));
}
