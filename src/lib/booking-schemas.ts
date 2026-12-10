import { z } from "zod";
import { indiaPhoneSchema } from "./validation/fields.ts";

export const bookingCreateSchema = z
  .object({
    authorityId: z.string().min(1).max(120),
    purpose: z.string().trim().min(2).max(80),
    purposeDetails: z.string().trim().max(500).default(""),
    slotStart: z.string().datetime({ offset: true }),
    fullName: z.string().trim().min(2).max(120),
    phone: indiaPhoneSchema,
    email: z.email().max(254),
    relationship: z.enum([
      "parent",
      "prospective_parent",
      "student",
      "guardian",
      "visitor",
      "other",
    ]),
    studentName: z.string().trim().max(120).optional(),
    classLevel: z.string().trim().max(60).optional(),
    studentRegistrationNumber: z.string().trim().max(60).optional(),
    preferredStaff: z.string().trim().max(120).optional(),
    topic: z.string().trim().min(2).max(120),
    message: z.string().trim().max(1200).default(""),
    additionalInfo: z.string().trim().max(1200).default(""),
    flexible: z.boolean().default(false),
    mode: z.enum(["in_person", "online"]),
    privacyConsent: z.literal(true),
    website: z.string().max(0).optional(),
    turnstileToken: z.string().max(4096).optional(),
  })
  .strict()
  .superRefine((value, context) => {
    if (value.purpose === "Other" && value.purposeDetails.length < 3) {
      context.addIssue({
        code: "custom",
        path: ["purposeDetails"],
        message: "Please describe what you would like to discuss.",
      });
    }
  });

export const bookingManageSchema = z
  .object({
    id: z.string().min(1).max(128),
    token: z.string().min(40).max(200),
    action: z.enum(["cancel", "reschedule"]),
    slotStart: z.string().datetime({ offset: true }).optional(),
    reason: z.string().trim().max(300).optional(),
  })
  .strict()
  .refine(
    (value) => value.action !== "reschedule" || Boolean(value.slotStart),
    {
      message: "Choose a new appointment time.",
      path: ["slotStart"],
    },
  );

export type BookingCreateInput = z.infer<typeof bookingCreateSchema>;
export type BookingStatus =
  | "pending"
  | "confirmed"
  | "rescheduled"
  | "declined"
  | "cancelled"
  | "completed"
  | "no_show";

export type BookingRecord = {
  id: string;
  referenceCode: string;
  status: BookingStatus;
  authorityId: string;
  authority: { name: string; designation: string; email: string };
  requester: {
    name: string;
    phone: string;
    email: string;
    relationship: string;
    studentName?: string;
    classLevel?: string;
    studentRegistrationNumber?: string;
  };
  topic: string;
  message: string;
  mode: "in_person" | "online" | "phone";
  slotStart: FirebaseFirestore.Timestamp;
  slotEnd: FirebaseFirestore.Timestamp;
  slotKey: string;
  assignedToUid: string[];
  ownerUid: string;
  createdBy: "public";
  createdAt: FirebaseFirestore.Timestamp;
  updatedAt: FirebaseFirestore.Timestamp;
};
