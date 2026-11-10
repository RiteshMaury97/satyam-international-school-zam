import type { CareerJob } from "@/features/careers/types";

export function ApplicationReview({
  job,
  values,
}: {
  job?: CareerJob;
  values: Record<string, string>;
}) {
  const fields = Object.entries(values).filter(
    ([key, value]) => value && key !== "jobId",
  );
  return (
    <section className="rounded-xl bg-orange-50 p-4">
      <h2 className="font-bold text-[#142456]">Review application</h2>
      <p className="mt-2 text-sm">
        <strong>Position:</strong> {job?.title || "Select a vacancy"} ·{" "}
        {job?.department}
      </p>
      <dl className="mt-3 grid gap-2 sm:grid-cols-2">
        {fields.map(([key, value]) => (
          <div key={key} className="rounded-lg bg-white p-2">
            <dt className="text-xs capitalize text-slate-500">
              {key.replaceAll(/([A-Z])/g, " $1").replaceAll("-", " ")}
            </dt>
            <dd className="whitespace-pre-wrap break-words text-sm">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-xs text-slate-600">
        Confirm these details and attach your resume before submitting.
      </p>
    </section>
  );
}
