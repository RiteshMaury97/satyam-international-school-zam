import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { verifyAdminSession } from "@/lib/admin-auth";
import { AdminLoginForm } from "@/components/admin/admin-login-form";

export const metadata: Metadata = {
  title: "Staff login | Satyam International School",
  robots: { index: false, follow: false },
  alternates: { canonical: "/admin/login" }
};

export default async function AdminLoginPage() {
  const admin = await verifyAdminSession();
  if (admin) redirect("/admin");

  return (
    <main id="main-content" className="flex min-h-screen items-center justify-center bg-[#F3F5F8] px-4 py-12">
      <section className="w-full max-w-md rounded-3xl bg-white p-7 shadow-xl shadow-slate-900/5 sm:p-9">
        <p className="text-sm font-medium leading-5 text-[#172B4D]">Satyam International School</p>
        <h1 className="text-3xl font-semibold leading-9 mt-3 text-slate-900">Administrator login</h1>
        <p className="text-sm font-normal leading-5 mt-2 text-slate-500">Sign in with your authorised school staff account.</p>
        <div className="mt-8"><AdminLoginForm /></div>
        <a href="/" className="mt-6 block text-center text-sm text-slate-500 hover:text-slate-900">Return to school website</a>
      </section>
    </main>
  );
}
