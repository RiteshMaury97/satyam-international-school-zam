import { CareerField } from "./ApplicationFields";

export function EducationStep({
  count,
  onAdd,
}: {
  count: number;
  onAdd: () => void;
}) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-bold">Educational qualifications</h2>
        <button
          type="button"
          onClick={onAdd}
          className="rounded-lg border px-3 py-2 text-sm font-bold"
        >
          Add qualification
        </button>
      </div>
      {Array.from({ length: count }, (_, i) => (
        <fieldset
          key={i}
          className="grid gap-3 rounded-xl border p-4 sm:grid-cols-2"
        >
          <legend className="px-2 text-sm font-semibold">
            Qualification {i + 1}
          </legend>
          <CareerField
            label="Qualification"
            name={`education-${i}-qualification`}
            required={i === 0}
          />
          <CareerField
            label="Specialisation / subject"
            name={`education-${i}-specialization`}
          />
          <CareerField
            label="Institution / university"
            name={`education-${i}-institution`}
          />
          <CareerField label="Board" name={`education-${i}-board`} />
          <CareerField label="Passing year" name={`education-${i}-year`} />
          <CareerField
            label="Percentage / CGPA"
            name={`education-${i}-score`}
          />
          <CareerField label="Division / grade" name={`education-${i}-grade`} />
        </fieldset>
      ))}
    </section>
  );
}
