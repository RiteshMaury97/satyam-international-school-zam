import Link from "next/link";

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="mx-auto flex min-h-[55vh] max-w-3xl flex-col items-start justify-center px-5 py-16"
    >
      <p className="m-0 text-sm font-bold uppercase tracking-widest text-orange-700">
        404 · Page not found
      </p>
      <h1 className="mt-3 text-3xl font-extrabold text-[#142456] sm:text-4xl">
        We couldn’t find that page
      </h1>
      <p className="mt-3 max-w-xl text-base leading-7 text-slate-600">
        The page may have moved or the address may be incorrect.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-orange-600 px-5 font-bold text-white hover:bg-orange-700"
      >
        Go to homepage
      </Link>
    </main>
  );
}
