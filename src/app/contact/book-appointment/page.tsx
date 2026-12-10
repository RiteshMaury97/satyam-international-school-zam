import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { AppointmentBooking } from "@/components/contact/appointment-booking";

export function generateMetadata(): Metadata {
  return pageMetadata(
    "Book an Appointment",
    "Request a meeting with a Satyam International School authority.",
    "/contact/book-appointment",
  );
}

export default function BookAppointmentPage() {
  return (
    <main id="main-content" className="bg-[#fff9f6] text-[#101f50]">
      <section className="relative isolate flex min-h-[210px] items-center overflow-hidden bg-[#252b4e] sm:min-h-[235px]">
        <Image
          src="/img/schoolbuilding/satyam-school-building.jpeg"
          alt="Satyam International School building"
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover object-[center_42%]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-r from-[#11162f]/95 via-[#11162f]/75 to-[#11162f]/10"
        />
        <div className="mx-auto w-full max-w-[1440px] px-5 py-10 sm:px-8 lg:px-12">
          <nav aria-label="Breadcrumb" className="mb-3 text-sm text-white/75">
            <Link href="/">Home</Link>
            <span className="mx-2">/</span>
            <Link href="/contact/contact-us">Contact</Link>
            <span className="mx-2">/</span>
            <span aria-current="page" className="text-white">
              Book an Appointment
            </span>
          </nav>
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Book an Appointment
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-6 text-white sm:text-lg">
            Choose a school authority and a convenient time to meet.
          </p>
          <div
            aria-hidden="true"
            className="mt-4 h-1 w-24 rounded-full bg-[#f47712]"
          />
        </div>
      </section>
      <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <AppointmentBooking />
      </section>
    </main>
  );
}
