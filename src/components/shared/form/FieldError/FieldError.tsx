type FieldErrorProps = { message?: string; className?: string; id?: string };

export function FieldError({
  message,
  className = "mt-2 text-sm font-normal leading-5 text-status-danger",
  id,
}: FieldErrorProps) {
  return message ? (
    <p id={id} className={className} role="alert">
      {message}
    </p>
  ) : null;
}
