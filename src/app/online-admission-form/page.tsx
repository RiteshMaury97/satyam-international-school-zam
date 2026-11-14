import type { Metadata } from "next";
import Image from "next/image";
import { pageMetadata } from "@/lib/seo";
import { AdmissionForm } from "@/components/admission/admission-form";

export function generateMetadata(): Metadata {
  return pageMetadata(
    "Online Admission Form",
    "Apply for admission to Satyam International School in Zamania, Ghazipur.",
    "/online-admission-form",
  );
}

export default function OnlineAdmissionFormPage() {
  return (
    <main id="main-content" className="bg-[#fffaf7] pb-16">
      <header className="relative isolate overflow-hidden bg-[#18234d] px-5 py-8 text-white sm:px-[max(1.25rem,calc((100vw-1280px)/2))] sm:py-10">
        <Image src="/img/schoolbuilding/satyam-school-building.jpeg" alt="Satyam International School campus" fill priority sizes="100vw" className="-z-20 object-cover object-center" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#111b3b] via-[#18234de8] to-[#18234d44]" />
        <p className="text-sm text-white/80">⌂ Home&nbsp; › &nbsp;Online Admission Form</p>
        <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">Online <span className="text-orange-400">Admission</span> Form</h1>
        <p className="mt-2 text-lg text-white/85">Apply for Admission to Satyam International School</p>
        <div className="mt-3 h-1 w-28 rounded-full bg-orange-500" />
      </header>
      <div className="mx-auto w-[calc(100%-2rem)] max-w-[1380px] pt-6">
        <AdmissionForm />
      </div>
    </main>
  );
}
