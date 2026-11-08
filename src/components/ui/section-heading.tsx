import type { ReactNode } from "react";

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  description?: string;
  action?: ReactNode;
  centered?: boolean;
};

export function SectionHeading({ eyebrow, title, description, action, centered = false }: SectionHeadingProps) {
  return (
    <div className={`mb-6 flex gap-8 ${centered ? "flex-col text-center" : "flex-col justify-between sm:flex-row sm:items-end"}`}>
      <div className={centered ? "mx-auto" : ""}>
        <p className={`mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[.14em] text-brand-french ${centered ? "justify-center" : ""}`}>{eyebrow}</p>
        <h2 className="m-0 max-w-[700px] text-[clamp(2rem,4vw,3.15rem)] font-semibold leading-[1.08] tracking-[-.045em] text-brand-deep">{title}</h2>
        {description ? <p className="mt-3 max-w-[580px] text-[.95rem] leading-7 text-text-secondary">{description}</p> : null}
      </div>
      {action ? <div className="mt-1 shrink-0 sm:mt-0">{action}</div> : null}
    </div>
  );
}
