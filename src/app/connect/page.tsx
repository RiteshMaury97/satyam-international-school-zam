import type { Metadata } from "next";
import Image from "next/image";
import {
  ArrowRight,
  MapPin,
  Phone,
  Star,
  WhatsappLogo,
  EnvelopeSimple,
  NavigationArrow,
} from "@phosphor-icons/react/dist/ssr";
import { schoolConnectConfig as school } from "@/config/school-connect";
import { socialLinks } from "@/config/social-links";
import { SocialLinks } from "@/components/common/SocialLinks";

export const metadata: Metadata = {
  title: "Satyam International School | Connect With Us",
  description:
    "Connect with Satyam International School, Zamania. Find our official social media profiles, contact information, location and share your experience through Google Reviews.",
  alternates: { canonical: "https://www.sischool.in/connect" },
  openGraph: {
    type: "website",
    url: "https://www.sischool.in/connect",
    siteName: school.name,
    title: "Satyam International School | Connect With Us",
    description:
      "Find our contact details, location and official channels, and share your experience through Google Reviews.",
    images: [
      { url: "/og-image.png", width: 1200, height: 630, alt: school.name },
    ],
  },
};

const cardClass =
  "rounded-3xl border border-sky-100 bg-white p-6 shadow-[0_12px_38px_-28px_rgba(3,4,94,.35)]";
const actionClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#023e8a] px-5 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#03045e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0077b6]";

