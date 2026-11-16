import Link from "next/link";
import { ArrowRight, CalendarDays, Image as ImageIcon } from "lucide-react";
import { GalleryImage } from "@/components/gallery/gallery-image";
import { formatGalleryDate, type GalleryAlbum } from "@/lib/gallery-data";

export function GalleryAlbums({ albums }: { albums: GalleryAlbum[] }) {
  if (albums.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-orange-300 bg-white/85 px-6 py-16 text-center shadow-sm">
        <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
          <ImageIcon size={25} strokeWidth={1.7} aria-hidden="true" />
        </div>
        <p className="m-0 text-base font-medium text-[#34476c]">
          Photos will appear here soon.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
      {albums.map((album) => (
        <Link
          key={album.id}
          href={`/sis-memories/${encodeURIComponent(album.id)}`}
          aria-label={`Open ${album.title}, ${album.photos.length} ${album.photos.length === 1 ? "photo" : "photos"}`}
          className="group relative isolate overflow-hidden rounded-[1.65rem] bg-white shadow-[0_12px_28px_rgba(105,58,35,0.12)] ring-1 ring-orange-100 transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_36px_rgba(105,58,35,0.18)] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#f47514]"
        >
          <div className="relative aspect-[1.6] overflow-hidden bg-[#f4e9e2]">
            {album.cover ? (
              <GalleryImage
                photo={album.cover}
                sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.045]"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm font-medium text-[#66708a]">
                Album cover unavailable
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#10234f]/30 via-transparent to-[#10234f]/10" />
            <span className="absolute right-4 top-4 inline-flex items-center gap-2 rounded-full bg-[#111827]/85 px-4 py-2 text-sm font-semibold text-white shadow-lg backdrop-blur-sm">
              <ImageIcon size={17} aria-hidden="true" />
              {album.photos.length} {album.photos.length === 1 ? "Photo" : "Photos"}
            </span>
          </div>

          <div className="relative flex min-h-[120px] items-center justify-between gap-4 px-5 py-5 sm:px-6">
            <div className="min-w-0">
              <h2 className="m-0 truncate text-xl font-extrabold leading-7 tracking-[-0.025em] text-[#142b56] sm:text-[1.35rem]">
                {album.title}
              </h2>
              <p className="mb-0 mt-2 inline-flex items-center gap-2 text-sm font-medium text-[#526589]">
                <CalendarDays size={17} className="shrink-0 text-[#f47514]" aria-hidden="true" />
                {formatGalleryDate(album.date)}
              </p>
            </div>
            <span className="relative z-10 inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-[#fff0e5] text-[#ec650d] transition duration-300 group-hover:bg-[#f47514] group-hover:text-white group-hover:shadow-md" aria-hidden="true">
              <ArrowRight size={24} strokeWidth={2.5} />
            </span>
            <span aria-hidden="true" className="absolute bottom-0 right-0 h-2 w-32 rounded-tl-full bg-gradient-to-r from-[#ff9a35] to-[#f26b0b]" />
          </div>
        </Link>
      ))}
    </div>
  );
}
