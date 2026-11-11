import type { ReactNode } from "react";
import { FieldError } from "../FieldError";

export const inputClassName =
  "mt-2 w-full rounded-xl border border-border-default bg-white px-4 py-3 text-base text-text-primary outline-none transition-colors duration-300 placeholder:text-text-muted hover:border-border-strong focus:border-brand-action focus:ring-2 focus:ring-brand-sky/40";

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
