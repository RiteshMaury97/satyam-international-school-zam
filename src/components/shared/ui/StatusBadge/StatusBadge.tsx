import type { ReactNode } from "react";
import { Badge, type BadgeTone } from "../Badge";

type StatusBadgeProps = {
  tone: Extract<
    BadgeTone,
    "info" | "warning" | "success" | "danger" | "active" | "inactive"
  >;
  children: ReactNode;
};

export function StatusBadge({ tone, children }: StatusBadgeProps) {
  return <Badge tone={tone}>{children}</Badge>;
}
