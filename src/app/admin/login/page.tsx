import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, BookOpenText, GraduationCap, ShieldCheck, Trophy, UsersThree } from "@phosphor-icons/react/dist/ssr";
import { verifyAdminSession } from "@/lib/admin-auth";
import { AdminLoginForm } from "@/components/admin/admin-login-form";

export const metadata: Metadata = {
  title: "Staff login | Satyam International School",
  robots: { index: false, follow: false },
  alternates: { canonical: "/admin/login" },
};

const values = [
  { label: "Quality education", Icon: GraduationCap },
  { label: "Holistic development", Icon: UsersThree },
  { label: "Values & discipline", Icon: BookOpenText },
  { label: "Student excellence", Icon: Trophy },
];

export default async function AdminLoginPage() {
  const admin = await verifyAdminSession();
  if (admin) redirect("/admin");

  return (
    <main id="main-content" className="min-h-screen bg-[#f4f7ff] p-3 sm:p-5 lg:p-7">
      <div className="mx-auto grid min-h-[calc(100vh-1.5rem)] max-w-[1500px] overflow-hidden rounded-[2rem] bg-white shadow-[0_24px_80px_rgba(37,43,78,.16)] sm:min-h-[calc(100vh-2.5rem)] lg:grid-cols-[1.15fr_.85fr]">
        <section className="relative flex min-h-[520px] flex-col justify-between overflow-hidden bg-[#e9f1ff] px-6 py-8 sm:px-10 sm:py-10 lg:min-h-[calc(100vh-3.5rem)] lg:px-14 lg:py-12">
          <Image
            src="/img/schoolbuilding/satyam-school-building.jpeg"
            alt="Satyam International School building"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 58vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#f4f8ff]/90 via-[#f4f8ff]/55 to-[#18274b]/15" />
          <svg aria-hidden="true" viewBox="0 0 520 260" preserveAspectRatio="none" className="pointer-events-none absolute -right-1 top-0 z-[1] h-56 w-[55%] sm:h-64">
            <path d="M90 0H520V260C408 158 311 81 90 0Z" fill="#f58216" />
            <path d="M108 0H520V235C414 143 326 66 108 0Z" fill="#10285c" />
            <path d="M108 0C305 39 412 116 520 210V235C414 143 326 66 108 0Z" fill="#ff7900" />
          </svg>
          <div className="relative z-10">
            <div className="inline-flex items-center gap-3 rounded-2xl border border-white/70 bg-white/75 px-4 py-3 shadow-sm backdrop-blur">
              <GraduationCap size={30} weight="fill" className="text-primary" aria-hidden="true" />
              <span className="text-sm font-bold text-[#17264b] sm:text-base">Satyam International School, Zamania</span>
            </div>
            <div className="mt-8 max-w-2xl border-l-[5px] border-primary pl-5 sm:mt-12 sm:pl-7">
              <h1 className="text-4xl font-extrabold leading-[1.06] tracking-tight text-[#10234a] sm:text-5xl lg:text-6xl">
                Learning today.<br />Leading tomorrow.
              </h1>
              <p className="mt-4 text-base font-medium text-[#23365d] sm:text-lg">Zamania, Ghazipur (U.P.) – 232329</p>
            </div>
            <p className="mt-6 text-sm font-semibold italic tracking-wide text-[#17264b] sm:text-base">Education <span className="px-2 text-primary">•</span> Inspiration <span className="px-2 text-primary">•</span> Innovation</p>
          </div>
          <div className="relative z-10 mt-32 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/70 bg-white/60 p-1 shadow-lg backdrop-blur-md sm:mt-40 sm:grid-cols-4">
            {values.map(({ label, Icon }) => (
              <div key={label} className="flex min-h-24 flex-col items-center justify-center gap-2 px-2 py-3 text-center text-xs font-bold leading-tight text-[#17264b] sm:min-h-28 sm:text-sm">
                <span className="grid size-10 place-items-center rounded-full bg-white/80 text-primary"><Icon size={25} weight="fill" aria-hidden="true" /></span>
                {label}
              </div>
            ))}
          </div>
          <svg aria-hidden="true" viewBox="0 0 1440 90" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-[70px] w-full">
            <path d="M0 18C180 0 254 38 480 44c220 6 342 42 566 18 180-19 260-57 394-36v64H0Z" fill="#f58216" />
            <path d="M0 39C180 18 254 56 480 62c220 6 342 42 566 18 180-19 260-57 394-36v46H0Z" fill="#10285c" />
          </svg>
        </section>

        <section className="relative flex items-center justify-center overflow-hidden bg-[#fffefd] px-5 py-10 sm:px-10 lg:px-12 xl:px-16">
          <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-28 size-72 rounded-full border-[28px] border-orange-100/80" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -right-28 h-64 w-[30rem] rotate-[-18deg] rounded-[50%] bg-gradient-to-r from-transparent via-orange-50 to-orange-100/80" />
          <div className="relative z-10 w-full max-w-[500px]">
            <div className="text-center">
              <Image src="/sis-logo.png" alt="Satyam International School crest" width={112} height={112} priority className="mx-auto size-24 object-contain sm:size-28" />
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[#14264b] sm:text-3xl">Satyam International School</h2>
              <p className="mt-1 text-xs font-bold uppercase tracking-[.38em] text-primary sm:text-sm">Zamania, Ghazipur (U.P.)</p>
              <div className="mx-auto mt-4 h-1 w-16 rounded-full bg-primary" />
              <div className="mt-5 flex items-center justify-center gap-2 text-xl font-bold text-[#14264b]">
                <ShieldCheck size={25} weight="duotone" className="text-primary" aria-hidden="true" />
                Staff & Admin Login
              </div>
              <p className="mt-1 text-sm text-slate-500">Access the school management portal</p>
            </div>

            <div className="mt-7">
              <AdminLoginForm />
            </div>
            <Link href="/" className="mt-6 inline-flex w-full items-center justify-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-900">
              <ArrowUpRight size={18} aria-hidden="true" /> Return to School Website
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
