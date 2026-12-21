import {
  ArrowRight,
  Landmark as Bank,
  CalendarDays as CalendarBlank,
  ChevronRight as CaretRight,
  Clock,
  CreditCard,
  Mail as EnvelopeSimple,
  FileText,
  Headset,
  House,
  Info,
  MapPin,
  PhoneCall,
  ShieldCheck,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { PaymentQrDialog } from "./PaymentQrDialog";

import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata(
  "Fee Payment",
  "Pay school fees using the Satyam International School payment QR code or Union Bank of India account. Contact the school office to verify details.",
  "/fee-payment",
);

const supportPhone = "tel:+919125884343";
const supportEmail = "mailto:sischoolzam@gmail.com";

const bankDetails = [
  ["Bank Name", "Union Bank of India"],
  ["Account Holder Name", "Satyam International School"],
  ["Account No.", "416101010036400"],
  ["IFSC Code", "UBIN0541613"],
] as const;

const paymentSteps = [
  "Get fee details from the school office",
  "Choose the verified QR or bank account",
  "Make the payment",
  "Keep the payment receipt",
];

const cardClass =
  "rounded-2xl border border-[#f0ddd1] bg-white p-4 shadow-[0_3px_14px_rgba(16,35,79,.06)] sm:p-5";

function CardHeading({
  icon,
  title,
  id,
}: {
  icon: ReactNode;
  title: string;
  id?: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-orange-100 text-orange-700">
        {icon}
      </span>
      <h2
        id={id}
        className="m-0 text-lg font-extrabold leading-tight text-[#10234f]"
      >
        {title}
      </h2>
    </div>
  );
}

export default function FeePaymentPage() {
  return (
    <main
      id="main-content"
      className="min-h-screen bg-[#fffaf6] text-[#10234f]"
    >
      <div className="mx-auto max-w-[1440px] px-4 pb-8 pt-5 sm:px-7 sm:pt-7 lg:px-10">
        <nav
          aria-label="Breadcrumb"
          className="mb-4 flex flex-wrap items-center gap-2 text-sm text-slate-600"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-2 hover:text-orange-700"
          >
            <House size={16} aria-hidden="true" />
            Home
          </Link>
          <CaretRight size={14} aria-hidden="true" />
          <span>School Information</span>
          <CaretRight size={14} aria-hidden="true" />
          <span className="font-semibold text-[#10234f]" aria-current="page">
            Fee Payment
          </span>
        </nav>

        <header className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mb-1 text-xs font-extrabold uppercase tracking-[.14em] text-orange-700">
              Satyam International School
            </p>
            <h1 className="m-0 text-3xl font-extrabold tracking-tight text-[#10234f] sm:text-4xl">
              Fee Payment
            </h1>
            <p className="mb-0 mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              Choose a verified payment method and confirm the student and fee
              details with the school office.
            </p>
          </div>
          <a
            href={supportPhone}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 text-sm font-bold text-white transition hover:bg-orange-700"
          >
            <PhoneCall size={17} aria-hidden="true" />
            Payment Support
          </a>
        </header>

        <div className="grid items-start gap-4 lg:grid-cols-[1fr_1.45fr_1fr]">
          <div className="grid gap-4">
            <section
              className={cardClass}
              aria-labelledby="online-payment-title"
            >
              <CardHeading
                id="online-payment-title"
                icon={<CreditCard size={22} aria-hidden="true" />}
                title="Online Payment"
              />
              <p className="mb-3 mt-2 text-sm leading-5 text-slate-600">
                Scan the school’s verified UPI QR code to pay securely.
              </p>
              <PaymentQrDialog />
              <p className="mb-0 mt-2 text-center text-xs leading-5 text-slate-500">
                UPI ID: 8737000309-2@okbizaxis
              </p>
              <a
                href={supportPhone}
                className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 text-sm font-bold text-white transition hover:bg-orange-700"
              >
                <PhoneCall size={17} aria-hidden="true" />
                Confirm payment details
              </a>
            </section>

            <section
              className={cardClass}
              aria-labelledby="bank-transfer-title"
            >
              <CardHeading
                id="bank-transfer-title"
                icon={<Bank size={22} aria-hidden="true" />}
                title="Bank Transfer"
              />
              <p className="mb-3 mt-2 text-sm leading-5 text-slate-600">
                Use these account details for school fee transfers.
              </p>
              <dl className="m-0 divide-y divide-slate-100 rounded-xl border border-slate-100 px-3">
                {bankDetails.map(([label, value]) => (
                  <div
                    key={label}
                    className="grid gap-0.5 py-2.5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-3"
                  >
                    <dt className="text-xs font-semibold text-slate-500">
                      {label}
                    </dt>
                    <dd className="m-0 break-all text-sm font-extrabold text-[#10234f] sm:text-right">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="mt-3 flex items-start gap-2 rounded-xl bg-orange-50 p-3 text-xs leading-5 text-[#493624]">
                <Info
                  size={17}
                  className="mt-0.5 shrink-0 text-orange-700"
                  aria-hidden="true"
                />
                <span>
                  Confirm the account name and fee amount with the school office
                  before transferring.
                </span>
              </div>
            </section>
          </div>

          <div className="grid gap-4">
            <section
              className={cardClass}
              aria-labelledby="payment-support-title"
            >
              <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-100 text-emerald-700">
                  <ShieldCheck size={23} aria-hidden="true" />
                </span>
                <div>
                  <p className="m-0 text-[10px] font-extrabold uppercase tracking-[.14em] text-orange-700">
                    Payment Support
                  </p>
                  <h2
                    id="payment-support-title"
                    className="mb-0 mt-1 text-xl font-extrabold leading-tight text-[#10234f]"
                  >
                    Confirm the details with us
                  </h2>
                </div>
              </div>
              <p className="mb-0 mt-3 text-sm leading-6 text-slate-600">
                For the official fee amount or help with payment, contact the
                school office. Verify the student’s name, class, and fee details
                before paying.
              </p>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <a
                  href={supportPhone}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-orange-600 px-3 text-sm font-bold text-white transition hover:bg-orange-700"
                >
                  <PhoneCall size={17} aria-hidden="true" />
                  +91 91258 84343
                </a>
                <a
                  href={supportEmail}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-bold text-[#10234f] transition hover:bg-orange-50"
                >
                  <EnvelopeSimple size={17} aria-hidden="true" />
                  Email the School
                </a>
              </div>
              <p className="mb-0 mt-3 flex items-center gap-2 text-xs leading-5 text-slate-500">
                <Clock size={15} aria-hidden="true" />
                Office hours: Monday to Saturday, 9:00 AM to 2:00 PM.
              </p>
              <Link
                href="/contact/contact-us"
                className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-3 text-sm font-bold text-orange-700 underline decoration-orange-300 underline-offset-4 hover:text-orange-800"
              >
                <FileText size={17} aria-hidden="true" />
                Contact details and school location
                <ArrowRight size={16} className="ml-auto" aria-hidden="true" />
              </Link>
            </section>

            <Link
              href="/fee-structure"
              className="group flex items-center gap-3 rounded-2xl border border-orange-200 bg-gradient-to-r from-orange-50 to-[#fff3e8] p-4 transition hover:border-orange-400"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-orange-700 shadow-sm">
                <FileText size={22} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-extrabold text-[#10234f]">
                  Fee Structure
                </span>
                <span className="mt-0.5 block text-xs leading-5 text-slate-600">
                  View fee schedule information by academic session.
                </span>
              </span>
              <span className="inline-flex items-center gap-1 text-sm font-bold text-orange-700">
                View
                <ArrowRight
                  size={16}
                  className="transition group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </span>
            </Link>
          </div>

          <aside className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <section className={cardClass} aria-labelledby="quick-info-title">
              <CardHeading
                id="quick-info-title"
                icon={<Info size={22} aria-hidden="true" />}
                title="Fee Payment Quick Info"
              />
              <dl className="mb-0 mt-4 space-y-3 text-sm">
                <div className="flex items-center gap-2.5">
                  <CalendarBlank
                    size={17}
                    className="shrink-0 text-orange-600"
                    aria-hidden="true"
                  />
                  <dt className="flex-1 font-semibold">Academic Session</dt>
                  <dd className="m-0 rounded-md bg-[#f8f7f5] px-2 py-1 text-xs font-bold">
                    Confirm with office
                  </dd>
                </div>
                <div className="flex items-center gap-2.5">
                  <CreditCard
                    size={17}
                    className="shrink-0 text-orange-600"
                    aria-hidden="true"
                  />
                  <dt className="flex-1 font-semibold">Payment Mode</dt>
                  <dd className="m-0 rounded-md bg-[#f8f7f5] px-2 py-1 text-xs font-bold">
                    UPI / Bank
                  </dd>
                </div>
                <div className="flex items-center gap-2.5">
                  <ShieldCheck
                    size={17}
                    className="shrink-0 text-orange-600"
                    aria-hidden="true"
                  />
                  <dt className="flex-1 font-semibold">Verify Details</dt>
                  <dd className="m-0 rounded-md bg-[#f8f7f5] px-2 py-1 text-xs font-bold">
                    Before payment
                  </dd>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock
                    size={17}
                    className="shrink-0 text-orange-600"
                    aria-hidden="true"
                  />
                  <dt className="flex-1 font-semibold">Office Hours</dt>
                  <dd className="m-0 rounded-md bg-[#f8f7f5] px-2 py-1 text-right text-xs font-bold">
                    Mon-Sat, 9 AM-2 PM
                  </dd>
                </div>
              </dl>
            </section>

            <section className={cardClass} aria-labelledby="need-help-title">
              <CardHeading
                id="need-help-title"
                icon={<Headset size={22} aria-hidden="true" />}
                title="Need Help?"
              />
              <p className="mb-3 mt-2 text-sm leading-5 text-slate-600">
                For fee-related questions, contact the school office.
              </p>
              <a
                href={supportPhone}
                className="flex min-h-10 items-center gap-2.5 rounded-lg bg-[#f6f5f3] px-3 text-sm font-bold hover:bg-orange-50"
              >
                <PhoneCall
                  size={16}
                  className="text-orange-600"
                  aria-hidden="true"
                />
                +91 91258 84343
              </a>
              <a
                href={supportEmail}
                className="mt-2 flex min-h-10 items-center gap-2.5 rounded-lg bg-[#f6f5f3] px-3 text-sm font-bold hover:bg-orange-50"
              >
                <EnvelopeSimple
                  size={16}
                  className="text-orange-600"
                  aria-hidden="true"
                />
                sischoolzam@gmail.com
              </a>
              <Link
                href="/contact/contact-us"
                className="mt-2 flex min-h-10 items-center gap-2.5 rounded-lg bg-[#f6f5f3] px-3 text-sm font-bold hover:bg-orange-50"
              >
                <MapPin
                  size={16}
                  className="shrink-0 text-orange-600"
                  aria-hidden="true"
                />
                Satyam International School, Zamania
              </Link>
            </section>
          </aside>
        </div>

        <section
          aria-labelledby="payment-process-heading"
          className="mt-4 rounded-2xl bg-[#fff2e7] px-4 py-4 sm:px-6"
        >
          <div className="grid gap-4 lg:grid-cols-[11rem_1fr] lg:items-center">
            <h2
              id="payment-process-heading"
              className="m-0 text-lg font-extrabold leading-tight"
            >
              Fee Payment Process
            </h2>
            <ol className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-4">
              {paymentSteps.map((step, index) => (
                <li key={step} className="flex items-center gap-2.5">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-orange-600 text-sm font-extrabold text-white">
                    {index + 1}
                  </span>
                  <span className="text-xs font-bold leading-4 sm:text-sm">
                    {step}
                  </span>
                  {index < paymentSteps.length - 1 && (
                    <CaretRight
                      size={18}
                      className="ml-auto hidden shrink-0 text-orange-600 lg:block"
                      aria-hidden="true"
                    />
                  )}
                </li>
              ))}
            </ol>
          </div>
        </section>

        <div className="mt-3 flex items-start gap-2.5 rounded-xl bg-[#f9d9c4] px-4 py-3 text-xs leading-5 text-[#10234f] sm:items-center">
          <Info
            size={18}
            className="mt-0.5 shrink-0 text-orange-700 sm:mt-0"
            aria-hidden="true"
          />
          <p className="m-0">
            <strong className="mr-1 text-orange-800">Important Note:</strong>
            Please confirm the fee amount, student details, and the official
            account or payment QR with the school office before paying.
          </p>
        </div>
      </div>
    </main>
  );
}
