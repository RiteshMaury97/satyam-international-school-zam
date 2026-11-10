import assert from "node:assert/strict";
import { applicationSchema, careerJobSchema } from "./index.ts";
import { validateCareerFile } from "../services/document-validation.ts";

let checks = 0;
function check(condition, message) {
  assert.equal(condition, true, message);
  checks += 1;
}
const job = {
  title: "Mathematics Teacher",
  slug: "mathematics-teacher",
  department: "Teaching",
  employmentType: "Full-time",
  location: "Zamania",
  openings: 2,
  qualification: "M.Sc. and B.Ed.",
  experience: "2 years",
  description: "Teach secondary level mathematics.",
  responsibilities: ["Teach classes"],
  skills: ["Mathematics"],
  eligibility: ["B.Ed."],
  requiredDocuments: ["Resume"],
  questions: [],
  startDate: "2026-11-01",
  closingDate: "2026-12-01",
  status: "draft",
};
check(careerJobSchema.safeParse(job).success, "valid draft vacancy accepted");
check(
  careerJobSchema.safeParse({ ...job, status: "published" }).success,
  "published vacancy accepted",
);
check(
  careerJobSchema.safeParse({ ...job, status: "closed" }).success,
  "closed vacancy accepted",
);
check(
  !careerJobSchema.safeParse({ ...job, slug: "Not A Slug" }).success,
  "invalid slug rejected",
);
check(
  !careerJobSchema.safeParse({ ...job, closingDate: "2026-10-01" }).success,
  "closing date order enforced",
);
check(
  !careerJobSchema.safeParse({ ...job, openings: 0 }).success,
  "invalid vacancy count rejected",
);
check(validateCareerFile("application/pdf", 5, Buffer.from("%PDF-"), "resume") === "pdf", "valid PDF resume accepted");
assert.throws(() => validateCareerFile("application/pdf", 5, Buffer.from("nope"), "document"), /does not match/);
checks += 1;
assert.throws(() => validateCareerFile("application/pdf", 6 * 1024 * 1024, Buffer.from("%PDF-"), "resume"), /no larger than 5 MB/);
checks += 1;
const application = {
  jobId: "job-1",
  fullName: "Applicant Name",
  phone: "+91 9123456789",
  email: "applicant@example.com",
  parentName: "",
  dob: "",
  gender: "",
  address: "",
  city: "",
  state: "",
  pin: "",
  subject: "",
  employmentType: "",
  employmentStatus: "",
  expectedSalary: "",
  organization: "",
  designation: "",
  joiningDate: "",
  totalExperience: "",
  teachingExperience: "",
  administrativeExperience: "",
  qualifications: [
    {
      qualification: "B.Ed.",
      specialization: "Maths",
      institution: "University",
      board: "",
      year: "2024",
      score: "80",
      grade: "A",
    },
  ],
  employmentHistory: [],
  answers: {},
  skills: [],
  references: [],
  declaration: true,
  privacyConsent: true,
};
check(
  applicationSchema.safeParse(application).success,
  "complete application accepted",
);
check(
  !applicationSchema.safeParse({}).success,
  "missing required application fields rejected",
);
const detailed = applicationSchema.safeParse({
  ...application,
  qualifications: ["10th", "B.Ed."].map((qualification) => ({
    qualification,
    specialization: "",
    institution: "",
    board: "",
    year: "",
    score: "",
    grade: "",
  })),
  employmentHistory: ["School A", "School B"].map((organization) => ({
    organization,
    designation: "Teacher",
    department: "Maths",
    startDate: "",
    endDate: "",
    experience: "2 years",
    responsibilities: "Teaching",
    reason: "",
  })),
  answers: { methodology: "Activity based" },
  skills: ["Planning"],
});
check(detailed.success, "custom answers and repeatable history accepted");
if (detailed.success) {
  check(
    detailed.data.qualifications.length === 2,
    "multiple qualifications preserved",
  );
  check(
    detailed.data.employmentHistory.length === 2,
    "multiple work records preserved",
  );
  check(
    detailed.data.answers.methodology === "Activity based",
    "custom answers preserved",
  );
}
console.log(`Passed ${checks} career schema checks.`);
