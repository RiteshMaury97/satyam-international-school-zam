import { Checkbox } from "@/components/shared/ui/Checkbox";
import { FieldLabel } from "@/components/shared/form/Field";
import type { ReactNode } from "react";
import { EmptyState } from "@/components/shared/ui/EmptyState";
import { LoadingRows } from "./LoadingRows";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./Table";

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
      <Table className="min-w-[900px] text-left">
        <TableHeader className="bg-slate-50 text-xs uppercase text-slate-500"><TableRow className="hover:bg-transparent">
          {selectable && <TableHead className="w-10 p-3"><Checkbox aria-label="Select all rows on this page" checked={allSelected} onChange={() => onSelectionChange?.(allSelected ? selectedIds!.filter((id) => !rows.some((row) => row.id === id)) : [...new Set([...(selectedIds ?? []), ...rows.map((row) => row.id)])])} /></TableHead>}
          {columns.map((column) => <TableHead key={column.key} className={`p-3 ${column.className ?? ""}`}>{column.sortable && onSort ? <button type="button" onClick={() => onSort(column.key)} className="font-semibold">{column.label}{sortKey === column.key ? sortDirection === "asc" ? " ↑" : " ↓" : " ↕"}</button> : column.label}</TableHead>)}
          {actions && <TableHead className="p-3">Actions</TableHead>}
        </TableRow></TableHeader>
        <TableBody>{rows.map((row) => <TableRow key={row.id} className="border-t border-slate-100 hover:bg-orange-50/40">
          {selectable && <TableCell className="p-3"><Checkbox aria-label={`Select ${row.id}`} checked={selectedIds?.includes(row.id)} onChange={() => toggle(row)} /></TableCell>}
          {columns.map((column) => <TableCell key={column.key} className={`p-3 ${column.className ?? ""}`}>{cell(row, column)}</TableCell>)}
          {actions && <TableCell className="p-3">{actions(row)}</TableCell>}
        </TableRow>)}</TableBody>
      </Table>
    </div>
    <div className="space-y-3 md:hidden">{rows.map((row) => <article key={row.id} className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
      {selectable && <FieldLabel className="mb-2 flex items-center gap-2 text-xs"><Checkbox checked={selectedIds?.includes(row.id)} onChange={() => toggle(row)} />Select</FieldLabel>}
      <dl className="grid grid-cols-1 gap-2">{columns.map((column) => <div key={column.key} className="grid grid-cols-[minmax(6rem,35%)_1fr] gap-2 text-sm"><dt className="font-semibold text-slate-500">{column.label}</dt><dd className="m-0 min-w-0 break-words">{cell(row, column)}</dd></div>)}</dl>
      {actions && <div className="mt-3 border-t pt-3">{actions(row)}</div>}
    </article>)}</div>
  </>;
}
