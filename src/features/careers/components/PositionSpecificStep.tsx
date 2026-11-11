import type { CareerJob } from "@/features/careers/types";
import {
  CareerField,
  positionQuestions,
} from "./ApplicationFields";
import { inputClassName as careerInput } from "@/components/shared/form/FormField";

export function PositionSpecificStep({ job }: { job?: CareerJob }) {
  return (
    <div className="space-y-5">
      <h2 className="text-xl font-bold text-[#142456]">
        Position-specific information
      </h2>
      {positionQuestions(job).map((question) => (
        <label key={question.id} className="block text-sm font-semibold">
          {question.label}
          {question.required && " *"}
          <textarea
            name={`question-${question.id}`}
            required={question.required}
            rows={3}
            className={careerInput}
          />
        </label>
      ))}
      <CareerField
        label="Professional reference (name, role and contact)"
        name="referenceOne"
      />
      <label className="block text-sm font-semibold">
        Additional skills, comma separated
        <textarea name="skillsText" rows={3} className={careerInput} />
      </label>
    </div>
  );
}
