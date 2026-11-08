import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div><p className="title-2">Satyam International School</p><p className="body-6 mt-2">Devi Dayal Marg, Lodipur, Zamania, Uttar Pradesh 232326, India</p></div>
        <div className="site-footer-links">
          <Link href="/online-admission-form">Enquire about admission</Link>
          <Link href="/contact/contact-us">Contact Us</Link>
          <Link href="/mandatory-public-disclosure">Mandatory Public Disclosure</Link>
          <Link href="/privacy-policy">Privacy policy</Link>
        </div>
        <div className="body-6">+91 9336950476 · +91 8737000309<br />satyam6227@gmail.com</div>
      </div>
    </footer>
  );
}
