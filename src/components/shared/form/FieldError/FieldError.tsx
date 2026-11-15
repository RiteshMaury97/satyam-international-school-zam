import type { ReactNode } from "react";

type FieldErrorProps = { message?: string; errors?: Array<{ message?: string } | undefined>; children?: ReactNode; className?: string; id?: string };

export function FieldError({
  message,
  errors,
  children,
  className = "text-sm font-normal leading-5 text-status-danger",
  id,
}: FieldErrorProps) {
  const messages = [message, children, ...(errors ?? []).map((error) => error?.message)].filter(Boolean) as ReactNode[];
  if (!messages.length) return null;
  return <div id={id} data-slot="field-error" className={className} role="alert">{messages.length === 1 ? messages[0] : <ul className="ml-4 list-disc space-y-1">{messages.map((item, index) => <li key={index}>{item}</li>)}</ul>}</div>;
}
