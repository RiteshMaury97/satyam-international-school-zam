import type { Metadata } from "next";
import { getGalleryAlbums } from "@/lib/gallery-data";
import { SITE_MAP_SECTIONS } from "@/lib/site-map-sections";
import SiteMapDirectory from "./site-map-directory";

export const metadata: Metadata = {
  title: "Sitemap | Satyam International School",
  description:
    "Browse the pages and resources on the Satyam International School website.",
  alternates: { canonical: "/site-map" },
};

export default async function SitemapPage() {
  let albumLinks: { label: string; href: string }[] = [];
  try {
    albumLinks = (await getGalleryAlbums()).map((album) => ({
      label: album.title,
      href: `/sis-memories/${encodeURIComponent(album.id)}`,
    }));
  } catch {
    albumLinks = [];
  }

  const sections = SITE_MAP_SECTIONS.map((section) =>
    section.title === "Explore the School" && albumLinks.length
      ? { ...section, links: [...section.links, ...albumLinks] }
      : section,
  );

  return <SiteMapDirectory sections={sections} />;
}
