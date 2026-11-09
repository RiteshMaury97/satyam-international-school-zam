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

const honeypotSchema = z
  .string()
  .max(0, "Invalid submission")
  .optional()
  .default("");

export const generalEnquirySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter your name")
    .max(100, "Name must be 100 characters or fewer"),
  phone: phoneSchema,
  email: optionalEmailSchema,
  subject: z
    .string()
    .trim()
    .min(3, "Enter a subject")
    .max(120, "Subject must be 120 characters or fewer"),
  message: z
    .string()
    .trim()
    .min(10, "Enter a message with at least 10 characters")
    .max(1500, "Message must be 1500 characters or fewer"),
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

export type GeneralEnquiryInput = z.input<typeof generalEnquirySchema>;
export type GeneralEnquiryOutput = z.output<typeof generalEnquirySchema>;
export type ComplaintInput = z.input<typeof complaintSchema>;
export type ComplaintOutput = z.output<typeof complaintSchema>;
