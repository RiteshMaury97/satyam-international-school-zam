export type NavigationIcon =
  | "home"
  | "school"
  | "users"
  | "calendar"
  | "book"
  | "file"
  | "image"
  | "briefcase"
  | "phone"
  | "bell"
  | "wallet"
  | "shield"
  | "map"
  | "mail"
  | "message"
  | "link"
  | "info"
  | "computer"
  | "shirt"
  | "bus";

export type NavigationLink = {
  label: string;
  href: string;
  description: string;
  icon?: NavigationIcon;
};

export type NavigationColumn = {
  title: string;
  links: readonly NavigationLink[];
};

export type PromotionKind =
  | "campus"
  | "admissions"
  | "academics"
  | "notice"
  | "careers"
  | "contact";

export type NavigationMenu = {
  id: string;
  label: string;
  description: string;
  columns: readonly NavigationColumn[];
  promotion: PromotionKind;
};

const link = (
  label: string,
  href: string,
  description: string,
  icon?: NavigationIcon,
): NavigationLink => ({ label, href, description, ...(icon ? { icon } : {}) });

export const HOME_LINK = link(
  "Home",
  "/",
  "Return to the Satyam International School homepage.",
  "home",
);

export const STUDENT_BENEFITS_LINK = link(
  "Student Benefits",
  "/student/benefits",
  "Explore learning and productivity benefits for enrolled SIS students.",
  "computer",
);

export const PARENT_REVIEWS_LINK = link(
  "Parent Reviews",
  "/parent-reviews",
  "Read parent experiences and share feedback with the school.",
  "message",
);

export const STUDENT_REVIEWS_LINK = link(
  "Student Reviews",
  "/student-reviews",
  "Read published reviews shared by students.",
  "message",
);

export const WRITE_REVIEW_LINK = link(
  "Write a Review",
  "/write-review",
  "Share a review as a parent or student.",
  "message",
);

