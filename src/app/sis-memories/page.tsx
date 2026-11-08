import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { GalleryAlbums } from "@/components/gallery/gallery-albums";
import { getGalleryAlbums } from "@/lib/gallery-data";

export const revalidate = 3600;

export function generateMetadata(): Metadata {
  return pageMetadata("SIS Memories", "Explore photographs and memories from Satyam International School.", "/sis-memories");
}


export default async function SisMemoriesPage() {
  const albums = await getGalleryAlbums();

  return (
    <main id="main-content" className="mx-auto max-w-7xl px-4 pb-20 pt-24 sm:px-6 lg:px-8">
      <header className="mb-9 max-w-3xl">
        <p className="text-sm font-medium leading-5 text-[#172B4D]">Satyam International School</p>
        <h1 className="text-5xl font-semibold leading-none tracking-tight mt-3 text-slate-900">SIS Memories</h1>
        <p className="text-base font-normal leading-6 mt-4 text-slate-600">
          Browse school albums and revisit moments from our school community.
        </p>
      </header>
      <GalleryAlbums albums={albums} />
    </main>
  );
}
