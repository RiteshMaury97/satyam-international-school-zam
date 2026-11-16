import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { GalleryAlbums } from "@/components/gallery/gallery-albums";
import { getGalleryAlbums } from "@/lib/gallery-data";
import { Camera, Images } from "lucide-react";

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
      className="relative isolate min-h-screen overflow-hidden border-t-[3px] border-orange-500 bg-[#fff9f4]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[23rem] bg-[radial-gradient(ellipse_at_55%_0%,rgba(255,221,195,0.72),transparent_58%),linear-gradient(180deg,#fffdfb_0%,#fff9f4_100%)]"
      />
      <div aria-hidden="true" className="pointer-events-none absolute -left-36 top-24 -z-10 size-80 rounded-full bg-orange-100/50 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-32 top-10 -z-10 size-96 rounded-full bg-orange-100/60 blur-3xl" />

      <section className="relative mx-auto max-w-[1720px] px-5 pb-20 pt-14 sm:px-8 sm:pt-16 lg:px-16 lg:pt-20">
        <header className="relative mb-12 flex items-center gap-5 sm:mb-16 sm:gap-7">
          <div className="flex size-[4.5rem] shrink-0 items-center justify-center rounded-[1.25rem] bg-[#ffede1] text-[#f47514] sm:size-[6.5rem] sm:rounded-[1.6rem]">
            <Camera size={44} strokeWidth={1.8} className="sm:size-14" aria-hidden="true" />
          </div>
          <div aria-hidden="true" className="h-[5rem] w-1 shrink-0 rounded-full bg-[#f47514] sm:h-[8rem]" />
          <div className="min-w-0">
            <p className="mb-1 text-xs font-bold uppercase tracking-[0.12em] text-[#142b56] sm:text-base sm:tracking-[0.08em]">
              Satyam International School
            </p>
            <h1 className="m-0 text-[2.3rem] font-black leading-[1.02] tracking-[-0.055em] text-[#142b56] sm:text-6xl lg:text-[4.25rem]">
              SIS <span className="text-[#f47514]">Memories</span>
            </h1>
            <p className="mb-0 mt-2 text-sm leading-6 text-[#3e4656] sm:mt-3 sm:text-lg">
              Browse school albums and revisit moments from our school community.
            </p>
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 rotate-[-8deg] text-orange-200/80 2xl:block">
            <Images size={166} strokeWidth={1.25} />
          </div>
        </header>

        <GalleryAlbums albums={albums} />
      </section>
      <div aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 -z-10 h-8 w-full bg-gradient-to-r from-orange-100 via-orange-50 to-orange-100" />
    </main>
  );
}
