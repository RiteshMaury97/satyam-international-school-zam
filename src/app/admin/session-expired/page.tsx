import Link from "next/link";

export default function AdminSessionExpiredPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-5 py-16 text-center">
      <div className="grid size-16 place-items-center rounded-2xl bg-orange-100 text-3xl">
        ⌛
      </div>
      <h1 className="mt-5 text-3xl font-extrabold text-[#142456]">
        Your session has ended
      </h1>
      <p className="mt-3 text-base leading-7 text-slate-600">
        For your security, please sign in again to continue to the admin
        console.
      </p>
      <Link
        href="/admin/login"
        className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-orange-600 px-5 font-bold text-white hover:bg-orange-700"
      >
        Sign in again
      </Link>
      <Link
        href="/"
        className="mt-4 text-sm font-semibold text-orange-800 underline"
      >
        Return to school website
      </Link>
    </main>
  );
}
