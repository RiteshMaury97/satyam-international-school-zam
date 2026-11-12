import Image from "next/image";
import Link from "next/link";

function HourglassIllustration() {
  return (
    <svg viewBox="0 0 420 190" role="img" aria-label="Session timer illustration" className="h-44 w-full max-w-md">
      <ellipse cx="210" cy="164" rx="145" ry="13" fill="#fff1e5" />
      <path d="M92 146c-28-13-35-39-15-58 9-9 22-12 34-9 9-31 42-42 66-24 21-22 55-15 65 9 30-2 46 20 40 44 25 15 25 36 7 45H99Z" fill="#fff3e9" />
      <rect x="119" y="44" width="183" height="111" rx="13" fill="#15284a" />
      <rect x="128" y="53" width="165" height="91" rx="5" fill="#fff" />
      <path d="M188 70h46M193 74c0 19 7 24 20 33-13 9-20 14-20 31h36c0-17-7-22-20-31 13-9 20-14 20-33Z" fill="none" stroke="#ed6500" strokeWidth="6" strokeLinejoin="round" />
      <path d="M193 75h36M193 136h36" stroke="#ed6500" strokeWidth="7" strokeLinecap="round" />
      <path d="M101 152h218l-17 11H119Z" fill="#aeb8c6" />
      <path d="m315 29 4-17m12 24 14-12m-16 27 19-3" stroke="#ed6500" strokeWidth="5" strokeLinecap="round" />
      <path d="M67 133c-14-5-25-19-32-37 18 5 31 16 38 31m-18 10c-4-15-2-30 6-45 8 16 10 31 5 44m269-3c13-5 25-19 32-37-18 5-31 16-38 31m18 10c4-15 2-30-6-45-8 16-10 31-5 44" fill="#ffe0c9" />
    </svg>
  );
}

function SchoolIllustration() {
  return (
    <svg viewBox="0 0 420 240" aria-hidden="true" className="absolute bottom-0 right-0 hidden w-[380px] text-orange-200/80 lg:block">
      <path d="M48 210h330M103 207v-83l117-39 118 39v83M84 124l136-48 137 48M126 207v-57h44v57m63 0v-57h44v57M124 132h32m18 0h32m23 0h32m19 0h32" fill="none" stroke="currentColor" strokeWidth="5" strokeLinejoin="round" />
      <path d="M211 76V43h6m-6 0 17-9v25l-17-8" fill="none" stroke="currentColor" strokeWidth="4" />
      <path d="M78 210c-15-15-13-30 2-39-1-18 21-23 29-7 18 0 19 25 7 46m224 0c-15-15-13-30 2-39-1-18 21-23 29-7 18 0 19 25 7 46" fill="currentColor" opacity=".55" />
    </svg>
  );
}

export default function AdminSessionExpiredPage() {
  return (
    <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-[#fffaf7] px-4 py-10 sm:px-6">
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 -top-52 h-[430px] w-[690px] -rotate-[35deg] rounded-[48%] border-[34px] border-orange-200/80" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-64 -right-28 h-[440px] w-[720px] rotate-[-28deg] rounded-[50%] border-[34px] border-orange-200/75" />
      <SchoolIllustration />
      <section className="relative z-10 w-full max-w-[790px] overflow-hidden rounded-[26px] border-t-4 border-orange-500 bg-white px-6 py-8 text-center shadow-[0_22px_70px_rgba(126,65,27,0.12)] sm:px-10 sm:py-8">
        <Link href="/" aria-label="Satyam International School home" className="mx-auto block w-fit">
          <Image src="/sis-logo.png" alt="Satyam International School" width={270} height={112} priority className="h-[88px] w-auto object-contain" />
        </Link>
        <div className="mt-4 flex justify-center"><HourglassIllustration /></div>
        <h1 className="mt-1 text-3xl font-black tracking-tight text-[#142b50] sm:text-[44px]">Your Session Has <span className="text-orange-600">Ended</span></h1>
        <p className="mx-auto mt-3 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">For your security, your session has expired due to inactivity. Please sign in again to continue to the admin console.</p>
        <div className="mx-auto mt-6 grid max-w-sm gap-3">
          <Link href="/admin/login" className="inline-flex min-h-14 items-center justify-center gap-3 rounded-full bg-gradient-to-r from-orange-600 to-orange-700 px-6 font-extrabold text-white shadow-sm transition hover:brightness-105"><span aria-hidden="true" className="text-xl">⇥</span>Sign in Again</Link>
          <Link href="/" className="inline-flex min-h-14 items-center justify-center gap-3 rounded-full border border-orange-500 bg-white px-6 font-extrabold text-[#142b50] transition hover:bg-orange-50"><span aria-hidden="true" className="text-lg">⌂</span>Return to School Website</Link>
        </div>
        <div className="mx-auto mt-8 flex max-w-xl items-center justify-center gap-3 text-sm font-extrabold text-[#142b50]"><span className="h-px flex-1 bg-slate-200"/><span aria-hidden="true">♢</span>For Your Security<span className="h-px flex-1 bg-slate-200"/></div>
        <div className="mt-5 grid gap-4 text-left sm:grid-cols-3">
          {[["♙", "Your session ends", "after a period of inactivity."], ["♢", "This helps keep", "your account secure."], ["▱", "Sign in again to", "continue your work."]].map(([icon, title, copy]) => <div key={title} className="flex items-center gap-3"><span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-xl bg-orange-50 text-2xl text-orange-600">{icon}</span><p className="text-xs leading-5 text-[#142b50]"><span className="font-semibold">{title}</span><br />{copy}</p></div>)}
        </div>
      </section>
    </main>
  );
}
