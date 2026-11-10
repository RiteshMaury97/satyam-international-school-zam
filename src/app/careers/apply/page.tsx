import { ApplicationWizard } from "@/features/careers/components/ApplicationWizard";

export const metadata = { title: "Apply for a Position | Satyam International School" };
export default async function ApplyPage({ searchParams }: { searchParams: Promise<{ job?: string }> }) { const { job = "" } = await searchParams; return <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6"><p className="text-sm font-bold uppercase tracking-wider text-orange-700">Careers · Satyam International School</p><h1 className="mt-2 text-3xl font-black text-[#142456] sm:text-4xl">Job Application</h1><p className="mb-7 mt-3 text-slate-600">Complete each section carefully. Required information is marked with an asterisk.</p><ApplicationWizard initialJob={job}/></main>; }
