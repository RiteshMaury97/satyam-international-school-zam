import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ContactForm } from "@/components/contact/contact-form";
import { pageMetadata } from "@/lib/seo";
import {
  BookOpen,
  Buildings,
  CalendarDots,
  GraduationCap,
  Info,
  PhoneCall,
  ShieldCheck,
  Timer,
  UsersThree,
} from "@phosphor-icons/react/dist/ssr";

export function generateMetadata(): Metadata {
  return pageMetadata(
    "Enquiry",
    "Ask Satyam International School about admissions, academics, facilities or school life.",
    "/contact/enquiry",
  );
}

const topics = [
  {
    title: "Admissions",
    description:
      "Enquire about the admission process, eligibility and required documents.",
    Icon: GraduationCap,
  },
  {
    title: "Academics",
    description: "Know about our curriculum, subjects and academic programmes.",
    Icon: BookOpen,
  },
  {
    title: "Facilities",
    description: "Ask about infrastructure, labs, library, sports and more.",
    Icon: Buildings,
  },
  {
    title: "General Enquiry",
    description: "Any other questions or support related to the school.",
    Icon: CalendarDots,
  },
];

const benefits = [
  {
    title: "Quick Response",
    description: "Our team will review your message.",
    Icon: Timer,
  },
  {
    title: "Dedicated Support",
    description: "We are here to help you.",
    Icon: UsersThree,
  },
  {
    title: "Secure & Private",
    description: "Your information is kept securely.",
    Icon: ShieldCheck,
  },
  {
    title: "Need immediate help?",
    description: "+91 91258 84343",
    Icon: PhoneCall,
    href: "tel:+919125884343",
  },
];

export default function EnquiryPage() {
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
        <div
          aria-hidden="true"
          className="absolute -left-24 -top-40 -z-10 size-[26rem] rounded-full border-[18px] border-[#f47712]/85"
        />
        <div className="mx-auto w-full max-w-[1440px] px-5 py-10 sm:px-8 lg:px-12">
          <nav aria-label="Breadcrumb" className="mb-3 text-sm text-white/75">
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <span className="mx-2">/</span>
            <Link href="/contact/contact-us" className="hover:text-white">
              Contact
            </Link>
            <span className="mx-2">/</span>
            <span aria-current="page" className="text-white">
              Enquiry
            </span>
          </nav>
          <div className="flex items-center gap-4 text-white">
            <span
              aria-hidden="true"
              className="flex size-14 items-center justify-center rounded-xl border-2 border-[#ff9b42] bg-[#ef6c0a]/80 text-3xl"
            >
              ✉
            </span>
            <h1 className="text-5xl font-bold tracking-tight sm:text-6xl">
              Enquiry
            </h1>
          </div>
          <p className="mt-3 max-w-2xl text-base leading-6 text-white sm:text-lg">
            Have a question about admissions, academics, facilities or anything
            else?
            <br className="hidden sm:block" /> Send us an enquiry and our team
            will get back to you.
          </p>
          <div
            aria-hidden="true"
            className="mt-4 h-1 w-24 rounded-full bg-[#f47712]"
          />
        </div>
      </section>

      <section className="relative mx-auto grid max-w-[1440px] gap-5 px-4 py-6 sm:px-6 lg:grid-cols-[.9fr_2.35fr] lg:gap-6 lg:px-10 lg:py-7">
        <div className="lg:col-span-2 rounded-2xl border border-[#f3d8ca] bg-white p-4 text-sm">
          Prefer to speak in person?{" "}
          <Link
            className="font-bold text-[#b94c00] underline underline-offset-2"
            href="/contact/book-appointment"
          >
            Book an appointment with a school authority
          </Link>
          .
        </div>
        <aside className="rounded-3xl border border-[#f3d8ca] bg-gradient-to-br from-[#fff5ef] to-white p-5 shadow-sm sm:p-6">
          <div className="flex items-start gap-4 border-b border-[#f0d9ce] pb-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#f47712] text-white">
              <Info size={25} weight="fill" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-2xl font-bold tracking-tight">
                Enquiry Information
              </h2>
              <p className="mt-1 text-sm leading-5 text-[#252b4e]">
                Get quick answers to common enquiries about our school.
              </p>
            </div>
          </div>
          <div className="divide-y divide-[#f0d9ce]">
            {topics.map(({ title, description, Icon }) => (
              <article
                key={title}
                className="flex items-center gap-4 py-4 last:pb-0"
              >
                <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-[#ffeadc] text-[#e36005]">
                  <Icon size={31} weight="duotone" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-bold text-[#101f50]">{title}</h3>
                  <p className="mt-0.5 text-sm leading-5 text-[#252b4e]">
                    {description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </aside>

        <ContactForm
          type="enquiry"
          title="Send an Enquiry"
          description="Share your question with us and our team will help you find the right information."
        />
      </section>

      <section
        aria-label="Enquiry support information"
        className="relative overflow-hidden border-t border-[#f2ded4] bg-gradient-to-r from-[#fff6f0] via-white to-[#fff6f0]"
      >
        <div className="mx-auto grid max-w-[1320px] gap-4 px-5 py-6 sm:grid-cols-2 lg:grid-cols-4 lg:px-10">
          {benefits.map(({ title, description, Icon, href }) => {
            const content = (
              <>
                <Icon
                  size={38}
                  weight="duotone"
                  className="shrink-0 text-[#e36005]"
                  aria-hidden="true"
                />
                <span>
                  <strong className="block text-base font-bold text-[#101f50]">
                    {title}
                  </strong>
                  <span className="mt-1 block text-sm text-[#252b4e]">
                    {description}
                  </span>
                </span>
              </>
            );
            return href ? (
              <a
                key={title}
                href={href}
                className="flex items-center gap-4 border-[#f0d9ce] px-3 py-2 hover:text-[#e36005] lg:border-l"
              >
                {content}
              </a>
            ) : (
              <div
                key={title}
                className="flex items-center gap-4 border-[#f0d9ce] px-3 py-2 lg:border-l"
              >
                {content}
              </div>
            );
          })}
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 -left-20 -z-0 size-56 rounded-full border-[20px] border-[#f47712]/80"
        />
      </section>
    </main>
  );
}
