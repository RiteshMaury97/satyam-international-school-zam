import { z } from "zod";
import { personNameSchema } from "@/lib/validation/fields";

const optionalText = (max: number) =>
  z.string().trim().max(max).optional().default("");
const optionalIsoDate = z.string().trim().max(10).refine((value) => {
  if (!value) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
}, "Enter a valid date.").default("");

export const profileUpdateSchema = z
  .object({
    displayName: personNameSchema,
    phone: z
      .string()
      .trim()
      .regex(/^[6-9]\d{9}$/, "Enter a 10-digit Indian mobile number."),
    photoURL: z
      .string()
      .trim()
      .max(2048)
      .refine((value) => {
        if (!value) return true;
        try {
          const url = new URL(value);
          return (
            url.protocol === "https:" &&
            !url.username &&
            !url.password &&
            ( /\.(avif|gif|jpe?g|png|webp)(?:$|[?#])/i.test(value) ||
              /(^|\.)(googleusercontent\.com|cloudinary\.com|imagekit\.io)$/i.test(url.hostname) )
          );
        } catch {
          return false;
        }
      }, "Use a secure HTTPS image URL."),
    gender: z.enum(["", "female", "male", "other", "prefer_not_to_say"]).default(""),
    dateOfBirth: optionalIsoDate,
    address: optionalText(240),
    emergencyContactName: optionalText(100),
    emergencyContactPhone: z.string().trim().max(20).refine((value) => !value || /^[6-9]\d{9}$/.test(value), "Enter a 10-digit Indian mobile number.").default(""),
  })
  .strict();

export type ProfileUpdate = z.infer<typeof profileUpdateSchema>;
