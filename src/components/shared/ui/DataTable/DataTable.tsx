import type { ReactNode } from "react";
import { EmptyState } from "@/components/shared/ui/EmptyState";
import { LoadingRows } from "./LoadingRows";

export type DataTableColumn<T> = {
  key: string;
  label: string;
  render?: (row: T) => ReactNode;
  className?: string;
  sortable?: boolean;
};

export function DataTable<T extends { id: string }>({
  rows, columns, loading = false, emptyTitle = "No records found", emptyDescription,
  actions, selectedIds, onSelectionChange, sortKey, sortDirection = "asc", onSort,
}: {
  rows: T[]; columns: DataTableColumn<T>[]; loading?: boolean; emptyTitle?: string;
  emptyDescription?: string; actions?: (row: T) => ReactNode; selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void; sortKey?: string;
  sortDirection?: "asc" | "desc"; onSort?: (key: string) => void;
}) {
  if (loading) return <LoadingRows rows={6} columns={columns.length + 1} />;
  if (!rows.length) return <EmptyState title={emptyTitle} description={emptyDescription} />;
  const selectable = Boolean(onSelectionChange && selectedIds);
  const allSelected = selectable && rows.every((row) => selectedIds?.includes(row.id));
  const toggle = (row: T) => {
    if (!selectedIds || !onSelectionChange) return;
    onSelectionChange(selectedIds.includes(row.id) ? selectedIds.filter((id) => id !== row.id) : [...selectedIds, row.id]);
  };
  const cell = (row: T, column: DataTableColumn<T>) => column.render
    ? column.render(row)
    : String((row as Record<string, unknown>)[column.key] ?? "—");
  return <>
    <div className="hidden overflow-x-auto rounded-xl border border-slate-200 bg-white md:block">
      <table className="w-full min-w-[900px] text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr>
          {selectable && <th className="w-10 p-3"><input aria-label="Select all rows on this page" type="checkbox" checked={allSelected} onChange={() => onSelectionChange?.(allSelected ? selectedIds!.filter((id) => !rows.some((row) => row.id === id)) : [...new Set([...(selectedIds ?? []), ...rows.map((row) => row.id)])])} /></th>}
          {columns.map((column) => <th key={column.key} className={`p-3 ${column.className ?? ""}`}>{column.sortable && onSort ? <button type="button" onClick={() => onSort(column.key)} className="font-semibold">{column.label}{sortKey === column.key ? sortDirection === "asc" ? " ↑" : " ↓" : " ↕"}</button> : column.label}</th>)}
          {actions && <th className="p-3">Actions</th>}
        </tr></thead>
        <tbody>{rows.map((row) => <tr key={row.id} className="border-t border-slate-100 hover:bg-orange-50/40">
          {selectable && <td className="p-3"><input aria-label={`Select ${row.id}`} type="checkbox" checked={selectedIds?.includes(row.id)} onChange={() => toggle(row)} /></td>}
          {columns.map((column) => <td key={column.key} className={`p-3 ${column.className ?? ""}`}>{cell(row, column)}</td>)}
          {actions && <td className="p-3">{actions(row)}</td>}
        </tr>)}</tbody>
      </table>
    </div>
    <div className="space-y-3 md:hidden">{rows.map((row) => <article key={row.id} className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
      {selectable && <label className="mb-2 flex items-center gap-2 text-xs"><input type="checkbox" checked={selectedIds?.includes(row.id)} onChange={() => toggle(row)} />Select</label>}
      <dl className="grid grid-cols-1 gap-2">{columns.map((column) => <div key={column.key} className="grid grid-cols-[minmax(6rem,35%)_1fr] gap-2 text-sm"><dt className="font-semibold text-slate-500">{column.label}</dt><dd className="m-0 min-w-0 break-words">{cell(row, column)}</dd></div>)}</dl>
      {actions && <div className="mt-3 border-t pt-3">{actions(row)}</div>}
    </article>)}</div>
  </>;
}
