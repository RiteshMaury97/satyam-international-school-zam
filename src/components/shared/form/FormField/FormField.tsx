import { cloneElement, isValidElement, type ReactNode } from "react";
import { FieldError } from "../FieldError";

export const controlClassName =
  "min-h-11 w-full rounded-lg border border-border-default bg-white px-3 py-2 text-sm text-text-primary outline-none transition-colors duration-200 placeholder:text-text-muted hover:border-border-strong focus:border-brand-action focus:ring-2 focus:ring-brand-sky/40";

export const inputClassName = `mt-2 ${controlClassName}`;

type FormFieldProps = {
  label: ReactNode;
  htmlFor: string;
  error?: string;
  children: ReactNode;
  required?: boolean;
  hint?: string;
  labelClassName?: string;
  className?: string;
};

export function FormField({
  label,
  htmlFor,
  error,
  children,
  required = false,
  hint,
  labelClassName = "block",
  className = "",
}: FormFieldProps) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className={labelClassName}>
        {label}
        {required && <span className="text-status-danger" aria-hidden="true"> *</span>}
      </label>
      {hint && <p id={`${htmlFor}-hint`} className="mt-1 text-xs text-text-muted">{hint}</p>}
      {isValidElement(children)
        ? cloneElement(children, {
            id: htmlFor,
            "aria-required": required || undefined,
            "aria-invalid": error ? true : undefined,
            "aria-describedby": [hint ? `${htmlFor}-hint` : "", error ? `${htmlFor}-error` : ""].filter(Boolean).join(" ") || undefined,
          } as Record<string, unknown>)
        : children}
      <FieldError id={`${htmlFor}-error`} message={error} />
    </div>
  );
}
