import { z } from "zod";
import {
  emailSchema,
  indiaPhoneSchema,
  optionalEmailSchema as sharedOptionalEmailSchema,
  optionalIndiaPhoneSchema,
  personNameSchema,
} from "@/lib/validation/fields";

const phoneSchema = indiaPhoneSchema;

const optionalEmailSchema = sharedOptionalEmailSchema.optional().default("");

const requiredEmailSchema = emailSchema;

const honeypotSchema = z
  .string()
  .max(0, "Invalid submission")
  .optional()
  .default("");

const privacyConsentSchema = z.boolean().refine(Boolean, {
  message: "Please confirm that you have read the privacy notice",
});

export const privacyRequestSchema = z
  .object({
    name: personNameSchema,
    email: requiredEmailSchema,
    requestType: z.enum(["access", "correction", "deletion"]),
    details: z.string().trim().max(1000).optional().default(""),
    website: honeypotSchema,
    turnstileToken: z.string().trim().min(1).max(4096),
  })
  .strict();

export const generalEnquirySchema = z
  .object({
    name: personNameSchema,
    phone: phoneSchema,
    email: requiredEmailSchema,
    subject: z.enum(
      ["Admissions", "Academics", "Facilities", "General Enquiry"],
      { message: "Choose a subject" },
    ),
    message: z
      .string()
      .trim()
      .min(10, "Enter a message with at least 10 characters")
      .max(500, "Message must be 500 characters or fewer"),
    privacyConsent: privacyConsentSchema,
    website: honeypotSchema,
  })
  .strict();

export const complaintSchema = z
  .object({
    name: z
      .string()
      .trim()
      .max(80, "Name must be 80 characters or fewer")
      .optional()
      .default(""),
    phone: z
      .string()
      .trim()
      .optional()
      .default("")
      .pipe(optionalIndiaPhoneSchema),
    email: optionalEmailSchema,
    category: z
      .string()
      .trim()
      .min(1, "Choose a complaint category")
      .max(80, "Choose a valid category"),
    message: z
      .string()
      .trim()
      .min(10, "Enter a message with at least 10 characters")
      .max(1500, "Message must be 1500 characters or fewer"),
    privacyConsent: privacyConsentSchema,
    website: honeypotSchema,
  })
  .superRefine((value, context) => {
    if (value.phone === "" && value.email === "")
      context.addIssue({
        code: "custom",
        message:
          "Enter a phone number or email address so the school can respond",
        path: ["phone"],
      });
  })
  .strict();

const complaintCategories = [
  "Academic concern",
  "Communication",
  "Facilities",
  "Student support",
  "Safety concern",
  "Staff concern",
  "Other",
] as const;

export const parentComplaintSchema = z
  .object({
    parentName: personNameSchema,
    phone: phoneSchema,
    studentName: personNameSchema,
    classSection: z
      .string()
      .trim()
      .min(2, "Enter the student's class and section")
      .max(40, "Class and section must be 40 characters or fewer"),
    category: z
      .string()
      .refine(
        (value): value is (typeof complaintCategories)[number] =>
          complaintCategories.includes(
            value as (typeof complaintCategories)[number],
          ),
        { message: "Choose a complaint category" },
      ),
    incidentDate: z
      .string()
      .refine(
        (value) => value === "" || z.iso.date().safeParse(value).success,
        {
          message: "Enter a valid incident date",
        },
      )
      .optional()
      .default(""),
    message: z
      .string()
      .trim()
      .min(10, "Describe the concern in at least 10 characters")
      .max(1000, "The complaint must be 1000 characters or fewer"),
    privacyConsent: privacyConsentSchema,
    website: honeypotSchema,
  })
  .strict()
  .superRefine((data, context) => {
    if (
      data.incidentDate &&
      data.incidentDate >= new Date().toISOString().slice(0, 10)
    )
      context.addIssue({
        code: "custom",
        path: ["incidentDate"],
        message: "Incident date cannot be today or in the future",
      });
  });

const studentComplaintCategories = [
  "Academic concern",
  "Bullying or peer conflict",
  "Facilities",
  "Safety concern",
  "Student support",
  "Staff concern",
  "Suggestion",
  "Other",
] as const;

export const studentComplaintSchema = z
  .object({
    studentName: personNameSchema,
    classSection: z
      .string()
      .trim()
      .min(2, "Choose your class and section")
      .max(40, "Class and section must be 40 characters or fewer"),
    rollNumber: z
      .string()
      .trim()
      .max(30, "Roll number is too long")
      .optional()
      .default(""),
    category: z
      .string()
      .refine(
        (value): value is (typeof studentComplaintCategories)[number] =>
          studentComplaintCategories.includes(
            value as (typeof studentComplaintCategories)[number],
          ),
        { message: "Choose a complaint category" },
      ),
    message: z
      .string()
      .trim()
      .min(10, "Describe your concern in at least 10 characters")
      .max(1000, "Your complaint must be 1000 characters or fewer"),
    privacyConsent: privacyConsentSchema,
    website: honeypotSchema,
  })
  .strict();

export type GeneralEnquiryInput = z.input<typeof generalEnquirySchema>;
export type GeneralEnquiryOutput = z.output<typeof generalEnquirySchema>;
export type ComplaintInput = z.input<typeof complaintSchema>;
export type ComplaintOutput = z.output<typeof complaintSchema>;
export type ParentComplaintInput = z.input<typeof parentComplaintSchema>;
export type ParentComplaintOutput = z.output<typeof parentComplaintSchema>;
export type StudentComplaintInput = z.input<typeof studentComplaintSchema>;
export type StudentComplaintOutput = z.output<typeof studentComplaintSchema>;
