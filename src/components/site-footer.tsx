import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  EnvelopeSimple,
  MapPin,
  PhoneCall,
} from "@phosphor-icons/react/dist/ssr";
import { VisitorCounter } from "@/components/analytics/visitor-counter";

const schoolLinks = [
  ["About the school", "/about/about-school"],
  ["Admission procedure", "/school-info/admission-procedure"],
  ["School notice board", "/notices"],
  ["SIS memories", "/sis-memories"],
  ["Social Media", "/social"],
  ["Public disclosure", "/mandatory-public-disclosure"],
] as const;

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-[#131325] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-40 size-[28rem] rounded-full bg-brand-action/20 blur-3xl"
      />
      <div className="relative mx-auto max-w-[1280px] px-5 pb-6 pt-12 sm:px-8 sm:pt-16 lg:px-10">
        <div className="grid gap-10 border-b border-white/15 pb-10 md:grid-cols-2 lg:grid-cols-[1.35fr_.8fr_1fr_1.15fr] lg:gap-12 lg:pb-14">
          <section aria-labelledby="footer-school-title">
            <Link
              href="/"
              className="inline-flex items-center gap-3 rounded-lg text-white no-underline visited:text-white focus-visible:outline-brand-sky"
            >
              <Image
                src="/sis-logo.png"
                alt=""
                width={48}
                height={48}
                className="size-12 rounded-full bg-white p-1 object-contain"
              />
              <span>
                <strong
                  id="footer-school-title"
                  className="block text-base font-semibold leading-5"
                >
                  Satyam International School
                </strong>
                <span className="mt-1 block text-xs text-white/60">
                  Lodipur · Zamania
                </span>
              </span>
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-6 text-white/70">
              A welcoming place to learn, grow and build confidence. We bring
              learning, character and possibility together for every student.
            </p>
            <p className="mt-4 flex items-start gap-2 text-sm leading-6 text-white/75">
              <MapPin
                size={18}
                className="mt-1 shrink-0 text-brand-accent"
                aria-hidden="true"
              />
              Devi Dayal Marg, Lodipur, Zamania, Uttar Pradesh 232329
            </p>
          </section>

          <nav aria-labelledby="footer-links-title">
            <h2
              id="footer-links-title"
              className="text-sm font-semibold uppercase tracking-[.12em] text-white"
            >
              Explore
            </h2>
            <ul className="mt-4 grid gap-3 p-0 text-sm text-white/70">
              {schoolLinks.map(([label, href]) => (
                <li className="list-none" key={href}>
                  <Link
                    className="text-white/70 visited:text-white/70 transition-colors hover:text-brand-accent"
                    href={href}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <section aria-labelledby="footer-contact-title">
            <h2
              id="footer-contact-title"
              className="text-sm font-semibold uppercase tracking-[.12em] text-white"
            >
              Talk to our team
            </h2>
            <div className="mt-4 grid gap-4 text-sm text-white/70">
              <a
                className="flex items-center gap-3 text-white/70 visited:text-white/70 transition-colors hover:text-brand-accent"
                href="tel:+919125884343"
              >
                <PhoneCall
                  size={18}
                  className="text-brand-accent"
                  aria-hidden="true"
                />
                +91 91258 84343
              </a>
              <a
                className="flex items-center gap-3 break-all text-white/70 visited:text-white/70 transition-colors hover:text-brand-accent"
                href="mailto:sischoolzam@gmail.com"
              >
                <EnvelopeSimple
                  size={18}
                  className="shrink-0 text-brand-accent"
                  aria-hidden="true"
                />
                sischoolzam@gmail.com
              </a>
              <span className="text-xs leading-5 text-white/50">
                Monday to Saturday · 9:00 AM to 2:00 PM
              </span>
            </div>
          </section>

          <section
            className="rounded-2xl border border-white/10 bg-white/[.06] p-5 sm:p-6"
            aria-labelledby="footer-admission-title"
          >
            <p className="text-xs font-semibold uppercase tracking-[.14em] text-brand-accent">
              Your next step
            </p>
            <h2
              id="footer-admission-title"
              className="mt-3 text-xl font-semibold leading-7 text-white"
            >
              Give your child room to thrive.
            </h2>
            <p className="mt-2 text-sm leading-6 text-white/65">
              Talk with our team about school life and admission enquiries.
            </p>
            <Link
              href="/online-admission-form"
              className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-accent px-4 py-2 text-sm font-semibold text-brand-deep visited:text-brand-deep transition hover:bg-brand-frosted"
            >
              Enquire about admission{" "}
              <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </section>
        </div>

        <div className="flex flex-col gap-5 border-b border-white/15 py-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="m-0 text-xs font-semibold uppercase tracking-[.12em] text-white/55">
            A small school, a wide world of possibility.
          </p>
          <VisitorCounter />
        </div>

        <div className="flex flex-col gap-3 pt-5 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p className="m-0">
            © {new Date().getFullYear()} Satyam International School. All rights
            reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link
              href="/privacy-policy"
              className="text-white/55 visited:text-white/55 transition-colors hover:text-white"
            >
              Privacy policy
            </Link>
            <Link href="/terms-of-use" className="text-white/55 visited:text-white/55 transition-colors hover:text-white">Terms of use</Link>
            <Link href="/cookie-policy" className="text-white/55 visited:text-white/55 transition-colors hover:text-white">Cookie policy</Link>
            <Link href="/security" className="text-white/55 visited:text-white/55 transition-colors hover:text-white">Security</Link>
            <Link href="/privacy-request" className="text-white/55 visited:text-white/55 transition-colors hover:text-white">Data request</Link>
            <Link
              href="/site-map"
              className="text-white/55 visited:text-white/55 transition-colors hover:text-white"
            >
              Sitemap
            </Link>
            <Link
              href="/contact/contact-us"
              className="text-white/55 visited:text-white/55 transition-colors hover:text-white"
            >
              Contact the school
            </Link>
            <a
              href="https://wa.me/919125884343"
              target="_blank"
              rel="noreferrer"
              className="text-white/55 visited:text-white/55 transition-colors hover:text-white"
            >
              WhatsApp
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
