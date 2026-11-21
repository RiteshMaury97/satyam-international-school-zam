"use client";

import Image from "next/image";
import Link from "next/link";
import { formatSchoolDate } from "@/lib/format/date";
import type { ReactNode } from "react";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  GraduationCap,
  Headphones,
  Leaf,
  Mail,
  Megaphone,
  PhoneCall,
  Trophy,
} from "lucide-react";
import { NAVIGATION_PROMOTIONS } from "@/config/navigation";
import type { PromotionKind } from "@/config/navigation";
import type { NavigationPromotionData } from "../types";

export function PromoCard({
  kind,
  data,
  layout,
}: {
  kind: PromotionKind;
  data: NavigationPromotionData;
  layout?: "feature";
}) {
  const copy = NAVIGATION_PROMOTIONS.copy;
  const campusImage =
    data.campus?.imageUrl || "/img/schoolbuilding/satyam-school-building.jpeg";
  if (kind === "contact") {
    return (
      <aside className="relative flex min-h-[300px] w-full min-w-0 flex-col justify-center overflow-hidden rounded-2xl border border-orange-200 bg-gradient-to-br from-orange-50 via-white to-orange-50/70 p-5 shadow-sm sm:p-6">
        <div className="relative z-10 mb-5 flex items-center gap-3 text-orange-600">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-100">
            <Headphones size={25} aria-hidden="true" />
          </span>
          <span className="text-sm font-extrabold uppercase tracking-[.12em] text-orange-700">
            Get in touch
          </span>
        </div>
        <h3 className="relative z-10 m-0 max-w-[330px] text-2xl font-extrabold leading-tight text-[#142456] sm:text-3xl">
          We’re here to help
        </h3>
        <p className="relative z-10 mb-5 mt-3 max-w-[400px] text-sm leading-6 text-slate-600 sm:text-base">
          Have a question, suggestion or need assistance? Reach out to us
          anytime.
        </p>
        <PromoLink href="/contact/contact-us">Contact the School</PromoLink>
        <div
          className="pointer-events-none absolute bottom-5 right-5 flex h-28 w-28 items-center justify-center rounded-full bg-orange-100/80 text-orange-500 sm:right-8 sm:h-36 sm:w-36"
          aria-hidden="true"
        >
          <Mail size={77} strokeWidth={1.5} />
          <span className="absolute bottom-1 right-1 flex h-12 w-12 items-center justify-center rounded-full bg-[#142456] text-white">
            <PhoneCall size={23} />
          </span>
        </div>
      </aside>
    );
  }

  if (kind === "notice") {
    if (!data.latestNotice) return null;
    return (
      <PromoFrame eyebrow="Latest notice" title={data.latestNotice.title}>
        <p className="m-0 flex items-center gap-2 text-xs text-slate-600">
          <CalendarDays size={14} aria-hidden="true" />
          {data.latestNotice.date
            ? formatSchoolDate(data.latestNotice.date)
            : "Published notice"}
        </p>
        <PromoLink href={data.latestNotice.href}>View notice board</PromoLink>
      </PromoFrame>
    );
  }

  if (kind === "careers") {
    if (!data.careersEnabled || !data.hasOpenCareers) return null;
    return (
      <PromoFrame eyebrow="Join our team" title={copy.careersTitle}>
        <p className="m-0 text-sm leading-5 text-slate-600">
          {copy.careersDescription}
        </p>
        <PromoLink href="/careers">View opportunities</PromoLink>
      </PromoFrame>
    );
  }

  if (kind === "admissions") {
    const session = data.currentSession || "2026-2027";
    const title = data.admissionsOpen
      ? copy.admissionsOpenTitle
      : copy.admissionsClosedTitle;
    return (
      <aside className="relative flex min-h-[320px] w-full min-w-0 flex-col justify-center overflow-hidden rounded-2xl border border-orange-200 bg-gradient-to-br from-orange-50 via-white to-orange-50/70 p-5 shadow-sm sm:p-6">
        <div className="relative z-10 mb-4 flex items-center gap-3 border-b border-orange-100 pb-3 text-orange-600">
          <Megaphone size={25} aria-hidden="true" />
          <span className="text-sm font-extrabold uppercase tracking-[.12em] text-orange-700">
            Admissions
          </span>
        </div>
        <h3 className="relative z-10 m-0 max-w-[330px] text-2xl font-extrabold leading-tight text-[#142456] sm:text-3xl">
          {title}
        </h3>
        <p className="relative z-10 mb-0 mt-1 text-lg font-extrabold text-[#142456]">
          &bull; {session}
        </p>
        <p className="relative z-10 mb-5 mt-4 max-w-[360px] text-sm leading-6 text-slate-600">
          {copy.admissionsDescription}
        </p>
        <div className="relative z-10 flex flex-wrap items-center gap-3">
          <PromoLink
            href={
              data.admissionsOpen
                ? "/online-admission-form"
                : "/contact/enquiry"
            }
          >
            {data.admissionsOpen ? "Apply online" : "Enquire now"}
          </PromoLink>
          {data.admissionsOpen && (
            <Link
              href="/school-info/admission-procedure"
              className="text-sm font-semibold text-[#142456] underline decoration-orange-400 underline-offset-4 hover:text-orange-700"
            >
              Admission procedure
            </Link>
          )}
        </div>
        <div
          className="pointer-events-none absolute bottom-5 right-4 flex h-28 w-28 items-center justify-center rounded-full bg-orange-100/80 text-orange-500 sm:right-6 sm:h-36 sm:w-36"
          aria-hidden="true"
        >
          <BookOpen className="absolute bottom-5" size={74} strokeWidth={1.7} />
          <GraduationCap
            className="absolute -top-1"
            size={85}
            strokeWidth={1.7}
          />
        </div>
      </aside>
    );
  }

  if (kind === "academics") {
    return (
      <aside className="flex min-h-[300px] w-full min-w-0 flex-col rounded-2xl border border-orange-200 bg-gradient-to-br from-orange-50 via-white to-white p-4 shadow-sm sm:p-5">
        <div className="mb-4 flex items-center gap-3 border-b border-orange-100 pb-3 text-orange-600">
          <Megaphone size={25} aria-hidden="true" />
          <h3 className="m-0 text-xs font-extrabold uppercase tracking-wide text-orange-700 sm:text-sm">
            Latest Announcement
          </h3>
        </div>
        <h4 className="m-0 text-lg font-extrabold leading-snug text-[#142456] sm:text-xl">
          School Talent Hunt Program
        </h4>
        <p className="mb-5 mt-2 text-sm leading-6 text-slate-600">
          Registrations are now open for the annual School Talent Hunt Program.
        </p>
        <PromoLink href="/notices">View notice board</PromoLink>
        <div
          className="mt-auto flex justify-end pt-4 text-orange-200"
          aria-hidden="true"
        >
          <Trophy size={62} strokeWidth={1.5} />
        </div>
      </aside>
    );
  }

  if (layout === "feature") {
    return (
      <aside className="grid w-full min-w-0 overflow-hidden rounded-2xl border border-orange-200 bg-gradient-to-br from-orange-50 via-white to-orange-50/70 p-5 shadow-sm sm:p-7 lg:grid-cols-[.9fr_1.1fr] lg:items-center lg:gap-7">
        <div className="flex min-w-0 flex-col items-start gap-4">
          <div className="flex items-center gap-3 text-orange-600">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100">
              <Leaf size={28} aria-hidden="true" />
            </span>
            <span className="text-sm font-extrabold uppercase tracking-[.12em] text-orange-700">
              School Life
            </span>
          </div>
          <h3 className="m-0 text-2xl font-extrabold leading-tight text-[#142456] sm:text-3xl">
            {copy.campusTitle}
          </h3>
          <p className="m-0 text-base leading-6 text-slate-600">
            {data.campus?.title || copy.campusDescription}
          </p>
          <PromoLink href="/sis-memories">Explore SIS Memories</PromoLink>
        </div>
        <div className="relative mt-5 aspect-[16/10] min-w-0 overflow-hidden rounded-2xl border border-orange-100 shadow-sm lg:mt-0">
          <Image
            src={campusImage}
            alt={`${data.campus?.title || "Satyam International School campus"}`}
            fill
            sizes="(max-width: 1024px) 90vw, 40vw"
            loading="lazy"
            className="object-cover"
          />
        </div>
      </aside>
    );
  }

  return (
    <PromoFrame eyebrow="School life" title={copy.campusTitle}>
      <div className="relative aspect-[16/8] overflow-hidden rounded-xl border border-orange-100">
        <Image
          src={campusImage}
          alt={data.campus?.title || "Satyam International School campus"}
          fill
          sizes="(max-width: 1280px) 45vw, 320px"
          loading="lazy"
          className="object-cover"
        />
      </div>
      <p className="m-0 text-sm leading-5 text-slate-600">
        {data.campus?.title || copy.campusDescription}
      </p>
      <PromoLink href="/sis-memories">Explore SIS Memories</PromoLink>
    </PromoFrame>
  );
}

function PromoFrame({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <aside className="flex min-w-0 flex-col gap-3 rounded-2xl border border-orange-200 bg-gradient-to-br from-orange-50 via-white to-white p-4 shadow-sm">
      <span className="text-[11px] font-extrabold uppercase tracking-[.14em] text-orange-700">
        {eyebrow}
      </span>
      <h3 className="m-0 text-lg font-extrabold leading-snug text-[#142456]">
        {title}
      </h3>
      {children}
    </aside>
  );
}

function PromoLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-10 w-fit items-center gap-2 rounded-lg bg-[#e85a00] px-3 py-2 text-sm font-bold text-white transition hover:bg-[#c94d00] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#142456]"
    >
      {children}
      <ArrowRight size={16} aria-hidden="true" />
    </Link>
  );
}
