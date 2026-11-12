import { DOCUMENT_PAGE_CONFIG } from "@/lib/document-data";
import { schoolPartners } from "@/lib/school-partners";

export type SiteMapLink = { label: string; href: string };
export type SiteMapSection = {
  title: string;
  description: string;
  links: SiteMapLink[];
};

const aboutLinks: SiteMapLink[] = [
  ["About the School", "/about/about-school"],
  ["Managing Director’s Desk", "/about/directors-desk"],
  ["General Instruction", "/about/general-instruction"],
  ["Principal’s Desk", "/about/principal-desk"],
  ["Student Leadership", "/about/student-leadership"],
  ["Special Features", "/about/special-features"],
].map(([label, href]) => ({ label, href }));

const schoolInfoLinks: SiteMapLink[] = [
  ["Admission Procedure", "/school-info/admission-procedure"],
  ["Academic System", "/school-info/academic-system"],
  ["Co-Curricular Activities", "/school-info/co-curricular-activities"],
  ["Mode of Admission", "/school-info/mode-of-admission"],
  ["School Uniform", "/school-info/school-uniform"],
  ["Transport Facility", "/school-info/transport-facility"],
  ["School Awards", "/school-info/school-awards"],
  ["Academic Calendar & Holidays", "/school-info/academic-calendar"],
  ["Important CBSE Links", "/school-info/cbse-links"],
  ["CBSE Sample Papers", "/school-info/cbse-sample-papers"],
  ["SIS Syllabus", "/school-info/cbse-syllabus"],
  [
    "Public Disclosure (School Info)",
    "/school-info/mandatory-public-disclosure",
  ],
].map(([label, href]) => ({ label, href }));

const documentLinks = Object.values(DOCUMENT_PAGE_CONFIG).map((page) => ({
  label: page.title,
  href: `/school-info/${page.slug}`,
}));

const contactLinks: SiteMapLink[] = [
  ["Contact Us", "/contact/contact-us"],
  ["Enquiry", "/contact/enquiry"],
  ["Parent Complaint Box", "/contact/parent-complaint-box"],
  ["Student Complaint Box", "/contact/students-complaint-box"],
].map(([label, href]) => ({ label, href }));

const feeLinks: SiteMapLink[] = [
  { label: "Fee Payment", href: "/fee-payment" },
  { label: "Fee Structure", href: "/fee-structure" },
];

const leadershipLinks: SiteMapLink[] = [
  ["Founder’s Desk", "/leadership/founder"],
  ["Vice Principal’s Desk", "/leadership/vice-principal"],
  ["Coordinator’s Desk", "/leadership/co-ordinator"],
  ["Counselor’s Desk", "/leadership/counselor"],
].map(([label, href]) => ({ label, href }));

const partnerLinks = schoolPartners
  .filter((partner) => partner.slug !== "satyam-international-school")
  .map((partner) => ({ label: partner.fullName, href: partner.href }));

export const SITE_MAP_SECTIONS: SiteMapSection[] = [
  {
    title: "Explore the School",
    description:
      "Start here for school information, updates, and student life.",
    links: [
      { label: "Home", href: "/" },
      { label: "Online Admission Form", href: "/online-admission-form" },
      { label: "SIS Memories", href: "/sis-memories" },
      { label: "Social Media", href: "/social" },
      { label: "School Notice Board", href: "/notices" },
      { label: "CBSE Notice Board", href: "/cbse-notices" },
      {
        label: "Mandatory Public Disclosure",
        href: "/mandatory-public-disclosure",
      },
      {
        label: "Academic Calendar & Holidays",
        href: "/school-info/academic-calendar",
      },
      { label: "Class Timetable", href: "/timetable" },
      { label: "Exam Timetable", href: "/exam-timetable" },
      { label: "Teachers", href: "/teachers" },
    ],
  },
  {
    title: "About Us",
    description: "Learn about our school, its people, and guiding principles.",
    links: aboutLinks,
  },
  {
    title: "Leadership",
    description: "Messages from the school’s leadership team.",
    links: leadershipLinks,
  },
  {
    title: "School Information",
    description:
      "Admissions, academics, school policies, and useful documents.",
    links: [...schoolInfoLinks, ...documentLinks],
  },
  {
    title: "Our Partners",
    description: "Institutions working with us for better learning.",
    links: partnerLinks,
  },
  {
    title: "Contact & Support",
    description: "Reach the school or send a message to the relevant team.",
    links: contactLinks,
  },
  {
    title: "Fees & Payments",
    description: "Fee payment information and verified payment instructions.",
    links: feeLinks,
  },
  {
    title: "Policies",
    description: "Privacy, website terms, cookies, and responsible disclosure.",
    links: [
      { label: "Privacy Policy", href: "/privacy-policy" },
      { label: "Privacy Data Request", href: "/privacy-request" },
      { label: "Terms of Use", href: "/terms-of-use" },
      { label: "Cookie Policy", href: "/cookie-policy" },
      { label: "Security & Responsible Disclosure", href: "/security" },
    ],
  },
];

export const STATIC_PUBLIC_ROUTES = [
  ...SITE_MAP_SECTIONS.flatMap((section) =>
    section.links.map((link) => link.href),
  ),
  "/site-map",
];
