import { ApplicationWizard } from "@/features/careers/components/ApplicationWizard";
import { careerApplicationQuerySchema } from "@/lib/validation/admin";
import { pageMetadata } from "@/lib/seo";
import { ToastOnMessage } from "@/components/shared/ui/Toast/ToastProvider";

export const metadata = pageMetadata(
  "Job Application",
  "Apply for a teaching or staff position at Satyam International School. Review the current vacancy and submit your application.",
  "/careers/apply",
  { index: false },
);

export default async function ApplyPage({
  searchParams,
}: {
  searchParams: Promise<{ job?: string }>;
}) {
  const parsed = careerApplicationQuerySchema.safeParse(await searchParams);
  const job = parsed.success ? parsed.data.job : "";
  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <p className="text-sm font-bold uppercase tracking-wider text-orange-700">
        Careers · Satyam International School
      </p>
      <h1 className="mt-2 text-3xl font-black text-[#142456] sm:text-4xl">
        Job Application
      </h1>
      <p className="mb-7 mt-3 text-slate-600">
        Complete each section carefully. Required information is marked with an
        asterisk.
      </p>
      {!parsed.success && (
        <ToastOnMessage
          message="Invalid vacancy link"
          title="Vacancy unavailable"
          description="Choose a current vacancy from the careers page before applying."
        />
      )}
      <ApplicationWizard initialJob={job} />
    </main>
  );
}
