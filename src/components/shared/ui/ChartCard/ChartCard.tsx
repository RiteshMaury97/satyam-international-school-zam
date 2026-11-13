import type { ReactNode } from "react";
import { EmptyState } from "../EmptyState";
import { Skeleton } from "../Skeleton";

export function ChartCard({
  title,
  period,
  loading = false,
  error,
  hasData = true,
  children,
  className = "",
}: {
  title: string;
  period?: string;
  loading?: boolean;
  error?: string;
  hasData?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 ${className}`}
      aria-label={title}
    >
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="m-0 text-base font-bold text-[#111b46]">{title}</h2>
        {period && <span className="text-xs text-slate-500">{period}</span>}
      </div>
      {error ? (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      ) : loading ? (
        <Skeleton className="h-40 rounded-lg" />
      ) : hasData ? (
        children
      ) : (
        <EmptyState
          title="No data for this period"
          description="Try a wider date range."
        />
      )}
    </section>
  );
}
