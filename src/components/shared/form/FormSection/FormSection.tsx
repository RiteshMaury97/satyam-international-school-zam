import type { ReactNode } from "react";
import { FieldGroup, FieldLegend, FieldSet } from "../Field";

type FormSectionProps = {
  title: string;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
  headingClassName?: string;
};

export function FormSection({ title, icon, children, className = "", headingClassName = "" }: FormSectionProps) {
  return (
    <FieldSet className={`space-y-4 border-b border-border-default pb-6 last:border-0 ${className}`}>
      <FieldLegend variant="label" className={`flex w-full items-center gap-3 rounded-xl border-b-2 border-brand-accent bg-background-secondary px-4 py-3 text-lg font-bold text-text-primary ${headingClassName}`}>
        {icon}{title}
      </FieldLegend>
      <FieldGroup className="gap-4">{children}</FieldGroup>
    </FieldSet>
  );
}
