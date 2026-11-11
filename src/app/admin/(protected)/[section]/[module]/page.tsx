import { notFound, redirect } from "next/navigation";
import { AdminConsole } from "@/components/admin/admin-console";
import { getAdminAccess } from "@/lib/admin-rbac";
import { verifyAdminSession } from "@/lib/admin-auth";

const academicSections = [
  "teachers",
  "subjects",
  "classes",
  "timetables",
] as const;

export default async function AdminAcademicModulePage({
  params,
}: {
  params: Promise<{ section: string; module: string }>;
}) {
  const { section, module } = await params;
  if (
    section !== "academics" ||
    !academicSections.includes(module as (typeof academicSections)[number])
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
      initialTab="academics"
      initialAcademicSection={module as (typeof academicSections)[number]}
    />
  );
}
