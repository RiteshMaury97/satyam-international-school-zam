import { z } from "zod";

const common = {
  fullName: z.string().trim().min(2, "Enter the user's full name.").max(120),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter a valid email address.")
    .max(254),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9 ()-]{7,20}$/, "Enter a valid phone number."),
  roleIds: z
    .array(z.string().trim().min(1).max(128))
    .min(1, "Choose at least one role.")
    .max(10),
  status: z.enum(["active", "inactive", "suspended"]),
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
      employeeId: z.string().trim().min(1).max(80),
      department: z.string().trim().min(1).max(120),
      designationId: z.string().trim().min(1).max(128),
      joiningDate: z.string().date(),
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
      employeeId: z.string().trim().min(1).max(80),
      department: z.string().trim().min(1).max(120),
      designationId: z.string().trim().min(1).max(128),
      joiningDate: z.string().date(),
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
