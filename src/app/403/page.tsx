import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Access denied | Satyam International School",
  robots: { index: false, follow: false },
};

export default function ForbiddenPage() {
  return (
    <main
      id="main-content"
      className="mx-auto flex min-h-[55vh] max-w-3xl flex-col items-start justify-center px-5 py-16"
    >
      <p className="m-0 text-sm font-bold uppercase tracking-widest text-orange-700">
        403 · Access denied
      </p>
      <h1 className="mt-3 text-3xl font-extrabold text-[#142456] sm:text-4xl">
        You don’t have permission to view this page
      </h1>
      <p className="mt-3 max-w-xl text-base leading-7 text-slate-600">
        Sign in with an account that has the required school administrator
        access, or return to the public website.
      </p>
      <div className="mt-6 flex gap-3">
        <Link
          href="/admin/login"
          className="inline-flex min-h-11 items-center rounded-xl bg-orange-600 px-5 font-bold text-white hover:bg-orange-700"
        >
          Admin sign in
        </Link>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-xl border border-orange-300 px-5 font-bold text-orange-800 hover:bg-orange-50"
        >
          Home
        </Link>
      </div>
    </main>
  );
}
