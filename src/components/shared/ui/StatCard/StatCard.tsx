import type { ReactNode } from "react";

type StatCardProps = {
  label: string;
  value: number | string;
  icon: ReactNode;
  tone: "orange" | "blue" | "amber" | "green";
  trend?: number;
};

const tones: Record<StatCardProps["tone"], string> = {
  orange: "bg-orange-50 text-orange-700",
  blue: "bg-blue-50 text-blue-700",
  amber: "bg-amber-50 text-amber-700",
  green: "bg-emerald-50 text-emerald-700",
};

export function StatCard({ label, value, icon, tone, trend }: StatCardProps) {
  return (
    <div
      className={`flex min-h-[76px] items-center gap-4 rounded-2xl px-4 py-3 ${tones[tone]}`}
    >
      <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white/75">
        {icon}
      </span>
      <div>
        <strong className="block text-2xl font-extrabold leading-7 text-[#111b46]">
          {typeof value === "number" ? value.toLocaleString() : value}
        </strong>
        <span className="text-sm font-medium text-[#111b46]">{label}</span>
        {trend !== undefined && (
          <span
            className={`mt-1 block text-xs font-semibold ${trend >= 0 ? "text-emerald-700" : "text-red-700"}`}
          >
            {trend >= 0 ? "+" : "−"}
            {Math.abs(trend).toLocaleString()} vs previous period
          </span>
        )}
      </div>
    </div>
  );
}
