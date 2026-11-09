import { z } from "zod";

const optionalEmail = z
  .string()
  .trim()
  .max(254, "Email address is too long")
  .refine((value) => value === "" || z.email().safeParse(value).success, {
    message: "Enter a valid email address",
  })
  .optional()
  .default("");

const optionalText = (max: number, message: string) =>
  z.string().trim().max(max, message).optional().default("");

export const admissionEnquirySchema = z.object({
  parentName: z
    .string()
    .trim()
    .min(2, "Enter the parent or guardian name")
    .max(100, "Name must be 100 characters or fewer"),
  phone: z
    .string()
    .trim()
    .regex(
      /^(?:\+91[\s]?)?[6-9]\d{9}$/,
      "Enter a valid phone number with 10 digits",
    ),
  email: optionalEmail,
  childName: z
    .string()
    .trim()
    .min(2, "Enter the child's name")
    .max(100, "Name must be 100 characters or fewer"),
  dateOfBirth: z
    .string()
    .min(1, "Select the child's date of birth")
    .refine(
      (value) =>
        /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)),
      {
        message: "Enter a valid date of birth",
      },
    )
    .refine((value) => value <= new Date().toISOString().slice(0, 10), {
      message: "Date of birth cannot be in the future",
    }),
  classApplyingFor: z
    .string()
    .trim()
    .min(1, "Enter the class you are applying for")
    .max(50, "Class must be 50 characters or fewer"),
  previousSchool: optionalText(
    150,
    "Previous school must be 150 characters or fewer",
  ),
  address: optionalText(500, "Address must be 500 characters or fewer"),
  message: optionalText(1000, "Message must be 1000 characters or fewer"),
  consent: z.boolean().refine((value) => value, {
    error: "Please agree to the Privacy policy before submitting",
  }),
  website: z.string().max(0, "Invalid submission").optional().default(""),
});

export type AdmissionEnquiryInput = z.input<typeof admissionEnquirySchema>;
export type AdmissionEnquiryOutput = z.output<typeof admissionEnquirySchema>;
