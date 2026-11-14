"use client";

import { useState } from "react";
import Link from "next/link";
import { GalleryImage } from "@/components/gallery/gallery-image";
import { GalleryLightbox } from "@/components/gallery/gallery-lightbox";
import type { GalleryPhoto } from "@/lib/gallery-data";

export function GalleryPhotoGrid({
  albumTitle,
  photos,
  backHref = "/sis-memories",
  backLabel = "All albums",
}: {
  albumTitle: string;
  photos: GalleryPhoto[];
  backHref?: string;
  backLabel?: string;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  return (
    <>
      <div className="mb-6">
        <Link
          href={backHref}
          className="text-sm font-medium leading-5 text-brand-deep hover:underline"
        >
          ← {backLabel}
        </Link>
        <h1 className="text-4xl font-semibold leading-10 tracking-tight mt-4 text-text-primary">
          {albumTitle}
        </h1>
      </div>

      {photos.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-white px-6 py-16 text-center">
          <p className="text-base font-normal leading-6 text-text-secondary">
            Photos will appear here soon.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
          {photos.map((photo, index) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Open photo: ${photo.title}`}
              className="group relative aspect-square overflow-hidden rounded-xl bg-background-secondary text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-deep active:scale-[0.98]"
            >
              <GalleryImage
                photo={photo}
                sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 25vw"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />
            </button>
          ))}
        </div>
      )}

      {activeIndex !== null && (
        <GalleryLightbox
          photos={photos}
          activeIndex={activeIndex}
          onClose={() => setActiveIndex(null)}
          onChange={setActiveIndex}
        />
      )}
    </>
  );
}
