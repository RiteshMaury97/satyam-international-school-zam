import type { ReactNode } from "react";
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
  labelClassName?: string;
  className?: string;
};

export function FormField({
  label,
  htmlFor,
  error,
  children,
  required = false,
  labelClassName = "block",
  className = "",
}: FormFieldProps) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className={labelClassName}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      {children}
      <FieldError message={error} />
    </div>
  );
}
