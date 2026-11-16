"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Drama, Image as ImageIcon, CalendarDays } from "lucide-react";
import { GalleryImage } from "@/components/gallery/gallery-image";
import { GalleryLightbox } from "@/components/gallery/gallery-lightbox";
import type { GalleryPhoto } from "@/lib/gallery-data";

export function GalleryPhotoGrid({
  albumTitle,
  photos,
  backHref = "/sis-memories",
  backLabel = "SIS Memories",
}: {
  albumTitle: string;
  photos: GalleryPhoto[];
  backHref?: string;
  backLabel?: string;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const words = albumTitle.trim().split(/\s+/);
  const accentCount = words.length > 1 ? 2 : 1;
  const titleBase = words.slice(0, -accentCount).join(" ");
  const titleAccent = words.slice(-accentCount).join(" ");
  const description = albumTitle.toLowerCase().includes("cultural event")
    ? "A glimpse of vibrant performances, traditions and cultural celebrations by our talented students."
    : "A glimpse of the moments, people and celebrations shared by our school community.";

  return (
    <>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-80 bg-[radial-gradient(ellipse_at_52%_0%,rgba(255,221,195,0.72),transparent_58%),linear-gradient(180deg,#fffdfb_0%,#fff9f4_100%)]" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-32 top-24 -z-10 size-96 rounded-full bg-orange-100/50 blur-3xl" />

      <div className="relative mb-8 sm:mb-10">
        <Link
          href={backHref}
          className="mb-7 inline-flex items-center gap-2 rounded-full text-sm font-bold text-[#142b56] transition-colors hover:text-[#ed6c13] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f47514]"
        >
          <ArrowLeft size={19} aria-hidden="true" />
          {backLabel}
        </Link>

        <header className="relative flex items-center gap-5 sm:gap-7">
          <div className="flex size-[4.5rem] shrink-0 items-center justify-center rounded-[1.25rem] bg-[#ffede1] text-[#f47514] sm:size-[5.75rem] sm:rounded-[1.5rem]">
            <CalendarDays size={40} strokeWidth={1.8} className="sm:size-12" aria-hidden="true" />
          </div>
          <div aria-hidden="true" className="h-[4.5rem] w-1 shrink-0 rounded-full bg-[#f47514] sm:h-[5.9rem]" />
          <div className="min-w-0">
            <h1 className="m-0 text-[2rem] font-black leading-[1.06] tracking-[-0.05em] text-[#142b56] sm:text-5xl lg:text-[3rem]">
              {titleBase && <>{titleBase} </>}
              <span className="text-[#f47514]">{titleAccent}</span>
            </h1>
            <p className="mb-0 mt-2 max-w-4xl text-sm leading-6 text-[#263d67] sm:mt-3 sm:text-base lg:text-lg">
              {description}
            </p>
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rotate-[-8deg] text-orange-200/80 2xl:block">
            <Drama size={142} strokeWidth={1.25} />
          </div>
        </header>
      </div>

      {photos.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-orange-300 bg-white/85 px-6 py-16 text-center shadow-sm">
          <p className="m-0 text-base font-medium text-[#34476c]">
            Photos will appear here soon.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
          {photos.map((photo, index) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Open photo: ${photo.title}`}
              className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-[#f1e7e0] text-left shadow-[0_8px_22px_rgba(75,49,36,0.12)] ring-1 ring-orange-200 transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(75,49,36,0.18)] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#f47514] active:scale-[0.985]"
            >
              <GalleryImage
                photo={photo}
                sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 25vw"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.045]"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-[#10234f]/25 via-transparent to-transparent opacity-70 transition-opacity group-hover:opacity-100" />
              <span aria-hidden="true" className="absolute bottom-3 right-3 inline-flex size-10 items-center justify-center rounded-xl bg-[#111827]/80 text-white shadow-md backdrop-blur-sm transition group-hover:bg-[#f47514]">
                <ImageIcon size={20} strokeWidth={2} />
              </span>
            </button>
          ))}
        </div>
      )}

      {activeIndex !== null && (
        <GalleryLightbox
          photos={photos}
          activeIndex={activeIndex}
          albumTitle={albumTitle}
          onClose={() => setActiveIndex(null)}
          onChange={setActiveIndex}
        />
      )}
    </>
  );
}
