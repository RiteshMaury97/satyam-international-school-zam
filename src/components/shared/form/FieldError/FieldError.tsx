import type { ReactNode } from "react";

type FieldErrorProps = {
  message?: string;
  errors?: Array<{ message?: string } | undefined>;
  children?: ReactNode;
  className?: string;
  id?: string;
};

export function FieldError({
  message,
  errors,
  children,
  className = "block h-5 truncate text-sm font-normal leading-5 text-status-danger",
  id,
}: FieldErrorProps) {
  const messages = [
    message,
    children,
    ...(errors ?? []).map((error) => error?.message),
  ].filter(Boolean) as ReactNode[];
  return (
    <div
      id={id}
      data-slot="field-error"
      className={className}
      role={messages.length ? "alert" : undefined}
      aria-live={messages.length ? "polite" : undefined}
      aria-hidden={messages.length ? undefined : true}
      title={
        messages.length === 1 && typeof messages[0] === "string"
          ? messages[0]
          : undefined
      }
    >
      {messages.map((item, index) => (
        <span key={index}>
          {index > 0 ? " · " : ""}
          {item}
        </span>
      ))}
    </div>
  );
}
