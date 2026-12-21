import {
  CircleCheck as CheckCircle,
  Clock,
  Handshake,
  Search as MagnifyingGlass,
  NotebookPen as NotePencil,
  ShieldCheck,
  UsersRound as UsersThree,
  CircleAlert as WarningCircle,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ParentComplaintForm } from "@/components/contact/parent-complaint-form";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata(): Metadata {
  return pageMetadata(
    "Parent Complaint Box",
    "Share a concern with the Satyam International School office through the confidential parent complaint form.",
    "/contact/parent-complaint-box",
  );
}

const commitments = [
  {
    title: "Confidential & Secure",
    description: "Your complaint will be handled with care and discretion.",
    Icon: ShieldCheck,
  },
  {
    title: "Careful Review",
    description: "The school team will review the concern you share.",
    Icon: Clock,
  },
  {
    title: "Fair & Transparent",
    description: "We aim to understand each concern respectfully.",
    Icon: Handshake,
  },
];

const steps = [
  {
    title: "1. Submit",
    description: "Share your concern through this form.",
    Icon: NotePencil,
  },
  {
    title: "2. Review",
    description: "Our team reviews the information.",
    Icon: MagnifyingGlass,
  },
  {
    title: "3. Action",
    description: "The appropriate next steps are considered.",
    Icon: WarningCircle,
  },
  {
    title: "4. Response",
    description: "The school will follow up using your contact number.",
    Icon: CheckCircle,
  },
];

export default function ParentComplaintPage() {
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
              Parent Complaint
            </span>
          </nav>
          <h1 className="flex flex-wrap items-center gap-3 text-4xl font-bold tracking-tight text-white sm:text-6xl">
            <WarningCircle
              size={58}
              className="text-[#ff921f]"
              aria-hidden="true"
            />
            Parent <span className="text-[#ff921f]">Complaint Box</span>
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-6 text-white sm:text-lg">
            A dedicated platform for parents to share concerns, grievances
            <br className="hidden sm:block" /> or suggestions regarding the
            school.
          </p>
          <div
            aria-hidden="true"
            className="mt-4 h-1 w-20 rounded-full bg-[#f47712]"
          />
        </div>
      </section>

      <section
        aria-label="Parent complaint information and form"
        className="mx-auto grid max-w-[1440px] items-stretch gap-5 px-4 py-6 sm:px-6 lg:grid-cols-[.9fr_2.2fr] lg:gap-6 lg:px-8 lg:py-7"
      >
        <aside className="rounded-3xl border border-[#f3d8ca] bg-gradient-to-br from-[#fff5ef] to-white p-5 shadow-sm sm:p-7">
          <div className="flex items-center gap-4 border-b border-[#f0d9ce] pb-5">
            <UsersThree
              size={58}
              className="shrink-0 text-[#f47712]"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-3xl font-bold tracking-tight">For Parents</h2>
              <p className="mt-1 text-sm leading-5 text-[#252b4e]">
                Share your concerns with us. We value your feedback and are
                committed to reviewing it responsibly.
              </p>
            </div>
          </div>
          <div className="divide-y divide-[#f0d9ce]">
            {commitments.map(({ title, description, Icon }) => (
              <article
                key={title}
                className="flex items-center gap-4 py-5 last:pb-0"
              >
                <span className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-[#ffeadc] text-[#e36005]">
                  <Icon size={35} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-lg font-bold text-[#101f50]">{title}</h3>
                  <p className="mt-1 text-sm leading-5 text-[#252b4e]">
                    {description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </aside>
        <ParentComplaintForm />
      </section>

      <section
        aria-label="Complaint review process"
        className="border-y border-[#f2ded4] bg-gradient-to-r from-[#fff6f0] via-white to-[#fff6f0]"
      >
        <div className="mx-auto grid max-w-[1440px] gap-3 px-4 py-5 sm:grid-cols-2 sm:px-6 lg:grid-cols-[.8fr_repeat(4,1fr)] lg:px-8">
          <h2 className="flex items-center justify-center rounded-2xl bg-[#252b4e] px-5 py-4 text-center text-xl font-bold text-white">
            Complaint
            <br />
            Process
          </h2>
          {steps.map(({ title, description, Icon }) => (
            <article
              key={title}
              className="flex items-center gap-3 rounded-2xl border border-[#f3d8ca] bg-white/80 p-4"
            >
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#ffeadc] text-[#e36005]">
                <Icon size={28} aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-bold text-[#101f50]">{title}</h3>
                <p className="mt-1 text-xs leading-4 text-[#252b4e]">
                  {description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
