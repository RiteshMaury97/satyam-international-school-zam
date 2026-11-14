export const SOCIAL_PLATFORMS = [
  "youtube",
  "facebook",
  "instagram",
  "linkedin",
  "x",
  "other",
] as const;
export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number];
export type SocialPost = {
  id: string;
  platform: SocialPlatform;
  url: string;
  embedUrl?: string;
  externalId?: string;
  title: string;
  caption?: string;
  authorName?: string;
  authorHandle?: string;
  thumbnail?: { url: string; fileId?: string; filePath?: string };
  postedAt?: string;
  category?: string;
  tags: string[];
  isPinned: boolean;
  sortOrder: number;
  status: "draft" | "published" | "archived";
  publishAt?: string;
  unpublishAt?: string;
  viewCount: number;
  clickCount: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
};
