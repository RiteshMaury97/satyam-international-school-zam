import { notFound, redirect } from "next/navigation";
import { AdminConsole } from "@/components/admin/admin-console";
import { getAdminAccess } from "@/lib/admin-rbac";
import { verifyAdminSession } from "@/lib/admin-auth";

const academicSections = [
  "teachers",
  "classes",
  "timetables",
  "curriculum",
  "syllabus",
  "cbse-model-papers",
] as const;
const masterDataTypes = {
  "class-groups": "classGroups",
  streams: "streams",
  classes: "classes",
  sections: "sections",
  sessions: "sessions",
  subjects: "subjects",
  designations: "designations",
  "exam-types": "examTypes",
  weekdays: "weekdays",
  "period-slots": "periodSlots",
} as const;

export default async function AdminAcademicModulePage({
  params,
}: {
  params: Promise<{ section: string; module: string }>;
}) {
  const { section, module } = await params;
  const academicSection = academicSections.find((value) => value === module);
  const masterDataType =
    masterDataTypes[module as keyof typeof masterDataTypes];
  if (
    !(section === "academics" && academicSection) &&
    !(section === "master-data" && masterDataType)
  ) {
    notFound();
  }

  const admin = await verifyAdminSession();
  if (!admin) redirect("/admin/session-expired");
  const access = await getAdminAccess(admin);
  if (!access.superadmin && !access.permissions.includes("academics"))
    redirect("/403");

  return (
    <AdminConsole
      initialAdminEmail={admin.email || "School administrator"}
      initialPermissions={access.permissions}
      initialSuperadmin={access.superadmin}
      initialTab={section === "academics" ? "academics" : "masterData"}
      initialAcademicSection={
        section === "academics" ? academicSection : undefined
      }
      initialMasterDataType={
        section === "master-data" ? masterDataType : undefined
      }
    />
  );
}
