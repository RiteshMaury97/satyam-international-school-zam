import { inputClassName as careerInput } from "@/components/shared/form/FormField";
import { CareerField } from "./ApplicationFields";

export function ExperienceStep({
  count,
  onAdd,
}: {
  count: number;
  onAdd: () => void;
}) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-bold">Employment history</h2>
        <button
          type="button"
          onClick={onAdd}
          className="rounded-lg border px-3 py-2 text-sm font-bold"
        >
          Add employment
        </button>
      </div>
      {Array.from({ length: count }, (_, i) => (
        <fieldset
          key={i}
          className="grid gap-3 rounded-xl border p-4 sm:grid-cols-2"
        >
          <legend className="px-2 text-sm font-semibold">
            Previous position {i + 1}
          </legend>
          <CareerField label="Organisation" name={`work-${i}-organization`} />
          <CareerField label="Designation" name={`work-${i}-designation`} />
          <CareerField label="Department" name={`work-${i}-department`} />
          <CareerField
            label="Start date"
            name={`work-${i}-startDate`}
            type="date"
          />
          <CareerField
            label="End date"
            name={`work-${i}-endDate`}
            type="date"
          />
          <CareerField label="Total experience" name={`work-${i}-experience`} />
          <CareerField label="Reason for leaving" name={`work-${i}-reason`} />
          <label className="text-sm font-semibold">
            Responsibilities
            <textarea
              name={`work-${i}-responsibilities`}
              rows={2}
              className={careerInput}
            />
          </label>
        </fieldset>
      ))}
    </section>
  );
}
