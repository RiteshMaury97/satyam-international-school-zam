import type { MetadataRoute } from "next";
import { getGalleryAlbums } from "@/lib/gallery-data";
import { STATIC_PUBLIC_ROUTES } from "@/lib/site-map-sections";

const siteUrl = "https://sischool.in";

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
  const uniqueRoutes = [...new Set([...STATIC_PUBLIC_ROUTES, ...albumRoutes])];
  return uniqueRoutes.map((route) => ({
    url: `${siteUrl}${route}`,
    changeFrequency: route === "/" ? ("weekly" as const) : ("monthly" as const),
    priority: route === "/" ? 1 : route.startsWith("/contact/") ? 0.6 : 0.7,
  }));
}
