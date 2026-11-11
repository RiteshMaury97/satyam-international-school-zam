import type { ReactNode } from "react";

type StatusBadgeProps = {
  tone: "info" | "warning" | "success" | "danger" | "active" | "inactive";
  children: ReactNode;
};

const tones: Record<StatusBadgeProps["tone"], string> = {
  info: "bg-status-info-bg text-brand-french",
  warning: "bg-status-warning-bg text-status-warning",
  success: "bg-status-success-bg text-status-success",
  danger: "bg-status-danger-bg text-status-danger",
  active: "bg-status-success-bg text-status-success",
  inactive: "bg-status-warning-bg text-status-warning",
};

export function StatusBadge({ tone, children }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}
    >
      {children}
    </span>
  );
}
