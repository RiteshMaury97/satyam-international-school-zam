import { z } from "zod";
import { isPermission, type Permission } from "@/lib/permissions";

const permissionSchema = z
  .string()
  .refine(isPermission)
  .transform((value) => value as Permission);

const roleFields = {
  name: z.string().trim().min(2, "Enter a role name.").max(60),
  key: z
    .string()
    .trim()
    .toLowerCase()
    .min(2)
    .max(80)
    .regex(
      /^[a-z0-9]+(?:[_-][a-z0-9]+)*$/,
      "Use letters, numbers, hyphens or underscores.",
    ),
  description: z.string().trim().max(240).default(""),
  accountType: z.enum(["admin", "teacher", "staff"]),
  isActive: z.boolean().default(true),
  permissions: z.array(permissionSchema).min(1, "Select at least one permission.").max(500),
  restrictAssignedCreated: z.boolean().default(false),
};

export const roleCreateSchema = z.object(roleFields).strict();
export const roleUpdateSchema = z
  .object({ id: z.string().trim().min(1).max(128), ...roleFields })
  .strict();
export const roleStatusSchema = z
  .object({ id: z.string().trim().min(1).max(128), isActive: z.boolean() })
  .strict();
export const roleIdSchema = z
  .object({ id: z.string().trim().min(1).max(128) })
  .strict();

export type RoleInput = z.infer<typeof roleCreateSchema>;
export type ManagedRole = RoleInput & {
  id: string;
  isSystem: boolean;
  userCount: number;
};
