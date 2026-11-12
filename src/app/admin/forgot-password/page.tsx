import Link from "next/link";
import { ForgotPasswordForm } from "@/components/admin/forgot-password-form";
export default function ForgotPasswordPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f4f7ff] p-5">
      <div className="w-full max-w-md">
        <ForgotPasswordForm />
        <Link
          href="/admin/login"
          className="mt-4 block text-center text-sm text-blue-700 underline"
        >
          Return to sign in
        </Link>
      </div>
    </main>
  );
}
