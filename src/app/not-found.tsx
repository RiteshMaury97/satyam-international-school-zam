"use client";

import Image from "next/image";
import Link from "next/link";

function MissingPageIllustration() {
  return (
    <svg viewBox="0 0 560 360" role="img" aria-label="A page could not be found" className="w-full max-w-[540px]">
      <path d="M76 257c-41-31-39-74-3-91 8-59 62-87 113-59 36-44 103-38 124 9 57-2 82 39 62 77 47 30 39 64-1 79H87Z" fill="#fff0e5" />
      <ellipse cx="290" cy="296" rx="230" ry="17" fill="#ffe2cc" />
      <path d="M71 226h167l24 50H90Z" fill="#ec6508"/><path d="M88 229h130l12 33H99Z" fill="#ffad58"/>
      <path d="M64 273h183l19 32H81Z" fill="#16386a"/><path d="M81 277h144l10 20H91Z" fill="#6c8bad"/>
      <path d="M222 266V119q0-12 13-12h204q13 0 13 13v146q0 13-13 13H235q-13 0-13-13Z" fill="#193b6d"/>
      <rect x="235" y="121" width="204" height="132" rx="7" fill="#fffaf6"/>
      <path d="m337 145 47 83h-94Z" fill="none" stroke="#e95d12" strokeWidth="9" strokeLinejoin="round"/><path d="M337 171v27m0 13v2" stroke="#e95d12" strokeWidth="9" strokeLinecap="round"/>
      <path d="M196 281h280v17H196Z" fill="#17345e"/>
      <path d="M114 108c63-66 146-45 189-5 43 40 101 34 169-9" fill="none" stroke="#d98052" strokeWidth="3" strokeDasharray="10 9"/><path d="m459 86 57-25-29 48-5-22Z" fill="#f28a00"/><path d="m482 87 34-26-18 46" fill="#e66305"/>
      <path d="M482 283c-18-25-15-49 7-60 0-21 26-26 35-8 23 0 25 34 8 68" fill="#42a75b"/><path d="M507 280V197m0 26-19-16m20 34 20-18m-22 40-17-13m18-4 18-15" fill="none" stroke="#287e47" strokeWidth="6" strokeLinecap="round"/>
      <path d="m237 77 4-22m18 30 14-16m-5 32 21-4" stroke="#ed6907" strokeWidth="6" strokeLinecap="round"/>
    </svg>
  );
}

export default function NotFound() {
  function goBack() {
    if (window.history.length > 1) window.history.back();
    else window.location.assign("/");
  }

  return (
    <main id="main-content" className="relative isolate min-h-[calc(100vh-5rem)] overflow-hidden bg-[#fffaf7] px-5 py-8 sm:px-8 sm:py-10">
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 -top-52 h-[430px] w-[690px] -rotate-[35deg] rounded-[48%] border-[34px] border-orange-200/80" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-64 -right-28 h-[440px] w-[720px] rotate-[-28deg] rounded-[50%] border-[34px] border-orange-200/75" />
      <div className="relative mx-auto max-w-6xl">
        <Link href="/" aria-label="Satyam International School home" className="mx-auto mb-7 block w-fit"><Image src="/sis-logo.png" alt="Satyam International School" width={300} height={120} priority className="h-28 w-auto object-contain" /></Link>
        <div className="grid items-center gap-3 lg:grid-cols-[.95fr_1.05fr]">
          <section className="relative z-10 py-4 sm:py-8">
            <p className="text-[100px] font-black leading-[.9] tracking-tight text-orange-600 sm:text-[150px]">4<span className="text-orange-500">⌕</span><span className="text-[#142b50]">4</span></p>
            <h1 className="mt-3 text-4xl font-black tracking-tight text-[#142b50] sm:text-5xl">Page <span className="text-orange-600">Not Found</span></h1>
            <h2 className="mt-5 text-xl font-extrabold text-[#142b50] sm:text-2xl">We couldn’t find that page.</h2>
            <p className="mt-3 max-w-lg text-base leading-7 text-slate-700">The page may have been moved, deleted or the address may be incorrect.</p>
            <div className="mt-7 flex flex-wrap gap-3"><Link href="/" className="inline-flex min-h-14 items-center gap-3 rounded-2xl bg-gradient-to-r from-orange-600 to-orange-700 px-6 font-extrabold text-white shadow-sm transition hover:brightness-105"><span aria-hidden="true" className="text-xl">⌂</span>Go to Homepage</Link><button type="button" onClick={goBack} className="inline-flex min-h-14 items-center gap-3 rounded-2xl border border-orange-500 bg-white px-6 font-extrabold text-[#142b50] transition hover:bg-orange-50"><span aria-hidden="true" className="text-xl">←</span>Go Back</button></div>
          </section>
          <div className="relative flex min-h-64 items-center justify-center lg:min-h-[390px]"><MissingPageIllustration /></div>
        </div>
        <section className="mx-auto mt-5 max-w-5xl pb-4">
          <h2 className="flex items-center gap-5 text-center text-xl font-extrabold text-[#142b50] sm:text-2xl"><span className="h-px flex-1 bg-orange-200"/>You can also explore<span className="h-px flex-1 bg-orange-200"/></h2>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[["⌂", "Home", "/"], ["▤", "Academics", "/timetable"], ["♙", "Our Teachers", "/teachers"], ["▦", "Notice Board", "/notices"]].map(([icon, title, href]) => <Link key={title} href={href} className="flex min-h-20 items-center justify-center gap-4 rounded-2xl border border-orange-100 bg-white/80 px-4 font-extrabold text-[#142b50] shadow-sm transition hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-md"><span aria-hidden="true" className="text-3xl text-orange-600">{icon}</span>{title}</Link>)}</div>
        </section>
      </div>
    </main>
  );
}
