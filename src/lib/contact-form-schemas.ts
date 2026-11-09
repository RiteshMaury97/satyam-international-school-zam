import { z } from "zod";

const phoneSchema = z
  .string()
  .trim()
  .regex(
    /^(?:\+91[\s]?)?[6-9]\d{9}$/,
    "Enter a valid phone number with 10 digits",
  );

const optionalEmailSchema = z
  .string()
  .trim()
  .max(254, "Email address is too long")
  .refine((value) => value === "" || z.email().safeParse(value).success, {
    message: "Enter a valid email address",
  })
  .optional()
  .default("");

const requiredEmailSchema = z
  .string()
  .trim()
  .min(1, "Enter your email address")
  .max(254, "Email address is too long")
  .refine((value) => z.email().safeParse(value).success, {
    message: "Enter a valid email address",
  });

const honeypotSchema = z
  .string()
  .max(0, "Invalid submission")
  .optional()
  .default("");

export const privacyRequestSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: requiredEmailSchema,
  requestType: z.enum(["access", "correction", "deletion"]),
  details: z.string().trim().max(1000).optional().default(""),
  website: honeypotSchema,
  turnstileToken: z.string().trim().min(1).max(4096),
});

export const generalEnquirySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter your name")
    .max(100, "Name must be 100 characters or fewer"),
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
  website: honeypotSchema,
});

export const complaintSchema = z
  .object({
    name: z
      .string()
      .trim()
      .max(100, "Name must be 100 characters or fewer")
      .optional()
      .default(""),
    phone: z
      .string()
      .trim()
      .optional()
      .default("")
      .refine(
        (value) => value === "" || phoneSchema.safeParse(value).success,
        "Enter a valid phone number with 10 digits",
      ),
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
    website: honeypotSchema,
  })
  .refine((value) => value.phone !== "" || value.email !== "", {
    message: "Enter a phone number or email address so the school can respond",
    path: ["phone"],
  });

const complaintCategories = [
  "Academic concern",
  "Communication",
  "Facilities",
  "Student support",
  "Safety concern",
  "Staff concern",
  "Other",
] as const;

export const parentComplaintSchema = z.object({
  parentName: z
    .string()
    .trim()
    .min(2, "Enter the parent or guardian name")
    .max(100, "Name must be 100 characters or fewer"),
  phone: phoneSchema,
  studentName: z
    .string()
    .trim()
    .min(2, "Enter the student's name")
    .max(100, "Name must be 100 characters or fewer"),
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
    .refine((value) => value === "" || z.iso.date().safeParse(value).success, {
      message: "Enter a valid incident date",
    })
    .optional()
    .default(""),
  message: z
    .string()
    .trim()
    .min(10, "Describe the concern in at least 10 characters")
    .max(1000, "The complaint must be 1000 characters or fewer"),
  website: honeypotSchema,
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

export const studentComplaintSchema = z.object({
  studentName: z
    .string()
    .trim()
    .min(2, "Enter your name")
    .max(100, "Name must be 100 characters or fewer"),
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
  website: honeypotSchema,
});

export type GeneralEnquiryInput = z.input<typeof generalEnquirySchema>;
export type GeneralEnquiryOutput = z.output<typeof generalEnquirySchema>;
export type ComplaintInput = z.input<typeof complaintSchema>;
export type ComplaintOutput = z.output<typeof complaintSchema>;
export type ParentComplaintInput = z.input<typeof parentComplaintSchema>;
export type ParentComplaintOutput = z.output<typeof parentComplaintSchema>;
export type StudentComplaintInput = z.input<typeof studentComplaintSchema>;
export type StudentComplaintOutput = z.output<typeof studentComplaintSchema>;
