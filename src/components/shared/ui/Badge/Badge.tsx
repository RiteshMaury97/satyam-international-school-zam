import type { ReactNode } from "react";

export type BadgeTone =
  | "info"
  | "warning"
  | "success"
  | "danger"
  | "active"
  | "inactive"
  | "neutral"
  | "new"
  | "pinned"
  | "featured"
  | "category";

type BadgeProps = {
  tone: BadgeTone;
  children: ReactNode;
  icon?: ReactNode;
  className?: string;
};

const tones: Record<BadgeTone, string> = {
  info: "bg-status-info-bg text-brand-french",
  warning: "bg-status-warning-bg text-status-warning",
  success: "bg-status-success-bg text-status-success",
  danger: "bg-status-danger-bg text-status-danger",
  active: "bg-status-success-bg text-status-success",
  inactive: "bg-status-warning-bg text-status-warning",
  neutral: "bg-slate-100 text-[#111b46]",
  new: "bg-emerald-100 text-emerald-800",
  pinned: "bg-amber-100 text-amber-800",
  featured: "bg-purple-100 text-purple-800",
  category: "bg-orange-100 text-orange-800",
};

export function Badge({ tone, children, icon, className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]} ${className}`}
    >
      {icon}
      {children}
    </span>
  );
}
