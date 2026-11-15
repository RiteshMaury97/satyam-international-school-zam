import { createElement } from "react";
import type {
  FieldsetHTMLAttributes,
  HTMLAttributes,
  LabelHTMLAttributes,
  ComponentProps,
  ReactNode,
} from "react";

type FieldProps = HTMLAttributes<HTMLDivElement> & {
  orientation?: "vertical" | "horizontal" | "responsive";
  invalid?: boolean;
};

export function Field({
  orientation = "vertical",
  invalid,
  className = "",
  ...props
}: FieldProps) {
  const layout =
    orientation === "horizontal"
      ? "flex-row items-start gap-3"
      : orientation === "responsive"
        ? "flex-col @md/field-group:flex-row @md/field-group:items-start @md/field-group:gap-4"
        : "flex-col gap-2";
  return (
    <div
      role="group"
      data-slot="field"
      data-invalid={invalid || undefined}
      className={`group/field flex min-w-0 ${layout} ${invalid ? "text-red-700" : ""} ${className}`.trim()}
      {...props}
    />
  );
}

export function FieldContent({
  className = "",
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="field-content"
      className={`flex min-w-0 flex-1 flex-col gap-1.5 ${className}`.trim()}
      {...props}
    />
  );
}

export function FieldGroup({
  className = "",
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="field-group"
      className={`@container/field-group flex w-full flex-col gap-5 ${className}`.trim()}
      {...props}
    />
  );
}

export function FieldSet({
  className = "",
  ...props
}: FieldsetHTMLAttributes<HTMLFieldSetElement>) {
  return (
    <fieldset
      data-slot="field-set"
      className={`flex min-w-0 flex-col gap-6 ${className}`.trim()}
      {...props}
    />
  );
}

export function FieldLegend({
  variant = "legend",
  className = "",
  children,
  ...props
}: ComponentProps<"legend"> & { variant?: "legend" | "label" }) {
  const style =
    variant === "label"
      ? "text-sm font-semibold leading-5"
      : "text-base font-semibold leading-6";
  return (
    <legend
      data-slot="field-legend"
      className={`mb-1 ${style} text-slate-900 ${className}`.trim()}
      {...props}
    >
      {children}
    </legend>
  );
}

export function FieldLabel({
  className = "",
  ...props
}: LabelHTMLAttributes<HTMLLabelElement>) {
  return createElement("label", { "data-slot": "field-label", className, ...props });
}

export function FieldTitle({
  className = "",
  ...props
}: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      data-slot="field-title"
      className={`text-sm font-semibold leading-5 text-slate-900 ${className}`.trim()}
      {...props}
    />
  );
}

export function FieldDescription({
  className = "",
  ...props
}: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      data-slot="field-description"
      className={`text-sm leading-5 text-slate-600 ${className}`.trim()}
      {...props}
    />
  );
}

export function FieldSeparator({
  className = "",
  children,
  ...props
}: HTMLAttributes<HTMLDivElement> & { children?: ReactNode }) {
  return (
    <div
      data-slot="field-separator"
      role="separator"
      className={`relative my-1 flex items-center justify-center text-xs text-slate-500 before:h-px before:flex-1 before:bg-slate-200 after:h-px after:flex-1 after:bg-slate-200 ${className}`.trim()}
      {...props}
    >
      {children && <span className="bg-white px-3">{children}</span>}
    </div>
  );
}
