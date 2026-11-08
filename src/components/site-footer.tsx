import Image from "next/image";
import Link from "next/link";

export function SiteFooter() {
  return <footer className="bg-brand-deep px-5 py-10 text-brand-cyan">
    <div className="mx-auto grid max-w-[1280px] gap-8 sm:grid-cols-[1.3fr_1fr_1fr]">
      <div>
        <div className="flex items-center gap-3">
          <Image src="/sis-logo.png" alt="Satyam International School logo" width={54} height={54} className="size-12 rounded-full bg-white object-contain p-1" />
          <p className="m-0 text-lg font-semibold leading-7 text-white">Satyam International School</p>
        </div>
        <p className="mt-4 max-w-sm text-sm leading-6">Devi Dayal Marg, Lodipur, Zamania, Uttar Pradesh 232326, India</p>
      </div>
      <div className="grid content-start gap-2">
        <h2 className="mb-1 text-sm font-semibold text-white">Quick links</h2>
        <Link className="text-sm text-brand-frosted transition-colors hover:text-brand-accent" href="/school-info/admission-procedure">School Information</Link>
        <Link className="text-sm text-brand-frosted transition-colors hover:text-brand-accent" href="/notices">Notice Board</Link>
        <Link className="text-sm text-brand-frosted transition-colors hover:text-brand-accent" href="/sis-memories">SIS Memories</Link>
        <Link className="text-sm text-brand-frosted transition-colors hover:text-brand-accent" href="/mandatory-public-disclosure">Mandatory Public Disclosure</Link>
      </div>
      <div className="grid content-start gap-2">
        <h2 className="mb-1 text-sm font-semibold text-white">Contact</h2>
        <Link className="text-sm text-brand-frosted transition-colors hover:text-brand-accent" href="/online-admission-form">Online Admission</Link>
        <Link className="text-sm text-brand-frosted transition-colors hover:text-brand-accent" href="/contact/contact-us">Contact & Feedback</Link>
        <a className="text-sm text-brand-frosted transition-colors hover:text-brand-accent" href="tel:+919336950476">+91 9336950476</a>
        <a className="text-sm text-brand-frosted transition-colors hover:text-brand-accent" href="mailto:satyam6227@gmail.com">satyam6227@gmail.com</a>
      </div>
    </div>
    <div className="mx-auto mt-8 max-w-[1280px] border-t border-brand-french pt-4 text-xs text-brand-frosted">© {new Date().getFullYear()} Satyam International School. All rights reserved.</div>
  </footer>;
}
