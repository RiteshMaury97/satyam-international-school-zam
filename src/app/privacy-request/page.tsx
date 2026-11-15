import type { Metadata } from "next";
import { FileLock2, Laptop, LockKeyhole, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { PrivacyDataRequestForm } from "@/components/privacy-data-request-form";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("Privacy Data Request", "Request access, correction or deletion of personal information submitted through the school website.", "/privacy-request");

export default function PrivacyRequestPage() {
  return (
    <main id="main-content" className="relative isolate mx-auto min-h-[calc(100vh-10rem)] max-w-6xl overflow-hidden bg-[radial-gradient(ellipse_at_18%_8%,#fff4e9_0%,#fffaf6_42%,#ffffff_82%)] px-4 pb-28 pt-10 text-[#10234f] sm:px-6 sm:pt-12 lg:px-8">
      <div className="relative z-10">
        <header className="relative mb-8 flex items-center justify-between gap-6 sm:mb-10">
          <div className="max-w-3xl">
            <p className="mb-3 flex items-center gap-3 text-xs font-extrabold uppercase tracking-[.14em] text-[#e85a00] sm:text-base">Satyam International School <span aria-hidden="true" className="h-1 w-12 rounded-full bg-[#e85a00]" /></p>
            <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-100/80 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[.1em] text-[#10234f] sm:text-sm"><ShieldCheck size={19} className="text-[#e85a00]" aria-hidden="true" />Privacy &amp; Data</span>
            <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-[#10234f] sm:text-5xl lg:text-6xl">Request access, correction or deletion</h1>
            <p className="mb-0 mt-4 max-w-3xl text-sm leading-6 text-[#10234f] sm:text-base sm:leading-7">Use this form for information you or your child submitted through this website. We may contact you to confirm identity and authority before sharing or changing records. Some school records may need to be retained for legitimate administrative or legal reasons. See our{" "}<Link href="/privacy-policy" className="font-bold text-[#d94e00] underline decoration-orange-400 underline-offset-4">Privacy Policy</Link>.</p>
          </div>
          <div aria-hidden="true" className="relative mr-5 hidden h-52 w-56 shrink-0 items-center justify-center rounded-[45%] bg-orange-100/75 sm:flex lg:mr-10 lg:h-60 lg:w-64">
            <div className="absolute inset-x-5 bottom-7 top-4 flex items-center justify-center rounded-xl border-[5px] border-[#24334b] bg-gradient-to-b from-orange-100 to-white shadow-lg"><div className="absolute inset-x-0 top-0 h-5 rounded-t-md bg-[#ed9a55]" /><div className="mt-3 flex flex-col items-center gap-2 text-orange-600"><FileLock2 size={47} /><span className="h-1.5 w-20 rounded-full bg-orange-200" /><span className="h-1.5 w-14 rounded-full bg-orange-100" /></div></div>
            <span className="absolute bottom-1 right-0 flex h-16 w-16 items-center justify-center rounded-full bg-[#e85a00] text-white shadow-md"><LockKeyhole size={34} /></span>
            <span className="absolute -left-2 top-10 h-24 w-8 -rotate-45 rounded-full bg-orange-400/80" /><span className="absolute -right-3 top-8 h-20 w-7 rotate-45 rounded-full bg-orange-300/80" />
            <Laptop className="absolute bottom-0 h-5 w-48 text-[#24334b]" />
          </div>
        </header>

        <section className="rounded-3xl border-2 border-orange-200 bg-white/85 p-4 shadow-[0_18px_45px_-34px_rgba(16,35,79,.45)] sm:p-6 lg:p-7">
          <div className="relative flex items-center gap-4 overflow-hidden rounded-2xl bg-gradient-to-r from-orange-50 via-orange-50 to-orange-100 px-4 py-3 sm:px-6 sm:py-4">
            <span className="relative z-10 flex size-12 shrink-0 items-center justify-center rounded-xl bg-white text-[#e85a00] shadow-sm sm:size-14"><FileLock2 size={30} aria-hidden="true" /></span>
            <h2 className="relative z-10 m-0 text-2xl font-extrabold tracking-tight text-[#10234f] sm:text-3xl">Your request</h2>
            <div aria-hidden="true" className="absolute -bottom-10 right-0 h-24 w-1/3 rotate-[-8deg] rounded-[50%] bg-orange-200/55" />
          </div>
          <PrivacyDataRequestForm />
        </section>
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-10 -left-8 h-24 w-[38%] rotate-[-5deg] rounded-[50%] bg-orange-400/90" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-14 left-[12%] h-24 w-[42%] rounded-[50%] bg-orange-100/90" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-12 right-[-4%] h-28 w-[34%] rotate-[4deg] rounded-[50%] bg-orange-400/85" />
    </main>
  );
}
