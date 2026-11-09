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
      <nav aria-label="Breadcrumb" className="text-sm font-normal leading-5 mb-6 text-text-muted">
        <Link href="/" className="hover:text-brand-deep">Home</Link><span className="mx-2">/</span>
        <span className="text-text-primary">Contact Us</span>
      </nav>
      <div className="max-w-3xl">
        <p className="text-sm font-medium leading-5 text-brand-deep">Satyam International School</p>
        <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">Contact the school</h1>
        <p className="text-base font-normal leading-6 mt-4 text-text-muted">Reach the school office by phone, WhatsApp or email during office hours.</p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
          <h2 className="text-2xl font-semibold leading-8">Visit the school</h2>
          <p className="text-base font-normal leading-6 mt-4 text-text-secondary">{address}</p>
          <a href={mapsUrl} target="_blank" rel="noreferrer" className="btn btn-primary mt-5">
            Get directions
          </a>
        </section>

        <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
          <h2 className="text-2xl font-semibold leading-8">Call the school</h2>
          <div className="mt-4 space-y-3">
            <a href="tel:+919336950476" className="text-lg font-medium leading-7 block text-brand-deep underline underline-offset-4">+91 9336950476</a>
            <a href="tel:+918737000309" className="text-lg font-medium leading-7 block text-brand-deep underline underline-offset-4">+91 8737000309</a>
          </div>
          <p className="text-sm font-normal leading-5 mt-4 text-text-muted">Monday to Saturday, 9:00 AM to 4:00 PM</p>
        </section>

        <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
          <h2 className="text-2xl font-semibold leading-8">Write to us</h2>
          <a href="mailto:sischoolzam@gmail.com" className="text-lg font-medium leading-7 mt-4 block break-all text-brand-deep underline underline-offset-4">sischoolzam@gmail.com</a>
          <a href="https://wa.me/919336950476" target="_blank" rel="noreferrer" className="btn btn-primary mt-5">Message on WhatsApp</a>
        </section>

        <section className="rounded-2xl bg-brand-cyan p-6">
          <h2 className="text-2xl font-semibold leading-8">Office hours</h2>
          <p className="text-base font-normal leading-6 mt-4 text-text-secondary">Monday to Saturday</p>
          <p className="text-lg font-medium leading-7 mt-1 text-text-primary">9:00 AM to 4:00 PM</p>
          <p className="text-sm font-normal leading-5 mt-3 text-text-muted">For admission questions, you can also use our <Link href="/online-admission-form" className="font-semibold underline underline-offset-4">online admission form</Link>.</p>
        </section>
      </div>
      <p className="text-sm font-normal leading-5 mt-6 text-text-muted">A map preview is not embedded because the current Content Security Policy has not been configured to allow Google Maps frames.</p>
    </main>
  );
}
