import type { ReactNode } from "react";
import { EmptyState } from "@/components/shared/ui/EmptyState";
import { Skeleton } from "@/components/shared/ui/Skeleton";

export type DataTableColumn<T> = {
  key: string;
  label: string;
  render?: (row: T) => ReactNode;
  className?: string;
};

export function DataTable<T extends { id: string }>({
  rows,
  columns,
  loading = false,
  emptyTitle = "No records found",
  emptyDescription,
  actions,
}: {
  rows: T[];
  columns: DataTableColumn<T>[];
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  actions?: (row: T) => ReactNode;
}) {
  if (loading) return <Skeleton className="h-56 w-full" />;
  if (!rows.length)
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            {columns.map((column) => (
              <th key={column.key} className={`p-3 ${column.className || ""}`}>
                {column.label}
              </th>
            ))}
            {actions && <th className="p-3">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-t border-slate-100">
              {columns.map((column) => (
                <td
                  key={column.key}
                  className={`p-3 ${column.className || ""}`}
                >
                  {column.render
                    ? column.render(row)
                    : String(
                        (row as Record<string, unknown>)[column.key] ?? "—",
                      )}
                </td>
              ))}
              {actions && <td className="p-3">{actions(row)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