export default function ConnectPage() {
  return (
    <main
      id="main-content"
      className="overflow-hidden bg-[#f7fcff] text-[#10294a]"
    >
      <section className="relative isolate border-b border-sky-100 bg-gradient-to-br from-white via-[#eafaff] to-[#caf0f8]">
        <div
          aria-hidden="true"
          className="absolute -right-20 -top-28 -z-10 size-96 rounded-full bg-[#90e0ef]/35 blur-3xl"
        />
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[1.2fr_.8fr] lg:px-10 lg:py-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-[#90e0ef] bg-white/80 px-4 py-2 text-xs font-extrabold uppercase tracking-[.16em] text-[#023e8a]">
              <MapPin size={16} weight="fill" aria-hidden="true" />
              {school.location}
            </p>
            <h1 className="mt-6 max-w-3xl text-4xl font-black leading-tight tracking-tight text-[#03045e] sm:text-5xl lg:text-6xl">
              Stay connected.{" "}
              <span className="text-[#0077b6]">Stay informed.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-lg font-semibold leading-8 text-[#225073]">
              Be a part of our school community.
            </p>
            <p className="mt-3 max-w-2xl leading-7 text-slate-600">
              Connect with Satyam International School through our official
              social media channels, contact information and Google Business
              Profile.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a className={actionClass} href="#connect-with-us">
                Connect with us <ArrowRight size={18} aria-hidden="true" />
              </a>
              <a
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#023e8a]/20 bg-white px-5 py-3 text-sm font-bold text-[#023e8a] transition hover:border-[#0077b6] hover:bg-sky-50"
                href="#contact"
              >
                Contact our school
              </a>
            </div>
          </div>
          <div className="mx-auto flex w-full max-w-md items-center justify-center rounded-[2rem] border border-white bg-white/75 p-8 shadow-[0_24px_70px_-42px_rgba(3,4,94,.5)] backdrop-blur">
            <Image
              src="/sis-logo.png"
              alt="Satyam International School logo"
              width={320}
              height={320}
              priority
              className="h-48 w-48 object-contain sm:h-64 sm:w-64"
            />
          </div>
        </div>
      </section>

      <section
        id="connect-with-us"
        className="scroll-mt-8 mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10 lg:py-20"
      >
        <div className="max-w-2xl">
          <p className="text-sm font-extrabold uppercase tracking-[.18em] text-[#0096c7]">
            Our community
          </p>
          <h2 className="mt-2 text-3xl font-black tracking-tight text-[#03045e] sm:text-4xl">
            Connect With Us
          </h2>
          <p className="mt-3 leading-7 text-slate-600">
            Follow school life and stay close to the latest updates.
          </p>
        </div>
        <div className="mt-8">
          <SocialLinks variant="grid" includeSocialWall />
        </div>
      </section>

      <section id="contact" className="scroll-mt-8 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="max-w-2xl">
            <p className="text-sm font-extrabold uppercase tracking-[.18em] text-[#0096c7]">
              Here to help
            </p>
            <h2 className="mt-2 text-3xl font-black tracking-tight text-[#03045e] sm:text-4xl">
              Get in Touch With Us
            </h2>
            <p className="mt-3 leading-7 text-slate-600">
              Our team will be happy to help with your questions.
            </p>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <article className={cardClass}>
              <span className="grid size-12 place-items-center rounded-2xl bg-[#e6f8fd] text-[#0077b6]">
                <Phone size={24} weight="fill" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-xl font-extrabold text-[#03045e]">
                Call the school
              </h3>
              <p className="mt-2 text-slate-600">{school.phone}</p>
              <a
                className={`${actionClass} mt-5 w-full`}
                href={school.phoneLink}
              >
                Call Now
              </a>
            </article>
            <article className={cardClass}>
              <span className="grid size-12 place-items-center rounded-2xl bg-green-50 text-green-600">
                <WhatsappLogo size={24} weight="fill" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-xl font-extrabold text-[#03045e]">
                Chat on WhatsApp
              </h3>
              <p className="mt-2 text-slate-600">
                Message our school team directly.
              </p>
              <a
                className={`${actionClass} mt-5 w-full bg-green-600 hover:bg-green-700`}
                href={school.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
              >
                Chat on WhatsApp
              </a>
            </article>
            <article className={cardClass}>
              <span className="grid size-12 place-items-center rounded-2xl bg-[#e6f8fd] text-[#0077b6]">
                <EnvelopeSimple size={24} aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-xl font-extrabold text-[#03045e]">
                Email our team
              </h3>
              <p className="mt-2 break-all text-slate-600">{school.email}</p>
              <a
                className={`${actionClass} mt-5 w-full`}
                href={school.emailLink}
              >
                Send Email
              </a>
            </article>
          </div>
        </div>
      </section>

      <section
        id="location"
        className="scroll-mt-8 mx-auto grid max-w-7xl gap-8 px-5 py-16 sm:px-8 lg:grid-cols-[.8fr_1.2fr] lg:px-10 lg:py-20"
      >
        <div>
          <p className="text-sm font-extrabold uppercase tracking-[.18em] text-[#0096c7]">
            Come visit
          </p>
          <h2 className="mt-2 text-3xl font-black tracking-tight text-[#03045e] sm:text-4xl">
            Find Our School
          </h2>
          <div className={`${cardClass} mt-6`}>
            <span className="grid size-12 place-items-center rounded-2xl bg-[#e6f8fd] text-[#0077b6]">
              <MapPin size={24} weight="fill" aria-hidden="true" />
            </span>
            <h3 className="mt-5 font-extrabold text-[#03045e]">
              Satyam International School
            </h3>
            <address className="mt-2 not-italic leading-7 text-slate-600">
              {school.address}
            </address>
            <a
              className={`${actionClass} mt-5`}
              href={school.googleMapsDirections}
              target="_blank"
              rel="noopener noreferrer"
            >
              <NavigationArrow size={18} aria-hidden="true" />
              Get Directions
            </a>
          </div>
        </div>
        <div className="min-h-72 overflow-hidden rounded-3xl border border-sky-100 bg-sky-50 shadow-[0_12px_38px_-28px_rgba(3,4,94,.35)] sm:min-h-96">
          <iframe
            title="Map showing Satyam International School in Lodipur, Zamania"
            src={school.googleMapsEmbed}
            className="h-full min-h-72 w-full sm:min-h-96"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>

      <section className="bg-gradient-to-br from-[#eafaff] via-white to-[#caf0f8] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="mx-auto max-w-4xl rounded-[2rem] border border-sky-100 bg-white px-6 py-10 text-center shadow-[0_24px_70px_-42px_rgba(3,4,94,.3)] sm:px-12 sm:py-14">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-amber-50 text-amber-500">
              <Star size={28} weight="fill" aria-hidden="true" />
            </span>
            <h2 className="mt-5 text-3xl font-black tracking-tight text-[#03045e] sm:text-4xl">
              Your Feedback Matters to Us!
            </h2>
            <p className="mx-auto mt-4 max-w-2xl leading-7 text-slate-600">
              Your experience and feedback help us grow, improve and build a
              better learning environment for our students. Share your
              experience with our school on Google.
            </p>
            <a
              className={`${actionClass} mt-7 min-h-12 bg-[#023e8a] px-6 text-base`}
              href={socialLinks.googleReviews.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span
                aria-hidden="true"
                className="grid size-6 place-items-center rounded-full bg-white text-sm font-black text-[#4285f4]"
              >
                G
              </span>
              <span className="text-amber-300" aria-hidden="true">
                ★★★★★
              </span>
              Write a Google Review
            </a>
            <p className="mt-4 text-xs leading-5 text-slate-500">
              Reviews are written and submitted directly on Google. Please share
              your honest experience.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-[#03045e] px-5 py-14 text-white sm:px-8 sm:py-16">
        <div className="mx-auto flex max-w-7xl flex-col gap-7 md:flex-row md:items-center md:justify-between lg:px-2">
          <div>
            <p className="text-sm font-extrabold uppercase tracking-[.18em] text-[#90e0ef]">
              Our school community
            </p>
            <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
              Stay Connected With Satyam International School
            </h2>
            <p className="mt-3 max-w-2xl leading-7 text-sky-100">
              Whether you are a parent, student, alumnus or visitor, we are
              always happy to connect with you.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <a
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#03045e] hover:bg-[#caf0f8]"
              href="#connect-with-us"
            >
              Follow Our Social Media
            </a>
            <a
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/50 px-5 py-3 text-sm font-bold text-white hover:bg-white/10"
              href="#contact"
            >
              Contact Our School
            </a>
            <a
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#00b4d8] px-5 py-3 text-sm font-bold text-[#03045e] hover:bg-[#48cae4]"
              href={socialLinks.googleReviews.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              Write a Google Review
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
