import "server-only";
import { unstable_cache } from "next/cache";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";

export type GalleryPhoto = {
  id: string;
  title: string;
  publicId: string;
  secureUrl: string;
  blurDataUrl?: string;
};

export type GalleryAlbum = {
  id: string;
  title: string;
  date: string;
  cover: GalleryPhoto | null;
  photos: GalleryPhoto[];
};

function toIsoDate(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  if (
    typeof value === "object" &&
    value !== null &&
    "toDate" in value &&
    typeof value.toDate === "function"
  ) {
    return (value.toDate() as Date).toISOString();
  }
  if (typeof value === "string") {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? "" : parsed.toISOString();
  }
  return "";
}

function parsePhoto(
  value: unknown,
  index: number,
  fallback?: unknown,
): GalleryPhoto | null {
  if (typeof value !== "object" || value === null) return null;
  const data = value as Record<string, unknown>;
  const title = typeof data.title === "string" ? data.title.trim() : "";
  const publicId =
    typeof data.public_id === "string"
      ? data.public_id
      : typeof data.publicId === "string"
        ? data.publicId
        : "";
  const secureUrl =
    typeof data.secure_url === "string"
      ? data.secure_url
      : typeof data.secureUrl === "string"
        ? data.secureUrl
        : typeof fallback === "string"
          ? fallback
          : "";

  if (!title || (!publicId && !secureUrl)) return null;

  return {
    id:
      typeof data.id === "string"
        ? data.id
        : `${index}-${publicId || secureUrl}`,
    title,
    publicId,
    secureUrl,
    blurDataUrl:
      typeof data.blurDataUrl === "string" ? data.blurDataUrl : undefined,
  };
}

function parseAlbum(
  id: string,
  value: Record<string, unknown>,
): GalleryAlbum | null {
  if (value.published !== true && value.status !== "published") return null;
  const title = typeof value.title === "string" ? value.title.trim() : "";
  if (!title) return null;

  const rawPhotos = Array.isArray(value.photos) ? value.photos : [];
  const photos = rawPhotos
    .map((photo, index) => parsePhoto(photo, index))
    .filter((photo): photo is GalleryPhoto => photo !== null);

  const rawCover = value.cover ?? value.coverPhoto;
  const cover = parsePhoto(rawCover, 0, value.coverUrl);
  const coverPhoto =
    cover ??
    photos[0] ??
    parsePhoto(
      {
        title: typeof value.coverTitle === "string" ? value.coverTitle : "",
        public_id: value.coverPublicId,
        secure_url: value.coverUrl,
      },
      0,
    );

  return {
    id,
    title,
    date: toIsoDate(value.date ?? value.createdAt ?? value.updatedAt),
    cover: coverPhoto,
    photos,
  };
}

export const getGalleryAlbums = unstable_cache(
  async (): Promise<GalleryAlbum[]> => {
    const snapshot = await getFirebaseAdminFirestore()
      .collection("gallery")
      .get();
    return snapshot.docs
      .map((document) => parseAlbum(document.id, document.data()))
      .filter((album): album is GalleryAlbum => album !== null)
      .sort(
        (a, b) =>
          Date.parse(b.date || "1970-01-01") -
          Date.parse(a.date || "1970-01-01"),
      );
  },
  ["school-gallery"],
  { revalidate: 3600, tags: ["school-gallery"] },
);

export async function getGalleryAlbum(
  id: string,
): Promise<GalleryAlbum | null> {
  const albums = await getGalleryAlbums();
  return albums.find((album) => album.id === id) ?? null;
}

export function formatGalleryDate(value: string): string {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(date);
}
