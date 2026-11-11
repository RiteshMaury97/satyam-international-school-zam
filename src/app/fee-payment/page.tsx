import type { Metadata } from "next";
import Link from "next/link";
import {
  Bank,
  CreditCard,
  PhoneCall,
  ShieldCheck,
} from "@phosphor-icons/react/dist/ssr";

export const metadata: Metadata = {
  title: "Fee Payment | Satyam International School",
  description:
    "Contact Satyam International School for verified online fee payment links, QR codes, and bank transfer details.",
  alternates: { canonical: "/fee-payment" },
};

export default function FeePaymentPage() {
  return (
    <main id="main-content" className="min-h-[70vh] bg-background-primary">
      <header className="relative isolate overflow-hidden bg-brand-deep px-5 py-12 text-white sm:px-[max(1.25rem,calc((100vw-1180px)/2))] sm:py-14">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgba(255,145,31,.28),transparent_48%)]"
        />
        <p className="mb-3 text-xs font-bold uppercase tracking-[.14em] text-brand-accent">
          Satyam International School
        </p>
        <h1 className="m-0 text-[clamp(2.6rem,6vw,4.5rem)] font-semibold tracking-[-.055em]">
          Fee Payment
        </h1>
        <p className="mt-4 max-w-[680px] text-base leading-7 text-white/75">
          Get current payment instructions from the school office before making
          a fee payment.
        </p>
      </header>

      <section className="mx-auto grid w-[calc(100%-2.5rem)] max-w-5xl gap-6 py-10 sm:py-14 lg:grid-cols-[.8fr_1.2fr]">
        <div className="space-y-5">
          <article className="rounded-2xl border border-border-default bg-white p-6 shadow-sm sm:p-7">
            <span className="grid size-12 place-items-center rounded-xl bg-orange-100 text-orange-700">
              <CreditCard size={26} weight="duotone" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-xl font-bold text-brand-deep">
              Online payment
            </h2>
            <p className="mt-2 text-sm leading-6 text-text-secondary">
              Contact the school office for the current secure payment portal
              link or fee QR code.
            </p>
            <a
              href="tel:+919125884343"
              className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-action px-4 font-semibold text-white transition hover:brightness-95"
            >
              <PhoneCall size={18} aria-hidden="true" />
              Call the school office
            </a>
          </article>

          <article className="rounded-2xl border border-border-default bg-white p-6 shadow-sm sm:p-7">
            <span className="grid size-12 place-items-center rounded-xl bg-blue-100 text-blue-900">
              <Bank size={26} weight="duotone" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-xl font-bold text-brand-deep">
              Bank transfer
            </h2>
            <p className="mt-2 text-sm leading-6 text-text-secondary">
              Ask the school office for verified account details and confirm
              which account to use before transferring fees.
            </p>
            <p className="mb-0 mt-4 rounded-xl bg-background-secondary p-4 text-sm leading-6 text-text-secondary">
              No bank account numbers are published here until the school
              confirms the details for public display.
            </p>
          </article>
        </div>

        <aside className="rounded-2xl border border-border-default bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-start gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-green-100 text-green-800">
              <ShieldCheck size={26} weight="duotone" aria-hidden="true" />
            </span>
            <div>
              <p className="m-0 text-xs font-bold uppercase tracking-[.14em] text-brand-action">
                Payment support
              </p>
              <h2 className="mt-2 text-2xl font-bold text-brand-deep">
                Confirm the details with us
              </h2>
              <p className="mt-3 text-sm leading-6 text-text-secondary">
                For the official payment link, QR code, or any of the school’s
                bank accounts, contact the office. Please verify the recipient
                name and payment instructions before sending money.
              </p>
            </div>
          </div>

          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <a
              href="tel:+919125884343"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand-action px-4 font-semibold text-white transition hover:brightness-95"
            >
              <PhoneCall size={18} aria-hidden="true" />
              +91 91258 84343
            </a>
            <a
              href="mailto:sischoolzam@gmail.com"
              className="inline-flex min-h-12 items-center justify-center rounded-xl border border-border-default px-4 font-semibold text-brand-deep transition hover:bg-background-secondary"
            >
              Email the school
            </a>
          </div>

          <p className="mb-0 mt-5 text-xs leading-5 text-text-muted">
            Office hours: Monday to Saturday, 9:00 AM to 2:00 PM.
          </p>
          <Link
            href="/fee-structure"
            className="mt-5 inline-flex text-sm font-semibold text-brand-action underline underline-offset-4"
          >
            View session-wise fee structure
          </Link>
          <Link
            href="/contact/contact-us"
            className="mt-4 inline-flex text-sm font-semibold text-brand-action underline underline-offset-4"
          >
            Contact details and school location
          </Link>
        </aside>
      </section>
    </main>
  );
}
