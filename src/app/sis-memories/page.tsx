import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { GalleryAlbums } from "@/components/gallery/gallery-albums";
import { getGalleryAlbums } from "@/lib/gallery-data";

export const revalidate = 3600;

export function generateMetadata(): Metadata {
  return pageMetadata(
    "SIS Memories",
    "Explore photographs and memories from Satyam International School.",
    "/sis-memories",
  );
}

export default async function SisMemoriesPage() {
  const albums = await getGalleryAlbums();

  return (
    <main
      id="main-content"
      className="mx-auto max-w-7xl px-4 pb-20 pt-24 sm:px-6 lg:px-8"
    >
      <header className="mb-9 max-w-3xl">
        <p className="text-sm font-medium leading-5 text-brand-deep">
          Satyam International School
        </p>
        <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight text-text-primary sm:text-5xl">
          SIS Memories
        </h1>
        <p className="text-base font-normal leading-6 mt-4 text-text-secondary">
          Browse school albums and revisit moments from our school community.
        </p>
      </header>
      <GalleryAlbums albums={albums} />
    </main>
  );
}
