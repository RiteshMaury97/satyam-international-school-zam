import { notFound, redirect } from "next/navigation";
import { AdminConsole } from "@/components/admin/admin-console";
import { getAdminAccess } from "@/lib/admin-rbac";
import { verifyAdminSession } from "@/lib/admin-auth";

const submissionTypes: Record<string, string> = {
  "online-admission": "admissionEnquiries",
  admission: "admissionEnquiries",
  contact: "contactEnquiries",
  enquiry: "contactEnquiries",
  "parent-complaints": "parentComplaints",
  "parent-complaint": "parentComplaints",
  "student-complaints": "studentComplaints",
  "student-complaint": "studentComplaints",
  "privacy-requests": "privacyRequests",
  privacy: "privacyRequests",
};

export default async function AdminSubmissionTypePage({
  params,
}: {
  params: Promise<{ type: string }>;
}) {
  const { type } = await params;
  if (type === "complaints") redirect("/admin/submissions");
  const submissionType = submissionTypes[type];
  if (!submissionType) notFound();

  const admin = await verifyAdminSession();
  if (!admin) redirect("/admin/session-expired");
  const access = await getAdminAccess(admin);
  const requiredPrefix = submissionType === "admissionEnquiries" ? "submissions.admission." : submissionType === "privacyRequests" ? "submissions.privacy." : submissionType.includes("Complaints") ? "submissions.complaints." : "submissions.enquiries.";
  if (!access.superadmin && !access.permissions.some((permission) => permission.startsWith(requiredPrefix)))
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
