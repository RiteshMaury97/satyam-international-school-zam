import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Please wait | Satyam International School",
  robots: { index: false, follow: false },
};

export default function TooManyRequestsPage() {
  return (
    <main
      id="main-content"
      className="mx-auto flex min-h-[55vh] max-w-3xl flex-col items-start justify-center px-5 py-16"
    >
      <p className="m-0 text-sm font-bold uppercase tracking-widest text-orange-700">
        429 · Please wait
      </p>
      <h1 className="mt-3 text-3xl font-extrabold text-[#142456] sm:text-4xl">
        Too many requests
      </h1>
      <p className="mt-3 max-w-xl text-base leading-7 text-slate-600">
        For your security, this action is temporarily paused. Wait a few minutes
        and try again.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-orange-600 px-5 font-bold text-white hover:bg-orange-700"
      >
        Return to the website
      </Link>
    </main>
  );
}
