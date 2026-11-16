import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GalleryPhotoGrid } from "@/components/gallery/gallery-photo-grid";
import { getGalleryAlbum, getGalleryAlbums } from "@/lib/gallery-data";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 3600;

export async function generateStaticParams() {
  const albums = await getGalleryAlbums();
  return albums.map((album) => ({ albumId: album.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ albumId: string }>;
}): Promise<Metadata> {
  const { albumId } = await params;
  const album = await getGalleryAlbum(albumId);
  if (!album) return { title: "Album not found | Satyam International School" };

  return pageMetadata(
    album.title,
    `Photos from ${album.title} at Satyam International School.`,
    `/sis-memories/${encodeURIComponent(albumId)}`,
  );
}

export default async function GalleryAlbumPage({
  params,
}: {
  params: Promise<{ albumId: string }>;
}) {
  const { albumId } = await params;
  const album = await getGalleryAlbum(albumId);
  if (!album) notFound();

  return (
    <main
      id="main-content"
      className="relative isolate min-h-screen overflow-hidden border-t-[3px] border-orange-500 bg-[#fff9f4]"
    >
      <section className="relative mx-auto max-w-[1720px] px-5 pb-20 pt-8 sm:px-8 sm:pt-10 lg:px-16 lg:pt-10">
        <GalleryPhotoGrid albumTitle={album.title} photos={album.photos} />
      </section>
      <div aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 -z-10 h-8 w-full bg-gradient-to-r from-orange-100 via-orange-50 to-orange-100" />
    </main>
  );
}
