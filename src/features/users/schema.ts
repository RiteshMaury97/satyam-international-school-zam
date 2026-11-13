import { z } from "zod";
import { usernameSchema } from "@/features/users/username";

const common = {
  fullName: z.string().trim().min(2, "Enter the user's full name.").max(120),
  username: usernameSchema,
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter a valid email address.")
    .max(254),
  phone: z
    .string()
    .trim()
    .regex(/^(?:\+91[ -]?)?[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number."),
  roleIds: z
    .array(z.string().trim().min(1).max(128))
    .min(1, "Choose at least one role.")
    .max(10),
  status: z.enum(["active", "inactive", "suspended"]),
  designationId: z.string().trim().max(128).optional(),
  employeeId: z.string().trim().max(80).optional(),
  joiningDate: z.string().date().optional(),
  mustChangePassword: z.boolean().default(true),
};

export const userCreateSchema = z.discriminatedUnion("accountType", [
  z.object({ ...common, accountType: z.literal("admin") }).strict(),
  z
    .object({
      ...common,
      accountType: z.literal("teacher"),
      teacherId: z.string().trim().min(1).max(128),
    })
    .strict(),
  z
    .object({
      ...common,
      accountType: z.literal("staff"),
      employeeId: z.string().trim().max(80).optional(),
      department: z.string().trim().min(1).max(120),
      designationId: z.string().trim().max(128).optional(),
      joiningDate: z.string().date().optional(),
    })
    .strict(),
]);

export const userUpdateSchema = z.discriminatedUnion("accountType", [
  z
    .object({
      ...common,
      uid: z.string().trim().min(1).max(128),
      accountType: z.literal("admin"),
    })
    .strict(),
  z
    .object({
      ...common,
      uid: z.string().trim().min(1).max(128),
      accountType: z.literal("teacher"),
      teacherId: z.string().trim().min(1).max(128),
    })
    .strict(),
  z
    .object({
      ...common,
      uid: z.string().trim().min(1).max(128),
      accountType: z.literal("staff"),
      employeeId: z.string().trim().max(80).optional(),
      department: z.string().trim().min(1).max(120),
      designationId: z.string().trim().max(128).optional(),
      joiningDate: z.string().date().optional(),
    })
    .strict(),
]);

export type UserCreateInput = z.infer<typeof userCreateSchema>;
export type UserUpdateInput = z.infer<typeof userUpdateSchema>;
export type UserStatus = UserCreateInput["status"];
export type UserAccountType = UserCreateInput["accountType"];

export type UserProfile = {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  accountType: UserAccountType;
  roleIds: string[];
  status: UserStatus;
  employeeId?: string;
  department?: string;
  designationId?: string;
  joiningDate?: string;
  teacherId?: string;
  username: string;
  createdAt?: string;
  lastLoginAt?: string;
};
