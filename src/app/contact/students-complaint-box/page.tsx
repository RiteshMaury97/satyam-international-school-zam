import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { StudentComplaintForm } from "@/components/contact/student-complaint-form";
import { pageMetadata } from "@/lib/seo";
import {
  CheckCircle,
  ChatCircleDots,
  GearSix,
  Lightning,
  MagnifyingGlass,
  NotePencil,
  Scales,
  Shield,
  UsersThree,
} from "@phosphor-icons/react/dist/ssr";

export function generateMetadata(): Metadata {
  return pageMetadata(
    "Student Complaint Box",
    "Share a concern or suggestion with Satyam International School through the confidential student complaint form.",
    "/contact/student-complaint-box",
  );
}

const commitments = [
  {
    title: "Confidential & Safe",
    description: "Your complaint will be kept private and handled with care.",
    Icon: Shield,
  },
  {
    title: "Prompt Attention",
    description: "The school team will review the concern you share.",
    Icon: Lightning,
  },
  {
    title: "Fair & Impartial",
    description: "We aim to understand every concern respectfully.",
    Icon: Scales,
  },
  {
    title: "Suggestions Welcome",
    description: "Share ideas that could help make school better.",
    Icon: ChatCircleDots,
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
    description: "The school team reviews your complaint.",
    Icon: MagnifyingGlass,
  },
  {
    title: "3. Action",
    description: "Appropriate next steps are considered.",
    Icon: GearSix,
  },
  {
    title: "4. Response",
    description: "You will be contacted using the details provided.",
    Icon: CheckCircle,
  },
];

export default function StudentComplaintPage() {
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
              Student Complaint
            </span>
          </nav>
          <h1 className="flex flex-wrap items-center gap-3 text-4xl font-bold tracking-tight text-white sm:text-6xl">
            <UsersThree
              size={58}
              weight="fill"
              className="text-[#ff921f]"
              aria-hidden="true"
            />
            Student <span className="text-[#ff921f]">Complaint Box</span>
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-6 text-white sm:text-lg">
            A safe and confidential platform for students to share concerns,
            <br className="hidden sm:block" /> grievances or suggestions with
            the school administration.
          </p>
          <div
            aria-hidden="true"
            className="mt-4 h-1 w-20 rounded-full bg-[#f47712]"
          />
        </div>
      </section>

      <section
        aria-label="Student complaint information and form"
        className="mx-auto grid max-w-[1440px] items-stretch gap-5 px-4 py-6 sm:px-6 lg:grid-cols-[.9fr_2.2fr] lg:gap-6 lg:px-8 lg:py-7"
      >
        <aside className="relative overflow-hidden rounded-3xl border border-[#f3d8ca] bg-gradient-to-br from-[#fff5ef] to-white p-5 shadow-sm sm:p-6">
          <div className="flex items-start gap-4 border-b border-[#f0d9ce] pb-4">
            <UsersThree
              size={58}
              weight="fill"
              className="shrink-0 text-[#f47712]"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-3xl font-bold tracking-tight">
                For Students
              </h2>
              <p className="mt-1 text-sm leading-5 text-[#252b4e]">
                Your voice matters. Share an issue, concern or suggestion with
                us. We are here to listen and help.
              </p>
            </div>
          </div>
          <div className="divide-y divide-[#f0d9ce]">
            {commitments.map(({ title, description, Icon }) => (
              <article key={title} className="flex items-center gap-4 py-3">
                <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-[#ffeadc] text-[#e36005]">
                  <Icon size={33} weight="duotone" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-lg font-bold text-[#101f50]">{title}</h3>
                  <p className="mt-0.5 text-sm leading-5 text-[#252b4e]">
                    {description}
                  </p>
                </div>
              </article>
            ))}
          </div>
          <div className="relative -mx-5 -mb-5 mt-1 h-32 sm:-mx-6 sm:-mb-6">
            <Image
              src="/img/students-school-project.jpg"
              alt="Students working together on a school project"
              fill
              sizes="(max-width: 1024px) 90vw, 30vw"
              className="object-cover object-center [mask-image:linear-gradient(to_bottom,transparent,black_35%)]"
            />
          </div>
        </aside>
        <StudentComplaintForm />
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
                <Icon size={28} weight="duotone" aria-hidden="true" />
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
