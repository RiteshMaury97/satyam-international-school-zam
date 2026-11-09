import { notFound, redirect } from "next/navigation";
import { AdminConsole } from "@/components/admin/admin-console";
import { getAdminAccess } from "@/lib/admin-rbac";
import { verifyAdminSession } from "@/lib/admin-auth";

const submissionTypes: Record<string, string> = {
  "online-admission": "admissionEnquiries",
  contact: "contactEnquiries",
  "parent-complaints": "parentComplaints",
  "student-complaints": "studentComplaints",
  "privacy-requests": "privacyRequests",
};

export default async function AdminSubmissionTypePage({
  params,
}: {
  params: Promise<{ type: string }>;
}) {
  const { type } = await params;
  const submissionType = submissionTypes[type];
  if (!submissionType) notFound();

  const admin = await verifyAdminSession();
  if (!admin) redirect("/admin/session-expired");
  const access = await getAdminAccess(admin);
  if (!access.superadmin && !access.permissions.includes("submissions"))
    redirect("/403");

  return (
    <AdminConsole
      initialAdminEmail={admin.email || "School administrator"}
      initialPermissions={access.permissions}
      initialSuperadmin={access.superadmin}
      initialTab="submissions"
      initialSubmissionType={submissionType}
    />
  );
}
