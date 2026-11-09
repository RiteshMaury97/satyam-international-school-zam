import { redirect } from "next/navigation";
import { verifyAdminSession } from "@/lib/admin-auth";

export default async function ProtectedAdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const admin = await verifyAdminSession();
  if (!admin) redirect("/admin/session-expired");
  return <>{children}</>;
}
