import Link from "next/link";
import { GalleryImage } from "@/components/gallery/gallery-image";
import { formatGalleryDate, type GalleryAlbum } from "@/lib/gallery-data";

export function GalleryAlbums({ albums }: { albums: GalleryAlbum[] }) {
  if (albums.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-white px-6 py-16 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-background-secondary text-text-muted">
          <svg
            viewBox="0 0 24 24"
            width="24"
            height="24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            aria-hidden="true"
          >
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <circle cx="8.5" cy="9" r="1.5" />
            <path d="m21 15-5-5L5 20" />
          </svg>
        </div>
        <p className="text-base font-normal leading-6 text-text-secondary">
          Photos will appear here soon.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {albums.map((album) => (
        <Link
          key={album.id}
          href={`/sis-memories/${encodeURIComponent(album.id)}`}
          className="group overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-border transition-transform duration-300 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-deep active:scale-[0.98]"
        >
          <div className="relative aspect-[4/3] overflow-hidden bg-background-secondary">
            {album.cover ? (
              <GalleryImage
                photo={album.cover}
                sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-text-disabled">
                Album cover unavailable
              </div>
            )}
          </div>
          <div className="p-5">
            <h2 className="text-lg font-medium leading-7 text-text-primary">
              {album.title}
            </h2>
            <div className="mt-2 flex items-center justify-between gap-3">
              <p className="text-sm font-normal leading-5 text-text-muted">
                {formatGalleryDate(album.date)}
              </p>
              <p className="text-sm font-normal leading-5 text-text-muted">
                {album.photos.length}{" "}
                {album.photos.length === 1 ? "photo" : "photos"}
              </p>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
