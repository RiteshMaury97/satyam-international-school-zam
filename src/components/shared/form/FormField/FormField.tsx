import {
  cloneElement,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react";
import { FieldError } from "../FieldError";
import { Field, FieldDescription, FieldLabel } from "../Field";

export const controlClassName =
  "min-h-11 w-full rounded-lg border border-border-default bg-white px-3 py-2 text-sm text-text-primary outline-none transition-colors duration-200 placeholder:text-text-muted hover:border-border-strong focus:border-brand-action focus:ring-2 focus:ring-brand-sky/40 aria-invalid:border-status-danger aria-invalid:ring-2 aria-invalid:ring-red-200";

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

/** Compatibility wrapper composed from the shared Field primitives. */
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
    <Field className={className} invalid={Boolean(error)}>
      <FieldLabel htmlFor={htmlFor} className={labelClassName}>
        {label}
        {required && (
          <span className="text-status-danger" aria-hidden="true">
            {" "}
            *
          </span>
        )}
      </FieldLabel>
      {isValidElement(children)
        ? (() => {
            const child = children as ReactElement<Record<string, unknown>>;
            const childClassName =
              typeof child.props.className === "string"
                ? child.props.className
                : "";
            const describedBy = [
              typeof child.props["aria-describedby"] === "string"
                ? child.props["aria-describedby"]
                : "",
              hint ? `${htmlFor}-hint` : "",
              `${htmlFor}-error`,
            ]
              .filter(Boolean)
              .join(" ");
            return cloneElement(child, {
              ...child.props,
              id: htmlFor,
              "aria-required": required || undefined,
              "aria-invalid": error ? true : undefined,
              "aria-describedby": describedBy,
              className:
                `${childClassName} aria-invalid:border-red-600 aria-invalid:ring-2 aria-invalid:ring-red-200`.trim(),
            });
          })()
        : children}
      {hint && (
        <FieldDescription
          id={`${htmlFor}-hint`}
          className="text-xs text-text-muted"
        >
          {hint}
        </FieldDescription>
      )}
      <FieldError id={`${htmlFor}-error`} message={error} />
    </Field>
  );
}
