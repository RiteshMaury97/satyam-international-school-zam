import { FieldLabel } from "@/components/shared/form/Field";
import type { CareerJob } from "@/features/careers/types";
import { CareerField, positionQuestions } from "./ApplicationFields";
import { inputClassName as careerInput } from "@/components/shared/form/FormField";
import { FieldError } from "@/components/shared/form/FieldError";

export function PositionSpecificStep({
  job,
  errors = {},
}: {
  job?: CareerJob;
  errors?: Record<string, string>;
}) {
  return (
    <div className="space-y-5">
      <h2 className="text-xl font-bold text-[#142456]">
        Position-specific information
      </h2>
      {positionQuestions(job).map((question) => (
        <FieldLabel key={question.id} className="block text-sm font-semibold">
          {question.label}
          {question.required && " *"}
          <textarea
            id={`question-${question.id}`}
            name={`question-${question.id}`}
            required={question.required}
            aria-required={question.required || undefined}
            aria-invalid={Boolean(
              errors[`question-${question.id}`] ??
              errors[`answers.${question.id}`],
            )}
            aria-describedby={
              errors[`question-${question.id}`] ||
              errors[`answers.${question.id}`]
                ? `question-${question.id}-error`
                : undefined
            }
            rows={3}
            className={careerInput}
          />
          <FieldError
            id={`question-${question.id}-error`}
            message={
              errors[`question-${question.id}`] ??
              errors[`answers.${question.id}`]
            }
          />
        </FieldLabel>
      ))}
      <CareerField
        label="Professional reference (name, role and contact)"
        name="referenceOne"
        error={errors.referenceOne}
      />
      <FieldLabel className="block text-sm font-semibold">
        Additional skills, comma separated
        <textarea
          id="skillsText"
          name="skillsText"
          rows={3}
          className={careerInput}
          aria-invalid={Boolean(errors.skills)}
          aria-describedby={errors.skills ? "skillsText-error" : undefined}
        />
        <FieldError id="skillsText-error" message={errors.skills} />
      </FieldLabel>
    </div>
  );
}
