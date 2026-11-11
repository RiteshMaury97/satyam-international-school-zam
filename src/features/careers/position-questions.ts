import type { CareerJob, CareerQuestion } from "@/features/careers/types";

const roleQuestions: Record<string, string[]> = {
  leadership: [
    "Highest qualification and Master's specialisation",
    "B.Ed. / M.Ed. details",
    "Leadership and Principal / Vice Principal experience",
    "Previous school board, student strength and staff managed",
    "Academic planning, administration and CBSE compliance experience",
    "Leadership statement",
  ],
  pgt: [
    "Relevant Master's degree and subject",
    "B.Ed. and CTET / TET qualifications",
    "Classes and boards previously taught",
    "Teaching methodology",
    "Demo lecture availability",
  ],
  tgt: [
    "Graduation subject and relevant degree",
    "B.Ed. and CTET / State TET details",
    "Classes previously taught",
    "Classroom management experience",
    "Demo lecture availability",
  ],
  prt: [
    "Graduation qualification and D.El.Ed. / B.El.Ed. / B.Ed. details",
    "CTET / State TET details",
    "Primary teaching experience",
    "Language proficiency and activity-based learning experience",
  ],
  nursery: [
    "NTT / ECCE / Montessori qualification",
    "Early childhood teaching experience",
    "Child development knowledge",
    "Activity-based learning and language proficiency",
  ],
  coordinator: [
    "Academic qualification and teaching experience",
    "Coordination experience and teachers managed",
    "Curriculum and examination management experience",
    "Teacher training and academic planning experience",
  ],
  accountant: [
    "B.Com / M.Com or relevant qualification",
    "Tally and MS Excel proficiency",
    "Accounting, fee management and payroll experience",
  ],
  administrator: [
    "Administrative qualification and office management experience",
    "Computer and MS Office skills",
    "School ERP experience",
    "Communication skills",
  ],
  technical: [
    "BCA / MCA / B.Sc. CS / B.Tech or relevant qualification",
    "Technical skills and programming languages",
    "Hardware and networking knowledge",
    "Computer lab management and teaching experience",
  ],
};

export function positionQuestions(
  job?: Pick<CareerJob, "title" | "questions">,
): CareerQuestion[] {
  if (!job) return [];
  const title = job.title.toLowerCase();
  const preset = /principal|vice principal/.test(title)
    ? roleQuestions.leadership
    : /pgt/.test(title)
      ? roleQuestions.pgt
      : /tgt/.test(title)
        ? roleQuestions.tgt
        : /prt/.test(title)
          ? roleQuestions.prt
          : /nursery|ntt|montessori/.test(title)
            ? roleQuestions.nursery
            : /coordinator|head of department|\bhod\b/.test(title)
              ? roleQuestions.coordinator
              : /accountant/.test(title)
                ? roleQuestions.accountant
                : /office administrator|administrator/.test(title)
                  ? roleQuestions.administrator
                  : /computer teacher|it administrator/.test(title)
                    ? roleQuestions.technical
                    : [];

  return [
    ...preset.map((label, index) => ({
      id: `position-${index + 1}`,
      label,
      required: false,
    })),
    ...job.questions,
  ];
}