export const NAVIGATION_MENUS: readonly NavigationMenu[] = [
  {
    id: "about",
    label: "About Us",
    description: "Meet the school, its leadership and partner institutions.",
    promotion: "campus",
    columns: [
      {
        title: "Our School",
        links: [
          link(
            "About the School",
            "/about/about-school",
            "Learn about the school and its community.",
            "school",
          ),
          link(
            "Special Features",
            "/about/special-features",
            "Explore the facilities and features of school life.",
          ),
          link(
            "General Instruction",
            "/about/general-instruction",
            "Read practical guidance for students and families.",
          ),
          link(
            "Student Leadership",
            "/about/student-leadership",
            "Meet student leaders and learn about their roles.",
          ),
        ],
      },
      {
        title: "Leadership",
        links: [
          link(
            "Founder's Desk",
            "/leadership/founder",
            "Read about the school's founder.",
            "users",
          ),
          link(
            "Managing Director's Desk",
            "/about/directors-desk",
            "Read a message from the Managing Director.",
            "users",
          ),
          link(
            "Principal's Desk",
            "/about/principal-desk",
            "Read a message from the Principal.",
            "users",
          ),
          link(
            "Vice Principal's Desk",
            "/leadership/vice-principal",
            "Read a message from the Vice Principal.",
            "users",
          ),
          link(
            "Coordinator's Desk",
            "/leadership/coordinator",
            "Read a message from the Coordinator.",
            "users",
          ),
          link(
            "Counselor's Desk",
            "/leadership/counselor",
            "Learn about student wellbeing support.",
            "users",
          ),
        ],
      },
      {
        title: "Our Partners",
        links: [
          link(
            "Satyam Industrial Training Institute",
            "/partners/satyam-iti",
            "Learn about our partner training institute.",
          ),
          link(
            "Buddham Sharanam Mahavidyalaya",
            "/partners/buddham-sharanam-mahavidyalaya",
            "Learn about our partner college.",
          ),
        ],
      },
    ],
  },
  {
    id: "admissions",
    label: "Admissions",
    description: "Find admission steps, fees and everyday school facilities.",
    promotion: "admissions",
    columns: [
      {
        title: "Admission Process",
        links: [
          link(
            "Admission Procedure",
            "/school-info/admission-procedure",
            "See the steps for applying to the school.",
            "file",
          ),
          link(
            "Mode of Admission",
            "/school-info/mode-of-admission",
            "Review available admission information.",
            "info",
          ),
          link(
            "Online Admission Form",
            "/online-admission-form",
            "Send an admission enquiry through the online form.",
            "computer",
          ),
        ],
      },
      {
        title: "Fees and Facilities",
        links: [
          link(
            "Fee Structure",
            "/fee-structure",
            "Review the published school fee information.",
            "wallet",
          ),
          link(
            "Fee Payment",
            "/fee-payment",
            "View verified fee payment instructions.",
            "wallet",
          ),
          link(
            "School Uniform",
            "/school-info/school-uniform",
            "See school uniform guidance.",
            "shirt",
          ),
          link(
            "Transport Facility",
            "/school-info/transport-facility",
            "Learn about school transport.",
            "bus",
          ),
        ],
      },
    ],
  },
  {
    id: "academics",
    label: "Academics",
    description: "Explore teaching, learning resources and school schedules.",
    promotion: "academics",
    columns: [
      {
        title: "Academic Programs",
        links: [
          STUDENT_BENEFITS_LINK,
          link(
            "Academic System",
            "/school-info/academic-system",
            "Learn about the school's academic approach.",
            "book",
          ),
          link(
            "SIS Syllabus",
            "/school-info/cbse-syllabus",
            "Browse syllabus documents by class and session.",
            "book",
          ),
          link(
            "CBSE Curriculum",
            "/school-info/cbse-curriculum",
            "Browse published curriculum resources.",
            "book",
          ),
          link(
            "Model Papers",
            "/student/model-papers",
            "Find published practice papers for Classes XI and XII.",
            "file",
          ),
          link(
            "Teachers",
            "/teachers",
            "Meet the school's teachers and view their details.",
            "users",
          ),
        ],
      },
      {
        title: "Examination",
        links: [
          link(
            "Academic Calendar and Holidays",
            "/school-info/academic-calendar",
            "Check school events, academic dates and holidays.",
            "calendar",
          ),
          link(
            "Timetable",
            "/timetable",
            "View weekly class periods, subjects and teachers.",
            "calendar",
          ),
          link(
            "Exam Timetable",
            "/exam-timetable",
            "View annual, half-yearly and other exam schedules.",
            "calendar",
          ),
        ],
      },
      {
        title: "Activities & Development",
        links: [
          link(
            "Co-Curricular Activities",
            "/school-info/co-curricular-activities",
            "Explore activities beyond classroom learning.",
            "users",
          ),
          link(
            "Student Leadership",
            "/about/student-leadership",
            "Learn how students take part in school leadership.",
            "users",
          ),
          link(
            "School Awards",
            "/school-info/school-awards",
            "See school awards and recognition.",
            "shield",
          ),
        ],
      },
    ],
  },
  {
    id: "notices",
    label: "Notices",
    description: "Check school notices, CBSE updates and required disclosures.",
    promotion: "notice",
    columns: [
      {
        title: "Notices and Resources",
        links: [
          link(
            "School Notice Board",
            "/notices",
            "Read published announcements from the school.",
            "bell",
          ),
          link(
            "CBSE Notice Board",
            "/cbse-notices",
            "Read published CBSE notices and updates.",
            "bell",
          ),
          link(
            "Mandatory Public Disclosure",
            "/mandatory-public-disclosure",
            "Review the school's public disclosure information.",
            "shield",
          ),
          link(
            "Important CBSE Links",
            "/school-info/cbse-links",
            "Find useful CBSE resources and links.",
            "file",
          ),
        ],
      },
    ],
  },
  {
    id: "campus-life",
    label: "Campus Life",
    description: "See school memories and follow the school's social updates.",
    promotion: "campus",
    columns: [
      {
        title: "School Community",
        links: [
          link(
            "SIS Memories",
            "/sis-memories",
            "Browse photos from school events and activities.",
            "image",
          ),
          STUDENT_REVIEWS_LINK,
          PARENT_REVIEWS_LINK,
          WRITE_REVIEW_LINK,
          link(
            "Our Labs",
            "/our-labs",
            "Explore photos of students learning in the school labs.",
            "computer",
          ),
          link(
            "Social Media",
            "/social",
            "View the school's social media updates.",
          ),
        ],
      },
    ],
  },
  {
    id: "contact",
    label: "Contact",
    description: "Reach the school or send a message to the right team.",
    promotion: "contact",
    columns: [
      {
        title: "Our Contact Points",
        links: [
          link(
            "Contact Us",
            "/contact/contact-us",
            "Find school contact information.",
            "phone",
          ),
          link(
            "Enquiry",
            "/contact/enquiry",
            "Send a question to the school.",
            "message",
          ),
          link(
            "Book an Appointment",
            "/contact/book-appointment",
            "Choose a time to meet a school authority.",
            "calendar",
          ),
          link(
            "Parent Complaint Box",
            "/contact/parent-complaint-box",
            "Share a concern through the parent complaint form.",
            "message",
          ),
          link(
            "Student Complaint Box",
            "/contact/student-complaint-box",
            "Share a concern through the student complaint form.",
            "message",
          ),
        ],
      },
      {
        title: "Quick Links",
        links: [
          link("Login", "/login", "Sign in to your school account.", "users"),
          link(
            "Staff Login",
            "/admin/login",
            "Sign in to the staff administration portal.",
            "users",
          ),
        ],
      },
    ],
  },
] as const;

