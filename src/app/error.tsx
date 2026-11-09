"use client";

import Link from "next/link";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main
      id="main-content"
      className="mx-auto flex min-h-[55vh] max-w-3xl flex-col items-start justify-center px-5 py-16"
    >
      <p className="m-0 text-sm font-bold uppercase tracking-widest text-orange-700">
        500 · Something went wrong
      </p>
      <h1 className="mt-3 text-3xl font-extrabold text-[#142456] sm:text-4xl">
        We couldn’t load this page
      </h1>
      <p className="mt-3 max-w-xl text-base leading-7 text-slate-600">
        Please try again. If the problem continues, contact the school office.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button
          onClick={reset}
          className="min-h-11 rounded-xl bg-orange-600 px-5 font-bold text-white hover:bg-orange-700"
        >
          Try again
        </button>
        <Link
          href="/contact/contact-us"
          className="inline-flex min-h-11 items-center rounded-xl border border-orange-300 px-5 font-bold text-orange-800 hover:bg-orange-50"
        >
          Contact the school
        </Link>
      </div>
    </main>
  );
}
