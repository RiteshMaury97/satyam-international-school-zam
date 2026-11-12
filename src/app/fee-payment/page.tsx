import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Bank,
  CalendarBlank,
  CaretRight,
  CheckCircle,
  Clock,
  CreditCard,
  EnvelopeSimple,
  FileText,
  Headset,
  House,
  Info,
  MapPin,
  PhoneCall,
  ShieldCheck,
} from "@phosphor-icons/react/dist/ssr";

export const metadata: Metadata = {
  title: "Fee Payment | Satyam International School",
  description:
    "Contact Satyam International School for verified online fee payment links, QR codes, and bank transfer details.",
  alternates: { canonical: "/fee-payment" },
};

const supportPhone = "tel:+919125884343";
const supportEmail = "mailto:sischoolzam@gmail.com";

export default function FeePaymentPage() {
  return (
    <main id="main-content" className="min-h-screen bg-[#fffaf6] text-[#10234f]">
      <header className="relative isolate overflow-hidden bg-[#10234f] text-white">
        <div aria-hidden="true" className="absolute inset-0 z-0 overflow-hidden">
          <div className="absolute -right-12 top-[-8rem] size-[28rem] rounded-full bg-blue-500/10 blur-3xl" />
          <div className="absolute bottom-0 right-0 h-8 w-full -skew-y-2 bg-gradient-to-r from-orange-600 via-orange-500 to-orange-400" />
          <div className="absolute bottom-4 right-[12%] hidden items-end gap-3 md:flex">
            <div className="mb-2 h-12 w-32 rounded-xl border-b-8 border-orange-500 bg-[#fff5eb] shadow-xl" />
            <div className="mb-3 h-16 w-40 rounded-xl border-b-8 border-[#e75b0a] bg-white shadow-xl" />
            <div className="relative flex h-48 w-56 flex-col items-center justify-center rounded-2xl border-[5px] border-blue-500 bg-[#f7fbff] px-5 text-center text-[#10234f] shadow-2xl">
              <span className="grid size-10 place-items-center rounded-full bg-emerald-100 text-emerald-600"><CheckCircle size={28} weight="fill" /></span>
              <span className="mt-2 text-base font-extrabold">Pay School Fee</span>
              <span className="mt-3 h-1.5 w-4/5 rounded-full bg-blue-100" />
              <span className="mt-2 h-1.5 w-3/5 rounded-full bg-blue-100" />
              <span className="mt-4 rounded-lg bg-orange-600 px-5 py-2 text-xs font-bold text-white">PAYMENT SUPPORT</span>
            </div>
            <div className="mb-1 h-36 w-3 rounded-full bg-gradient-to-b from-orange-400 to-orange-700" />
          </div>
        </div>
        <div className="relative z-10 mx-auto max-w-7xl px-5 pb-12 pt-6 sm:px-8 sm:pb-14 lg:px-10">
          <nav aria-label="Breadcrumb" className="mb-7 flex items-center gap-2 text-sm text-white/80">
            <Link href="/" className="inline-flex items-center gap-2 transition hover:text-white"><House size={17} weight="fill" aria-hidden="true" />Home</Link>
            <CaretRight size={14} aria-hidden="true" />
            <span>School Information</span>
            <CaretRight size={14} aria-hidden="true" />
            <span className="font-semibold text-white" aria-current="page">Fee Payment</span>
          </nav>
          <p className="mb-2 text-xs font-extrabold uppercase tracking-[.15em] text-orange-400">Satyam International School</p>
          <h1 className="m-0 text-[clamp(2.8rem,6vw,4.5rem)] font-extrabold leading-[1.04] tracking-[-.05em]">Fee <span className="text-orange-400">Payment</span></h1>
          <p className="mb-0 mt-4 max-w-2xl text-base leading-7 text-white/85 sm:text-lg">
            Get current payment instructions from the school office before making a fee payment.
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-6 px-5 py-7 sm:px-8 sm:py-9 lg:px-10">
        <div className="grid gap-5 lg:grid-cols-[.9fr_1.35fr_.9fr] lg:items-start">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <article className="rounded-3xl border border-[#efddd2] bg-white p-5 shadow-[0_4px_18px_rgba(16,35,79,.06)] sm:p-6">
              <span className="grid size-12 place-items-center rounded-2xl bg-orange-100 text-orange-700"><CreditCard size={27} weight="duotone" aria-hidden="true" /></span>
              <h2 className="mb-0 mt-4 text-xl font-extrabold">Online Payment</h2>
              <p className="mb-0 mt-2 text-sm leading-6 text-slate-600">Pay securely through the school’s official payment portal. Contact the office for the current verified link or QR code.</p>
              <a href={supportPhone} className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 font-bold text-white transition hover:bg-orange-700"><PhoneCall size={19} weight="fill" aria-hidden="true" />Get Payment Instructions</a>
            </article>

            <article className="rounded-3xl border border-[#efddd2] bg-white p-5 shadow-[0_4px_18px_rgba(16,35,79,.06)] sm:p-6">
              <span className="grid size-12 place-items-center rounded-2xl bg-orange-100 text-orange-700"><Bank size={27} weight="duotone" aria-hidden="true" /></span>
              <h2 className="mb-0 mt-4 text-xl font-extrabold">Bank Transfer</h2>
              <p className="mb-0 mt-2 text-sm leading-6 text-slate-600">Ask the school office for verified account details and confirm which account to use before transferring fees.</p>
              <div className="mt-4 flex items-start gap-2.5 rounded-2xl bg-orange-50 p-3.5 text-sm leading-5 text-[#493624]"><Info size={19} className="mt-0.5 shrink-0 text-orange-700" aria-hidden="true" /><span>Never use an unverified account number. Confirm payment details with the school office.</span></div>
            </article>
          </div>

          <div className="space-y-4">
            <section className="rounded-3xl border border-[#efddd2] bg-white p-5 shadow-[0_4px_18px_rgba(16,35,79,.06)] sm:p-6">
              <div className="flex items-start gap-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-emerald-100 text-emerald-700"><ShieldCheck size={27} weight="duotone" aria-hidden="true" /></span>
                <div>
                  <p className="m-0 text-xs font-extrabold uppercase tracking-[.13em] text-orange-700">Payment Support</p>
                  <h2 className="mb-0 mt-1 text-2xl font-extrabold leading-tight">Confirm the details with us</h2>
                </div>
              </div>
              <p className="mb-0 mt-4 text-sm leading-6 text-slate-600">
                For the official fee amount, payment link, or bank transfer details, please contact the school office. Verify the student’s name, class, and fee details before making a payment.
              </p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <a href={supportPhone} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 font-bold text-white transition hover:bg-orange-700"><PhoneCall size={19} weight="fill" aria-hidden="true" />+91 91258 84343</a>
                <a href={supportEmail} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#d9dfea] px-4 font-bold text-[#10234f] transition hover:bg-orange-50"><EnvelopeSimple size={19} aria-hidden="true" />Email the School</a>
              </div>
              <p className="mb-0 mt-4 flex items-center gap-2 text-xs leading-5 text-slate-500"><Clock size={16} aria-hidden="true" />Office hours: Monday to Saturday, 9:00 AM to 2:00 PM.</p>
              <Link href="/contact/contact-us" className="mt-4 flex items-center gap-2 border-t border-[#eee5df] pt-4 text-sm font-bold text-orange-700 underline decoration-orange-300 underline-offset-4 hover:text-orange-800"><FileText size={19} aria-hidden="true" />Contact details and school location <ArrowRight size={17} className="ml-auto" aria-hidden="true" /></Link>
            </section>

            <Link href="/fee-structure" className="group flex flex-wrap items-center gap-4 rounded-3xl border border-orange-100 bg-gradient-to-r from-orange-50 to-[#fff4e9] p-5 transition hover:border-orange-300 sm:p-6">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white text-orange-700 shadow-sm"><FileText size={25} weight="duotone" aria-hidden="true" /></span>
              <span className="min-w-0 flex-1"><span className="block font-extrabold">Fee Structure</span><span className="mt-1 block text-xs leading-5 text-slate-600">View fee schedule information by academic session.</span></span>
              <span className="inline-flex items-center gap-1 text-sm font-bold text-orange-700">View <ArrowRight size={17} className="transition group-hover:translate-x-1" aria-hidden="true" /></span>
            </Link>
          </div>

          <aside className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <section className="rounded-3xl border border-[#efddd2] bg-white p-5 shadow-[0_4px_18px_rgba(16,35,79,.06)] sm:p-6">
              <div className="flex items-center gap-3"><Info size={26} weight="duotone" className="text-orange-600" aria-hidden="true" /><h2 className="m-0 text-lg font-extrabold">Fee Payment Quick Info</h2></div>
              <dl className="mb-0 mt-4 space-y-3 text-sm">
                <div className="flex items-center gap-3"><CalendarBlank size={20} className="shrink-0 text-orange-600" aria-hidden="true" /><dt className="flex-1 font-semibold">Academic Session</dt><dd className="m-0 rounded-lg bg-[#f8f7f5] px-2.5 py-1.5 font-bold">Confirm with office</dd></div>
                <div className="flex items-center gap-3"><CreditCard size={20} className="shrink-0 text-orange-600" aria-hidden="true" /><dt className="flex-1 font-semibold">Payment Mode</dt><dd className="m-0 rounded-lg bg-[#f8f7f5] px-2.5 py-1.5 font-bold">Online / Bank</dd></div>
                <div className="flex items-center gap-3"><ShieldCheck size={20} className="shrink-0 text-orange-600" aria-hidden="true" /><dt className="flex-1 font-semibold">Verify Details</dt><dd className="m-0 rounded-lg bg-[#f8f7f5] px-2.5 py-1.5 font-bold">Before payment</dd></div>
                <div className="flex items-center gap-3"><Clock size={20} className="shrink-0 text-orange-600" aria-hidden="true" /><dt className="flex-1 font-semibold">Office Hours</dt><dd className="m-0 rounded-lg bg-[#f8f7f5] px-2.5 py-1.5 text-right text-xs font-bold">Mon–Sat, 9 AM–2 PM</dd></div>
              </dl>
            </section>

            <section className="rounded-3xl border border-[#efddd2] bg-white p-5 shadow-[0_4px_18px_rgba(16,35,79,.06)] sm:p-6">
              <div className="flex items-center gap-3"><Headset size={26} weight="duotone" className="text-orange-600" aria-hidden="true" /><h2 className="m-0 text-lg font-extrabold">Need Help?</h2></div>
              <p className="mb-3 mt-2 text-sm text-slate-600">For fee-related questions, contact the school office.</p>
              <a href={supportPhone} className="flex min-h-10 items-center gap-3 rounded-xl bg-[#f6f5f3] px-3 text-sm font-bold hover:bg-orange-50"><PhoneCall size={18} className="text-orange-600" aria-hidden="true" />+91 91258 84343</a>
              <a href={supportEmail} className="mt-2 flex min-h-10 items-center gap-3 rounded-xl bg-[#f6f5f3] px-3 text-sm font-bold hover:bg-orange-50"><EnvelopeSimple size={18} className="text-orange-600" aria-hidden="true" />sischoolzam@gmail.com</a>
              <Link href="/contact/contact-us" className="mt-2 flex min-h-10 items-center gap-3 rounded-xl bg-[#f6f5f3] px-3 text-sm font-bold hover:bg-orange-50"><MapPin size={18} className="shrink-0 text-orange-600" aria-hidden="true" />Satyam International School, Zamania</Link>
            </section>
          </aside>
        </div>

        <section aria-labelledby="payment-process-heading" className="rounded-3xl bg-gradient-to-r from-orange-50 to-[#fff4e9] px-5 py-5 sm:px-7">
          <div className="grid gap-4 lg:grid-cols-[12rem_1fr] lg:items-center">
            <h2 id="payment-process-heading" className="m-0 text-xl font-extrabold leading-tight">Fee Payment Process</h2>
            <ol className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
              {["Get fee details from the school office", "Choose a verified payment mode", "Make the payment", "Keep the payment receipt"].map((step, index) => (
                <li key={step} className="flex items-center gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-orange-600 text-sm font-extrabold text-white">{index + 1}</span>
                  <span className="text-sm font-bold leading-5">{step}</span>
                  {index < 3 && <CaretRight size={20} className="ml-auto hidden shrink-0 text-orange-600 lg:block" aria-hidden="true" />}
                </li>
              ))}
            </ol>
          </div>
        </section>

        <div className="flex items-start gap-3 rounded-2xl bg-orange-100/80 px-4 py-4 text-sm leading-6 text-[#10234f] sm:items-center sm:px-5">
          <Info size={22} weight="fill" className="mt-0.5 shrink-0 text-orange-700 sm:mt-0" aria-hidden="true" />
          <p className="m-0"><strong className="mr-2 text-orange-800">Important Note:</strong>Please confirm the fee amount, student details, and the official account or payment link with the school office before making any payment.</p>
        </div>
      </div>
    </main>
  );
}
