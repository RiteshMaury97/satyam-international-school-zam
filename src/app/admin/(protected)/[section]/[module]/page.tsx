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
  roles: "roles",
} as const;

export default async function AdminAcademicModulePage({
  params,
}: {
  params: Promise<{ section: string; module: string }>;
}) {
  const { section, module } = await params;
  if (section === "careers" && module === "applications")
    redirect("/admin/careers?tab=applications");
  if (section === "academics") {
    const legacyAcademicModules: Record<string, string> = {
      "model-papers": "cbse-model-papers",
      "cbse-syllabus": "syllabus",
      "cbse-curriculum": "curriculum",
    };
    const canonicalModule = legacyAcademicModules[module];
    if (canonicalModule) redirect(`/admin/academics/${canonicalModule}`);
  }
  if (section === "master-data" && module === "roles") redirect("/admin/roles");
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
  const modulePermission: Record<string, string> = {
    teachers: "academics.teachers.",
    classes: "academics.classes.",
    timetables: "academics.timetables.",
    curriculum: "academics.cbseCurriculum.",
    syllabus: "academics.cbseSyllabus.",
    "cbse-model-papers": "academics.modelPapers.",
  };
  const allowed =
    section === "academics"
      ? access.permissions.some(
          (permission) =>
            permission === "academics.view" ||
            permission === "academics.manage" ||
            permission.startsWith(
              modulePermission[module] ?? "academics.__none__.",
            ),
        )
      : module === "roles"
        ? access.superadmin ||
          access.permissions.some((permission) =>
            ["roles.view", "roles.manage", "masterData.roles.manage"].includes(
              permission,
            ),
          )
        : access.permissions.some(
            (permission) =>
              permission === "masterData.view" ||
              permission === "masterData.manage",
          );
  if (!access.superadmin && !allowed) redirect("/403");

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
