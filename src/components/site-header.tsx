import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";

const aboutLinks = [
  ["About School", "/about/about-school"],
  ["Director’s desk", "/about/directors-desk"],
  ["General Instruction", "/about/general-instruction"],
  ["Principal Desk", "/about/principal-desk"],
  ["Special Features", "/about/special-features"]
] as const;

const schoolInfoGroups = [
  { title: "Academics & Admission", links: [
    ["Admission Procedure", "/school-info/admission-procedure"],
    ["Academic System", "/school-info/academic-system"],
    ["Co – Curricular Activities", "/school-info/co-curricular-activities"],
    ["Mode of Admission", "/school-info/mode-of-admission"],
    ["School Uniform", "/school-info/school-uniform"]
  ] },
  { title: "Assessment & Timetable", links: [
    ["Class Time Table", "/school-info/class-time-table"],
    ["Model Paper", "/school-info/model-paper"],
    ["Annual Exam Time Table", "/school-info/annual-exam-time-table"],
    ["Half Yearly Time Table", "/school-info/half-yearly-time-table"]
  ] },
  { title: "Administration", links: [["Staff Detail", "/school-info/staff-detail"]] },
  { title: "SiS Syllabus", links: [
    ["SiS Syllabus 2025-26", "/school-info/sis-syllabus-2025-26"],
    ["SiS Syllabus 2024-25", "/school-info/sis-syllabus-2024-25"],
    ["SiS Syllabus 2023-24", "/school-info/sis-syllabus-2023-24"],
    ["SiS Syllabus 2022-23", "/school-info/sis-syllabus-2022-23"]
  ] },
  { title: "CBSE Curriculum", links: [
    ["CBSE Class 9 Curriculum", "/school-info/cbse-class-9-curriculum"],
    ["CBSE Class 10 Curriculum", "/school-info/cbse-class-10-curriculum"]
  ] }
] as const;

const contactLinks = [
  ["Contact Us", "/contact/contact-us"],
  ["Enquiry", "/contact/enquiry"],
  ["Parent Complaint Box", "/contact/parent-complaint-box"],
  ["Student’s Complaint Box", "/contact/students-complaint-box"]
] as const;

function Menu({ title, links }: { title: string; links: readonly (readonly [string, string])[] }) {
  return (
    <details className="site-menu">
      <summary>{title}</summary>
      <div className="site-menu-panel">
        {links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
      </div>
    </details>
  );
}

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href="/" className="site-brand" aria-label="Satyam International School home">
          <span className="site-brand-mark" aria-hidden="true">SIS</span>
          <span><strong>Satyam International School</strong><small>Lodipur, Zamania</small></span>
        </Link>
        <nav className="site-nav" aria-label="Main navigation">
          <Link href="/">Home</Link>
          <Menu title="About Us" links={aboutLinks} />
          <Link href="/online-admission-form">Online Admission Form</Link>
          <Link href="/sis-memories">SIS Memories</Link>
          <details className="site-menu site-menu-wide">
            <summary>School Info</summary>
            <div className="site-menu-panel site-menu-grid">
              {schoolInfoGroups.map((group) => <section key={group.title}>
                <h2>{group.title}</h2>
                {group.links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
              </section>)}
            </div>
          </details>
          <Link href="/mandatory-public-disclosure">Mandatory Public Disclosure</Link>
          <Menu title="Contact & Feedback" links={contactLinks} />
        </nav>
        <div className="site-header-actions"><ThemeToggle />
          <details className="site-mobile-menu">
            <summary aria-label="Open navigation menu"><span aria-hidden="true">☰</span></summary>
            <nav aria-label="Mobile navigation" className="site-mobile-panel">
              <Link href="/">Home</Link>
              <Menu title="About Us" links={aboutLinks} />
              <Link href="/online-admission-form">Online Admission Form</Link>
              <Link href="/sis-memories">SIS Memories</Link>
              {schoolInfoGroups.map((group) => <section key={group.title} className="mobile-nav-group">
                <h2>{group.title}</h2>{group.links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
              </section>)}
              <Link href="/mandatory-public-disclosure">Mandatory Public Disclosure</Link>
              <Menu title="Contact & Feedback" links={contactLinks} />
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