export const CAREERS_LINK = link(
  "Careers",
  "/careers",
  "Explore published staff and teaching opportunities.",
  "briefcase",
);

export const HEADER_CTA_LINKS = {
  apply: link(
    "Apply Now",
    "/online-admission-form",
    "Start an admission enquiry.",
  ),
  fees: link(
    "Fee Payment",
    "/fee-payment",
    "View verified fee payment instructions.",
  ),
} as const;

export const FOOTER_LINKS: readonly NavigationLink[] = [
  link(
    "Privacy Policy",
    "/privacy-policy",
    "Read how the school handles personal information.",
    "shield",
  ),
  link(
    "Privacy Data Request",
    "/privacy-request",
    "Submit a privacy or data rights request.",
  ),
  link(
    "Terms of Use",
    "/terms-of-use",
    "Read the terms for using this website.",
  ),
  link(
    "Cookie Policy",
    "/cookie-policy",
    "Read about cookies used on this website.",
  ),
  link(
    "Security and Responsible Disclosure",
    "/security",
    "Report a security concern responsibly.",
  ),
  link("Sitemap", "/site-map", "Browse the website's public pages.", "map"),
];

export const ADDITIONAL_SITEMAP_LINKS: readonly NavigationLink[] = [
  link(
    "Careers Application",
    "/careers/apply",
    "Submit an application for an open school position.",
    "briefcase",
  ),
];

export const QUICK_LINKS: readonly NavigationLink[] = [
  link("Notice Board", "/notices", "Read recent school announcements.", "bell"),
  link(
    "Fee Payment",
    "/fee-payment",
    "View verified fee payment instructions.",
    "wallet",
  ),
];

const navigationByHref = new Map(
  allNavigationLinks().map((item) => [item.href, item]),
);

export const FOOTER_EXPLORE_LINKS: readonly NavigationLink[] = [
  "/about/about-school",
  "/school-info/admission-procedure",
  "/notices",
  "/sis-memories",
  "/student/benefits",
  "/write-review",
  "/social",
  "/mandatory-public-disclosure",
].flatMap((href) => {
  const item = navigationByHref.get(href);
  return item ? [item] : [];
});

export const NAVIGATION_SITEMAP_SECTIONS = [
  {
    title: "Explore the School",
    description: "Start here for school information, schedules and updates.",
    icon: "school" as const,
    links: [HOME_LINK, CAREERS_LINK],
  },
  ...NAVIGATION_MENUS.map((menu) => ({
    title: menu.label,
    description: menu.description,
    icon: (menu.id === "about"
      ? "school"
      : menu.id === "admissions"
        ? "users"
        : menu.id === "academics"
          ? "book"
          : menu.id === "notices"
            ? "bell"
            : menu.id === "campus-life"
              ? "image"
              : "phone") as NavigationIcon,
    links: menu.columns.flatMap((column) => [...column.links]),
  })),
  {
    title: "Student Resources",
    description: "Learning tools and benefits for enrolled students.",
    icon: "computer" as const,
    links: [STUDENT_BENEFITS_LINK],
  },
  {
    title: "Policies",
    description: "Privacy, website terms, cookies, and security information.",
    icon: "shield" as const,
    links: [...FOOTER_LINKS],
  },
  {
    title: "Applications",
    description: "Forms for enquiries and careers opportunities.",
    icon: "file" as const,
    links: [...ADDITIONAL_SITEMAP_LINKS],
  },
]
  .map((section) => {
    const seen = new Set<string>();
    return {
      ...section,
      links: section.links.filter((item) => {
        if (seen.has(item.href)) return false;
        seen.add(item.href);
        return true;
      }),
    };
  })
  .map((section) => ({
    ...section,
    links: section.links.filter(
      (item) => item.href !== "/login" && item.href !== "/admin/login",
    ),
  }));

