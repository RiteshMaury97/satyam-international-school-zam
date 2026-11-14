export type LeadershipProfile = {
  slug: string;
  name: string;
  role: string;
  initials: string;
  photo?: string;
  photoPosition?: string;
  introduction: string;
  message: string;
  existingPath?: string;
};

export const leadershipProfiles: LeadershipProfile[] = [
  {
    slug: "founder",
    name: "Late Swami Nath Kushawaha",
    role: "Founder",
    initials: "SK",
    photo: "/img/Leaderphoto/founder-swami-nath-kushawaha.jpg",
    introduction:
      "Satyam International School remembers its founder, Late Swami Nath Kushawaha, and the beginnings of the school community.",
    message:
      "The school community continues to build on its founding spirit by supporting students as they learn, grow and contribute to society.",
  },
  {
    slug: "managing-director",
    name: "Mr. Satya Prakash Maurya",
    role: "Managing Director",
    initials: "SM",
    photo: "/img/Leaderphoto/managing-director-satya-prakash-maurya.jpeg",
    photoPosition: "50% 25%",
    introduction:
      "The Managing Director supports the school's direction and the work that helps its community move forward.",
    message:
      "Satyam International School is committed to a supportive learning environment where students can develop knowledge, confidence and responsibility.",
    existingPath: "/about/directors-desk",
  },
  {
    slug: "principal",
    name: "Mrs. Nirmala Yadav",
    role: "Principal",
    initials: "NY",
    introduction:
      "The Principal leads the school's academic life and works with staff, students and families across the school community.",
    message:
      "We aim to help every student learn with confidence, practice good values and take part in school life.",
    existingPath: "/about/principal-desk",
  },
  {
    slug: "vice-principal",
    name: "Mr. LAXMIDHAR JENA",
    role: "Vice Principal",
    initials: "LJ",
    photo: "/img/Leaderphoto/vice-principal-laxmidhar-jena.jpeg",
    photoPosition: "50% 42%",
    introduction:
      "The Vice Principal supports teaching, learning and the day-to-day work of the school.",
    message:
      "A consistent and encouraging school environment helps students focus on learning and take pride in their progress.",
  },
  {
    slug: "coordinator",
    name: "Mr. Nafees Ansari",
    role: "Coordinator",
    initials: "NA",
    photo: "/img/Leaderphoto/coordinator.jpeg",
    introduction:
      "The Co-Ordinator helps connect school programmes and activities with the everyday experience of students and staff.",
    message:
      "Through cooperation and clear communication, school activities can support students' learning and participation.",
  },
  {
    slug: "counselor",
    name: "Miss. SHABEENA KHANAM",
    role: "Counselor",
    initials: "SK",
    photo: "/img/Leaderphoto/counsellor.jpeg",
    introduction:
      "The school counselor supports student wellbeing and helps create a caring, encouraging learning environment.",
    message:
      "Every student deserves to feel heard and supported. We encourage students to speak up, care for one another and ask for help whenever they need it.",
  },
  {
    slug: "activity-incharge",
    name: "Mohit Pandey",
    role: "Activity Incharge",
    initials: "MP",
    photo: "/img/Leaderphoto/activity-incharge.jpeg",
    introduction:
      "The Activity Incharge coordinates programmes and activities that encourage students to participate, explore their interests and grow.",
    message:
      "School activities give students opportunities to discover their strengths, work together and enjoy learning beyond the classroom.",
  },
];

export function getLeadershipProfile(slug: string) {
  return leadershipProfiles.find((profile) => profile.slug === slug);
}
