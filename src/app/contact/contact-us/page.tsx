import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";

export function generateMetadata(): Metadata {
  return pageMetadata("Contact us", "Contact Satyam International School in Lodipur, Zamania by phone, email or during office hours.", "/contact/contact-us");
}

;

const address = "Satyam International School, Devi Dayal Marg, Lodipur, Zamania, Uttar Pradesh 232326, India";
const mapsUrl = "https://www.google.com/maps/dir/?api=1&destination=Satyam+International+School%2C+Devi+Dayal+Marg%2C+Lodipur%2C+Zamania%2C+Uttar+Pradesh+232326";

export default function ContactUsPage() {
  return (
    <main id="main-content" className="mx-auto max-w-6xl px-4 pb-20 pt-24 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="text-sm font-normal leading-5 mb-6 text-[#667085]">
        <Link href="/" className="hover:text-[#172B4D]">Home</Link><span className="mx-2">/</span>
        <span className="text-[#344054]">Contact Us</span>
      </nav>
      <div className="max-w-3xl">
        <p className="text-sm font-medium leading-5 text-[#172B4D]">Satyam International School</p>
        <h1 className="text-5xl font-semibold leading-none tracking-tight mt-3">Contact the school</h1>
        <p className="text-base font-normal leading-6 mt-4 text-[#667085]">Reach the school office by phone, WhatsApp or email during office hours.</p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
          <h2 className="text-2xl font-semibold leading-8">Visit the school</h2>
          <p className="text-base font-normal leading-6 mt-4 text-[#475467]">{address}</p>
          <a href={mapsUrl} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center rounded-lg px-3 py-2 text-base font-semibold leading-6 transition duration-300 ease-school active:scale-[.98] mt-5 bg-[#172B4D] text-white">
            Get directions
          </a>
        </section>

        <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
          <h2 className="text-2xl font-semibold leading-8">Call the school</h2>
          <div className="mt-4 space-y-3">
            <a href="tel:+919336950476" className="text-lg font-medium leading-7 block text-[#172B4D] underline underline-offset-4">+91 9336950476</a>
            <a href="tel:+918737000309" className="text-lg font-medium leading-7 block text-[#172B4D] underline underline-offset-4">+91 8737000309</a>
          </div>
          <p className="text-sm font-normal leading-5 mt-4 text-[#667085]">Monday to Saturday, 9:00 AM to 4:00 PM</p>
        </section>

        <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
          <h2 className="text-2xl font-semibold leading-8">Write to us</h2>
          <a href="mailto:satyam6227@gmail.com" className="text-lg font-medium leading-7 mt-4 block break-all text-[#172B4D] underline underline-offset-4">satyam6227@gmail.com</a>
          <a href="https://wa.me/919336950476" target="_blank" rel="noreferrer" className="inline-flex items-center justify-center rounded-lg px-3 py-2 text-base font-semibold leading-6 transition duration-300 ease-school active:scale-[.98] mt-5 bg-[#172B4D] text-white">Message on WhatsApp</a>
        </section>

        <section className="rounded-2xl bg-[#E9EDF3] p-6">
          <h2 className="text-2xl font-semibold leading-8">Office hours</h2>
          <p className="text-base font-normal leading-6 mt-4 text-[#475467]">Monday to Saturday</p>
          <p className="text-lg font-medium leading-7 mt-1 text-[#101828]">9:00 AM to 4:00 PM</p>
          <p className="text-sm font-normal leading-5 mt-3 text-[#667085]">For admission questions, you can also use our <Link href="/online-admission-form" className="font-semibold underline underline-offset-4">online admission form</Link>.</p>
        </section>
      </div>
      <p className="text-sm font-normal leading-5 mt-6 text-[#667085]">A map preview is not embedded because the current Content Security Policy has not been configured to allow Google Maps frames.</p>
    </main>
  );
}
