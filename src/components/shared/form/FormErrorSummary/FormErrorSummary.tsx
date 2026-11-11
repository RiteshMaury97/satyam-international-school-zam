export type FormSummaryError = { id: string; label: string; message: string };

type FormErrorSummaryProps = { errors: FormSummaryError[]; title?: string };

export function FormErrorSummary({
  errors,
  title = "Please correct these fields",
}: FormErrorSummaryProps) {
  if (!errors.length) return null;
  return (
    <div
      className="rounded-lg border border-status-danger bg-red-50 p-4 text-sm text-status-danger"
      role="alert"
      tabIndex={-1}
    >
      <p className="font-semibold">{title}</p>
      <ul className="mb-0 mt-2 list-disc pl-5">
        {errors.map((error) => (
          <li key={error.id}>
            <a className="underline" href={`#${error.id}`}>
              {error.label}: {error.message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
