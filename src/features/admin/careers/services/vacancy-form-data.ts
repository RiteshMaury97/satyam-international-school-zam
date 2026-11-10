export const vacancyDefaults = {
  title: "",
  slug: "",
  department: "Teaching Staff",
  employmentType: "Full-time",
  location: "Lodipur, Zamania",
  openings: 1,
  qualification: "",
  experience: "",
  salaryRange: "",
  description: "",
  responsibilities: "",
  skills: "",
  eligibility: "",
  requiredDocuments: "Resume / CV",
  questions: "",
  startDate: "",
  closingDate: "",
  status: "draft",
};
export function linesToList(value: string): string[] {
  return value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}
