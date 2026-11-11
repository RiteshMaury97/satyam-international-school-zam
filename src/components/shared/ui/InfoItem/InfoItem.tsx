import type { ReactNode } from "react";

type InfoItemProps = {
  label: string;
  value: string;
  icon?: ReactNode;
};

export function InfoItem({ label, value, icon }: InfoItemProps) {
  return (
    <div>
      <dt className="flex items-center gap-1 font-semibold text-text-muted">
        {icon && <span className="text-orange-600">{icon}</span>}
        {label}
      </dt>
      <dd className="mb-0 mt-0.5 font-medium text-text-secondary">{value}</dd>
    </div>
  );
}
