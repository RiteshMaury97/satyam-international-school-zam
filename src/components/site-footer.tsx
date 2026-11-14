import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "@phosphor-icons/react/dist/ssr";
import { FOOTER_GROUPS, FOOTER_LINKS, NAVIGATION_PROMOTIONS, SCHOOL_CONTACT } from "@/config/navigation";
import { FooterLinks } from "@/features/footer/FooterLinks";
import { SocialLinks } from "@/features/footer/SocialLinks";
import { getNavigationPromotionData } from "@/features/navigation/server/promotions";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { VisitorCounter } from "@/components/analytics/visitor-counter";

type SiteSettings = Record<string, unknown>;

function settingText(settings: SiteSettings, key: string, fallback: string): string {
  const value = settings[key];
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

export async function SiteFooter() {
  const [settingResult, promotionResult] = await Promise.allSettled([
    getFirebaseAdminFirestore().collection("settings").doc("site").get(),
    getNavigationPromotionData(),
  ]);
  const settings = settingResult.status === "fulfilled" ? (settingResult.value.data() ?? {}) as SiteSettings : {};
  const promotion = promotionResult.status === "fulfilled" ? promotionResult.value : null;
  const contactPhone = settingText(settings, "contactPhonePrimary", SCHOOL_CONTACT.phoneLabel);
  const phoneHref = `tel:${contactPhone.replace(/[^+\d]/g, "")}`;
  const phoneDigits = contactPhone.replace(/\D/g, "");
  const email = settingText(settings, "contactEmail", SCHOOL_CONTACT.email);
  const address = settingText(settings, "contactAddress", "Devi Dayal Marg, Lodipur, Zamania, Uttar Pradesh 232329");
  const hours = settingText(settings, "workingHours", SCHOOL_CONTACT.officeHours);
  const mapUrl = typeof settings.mapUrl === "string" && /^https:\/\//.test(settings.mapUrl) ? settings.mapUrl : null;
  const socialLinks = settings.socialLinks && typeof settings.socialLinks === "object" && !Array.isArray(settings.socialLinks)
    ? settings.socialLinks as Record<string, unknown> : {};
  const exploreLinks = FOOTER_GROUPS[0].links;
  const academicsLinks = FOOTER_GROUPS[1].links.filter(({ href }) =>
    (href !== "/student/model-papers" || promotion?.hasPublishedModelPapers) &&
    (href !== "/careers" || (promotion?.careersEnabled && promotion.hasOpenCareers)),
  );
  const admissionsOpen = promotion?.admissionsOpen ?? NAVIGATION_PROMOTIONS.admissionsOpen;
  const ctaHref = admissionsOpen ? "/online-admission-form" : "/contact/enquiry";
  const session = promotion?.currentSession;

  return (
    <footer className="relative overflow-hidden bg-[#131325] text-white">
      <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-40 size-[28rem] rounded-full bg-brand-action/20 blur-3xl" />
      <div className="relative mx-auto max-w-[1440px] px-5 pb-6 pt-12 sm:px-8 sm:pt-16 lg:px-10">
        <div className="grid gap-8 border-b border-white/15 pb-9 md:grid-cols-2 lg:grid-cols-[1.25fr_1fr_1fr_1fr_1.2fr] lg:gap-8 lg:pb-12">
          <section aria-labelledby="footer-school-title">
            <Link href="/" className="inline-flex min-h-12 items-center gap-3 rounded-lg text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-accent">
              <Image src="/sis-logo.png" alt="" width={48} height={48} className="size-12 rounded-full bg-white p-1 object-contain" />
              <span><strong id="footer-school-title" className="block text-base font-semibold leading-5">Satyam International School</strong><span className="mt-1 block text-xs text-white/65">Lodipur, Zamania</span></span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-6 text-white/75">A welcoming place to learn, grow and build confidence. We bring learning, character and possibility together for every student.</p>
            <p className="mt-3 flex items-start gap-2 text-sm leading-6 text-white/80"><MapPin size={18} className="mt-1 shrink-0 text-brand-accent" aria-hidden="true" />{address}</p>
            {mapUrl && <a className="mt-1 ml-6 inline-block text-sm text-brand-accent underline underline-offset-4 focus-visible:outline" href={mapUrl} target="_blank" rel="noopener noreferrer">Get directions</a>}
            <p className="mt-4 text-xs font-semibold uppercase tracking-[.1em] text-white/65">A small school, a wide world of possibility.</p>
            <SocialLinks links={socialLinks} />
          </section>

          <FooterLinks title={FOOTER_GROUPS[0].title} links={exploreLinks} />
          <FooterLinks title={FOOTER_GROUPS[1].title} links={academicsLinks} />

          <section aria-labelledby="footer-contact-title">
            <h2 id="footer-contact-title" className="text-sm font-semibold uppercase tracking-[.12em] text-white">Talk to our team</h2>
            <div className="mt-3 grid gap-2 text-sm">
              <a className="flex min-h-9 items-center text-white/80 hover:text-brand-accent" href={phoneHref}>{contactPhone}</a>
              <a className="flex min-h-9 items-center break-all text-white/80 hover:text-brand-accent" href={`mailto:${email}`}>{email}</a>
              <p className="text-xs leading-5 text-white/65">{hours}</p>
              <a className="flex min-h-9 items-center text-white/80 hover:text-brand-accent" href={`https://wa.me/${phoneDigits}`} target="_blank" rel="noopener noreferrer">WhatsApp chat</a>
            </div>
            <nav aria-label={FOOTER_GROUPS[2].title} className="mt-3">
              <ul className="grid gap-2 p-0 text-sm">
                {FOOTER_GROUPS[2].links.map(({ href, label }) => <li key={href} className="list-none"><Link className="inline-flex min-h-8 items-center text-white/75 hover:text-brand-accent" href={href}>{label}</Link></li>)}
              </ul>
            </nav>
          </section>

          <section className="rounded-2xl border border-white/15 bg-white/[.07] p-5 sm:p-6" aria-labelledby="footer-cta-title">
            <p className="text-xs font-semibold uppercase tracking-[.14em] text-brand-accent">Your next step</p>
            <h2 id="footer-cta-title" className="mt-3 text-xl font-semibold leading-7 text-white">Give your child room to thrive.</h2>
            <p className="mt-2 text-sm leading-6 text-white/75">Talk with our team about school life and admission enquiries.</p>
            {admissionsOpen && session && <p className="mt-2 text-xs text-white/65">Current session: {session}</p>}
            <Link href={ctaHref} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-accent px-4 py-2 text-sm font-semibold text-brand-deep hover:bg-brand-frosted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              {admissionsOpen ? "Online Admission Form" : "Enquire now"}<ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </section>
        </div>

        <div className="border-b border-white/15 py-5"><VisitorCounter /></div>
        <div className="flex flex-col gap-3 pt-5 text-xs text-white/65 lg:flex-row lg:items-center lg:justify-between">
          <p className="m-0">© {new Date().getFullYear()} Satyam International School. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {FOOTER_LINKS.map(({ href, label }) => <Link key={href} href={href} className="min-h-7 inline-flex items-center hover:text-white">{label}</Link>)}
            <Link href="/contact/contact-us" className="min-h-7 inline-flex items-center hover:text-white">Contact Us</Link>
            <a href={`https://wa.me/${phoneDigits}`} target="_blank" rel="noopener noreferrer" className="min-h-7 inline-flex items-center hover:text-white">WhatsApp</a>
            <a href="#top" className="min-h-7 inline-flex items-center hover:text-white">Back to top</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
