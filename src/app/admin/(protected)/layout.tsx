import { redirect } from "next/navigation";
import { verifyAdminSession } from "@/lib/admin-auth";
import { SessionTimeoutGuard } from "@/components/admin/session-timeout-guard";

export default async function ProtectedAdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const admin = await verifyAdminSession();
  if (!admin) redirect("/admin/session-expired");
  if (admin.mustChangePassword) redirect("/admin/change-password");
  return (
    <>
      <SessionTimeoutGuard />
      {children}
    </>
  );
}
