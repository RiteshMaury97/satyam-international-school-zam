export type DisclosureField = readonly [
  key: string,
  label: string,
  fileName?: string,
];

export type DisclosureRow = {
  id: string;
  label: string;
  value: string;
  order: number;
  fileUrl: string;
  fileName: string;
};

export type DisclosureSection = {
  id: string;
  title: string;
  rows: DisclosureRow[];
};

export type DisclosureDocument = {
  id: string;
  title: string;
  section: string;
  className: string;
  academicYear: string;
  secureUrl: string;
  fileName: string;
  order: number;
};

export type TeachingStaffRow = {
  id: string;
  name: string;
  role: string;
  qualification: string;
  experience: string;
  order: number;
};

export type BoardResult = {
  className: "Class X" | "Class XII";
  year: string;
  registered: string;
  passed: string;
  passPercentage: string;
  remarks: string;
};

export const SECTION_DEFINITIONS = [
  {
    id: "general-information",
    title: "A: General Information",
    fields: [
      ["school-name", "Name of the school"],
      ["affiliation-number", "Affiliation No. "],
      ["school-code", "School code "],
      ["school-address", "Complete address with pincode"],
      ["principal", "Principal name"],
      ["principal-qualification", "Principal qualification"],
      ["email", "School email ID"],
      ["phone", "Contact details"],
      ["udise-code", "UDISE code"],
    ],
  },
  {
    id: "documents-and-information",
    title: "B: Documents and Information",
    fields: [
      [
        "affiliation-extension",
        "Copies of affiliation/upgradation letter and recent extension of affiliation, if any",
      ],
      [
        "trust-registration",
        "Copies of societies/trust/company registration or renewal certificate, as applicable",
        "Trust-Deed.pdf",
      ],
      [
        "no-objection-certificate",
        "Copy of no objection certificate (NOC), if applicable, issued by the State Govt./UT",
        "Noc.pdf",
      ],
      [
        "recognition-certificate",
        "Copies of recognition certificate under RTE Act, 2009, and its renewal, if applicable",
        "Recognition.pdf",
      ],
      [
        "building-safety",
        "Copy of valid building safety certificate as per the National Building Code",
        "Building-Safety.pdf",
      ],
      [
        "fire-safety",
        "Copy of valid fire safety certificate issued by the competent authority",
        "Fire-Safety.pdf",
      ],
      [
        "land-certificate",
        "Copy of valid land certificate",
        "Land-Certificate.pdf",
      ],
      [
        "water-health-sanitation",
        "Copies of valid water, health and sanitation certificates",
        "Water-health.pdf",
      ],
      [
        "water-testing",
        "Copies of valid water testing report",
        "Water-Testing.pdf",
      ],
      ["building-map", "Copies of valid building map", "Building-Map.pdf"],
      [
        "self-certification",
        "Copies of valid self certification",
        "Self-Certificate.pdf",
      ],
      [
        "mandatory-disclosure-details",
        "Mandatory Disclosure Details",
        "Mandatory.pdf",
      ],
    ],
  },
  {
    id: "results-and-academics",
    title: "C: Result and Academics",
    fields: [
      ["fee-structure", "Fee structure of school", "Fee-structure.pdf"],
      ["academic-calendar", "Annual academic calendar", "Annual-Calendar.pdf"],
      [
        "school-management-committee",
        "List of School Management Committee (SMC)",
        "School-mang.pdf",
      ],
      [
        "pta-members",
        "List of Parents Teachers Association (PTA) members",
        "PTA.pdf",
      ],
      [
        "board-results",
        "Last three-year result of the board examination, as applicable",
      ],
    ],
  },
  {
    id: "staff-teaching",
    title: "D: Staff (Teaching)",
    fields: [
      ["principal", "Principal"],
      ["teacher-count", "Total no. of teachers"],
      ["pgt-count", "PGT"],
      ["tgt-count", "TGT"],
      ["prt-count", "PRT"],
      ["student-teacher-ratio", "Teachers section ratio"],
      ["special-educator", "Details of special educator"],
      [
        "counsellor-wellness-teacher",
        "Details of counsellor and wellness teacher",
      ],
    ],
  },
  {
    id: "school-infrastructure",
    title: "E: School Infrastructure",
    fields: [
      ["campus-area", "Total campus area of the school (in sq mtr)"],
      ["classrooms", "No. and size of the classrooms (in sq mtr)"],
      [
        "laboratories",
        "No. and size of laboratories including computer labs (in sq mtr)",
      ],
      ["internet", "Internet facility"],
      ["girls-toilets", "No. of girls toilets"],
      ["boys-toilets", "No. of boys toilets"],
      [
        "inspection-video",
        "Link of YouTube video of school inspection covering school infrastructure",
      ],
    ],
  },
] satisfies ReadonlyArray<{
  id: string;
  title: string;
  fields: readonly DisclosureField[];
}>;

