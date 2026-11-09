import { redirect } from "next/navigation";
import { verifyAdminSession } from "@/lib/admin-auth";
import { AdminConsole } from "@/components/admin/admin-console";

export default async function AdminHomePage() {
  const admin = await verifyAdminSession();
  if (!admin) redirect("/admin/login");
  return (
    <AdminConsole initialAdminEmail={admin.email || "School administrator"} />
  );
}
