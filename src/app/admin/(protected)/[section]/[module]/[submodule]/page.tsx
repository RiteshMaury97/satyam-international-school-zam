import { notFound, redirect } from "next/navigation";
import { AdminConsole } from "@/components/admin/admin-console";
import { getAdminAccess } from "@/lib/admin-rbac";
import { verifyAdminSession } from "@/lib/admin-auth";

export default async function AdminTimetablePage({
  params,
}: {
  params: Promise<{ section: string; module: string; submodule: string }>;
}) {
  const { section, module, submodule } = await params;
  if (
    section !== "academics" ||
    module !== "timetables" ||
    !["class", "exam"].includes(submodule)
  ) {
    notFound();
  }

  const admin = await verifyAdminSession();
  if (!admin) redirect("/admin/session-expired");
  const access = await getAdminAccess(admin);
  if (!access.superadmin && !access.permissions.some((permission) => permission === "academics.view" || permission === "academics.manage" || permission.startsWith("academics.timetables.")))
    redirect("/403");

  return (
    <AdminConsole
      initialAdminEmail={admin.email || "School administrator"}
      initialPermissions={access.permissions}
      initialSuperadmin={access.superadmin}
      initialTab="academics"
      initialAcademicSection="timetables"
      initialTimetableSection={submodule === "exam" ? "exam" : "weekly"}
    />
  );
}
