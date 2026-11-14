import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ContactDirections } from "@/components/contact/contact-directions";
import { ContactForm } from "@/components/contact/contact-form";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata(): Metadata {
  return pageMetadata(
    "Contact & Feedback",
    "Contact Satyam International School in Lodipur, Zamania by phone, email or through our enquiry form.",
    "/contact/contact-us",
  );
}

const address = "Satyam International School, Devi Dayal Marg, Lodipur, Zamania, Uttar Pradesh 232329, India";
const landmarks = [
  ["Zamania Bus Stand", "https://www.google.com/maps/dir/?api=1&origin=Zamania+Bus+Stand&destination=Satyam+International+School%2C+Devi+Dayal+Marg%2C+Lodipur%2C+Zamania%2C+Uttar+Pradesh+232329&travelmode=driving"],
  ["Zamania Railway Station", "https://www.google.com/maps/dir/?api=1&origin=Zamania+Railway+Station&destination=Satyam+International+School%2C+Devi+Dayal+Marg%2C+Lodipur%2C+Zamania%2C+Uttar+Pradesh+232329&travelmode=driving"],
  ["Zamania Main Market", "https://www.google.com/maps/dir/?api=1&origin=Zamania+Main+Market&destination=Satyam+International+School%2C+Devi+Dayal+Marg%2C+Lodipur%2C+Zamania%2C+Uttar+Pradesh+232329&travelmode=walking"],
  ["NH-24", "https://www.google.com/maps/dir/?api=1&origin=NH-24%2C+Uttar+Pradesh&destination=Satyam+International+School%2C+Devi+Dayal+Marg%2C+Lodipur%2C+Zamania%2C+Uttar+Pradesh+232329&travelmode=driving"],
] as const;

export default function ContactUsPage() {
  return (
    <main id="main-content" className="bg-[#faf3f0] pb-16 text-[#131325]">
      <section className="relative isolate flex min-h-[340px] items-center overflow-hidden bg-[#252b4e] sm:min-h-[390px]">
        <Image src="/img/schoolbuilding/satyam-school-building.jpeg" alt="Satyam International School building" fill priority sizes="100vw" className="-z-20 object-cover object-center" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-[#131325]/90 via-[#131325]/65 to-[#131325]/25" />
        <div className="mx-auto w-full max-w-[1280px] px-5 py-16 sm:px-8 lg:px-10">
          <nav aria-label="Breadcrumb" className="mb-6 text-sm text-white/75"><Link href="/" className="hover:text-white">Home</Link><span className="mx-2">/</span><span aria-current="page" className="text-white">Contact &amp; Feedback</span></nav>
          <p className="text-sm font-semibold uppercase tracking-[.18em] text-[#ffb076]">Satyam International School · Zamania</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-bold leading-tight tracking-tight text-white sm:text-6xl">Contact &amp; <span className="text-[#ff9a4d]">Feedback</span></h1>
          <div aria-hidden="true" className="mt-5 h-1 w-16 rounded-full bg-[#e36005]" />
          <p className="mt-5 max-w-2xl text-base leading-7 text-white/90 sm:text-lg">We would love to hear from you. Get in touch with us for admissions, information, suggestions or any other enquiries.</p>
        </div>
      </section>

      <section aria-label="Contact information, location and enquiry form" className="mx-auto grid max-w-[1440px] items-stretch gap-5 px-4 py-8 sm:px-6 lg:grid-cols-2 lg:gap-6 lg:px-8 lg:py-12">
        <section className="rounded-3xl border border-[#f2ddd2] bg-white p-5 shadow-sm sm:p-6 lg:col-span-2">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[.14em] text-[#e36005]">We are here to help</p>
              <h2 className="mt-2 text-2xl font-semibold text-[#131325]">Get in Touch</h2>
            </div>
            <Link href="/online-admission-form" className="inline-flex min-h-11 w-fit items-center justify-center rounded-xl bg-[#fff3e8] px-4 text-sm font-semibold text-[#252b4e] hover:text-[#e36005]">Ask about admission</Link>
          </div>
          <div className="mt-5 grid gap-4 border-t border-[#f2ddd2] pt-5 sm:grid-cols-2 xl:grid-cols-4">
            <div><h3 className="text-sm font-semibold text-[#252b4e]">School address</h3><address className="mt-2 not-italic text-sm leading-6 text-[#4f4e67]">{address}</address></div>
            <div><h3 className="text-sm font-semibold text-[#252b4e]">Phone</h3><a className="mt-2 inline-block text-sm font-semibold text-[#252b4e] underline underline-offset-4 hover:text-[#e36005]" href="tel:+919125884343">+91 91258 84343</a></div>
            <div><h3 className="text-sm font-semibold text-[#252b4e]">Email</h3><a className="mt-2 inline-block break-all text-sm font-semibold text-[#252b4e] underline underline-offset-4 hover:text-[#e36005]" href="mailto:sischoolzam@gmail.com">sischoolzam@gmail.com</a></div>
            <div><h3 className="text-sm font-semibold text-[#252b4e]">School office hours</h3><p className="mt-2 text-sm leading-6 text-[#4f4e67]">Monday to Saturday<br />9:00 AM to 2:00 PM</p></div>
          </div>
        </section>

        <ContactDirections />

        <ContactForm type="enquiry" title="Send Us a Message" description="Have a question, suggestion or feedback? Fill out the form and our team will get back to you." />
      </section>

      <section className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
        <div className="rounded-3xl bg-gradient-to-br from-[#fff9f5] via-white to-[#f7ccac]/50 p-6 sm:p-9">
          <div className="max-w-3xl"><p className="text-sm font-semibold uppercase tracking-[.14em] text-[#e36005]">Plan your visit</p><h2 className="mt-2 text-3xl font-semibold text-[#131325]">How to Reach Our School</h2><p className="mt-3 text-base leading-7 text-[#4f4e67]">Satyam International School is located on Devi Dayal Marg in Lodipur, Zamania, Ghazipur, Uttar Pradesh. Choose a nearby starting point to view a live route in Google Maps.</p><a href="https://www.google.com/maps/dir/?api=1&destination=Satyam+International+School%2C+Devi+Dayal+Marg%2C+Lodipur%2C+Zamania%2C+Uttar+Pradesh+232329" target="_blank" rel="noreferrer" className="mt-5 inline-flex min-h-12 items-center justify-center rounded-xl bg-[#e36005] px-5 text-sm font-semibold text-white transition hover:bg-[#c94a00]">Get directions on Google Maps</a></div>
          <h3 className="mt-8 text-lg font-semibold text-[#252b4e]">Nearby starting points</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {landmarks.map(([name, url]) => <a key={name} href={url} target="_blank" rel="noreferrer" className="group rounded-2xl border border-[#f2ddd2] bg-white p-4 transition hover:-translate-y-0.5 hover:border-[#e36005] hover:shadow-sm"><span className="text-xs font-semibold uppercase tracking-[.12em] text-[#e36005]">Get route</span><span className="mt-2 block font-semibold text-[#252b4e] group-hover:text-[#e36005]">{name}</span><span className="mt-1 block text-xs leading-5 text-[#777487]">Live distance and travel time in Google Maps</span></a>)}
          </div>
        </div>
      </section>
    </main>
  );
}
