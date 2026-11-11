import { z } from "zod";

export const analyticsVisitSchema = z.object({
  path: z.string().trim().max(500),
}).strict();

export const revalidateRequestSchema = z.object({
  type: z.enum(["page", "settings", "news", "calendar", "gallery", "staff", "disclosure"]),
  slug: z.string().trim().min(1).max(120).optional(),
}).strict();

export const revalidatePageRequestSchema = z.object({
  slug: z.string().trim().min(1).max(120),
}).strict();

export const adminSessionRequestSchema = z.object({
  idToken: z.string().trim().min(1).max(8192),
  turnstileToken: z.string().trim().min(1).max(2048),
}).strict();

export const cloudinarySigningRequestSchema = z.object({
  folder: z.enum(["sis-school/images", "sis-school/notices", "sis-school/staff"]),
}).strict();

export const adminResourceParamsSchema = z.object({
  resource: z.enum([
    "dashboard", "submissions", "submission-status", "settings", "calendarEvents",
    "notices", "pages", "news", "gallery", "galleryAlbums", "galleryPhotos",
    "staff", "disclosure", "mediaAssets",
  ]),
}).strict();
