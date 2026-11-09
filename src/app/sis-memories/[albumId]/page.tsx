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
      className="mx-auto max-w-7xl px-4 pb-20 pt-24 sm:px-6 lg:px-8"
    >
      <GalleryPhotoGrid albumTitle={album.title} photos={album.photos} />
    </main>
  );
}
