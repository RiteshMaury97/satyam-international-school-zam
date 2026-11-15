import { FormField, inputClassName } from "@/components/shared/form/FormField";
import { DatePicker } from "@/components/shared/ui/DatePicker/DatePicker";
export { positionQuestions } from "@/features/careers/position-questions";

export function CareerField({
  label,
  name,
  required = false,
  type = "text",
  error,
}: {
  label: string;
  name: string;
  required?: boolean;
  type?: string;
  error?: string;
}) {
  return (
    <FormField
      label={label}
      htmlFor={name}
      required={required}
      error={error}
      labelClassName="block text-sm font-semibold text-text-primary"
    >
      {type === "date" ? (
        <DatePicker id={name} className={inputClassName} name={name} type="date" required={required} />
      ) : (
        <input id={name} className={inputClassName} name={name} type={type} required={required} />
      )}
    </FormField>
  );
}
