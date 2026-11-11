import { redirect } from "next/navigation";
import { verifyAdminSession } from "@/lib/admin-auth";
import { ToastProvider } from "@/components/shared/ui/Toast/ToastProvider";

export default async function ProtectedAdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const admin = await verifyAdminSession();
  if (!admin) redirect("/admin/session-expired");
  return <ToastProvider>{children}</ToastProvider>;
}
