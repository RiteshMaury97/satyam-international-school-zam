import Link from "next/link";

export function SiteFooter() {
  return <footer className="bg-[#13253C] px-5 py-8 text-white">
    <div className="mx-auto grid max-w-[1280px] gap-5 sm:grid-cols-[1.3fr_1fr_1fr] sm:gap-8">
      <div><p className="text-lg font-medium leading-7">Satyam International School</p><p className="mt-2 text-sm leading-5">Devi Dayal Marg, Lodipur, Zamania, Uttar Pradesh 232326, India</p></div>
      <div className="grid gap-2">
        <Link className="text-sm underline underline-offset-4" href="/online-admission-form">Enquire about admission</Link>
        <Link className="text-sm underline underline-offset-4" href="/contact/contact-us">Contact Us</Link>
        <Link className="text-sm underline underline-offset-4" href="/mandatory-public-disclosure">Mandatory Public Disclosure</Link>
        <Link className="text-sm underline underline-offset-4" href="/privacy-policy">Privacy policy</Link>
      </div>
      <div className="text-sm leading-5">+91 9336950476 · +91 8737000309<br />satyam6227@gmail.com</div>
    </div>
  </footer>;
}
