import { z } from "zod";

export const publicReviewSchema = z.object({
  role: z.enum(["parent", "student"]),
  name: z.string().trim().min(2).max(80),
  classStream: z.string().trim().max(60).optional().default(""),
  rating: z.coerce.number().int().min(1).max(5),
  review: z.string().trim().min(20).max(1200),
  email: z.string().trim().email().max(254).optional().or(z.literal("")),
  consent: z.literal("true", {
    error: "Please agree to review moderation and publication.",
  }),
  turnstileToken: z.string().trim().min(1).max(4096),
  website: z.string().max(0).optional().default(""),
});

export const reviewStatusSchema = z
  .object({
    id: z.string().trim().min(1).max(128),
    status: z.enum(["approved", "rejected", "pending"]),
  })
  .strict();
