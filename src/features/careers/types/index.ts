export type CareerQuestion = { id: string; label: string; required: boolean };
export type CareerJob = {
  id: string;
  slug: string;
  title: string;
  department: string;
  employmentType: string;
  location: string;
  openings: number;
  qualification: string;
  experience: string;
  salaryRange?: string;
  description: string;
  responsibilities: string[];
  skills: string[];
  eligibility: string[];
  requiredDocuments: string[];
  questions: CareerQuestion[];
  startDate: string;
  closingDate: string;
  status: "draft" | "published" | "closed";
  createdAt?: string;
  updatedAt?: string;
};
export type CareerStatus =
  | "submitted"
  | "under_review"
  | "shortlisted"
  | "interview_scheduled"
  | "demo_scheduled"
  | "on_hold"
  | "selected"
  | "rejected";
export type CareerDocument = {
  id: string;
  publicId: string;
  format: string;
  name: string;
  contentType: string;
  size: number;
};
export type CareerApplication = {
  id: string;
  applicationId: string;
  jobId: string;
  jobTitle: string;
  department: string;
  applicant: Record<string, unknown>;
  documents: CareerDocument[];
  status: CareerStatus;
  statusHistory: { status: CareerStatus; changedAt: string; by: string }[];
  submittedAt: string;
  updatedAt: string;
  interview?: Record<string, unknown>;
  notes?: string;
  emailDelivery?: Record<string, unknown>;
};
