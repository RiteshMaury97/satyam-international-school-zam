import {
  ArrowRight,
  Clock,
  Mail as EnvelopeSimple,
  GraduationCap,
  Headset,
  MapPin,
  Phone,
  Link as LinkSimple,
  MessageSquareText as ChatText,
  FileText,
} from "lucide-react";
import { WhatsappLogo } from "@/components/common/brand-icons";
import Image from "next/image";
import Link from "next/link";

import {
  FOOTER_GROUPS,
  FOOTER_LINKS,
  NAVIGATION_PROMOTIONS,
  SCHOOL_CONTACT,
} from "@/config/navigation";
import { FooterLinks } from "@/features/footer/FooterLinks";
import { SocialLinks } from "@/features/footer/SocialLinks";
import type { FooterSiteSettings } from "@/features/footer/types";
import { getNavigationPromotionData } from "@/features/navigation/server/promotions";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { FooterAnalytics } from "@/features/footer/FooterAnalytics";

function settingText(
  settings: FooterSiteSettings,
  key: string,
  fallback: string,
): string {
  const value = settings[key];
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

export async function Footer() {
  const [settingResult, promotionResult] = await Promise.allSettled([
    getFirebaseAdminFirestore().collection("settings").doc("site").get(),
    getNavigationPromotionData(),
  ]);
  const settings: FooterSiteSettings =
    settingResult.status === "fulfilled"
      ? (settingResult.value.data() ?? {})
      : {};
  const promotion =
    promotionResult.status === "fulfilled" ? promotionResult.value : null;
  const contactPhone = settingText(
    settings,
    "contactPhonePrimary",
    SCHOOL_CONTACT.phoneLabel,
  );
  const phoneHref = `tel:${contactPhone.replace(/[^+\d]/g, "")}`;
  const phoneDigits = contactPhone.replace(/\D/g, "");
  const email = settingText(settings, "contactEmail", SCHOOL_CONTACT.email);
  const address = settingText(
    settings,
    "contactAddress",
    "Devi Dayal Marg, Lodipur, Zamania, Uttar Pradesh 232329",
  );
  const hours = settingText(
    settings,
    "workingHours",
    SCHOOL_CONTACT.officeHours,
  );
  const mapUrl =
    typeof settings.mapUrl === "string" && /^https:\/\//.test(settings.mapUrl)
      ? settings.mapUrl
      : null;
  const socialLinks = settings.socialLinks ?? {};
  const exploreLinks = FOOTER_GROUPS[0].links;
  const academicsLinks = FOOTER_GROUPS[1].links.filter(
    ({ href }) =>
      (href !== "/student/model-papers" ||
        promotion?.hasPublishedModelPapers) &&
      (href !== "/careers" || promotion?.careersEnabled),
  );
  const admissionsOpen =
    promotion?.admissionsOpen ?? NAVIGATION_PROMOTIONS.admissionsOpen;
  const ctaHref = admissionsOpen
    ? "/online-admission-form"
    : "/contact/enquiry";
  const session = promotion?.currentSession;

  return (
    <footer className="relative overflow-hidden bg-[#fffaf6] text-[#101f43]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-orange-100/70 to-transparent"
      />
      <div className="relative mx-auto max-w-[1600px] px-5 pb-8 pt-12 sm:px-8 sm:pt-16 lg:px-10">
        <div className="grid gap-x-7 gap-y-10 pb-10 md:grid-cols-2 lg:grid-cols-[1.35fr_1fr_.85fr_1.05fr_1.08fr]">
          <section aria-labelledby="footer-school-title">
            <Link
              href="/"
              className="inline-flex min-h-16 items-center gap-3 rounded-lg text-[#101f43] focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-action"
            >
              <Image
                src="/sis-logo.png"
                alt=""
                width={64}
                height={64}
                className="size-16 rounded-full object-contain"
              />
              <span>
                <h2
                  id="footer-school-title"
                  className="m-0 block text-xl font-extrabold leading-6 sm:text-2xl"
                >
                  Satyam International School
                </h2>
                <span className="mt-1 block text-sm text-slate-600">
                  Lodipur, Zamania
                </span>
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-[15px] leading-6 text-slate-700">
              A welcoming place to learn, grow and build confidence. We bring
              learning, character and possibility together for every student.
            </p>
            <p className="mt-4 flex items-start gap-2 text-sm font-semibold leading-5 text-[#101f43]">
              <MapPin
                size={18}
                className="mt-1 shrink-0 text-brand-accent"
                aria-hidden="true"
              />
              {address}
            </p>
            {mapUrl && (
              <a
                className="mt-1 ml-6 inline-block text-sm text-brand-accent underline underline-offset-4 focus-visible:outline"
                href={mapUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Get directions
              </a>
            )}
            <p className="mt-4 border-l-[3px] border-orange-600 py-1 pl-4 text-sm font-semibold uppercase tracking-[.12em] text-[#101f43]">
              A small school, a wide world of possibility.
            </p>
            <SocialLinks links={socialLinks} />
          </section>

          <FooterLinks title={FOOTER_GROUPS[0].title} links={exploreLinks} />
          <FooterLinks title={FOOTER_GROUPS[1].title} links={academicsLinks} />

          <section aria-labelledby="footer-contact-title">
            <h2
              id="footer-contact-title"
              className="flex items-center gap-3 text-lg font-extrabold uppercase leading-5 text-[#101f43]"
            >
              <Headset
                size={31}
                className="text-orange-600"
                aria-hidden="true"
              />
              Talk to our team
            </h2>
            <div className="mt-3 grid gap-2 text-sm">
              <a
                className="flex min-h-9 items-center gap-2 text-[#101f43] hover:text-orange-700"
                href={phoneHref}
              >
                <Phone
                  size={19}
                  className="text-orange-600"
                  aria-hidden="true"
                />
                {contactPhone}
              </a>
              <a
                className="flex min-h-9 items-center gap-2 break-all text-[#101f43] hover:text-orange-700"
                href={`mailto:${email}`}
              >
                <EnvelopeSimple
                  size={19}
                  className="shrink-0 text-orange-600"
                  aria-hidden="true"
                />
                {email}
              </a>
              <p className="flex items-start gap-2 text-xs leading-5 text-slate-700">
                <Clock
                  size={19}
                  className="shrink-0 text-orange-600"
                  aria-hidden="true"
                />
                {hours}
              </p>
              <a
                className="flex min-h-9 items-center gap-2 text-[#101f43] hover:text-orange-700"
                href={`https://wa.me/${phoneDigits}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsappLogo
                  size={19}
                  className="text-orange-600"
                  aria-hidden="true"
                />
                WhatsApp Channel
              </a>
            </div>
            <nav aria-label={FOOTER_GROUPS[2].title} className="mt-3">
              <ul className="grid gap-2 p-0 text-sm">
                {FOOTER_GROUPS[2].links.map(({ href, label }) => (
                  <li key={href} className="list-none">
                    <Link
                      className="inline-flex min-h-8 items-center gap-2 text-[#101f43] hover:text-orange-700"
                      href={href}
                    >
                      {href.includes("complaint") ? (
                        <FileText
                          size={19}
                          className="text-orange-600"
                          aria-hidden="true"
                        />
                      ) : href.includes("enquiry") ? (
                        <ChatText
                          size={19}
                          className="text-orange-600"
                          aria-hidden="true"
                        />
                      ) : href.includes("contact-us") ? (
                        <LinkSimple
                          size={19}
                          className="text-orange-600"
                          aria-hidden="true"
                        />
                      ) : (
                        <GraduationCap
                          size={19}
                          className="text-orange-600"
                          aria-hidden="true"
                        />
                      )}
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </section>

          <section
            className="relative isolate flex min-h-[360px] flex-col overflow-hidden rounded-[22px] border border-orange-500 bg-[#09204b] p-6 text-white shadow-xl shadow-orange-950/10 sm:p-7"
            aria-labelledby="footer-cta-title"
          >
            <p className="text-sm font-extrabold uppercase tracking-[.04em] text-orange-400">
              Your next step
            </p>
            <h2
              id="footer-cta-title"
              className="mt-3 text-2xl font-extrabold leading-8 text-white"
            >
              Give your child room to thrive.
            </h2>
            <p className="mt-2 text-base leading-6 text-white/90">
              Talk with our team about school life and admission enquiries.
            </p>
            {admissionsOpen && session && (
              <p className="mt-2 text-xs text-white/65">
                Current session: {session}
              </p>
            )}
            <Link
              href={ctaHref}
              className="mt-5 inline-flex min-h-12 w-fit items-center gap-3 rounded-xl bg-orange-600 px-5 py-2 text-sm font-bold text-white hover:bg-orange-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {admissionsOpen ? "Online Admission Form" : "Enquire now"}
              <ArrowRight size={19} aria-hidden="true" />
            </Link>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-28 bg-gradient-to-t from-blue-950/80 to-transparent"
            />
            <Image
              src="/img/schoolbuilding/satyam-school-building.jpeg"
              alt=""
              fill
              sizes="(max-width: 1024px) 100vw, 24vw"
              className="absolute inset-0 -z-20 object-cover object-center opacity-35 [mask-image:linear-gradient(to_bottom,transparent_45%,black_100%)]"
            />
          </section>
        </div>

        <div className="rounded-[20px] border border-[#eadfd7] bg-white/70 px-5 py-4 shadow-sm sm:px-7">
          <FooterAnalytics />
        </div>
      </div>
      <div className="relative mt-5 bg-[#081b42] text-white before:absolute before:-top-7 before:left-0 before:h-12 before:w-full before:rounded-[50%_50%_0_0/70%_70%_0_0] before:border-t-[12px] before:border-orange-500 before:bg-[#081b42]">
        <div className="relative mx-auto flex max-w-[1600px] flex-col gap-4 px-5 pb-7 pt-12 text-xs text-white/90 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-10">
          <p className="m-0">
            © {new Date().getFullYear()} Satyam International School. All rights
            reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {FOOTER_LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="min-h-7 inline-flex items-center border-l border-orange-500/80 pl-3 text-white/90 visited:text-white/90 hover:text-orange-300"
              >
                {label}
              </Link>
            ))}
            <Link
              href="/contact/contact-us"
              className="min-h-7 inline-flex items-center border-l border-orange-500/80 pl-3 text-white/90 visited:text-white/90 hover:text-orange-300"
            >
              Contact Us
            </Link>
            <a
              href={`https://wa.me/${phoneDigits}`}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-7 inline-flex items-center border-l border-orange-500/80 pl-3 text-white/90 visited:text-white/90 hover:text-orange-300"
            >
              WhatsApp
            </a>
            <a
              href="#top"
              className="min-h-7 inline-flex items-center border-l border-orange-500/80 pl-3 text-white/90 visited:text-white/90 hover:text-orange-300"
            >
              Back to top
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