export const DEFAULT_VALUES: Record<string, string> = {
  "school-name": "Satyam International School",
  "affiliation-number": "2134306",
  "school-code": "72252",
  "school-address": "Lodipur, Zamania, Ghazipur, Uttar Pradesh - 232329",
  principal: "Mrs. Nirmala Yadav",
  "principal-qualification": "BCA, MA, B.Ed.",
  email: "sischoolzam@gmail.com",
  phone: "+91 91258 84343",
  "udise-code": "09651113316",
  "teacher-count": "18",
  "pgt-count": "0",
  "tgt-count": "5",
  "prt-count": "8",
  "student-teacher-ratio": "1:1.5",
  "special-educator": "Mr. BANSHNARAIN SINGH YADAV",
  "counsellor-wellness-teacher": "Miss. SHABEENA KHANAM",
  "campus-area": "7810",
  classrooms: "16 & 46",
  laboratories: "6 & 56",
  internet: "Yes",
  "girls-toilets": "4",
  "boys-toilets": "4",
  "inspection-video": "Video link not provided by the school",
};

export const DEFAULT_LINKS: Record<string, string> = {
  "affiliation-extension":
    "https://drive.google.com/file/d/1UcEfcSM80LdsWGNGbIw-eWZ-pvVrP_YW/view?usp=drive_link",
  "trust-registration":
    "https://drive.google.com/file/d/10z_FYeUq01mgbHWkG4ETf7awD7Pe4tuN/view?usp=drive_link",
  "no-objection-certificate":
    "https://drive.google.com/file/d/10M_ibSk1xkyOYxi_r5JR3DtprsDruf_U/view?usp=drive_link",
  "recognition-certificate":
    "https://drive.google.com/file/d/1394GjsxsYC2ffOcJM3HXAM0-nTwg3-fk/view?usp=drive_link",
  "building-safety":
    "https://drive.google.com/file/d/1mYdN4DwmhsF2xRI0rT4U0QdD_Mn8gm_q/view?usp=drive_link",
  "fire-safety":
    "https://drive.google.com/file/d/1IzSEtU1ZpeadG7aQCZJbuByBI2txGL1W/view?usp=drive_link",
  "land-certificate":
    "https://drive.google.com/file/d/13-J8II4oEzexRKaijaeR0kfkkDBDaAqw/view?usp=drive_link",
  "water-health-sanitation":
    "https://drive.google.com/file/d/1BfOK3h7XrKaL302jJ3gibwvK4nKObQYy/view?usp=drive_link",
  "water-testing":
    "https://drive.google.com/file/d/1BfOK3h7XrKaL302jJ3gibwvK4nKObQYy/view?usp=drive_link",
  "building-map":
    "https://drive.google.com/file/d/10in3ylhtfWABWUWzpaeRgR9nVyBF72Py/view?usp=drive_link",
  "self-certification":
    "https://drive.google.com/file/d/11p1JpZ4JY6c8VmmTRinjVRU-F2PKXiRO/view?usp=drive_link",
  "mandatory-disclosure-details":
    "https://drive.google.com/file/d/1Ut9sqTIIQvvzuixaqgaTXSkjemxApVOE/view?usp=drive_link",
  "fee-structure":
    "https://drive.google.com/file/d/1ru9qOF4eC4JlJX-swwahgY2639cRjPYl/view?usp=drive_link",
  "academic-calendar":
    "https://drive.google.com/file/d/1UcEfcSM80LdsWGNGbIw-eWZ-pvVrP_YW/view?usp=drive_link",
  "school-management-committee":
    "https://drive.google.com/file/d/1yU6LhpHgg8_xMENRe6w6dMnCRIJ7O93K/view?usp=drive_link",
  "pta-members":
    "https://drive.google.com/file/d/1MX2kgSqWtRFQqViKOE_KBiMwppN9TcP7/view?usp=drive_link",
  "board-results":
    "https://drive.google.com/file/d/1UcEfcSM80LdsWGNGbIw-eWZ-pvVrP_YW/view?usp=drive_link",
  "inspection-video": "https://www.youtube.com/watch?v=seIhTT1ykKM",
};
