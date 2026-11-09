import "server-only";
import { unstable_cache } from "next/cache";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";

export type StaffMember = {
  id: string;
  name: string;
  role: string;
  department: string;
  photoPublicId: string;
  photoUrl: string;
  photoAlt: string;
  order: number;
};

function parseStaffMember(
  id: string,
  value: Record<string, unknown>,
): StaffMember | null {
  if (value.published !== true && value.status !== "published") return null;
  const name = typeof value.name === "string" ? value.name.trim() : "";
  const role = typeof value.role === "string" ? value.role.trim() : "";
  const photoPublicId =
    typeof value.photoPublicId === "string" ? value.photoPublicId.trim() : "";
  const photoUrl =
    typeof value.photoUrl === "string" ? value.photoUrl.trim() : "";
  if (!name || !role || (!photoPublicId && !photoUrl)) return null;

  return {
    id,
    name,
    role,
    department:
      typeof value.department === "string" && value.department.trim()
        ? value.department.trim()
        : "Other",
    photoPublicId,
    photoUrl,
    photoAlt:
      typeof value.photoAlt === "string" && value.photoAlt.trim()
        ? value.photoAlt.trim()
        : `Photo of ${name}`,
    order:
      typeof value.order === "number" && Number.isFinite(value.order)
        ? value.order
        : 0,
  };
}

export const getStaffMembers = unstable_cache(
  async (): Promise<StaffMember[]> => {
    const snapshot = await getFirebaseAdminFirestore()
      .collection("staff")
      .get();
    return snapshot.docs
      .map((document) => parseStaffMember(document.id, document.data()))
      .filter((member): member is StaffMember => member !== null)
      .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
  },
  ["school-staff"],
  { revalidate: 3600, tags: ["school-staff"] },
);
