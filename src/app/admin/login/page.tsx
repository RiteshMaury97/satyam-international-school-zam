import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "@phosphor-icons/react/dist/ssr";
import { verifyAdminSession } from "@/lib/admin-auth";
import { AdminLoginForm } from "@/components/admin/admin-login-form";

export const metadata: Metadata = {
  title: "Staff login | Satyam International School",
  robots: { index: false, follow: false },
  alternates: { canonical: "/admin/login" },
};

export default async function AdminLoginPage() {
  const admin = await verifyAdminSession();
  if (admin) redirect("/admin");

  return (
    <main
      id="main-content"
      className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-[#fff8f0] px-3 py-8 sm:px-6 sm:py-12"
    >
      <Image
        src="/img/schoolbuilding/satyam-school-building.jpeg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="pointer-events-none object-cover object-center opacity-[.12]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/85 via-[#fffaf4]/65 to-orange-100/55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-36 size-[30rem] rounded-full border-[34px] border-[#09285a] shadow-[0_0_0_14px_#f97316,0_0_0_25px_#fff]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-52 -right-32 size-[34rem] rounded-full border-[32px] border-[#09285a] shadow-[0_0_0_14px_#f97316,0_0_0_25px_#fff]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-5 top-24 hidden grid-cols-4 gap-3 opacity-40 sm:grid"
      >
        {Array.from({ length: 16 }, (_, index) => (
          <span key={index} className="size-2 rounded-full bg-slate-400" />
        ))}
      </div>
      <section className="relative z-10 w-full max-w-5xl overflow-hidden rounded-[2rem] border border-orange-300 bg-white/90 px-5 py-8 shadow-[0_30px_90px_-35px_rgba(9,40,90,.35)] backdrop-blur-sm sm:rounded-[3rem] sm:px-10 sm:py-10 lg:px-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,.96)_35%,rgba(255,250,244,.82)_75%,rgba(255,237,219,.62))]"
        />
        <div className="relative z-10 mx-auto max-w-3xl">
          <div className="text-center">
            <Image
              src="/sis-logo.png"
              alt="Satyam International School crest"
              width={150}
              height={150}
              priority
              className="mx-auto size-28 object-contain sm:size-36"
            />
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#10285c] sm:text-5xl">
              Satyam International School
            </h1>
            <div className="mt-3 flex items-center justify-center gap-3 text-xs font-extrabold uppercase tracking-[.3em] text-orange-600 sm:text-xl sm:tracking-[.38em]">
              <span className="hidden h-px w-20 bg-[#315d9c] sm:block" />
              Zamania, Ghazipur (U.P.)
              <span className="hidden h-px w-20 bg-[#315d9c] sm:block" />
            </div>
            <div className="mx-auto mt-6 max-w-xl rounded-full bg-[#e8effb] px-5 py-3 text-[#10285c]">
              <div className="flex items-center justify-center gap-2 text-xl font-extrabold sm:text-3xl">
                <ShieldCheck
                  size={32}
                  weight="fill"
                  className="text-orange-500"
                  aria-hidden="true"
                />
                Staff &amp; Admin Login
              </div>
              <p className="mb-0 mt-1 text-sm sm:text-lg">
                Access the school management portal
              </p>
            </div>
          </div>
          <div className="mx-auto mt-7 max-w-3xl sm:mt-8">
            <AdminLoginForm />
          </div>
          <Link
            href="/"
            className="relative z-10 mt-6 inline-flex w-full items-center justify-center gap-2 text-base font-bold text-[#10285c] hover:text-orange-700 sm:text-lg"
          >
            <ArrowLeft size={22} aria-hidden="true" /> Return to School Website
          </Link>
        </div>
      </section>
    </main>
  );
}
