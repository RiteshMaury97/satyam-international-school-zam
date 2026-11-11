import type { ReactNode } from "react";

type FormSectionProps = {
  title: string;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
  headingClassName?: string;
};

export function FormSection({ title, icon, children, className = "", headingClassName = "" }: FormSectionProps) {
  return (
    <section className={`space-y-4 border-b border-border-default pb-6 last:border-0 ${className}`}>
      <h2 className={`flex items-center gap-3 rounded-xl border-b-2 border-brand-accent bg-background-secondary px-4 py-3 text-lg font-bold text-text-primary ${headingClassName}`}>
        {icon}{title}
      </h2>
      {children}
    </section>
  );
}
