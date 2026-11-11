type FieldErrorProps = { message?: string; className?: string };

export function FieldError({
  message,
  className = "mt-2 text-sm font-normal leading-5 text-status-danger",
}: FieldErrorProps) {
  return message ? (
    <p className={className} role="alert">
      {message}
    </p>
  ) : null;
}
