import type { ReactNode } from "react";
import { EmptyState } from "../EmptyState";
import { Skeleton } from "../Skeleton";
import { ToastOnMessage } from "../Toast/ToastProvider";

export function ChartCard({
  title,
  period,
  icon,
  loading = false,
  error,
  hasData = true,
  children,
  className = "",
}: {
  title: string;
  period?: string;
  icon?: ReactNode;
  loading?: boolean;
  error?: string;
  hasData?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-2xl border border-orange-200 bg-white p-4 shadow-sm sm:p-5 ${className}`}
      aria-label={title}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="m-0 flex items-center gap-3 text-base font-extrabold text-[#111b46]">
          {icon && <span className="text-orange-600">{icon}</span>}
          {title}
        </h2>
        {period && <span className="text-xs text-slate-500">{period}</span>}
      </div>
      {error ? (
        <>
          <ToastOnMessage
            message={error}
            title={`${title} unavailable`}
            description="This information could not be loaded. Try again shortly."
          />
          <div className="h-40" aria-hidden="true" />
        </>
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
