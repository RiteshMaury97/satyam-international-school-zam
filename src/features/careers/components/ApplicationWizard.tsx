"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { CareerJob } from "@/features/careers/types";
import { inputClassName } from "@/components/shared/form/FormField";
import { Button } from "@/components/shared/ui/Button";
import { PersonalInfoStep } from "./PersonalInfoStep";
import { EducationStep } from "./EducationStep";
import { ExperienceStep } from "./ExperienceStep";
import { PositionSpecificStep } from "./PositionSpecificStep";
import { DocumentUploadStep } from "./DocumentUploadStep";
import { ApplicationReview } from "./ApplicationReview";

type Success = { applicationId: string; applicantName: string; jobTitle: string; submittedAt: string };
type Education = { qualification: string; specialization: string; institution: string; board: string; year: string; score: string; grade: string };
type Employment = { organization: string; designation: string; department: string; startDate: string; endDate: string; experience: string; responsibilities: string; reason: string };

export function ApplicationWizard({ initialJob }: { initialJob: string }) {
  const [jobs, setJobs] = useState<CareerJob[]>([]); const [jobId, setJobId] = useState(initialJob);
  const [step, setStep] = useState(0); const [educationCount, setEducationCount] = useState(1); const [employmentCount, setEmploymentCount] = useState(0);
  const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const [token, setToken] = useState("");
  const [success, setSuccess] = useState<Success | null>(null); const [values, setValues] = useState<Record<string, string>>({});

  useEffect(() => {
    fetch("/api/careers/jobs").then((r) => r.json()).then((x: { jobs?: CareerJob[] }) => setJobs(x.jobs ?? [])).catch(() => setError("Vacancies could not be loaded."));
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step < 3) { setStep(step + 1); return; }
    setBusy(true); setError("");
    const form = event.currentTarget; const fields = new FormData(form); const data = { ...values, ...Object.fromEntries(fields.entries()) };
    const applicantFields = Object.fromEntries(Object.entries(data).filter(([key]) => !["resume", "photo", "documents"].includes(key)));
    const qualifications: Education[] = Array.from({ length: educationCount }, (_, i) => ({
      qualification: String(data[`education-${i}-qualification`] || ""), specialization: String(data[`education-${i}-specialization`] || ""), institution: String(data[`education-${i}-institution`] || ""), board: String(data[`education-${i}-board`] || ""), year: String(data[`education-${i}-year`] || ""), score: String(data[`education-${i}-score`] || ""), grade: String(data[`education-${i}-grade`] || ""),
    })).filter((item) => item.qualification);
    const employmentHistory: Employment[] = Array.from({ length: employmentCount }, (_, i) => ({
      organization: String(data[`work-${i}-organization`] || ""), designation: String(data[`work-${i}-designation`] || ""), department: String(data[`work-${i}-department`] || ""), startDate: String(data[`work-${i}-startDate`] || ""), endDate: String(data[`work-${i}-endDate`] || ""), experience: String(data[`work-${i}-experience`] || ""), responsibilities: String(data[`work-${i}-responsibilities`] || ""), reason: String(data[`work-${i}-reason`] || ""),
    })).filter((item) => item.organization);
    const payload = {
      ...applicantFields, jobId, qualifications, employmentHistory,
      answers: Object.fromEntries(Object.entries(data).filter(([key]) => key.startsWith("question-"))),
      skills: String(data.skillsText || "").split(",").map((item) => item.trim()).filter(Boolean),
      references: [String(data.referenceOne || "")].filter(Boolean),
      declaration: fields.has("declaration"), privacyConsent: fields.has("privacyConsent"), turnstileToken: token,
    };
    const upload = new FormData(); upload.set("application", JSON.stringify(payload));
    for (const name of ["resume", "photo", "documents"]) for (const file of fields.getAll(name)) if (file instanceof File && file.size) upload.append(name, file);
    try {
      const response = await fetch("/api/careers/applications", { method: "POST", body: upload });
      const result = await response.json() as { error?: string; application?: Success };
      if (!response.ok || !result.application) throw new Error(result.error || "Application could not be submitted.");
      setSuccess(result.application); form.reset();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Application could not be submitted."); }
    finally { setBusy(false); }
  }

  if (success) return <section className="rounded-3xl border border-green-200 bg-white p-8 text-center shadow-sm"><p className="text-sm font-bold uppercase text-green-700">Application received</p><h1 className="mt-3 text-3xl font-black text-[#142456]">Your application has been submitted successfully!</h1><p className="mt-4 text-slate-600">Thank you, {success.applicantName}. Retain your application ID for future communication.</p><dl className="mx-auto mt-6 max-w-lg space-y-3 rounded-xl bg-green-50 p-5 text-left"><div><dt className="text-xs text-slate-500">Application ID</dt><dd className="font-bold">{success.applicationId}</dd></div><div><dt className="text-xs text-slate-500">Position</dt><dd className="font-bold">{success.jobTitle}</dd></div><div><dt className="text-xs text-slate-500">Submitted</dt><dd className="font-bold">{new Date(success.submittedAt).toLocaleString("en-IN")}</dd></div><div><dt className="text-xs text-slate-500">Status</dt><dd className="font-bold">Submitted</dd></div></dl></section>;

  return <form onSubmit={submit} onChange={(event) => { const target = event.target; if ((target instanceof HTMLInputElement || target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement) && target.name && target.type !== "file" && target.type !== "checkbox") setValues((current) => ({ ...current, [target.name]: target.value })); }} className="rounded-3xl border border-orange-100 bg-white p-5 shadow-sm sm:p-8">
    <div className="mb-7"><p className="text-sm font-bold uppercase tracking-wider text-orange-700">Application form · Step {step + 1} of 4</p><div className="mt-3 h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-orange-600 transition-all" style={{ width: `${(step + 1) * 25}%` }}/></div></div>
    {step === 0 && <PersonalInfoStep jobs={jobs} jobId={jobId} onJobChange={setJobId}/>}
    {step === 1 && <div className="space-y-6"><div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-semibold">Employment type<select name="employmentType" className={inputClassName}><option value="">Select</option>{["Full-time", "Part-time", "Contract"].map((x) => <option key={x}>{x}</option>)}</select></label>{["Subject specialisation", "Current employment status", "Expected monthly salary", "Current organisation", "Previous designation", "Total work experience", "Teaching experience", "Administrative experience"].map((label) => <label key={label} className="text-sm font-semibold">{label}<input name={({ "Subject specialisation": "subject", "Current employment status": "employmentStatus", "Expected monthly salary": "expectedSalary", "Current organisation": "organization", "Previous designation": "designation", "Total work experience": "totalExperience", "Teaching experience": "teachingExperience", "Administrative experience": "administrativeExperience" } as Record<string, string>)[label]} className={inputClassName} type={label === "Available joining date" ? "date" : "text"}/></label>)}<label className="text-sm font-semibold">Available joining date<input name="joiningDate" type="date" className={inputClassName}/></label></div><EducationStep count={educationCount} onAdd={() => setEducationCount((value) => value + 1)}/><ExperienceStep count={employmentCount} onAdd={() => setEmploymentCount((value) => value + 1)}/></div>}
    {step === 2 && <PositionSpecificStep job={jobs.find((job) => job.id === jobId)}/>}
    {step === 3 && <div className="space-y-5"><ApplicationReview job={jobs.find((job) => job.id === jobId)} values={values}/><DocumentUploadStep setToken={setToken} requirements={jobs.find((job) => job.id === jobId)?.requiredDocuments}/></div>}
    {error && <p role="alert" className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
    <div className="mt-7 flex justify-between gap-3">{step > 0 ? <Button type="button" variant="custom" onClick={() => setStep(step - 1)} className="rounded-xl border px-5 py-3 font-bold">Previous</Button> : <span/>}<Button loading={busy} disabled={step === 3 && Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) && !token} type="submit" variant="custom" className="rounded-xl bg-orange-600 px-5 py-3 font-bold text-white disabled:opacity-50">{busy ? "Submitting…" : step === 3 ? "Submit Application" : step === 2 ? "Review & Continue" : "Continue"}</Button></div>
  </form>;
}
