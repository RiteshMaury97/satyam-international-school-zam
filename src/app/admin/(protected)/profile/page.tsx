import { redirect } from "next/navigation";
import { AdminProfilePanel } from "@/components/admin/admin-profile-panel";
import { verifyAdminSession } from "@/lib/admin-auth";

export default async function AdminProfilePage() {
  const admin = await verifyAdminSession();
  if (!admin) redirect("/admin/login");
  return (
    <main className="min-h-screen bg-[#f7f8fc] px-4 py-10 sm:px-6">
      <AdminProfilePanel />
    </main>
  );
}
