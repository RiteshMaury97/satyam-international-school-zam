import "server-only";
import { readdir } from "node:fs/promises";
import path from "node:path";
import { unstable_cache } from "next/cache";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { formatSchoolDate } from "@/lib/format/date";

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

const localEventAlbums = [
  {
    id: "children-day-2026",
    folder: "children-day-2026",
    title: "Children’s Day 2026",
    date: "2026-11-14",
  },
  {
    id: "dandiya-night-2026",
    folder: "dandiya-night-2026",
    title: "Dandiya Night 2026",
    date: "2026-11-08",
  },
  {
    id: "student-leaders-2026",
    folder: "student-leaders-2026",
    title: "Student Leaders Group 2026",
    date: "2026",
  },
  {
    id: "school-cultural-event-2026",
    folder: "school-cultural-event-2026",
    title: "School Cultural Event 2026",
    date: "2026-11-15",
  },
  {
    id: "science-exhibition-2026",
    folder: "science-exhibition-2026",
    title: "Science Exhibition 2026",
    date: "2026-11-15",
  },
  {
    id: "youth-for-democracy-2026",
    folder: "youth-for-democracy-2026",
    title: "Youth for Democracy 2026",
    date: "2026-11-18",
  },
] as const;

async function getLocalEventAlbums(): Promise<GalleryAlbum[]> {
  const eventsRoot = path.join(process.cwd(), "public", "img", "Events");
  const albums = await Promise.all(
    localEventAlbums.map(async (event): Promise<GalleryAlbum | null> => {
      try {
        const entries = await readdir(path.join(eventsRoot, event.folder), {
          withFileTypes: true,
        });
        const photos = entries
          .filter(
            (entry) =>
              entry.isFile() && /\.(jpe?g|png|webp)$/i.test(entry.name),
          )
          .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))
          .map((entry, index) => {
            const imagePath = `/img/Events/${event.folder}/${entry.name}`;
            return {
              id: `${event.id}-${index + 1}`,
              title: `${event.title} · Photo ${index + 1}`,
              publicId: "",
              secureUrl: imagePath,
            };
          });
        if (!photos.length) return null;
        return {
          id: event.id,
          title: event.title,
          date: event.date,
          cover: photos[0],
          photos,
        };
      } catch {
        return null;
      }
    }),
  );
  return albums.filter((album): album is GalleryAlbum => album !== null);
}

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
    const [snapshot, eventAlbums] = await Promise.all([
      getFirebaseAdminFirestore().collection("gallery").get(),
      getLocalEventAlbums(),
    ]);
    const publishedAlbums = snapshot.docs
      .map((document) => parseAlbum(document.id, document.data()))
      .filter((album): album is GalleryAlbum => album !== null);
    return [...publishedAlbums, ...eventAlbums].sort(
        (a, b) =>
          Date.parse(b.date || "1970-01-01") -
          Date.parse(a.date || "1970-01-01"),
      );
  },
  ["school-gallery", "local-event-assets-v4"],
  { revalidate: 3600, tags: ["school-gallery"] },
);

export async function getGalleryAlbum(
  id: string,
): Promise<GalleryAlbum | null> {
  const albums = await getGalleryAlbums();
  return albums.find((album) => album.id === id) ?? null;
}

export function formatGalleryDate(value: string): string {
  if (/^\d{4}$/.test(value)) return value;
  return formatSchoolDate(value, {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
}
