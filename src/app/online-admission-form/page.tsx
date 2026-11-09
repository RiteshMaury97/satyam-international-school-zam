import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { AdmissionForm } from "@/components/admission/admission-form";

export function generateMetadata(): Metadata {
  return pageMetadata(
    "Online admission enquiry",
    "Send an admission enquiry to Satyam International School in Lodipur, Zamania.",
    "/online-admission-form",
  );
}

const steps = [
  {
    number: "01",
    title: "Send your enquiry",
    description:
      "Share your contact details and the class you are interested in.",
  },
  {
    number: "02",
    title: "Speak with our team",
    description:
      "Our admission team will contact you using the phone number you provide.",
  },
  {
    number: "03",
    title: "Visit the campus",
    description:
      "Discuss your questions with the school team and arrange a campus visit.",
  },
];

export default function OnlineAdmissionFormPage() {
  return (
    <main
      id="main-content"
      className="mx-auto max-w-7xl px-4 pb-20 pt-24 sm:px-6 lg:px-8"
    >
      <nav
        aria-label="Breadcrumb"
        className="text-sm font-normal leading-5 mb-6 text-text-muted"
      >
        <Link href="/" className="hover:text-brand-deep">
          Home
        </Link>
        <span className="mx-2">/</span>
        <span className="text-text-primary">Online Admission Form</span>
      </nav>

      <div className="max-w-3xl">
        <p className="text-sm font-medium leading-5 mb-3 text-brand-deep">
          Satyam International School
        </p>
        <h1 className="text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">
          Enquire about admission
        </h1>
        <p className="text-base font-normal leading-6 mt-4 text-text-muted">
          Share a few details with us. Our admission team will contact you to
          discuss your enquiry.
        </p>
      </div>

      <div className="mt-10 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <AdmissionForm />

        <aside className="space-y-6 lg:sticky lg:top-8">
          <section className="rounded-2xl bg-brand-deep p-6 text-white">
            <h2 className="text-2xl font-semibold leading-8">
              What happens next
            </h2>
            <ol className="mt-6 space-y-6">
              {steps.map((step) => (
                <li key={step.number} className="flex gap-4">
                  <span className="text-sm font-medium leading-5 flex size-8 shrink-0 items-center justify-center rounded-full bg-white/15">
                    {step.number}
                  </span>
                  <div>
                    <h3 className="text-base font-medium leading-6">
                      {step.title}
                    </h3>
                    <p className="text-sm font-normal leading-5 mt-1 text-white/75">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
            <h2 className="text-xl font-semibold leading-7">No obligation</h2>
            <p className="text-sm font-normal leading-5 mt-2 text-text-muted">
              Sending an enquiry does not commit you to admission. Speak with
              the school team before you decide.
            </p>
          </section>

          <section className="rounded-2xl bg-brand-cyan p-6">
            <h2 className="text-lg font-medium leading-7 text-text-primary">
              Need help?
            </h2>
            <p className="text-sm font-normal leading-5 mt-2 text-text-secondary">
              Call the school between 9:00 AM and 2:00 PM, Monday to Saturday.
            </p>
            <a
              href="tel:+919125884343"
              className="text-base font-medium leading-6 mt-3 inline-block text-brand-deep underline underline-offset-4"
            >
              +91 91258 84343
            </a>
          </section>
        </aside>
      </div>
    </main>
  );
}