export const STATIC_PUBLIC_ROUTES = [
  ...new Set(
    NAVIGATION_SITEMAP_SECTIONS.flatMap((section) =>
      section.links.map((item) => item.href),
    ),
  ),
];

const footerLink = (href: string): NavigationLink => {
  const item = navigationByHref.get(href);
  if (!item) throw new Error(`Footer link is missing from navigation: ${href}`);
  return item;
};
export const FOOTER_GROUPS = [
  {
    title: "Explore",
    links: [
      "/about/about-school",
      "/school-info/admission-procedure",
      "/online-admission-form",
      "/fee-structure",
      "/fee-payment",
      "/notices",
      "/cbse-notices",
      "/mandatory-public-disclosure",
      "/school-info/academic-calendar",
    ].map(footerLink),
  },
  {
    title: "Academics and campus",
    links: [
      "/teachers",
      "/timetable",
      "/exam-timetable",
      "/school-info/cbse-syllabus",
      "/student/model-papers",
      "/sis-memories",
      "/careers",
    ].map((href) => (href === "/careers" ? CAREERS_LINK : footerLink(href))),
  },
  {
    title: "Talk to our team",
    links: [
      "/contact/contact-us",
      "/contact/enquiry",
      "/contact/book-appointment",
      "/contact/parent-complaint-box",
      "/contact/student-complaint-box",
    ].map(footerLink),
  },
] as const;

export const SCHOOL_CONTACT = {
  phoneLabel: "+91 91258 84343",
  phoneHref: "tel:+919125884343",
  email: "sischoolzam@gmail.com",
  officeHours: "Monday to Saturday · 9:00 AM to 2:00 PM",
} as const;

export const NAVIGATION_PROMOTIONS = {
  admissionsOpen: false,
  careersEnabled: true,
  copy: {
    campusTitle: "Visit our campus",
    campusDescription:
      "Explore moments and activities from the school community.",
    admissionsOpenTitle: "Admissions open",
    admissionsClosedTitle: "Ask about admissions",
    admissionsDescription:
      "Contact the school for admission information for the current session.",
    academicsTitle: "Practice with model papers",
    academicsDescription:
      "Browse published practice papers or find the SIS syllabus.",
    careersTitle: "We are hiring",
    careersDescription: "Explore current teaching and staff opportunities.",
  },
} as const;

export function allNavigationLinks(): NavigationLink[] {
  return [
    HOME_LINK,
    STUDENT_BENEFITS_LINK,
    PARENT_REVIEWS_LINK,
    STUDENT_REVIEWS_LINK,
    WRITE_REVIEW_LINK,
    CAREERS_LINK,
    ...NAVIGATION_MENUS.flatMap((menu) =>
      menu.columns.flatMap((column) => [...column.links]),
    ),
    ...FOOTER_LINKS,
    ...ADDITIONAL_SITEMAP_LINKS,
  ];
}

export function getNavigationLabel(href: string): string | undefined {
  const normalized = href.split(/[?#]/, 1)[0].replace(/\/$/, "") || "/";
  return allNavigationLinks().find((item) => item.href === normalized)?.label;
}

export function getNavigationLink(href: string): NavigationLink | undefined {
  const normalized = href.split(/[?#]/, 1)[0].replace(/\/$/, "") || "/";
  return allNavigationLinks().find((item) => item.href === normalized);
}

export function getNavigationLabelByLabel(label: string): string | undefined {
  const normalized = label.trim().toLocaleLowerCase();
  return allNavigationLinks().find(
    (item) => item.label.trim().toLocaleLowerCase() === normalized,
  )?.label;
}
