import { redirect } from "next/navigation";
import { verifyAdminSession } from "@/lib/admin-auth";
import { MandatoryPasswordChange } from "@/components/admin/mandatory-password-change";
export default async function ChangePasswordPage() {
  const session = await verifyAdminSession();
  if (!session) redirect("/admin/login");
  if (!session.mustChangePassword) redirect("/admin");
  return (
    <main className="grid min-h-screen place-items-center bg-[#f4f7ff] p-5">
      <MandatoryPasswordChange />
    </main>
  );
}
